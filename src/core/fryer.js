import { mulberry32, lerpRange } from './rng.js?v=0.12.0';
import { BALANCE } from './balance.js?v=0.12.0';
import { heatWindow, heatQuality, zoneAt } from './heat-timing.js?v=0.12.0';

export { zoneAt } from './heat-timing.js?v=0.12.0';

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export function createFryer(params = BALANCE.fryer, seed = 1) {
    const r = mulberry32(seed), p = params;
    const { center, ws, we } = heatWindow(p, r());
    const clumpAt = [];
    for (const range of p.clumpRanges ?? [p.clump.first, p.clump.second]) {
        const v = lerpRange(range, r()), prev = clumpAt[clumpAt.length - 1];
        clumpAt.push(prev === undefined ? v : clamp(v, prev + p.clump.ttl + 0.05, ws - p.clump.gap));
    }
    const splashAt = Array.from({ length: p.splashCount }, () => lerpRange(p.splashSpan, r())).sort((a, b) => a - b);
    const flipAt = p.flip ? center * p.flip.atProgress : null;
    return {
        flipAt, flipped: false, phase: 'ready', t: 0, seed, p, center, ws, we,
        clumpAt, nextClump: 0, clump: null, missed: 0, shaken: 0, escaped: false,
        splashAt, nextSplash: 0, doneness: 0, zone: 'raw', events: [], result: null,
    };
}

function finish(s, t, auto, extra = {}) {
    const zone = auto ? 'monolith' : zoneAt(s, t);
    let outcome = zone === 'raw' ? 'pale' : zone;
    const doughnuts = s.p.product === 'doughnuts';
    if (doughnuts && outcome === 'monolith') outcome = 'burnt';
    if (doughnuts && outcome === 'golden' && !s.flipped) outcome = 'overdone';
    const missed = s.missed + (s.clump ? 1 : 0);
    const labels = [outcome];
    if (missed) labels.push('clumped');
    if (s.escaped) labels.push('escaped');
    const cap = doughnuts && outcome === 'overdone' ? BALANCE.doughnuts.greasyQuality : 1;
    const q = clamp(heatQuality(s, t, auto) - s.p.clump.penalty * missed, 0, cap);
    const result = {
        outcome, quality: q, labels, critical: outcome === 'burnt' || outcome === 'monolith' || doughnuts && outcome === 'pale',
        liftTime: t, auto, missed, escaped: s.escaped,
    };
    return {
        ...s, ...extra, phase: 'done', t, clump: null, missed, zone: outcome,
        doneness: clamp(t / s.p.tMax, 0, 1), result,
        events: [...(extra.events || []), { type: 'lifted', auto }],
    };
}

export function canFlipDoughnuts(state) {
    return state?.phase === 'frying' && state.flipAt != null && !state.flipped &&
        Math.abs(state.t - state.flipAt) <= BALANCE.doughnuts.flipHalfWindowSec;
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
    const flipped = input.shake && canFlipDoughnuts(s);
    if (flipped) ev.push({ type: 'shaken' });
    if (input.escaped && p.product !== 'doughnuts' && !escaped) { escaped = true; ev.push({ type: 'escaped' }); }
    if (input.shake && clump) { clump = null; shaken++; ev.push({ type: 'shaken' }); }
    if (input.lift) return finish({ ...s, clump, missed, shaken, escaped }, s.t, false, { events: ev });

    const t = s.t + dt;
    if (clump && t - clump.at >= p.clump.ttl) { missed++; clump = null; ev.push({ type: 'clumpMissed' }); }
    if (!clump && nextClump < s.clumpAt.length && t >= s.clumpAt[nextClump]) {
        clump = { at: s.clumpAt[nextClump++] };
        ev.push({ type: 'clump' });
    }
    while (nextSplash < s.splashAt.length && t >= s.splashAt[nextSplash]) { nextSplash++; ev.push({ type: 'splash' }); }

    const next = { ...s, t, flipped: s.flipped || Boolean(flipped), clump, nextClump, missed, shaken, nextSplash, escaped };
    if (t >= s.we + p.autoLiftAfter) return finish(next, t, true, { events: ev });
    return { ...next, doneness: clamp(t / p.tMax, 0, 1), zone: zoneAt(s, t), events: ev };
}
