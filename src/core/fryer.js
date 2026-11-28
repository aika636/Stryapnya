import { mulberry32, lerpRange } from './rng.js?v=0.2.0';
import { BALANCE } from './balance.js?v=0.2.0';

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/** Зона порции по времени: raw | pale | golden | overdone | burnt. */
export function zoneAt(s, t) {
    const p = s.p;
    if (t < s.ws * p.rawUntil) return 'raw';
    if (t < s.ws) return 'pale';
    if (t <= s.we) return 'golden';
    return t <= s.we + p.overdoneSpan ? 'overdone' : 'burnt';
}

export function createFryer(params = BALANCE.fryer, seed = 1) {
    const r = mulberry32(seed), p = params, half = p.window / 2;
    const center = p.center + (r() * 2 - 1) * p.centerJitter;
    const ws = center - half, we = center + half;
    const clumpAt = [];
    for (const range of p.clumpRanges ?? [p.clump.first, p.clump.second]) {
        const v = lerpRange(range, r()), prev = clumpAt[clumpAt.length - 1];
        clumpAt.push(prev === undefined ? v : clamp(v, prev + p.clump.ttl + 0.05, ws - p.clump.gap));
    }
    const splashAt = Array.from({ length: p.splashCount }, () => lerpRange(p.splashSpan, r())).sort((a, b) => a - b);
    return {
        phase: 'ready', t: 0, seed, p, center, ws, we,
        clumpAt, nextClump: 0, clump: null, missed: 0, shaken: 0, escaped: false,
        splashAt, nextSplash: 0, doneness: 0, zone: 'raw', events: [], result: null,
    };
}

function quality(s, t, auto) {
    const q = s.p.quality, p = s.p;
    if (auto) return q.monolith;
    if (t < s.ws) return q.edge * Math.pow(Math.max(0, t) / s.ws, 1.5);
    if (t <= s.we) return 1 - (1 - q.edge) * Math.abs(t - s.center) / (p.window / 2);
    const over = t - s.we;
    if (over <= p.overdoneSpan) return q.edge - (q.edge - q.overdoneEnd) * over / p.overdoneSpan;
    const k = (over - p.overdoneSpan) / (p.autoLiftAfter - p.overdoneSpan);
    return q.burntMax * (1 - 0.7 * clamp(k, 0, 1));
}

function finish(s, t, auto, extra = {}) {
    const zone = auto ? 'monolith' : zoneAt(s, t);
    const outcome = zone === 'raw' ? 'pale' : zone;
    const missed = s.missed + (s.clump ? 1 : 0);
    const labels = [outcome];
    if (missed) labels.push('clumped');
    if (s.escaped) labels.push('escaped');
    const q = clamp(quality(s, t, auto) - s.p.clump.penalty * missed, 0, 1);
    const result = {
        outcome, quality: q, labels, critical: outcome === 'burnt' || outcome === 'monolith',
        liftTime: t, auto, missed, escaped: s.escaped,
    };
    return {
        ...s, ...extra, phase: 'done', t, clump: null, missed, zone: outcome,
        doneness: clamp(t / s.p.tMax, 0, 1), result,
        events: [...(extra.events || []), { type: 'lifted', auto }],
    };
}

/** Шаг симуляции. dt <= 0 — пауза: состояние не меняется. input: { lower, lift, shake }. */
export function stepFryer(s, dt, input = {}) {
    if (!(dt > 0)) return s;
    if (s.phase === 'done') return s.events.length ? { ...s, events: [] } : s;
    if (s.phase === 'ready') {
        return input.lower ? { ...s, phase: 'frying', events: [{ type: 'splash' }] } : s;
    }
    const p = s.p, ev = [];
    let { clump, nextClump, missed, shaken, nextSplash, escaped } = s;
    if (input.escaped && !escaped) { escaped = true; ev.push({ type: 'escaped' }); }
    if (input.shake && clump) { clump = null; shaken++; ev.push({ type: 'shaken' }); }
    if (input.lift) return finish({ ...s, clump, missed, shaken, escaped }, s.t, false, { events: ev });

    const t = s.t + dt;
    if (clump && t - clump.at >= p.clump.ttl) { missed++; clump = null; ev.push({ type: 'clumpMissed' }); }
    if (!clump && nextClump < s.clumpAt.length && t >= s.clumpAt[nextClump]) {
        clump = { at: s.clumpAt[nextClump++] };
        ev.push({ type: 'clump' });
    }
    while (nextSplash < s.splashAt.length && t >= s.splashAt[nextSplash]) { nextSplash++; ev.push({ type: 'splash' }); }

    const next = { ...s, t, clump, nextClump, missed, shaken, nextSplash, escaped };
    if (t >= s.we + p.autoLiftAfter) return finish(next, t, true, { events: ev });
    return { ...next, doneness: clamp(t / p.tMax, 0, 1), zone: zoneAt(s, t), events: ev };
}
