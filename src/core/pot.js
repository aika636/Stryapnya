import { BALANCE } from './balance.js?v=0.10.0';
import { heatWindow, heatQuality, zoneAt } from './heat-timing.js?v=0.10.0';
import { mulberry32 } from './rng.js?v=0.10.0';

export function createPot(params, seed) {
    const p = { ...BALANCE.heat, center: params.targetSec ?? BALANCE.heat.center, window: params.windowSec ?? BALANCE.heat.window };
    const roll = mulberry32(seed);
    return {
        vessel: 'pot', phase: 'ready', t: 0, p, ...heatWindow(p, roll()),
        doneness: 0, zone: 'raw', calmUntil: 0, events: [], result: null, autoOutcome: params.autoOutcome ?? 'monolith',
        glows: params.events?.some(event => event.type === 'glow') ?? false,
        flares: params.events?.some(event => event.type === 'flare') ?? false,
        floats: params.events?.some(event => event.type === 'float') ?? false,
    };
}

export const potIsCalm = state => state.t < state.calmUntil;
export const potHasFoam = state => state.phase === 'frying' && !state.glows && !state.floats && !state.flares && !potIsCalm(state) && state.t >= state.we - state.p.foamLeadSec;

export function potFlame(state) {
    if (!state.flares || state.phase !== 'frying' || state.t < state.ws) return 0;
    if (state.zone === 'burnt') return 1;
    return Math.max(0, 1 - (state.t - state.ws) / BALANCE.dragonPunch.flareSec);
}

export function potGlow(state) {
    if (!state.glows || state.zone === 'burnt') return 0;
    const rise = (state.t - state.ws) / state.p.glowLeadSec + 1;
    const fade = 1 - (state.t - state.we) / state.p.overdoneSpan;
    return Math.max(0, Math.min(1, rise, fade));
}

export function potRise(state) {
    const remaining = (state.ws - state.t) / BALANCE.pelmeni.riseSec;
    return Math.max(0, Math.min(1, 1 - remaining));
}

function finishPot(state, time, auto) {
    const zone = auto ? state.autoOutcome : zoneAt(state, time);
    const outcome = zone === 'raw' ? 'pale' : zone;
    const result = {
        outcome, quality: heatQuality(state, time, auto), labels: [outcome],
        critical: outcome === 'burnt' || auto || (state.floats && outcome === 'pale'), liftTime: time, auto, missed: 0, escaped: false,
    };
    return {
        ...state, t: time, phase: 'done', zone: outcome, doneness: Math.min(1, time / state.p.tMax),
        events: [{ type: 'lifted', auto }], result,
    };
}

export function stepPot(state, dt, input = {}) {
    if (!(dt > 0) || !Number.isFinite(dt) || state.phase === 'done') return state;
    if (state.phase === 'ready') return input.lower ? { ...state, phase: 'frying' } : state;
    if (input.lift) return finishPot(state, state.t, false);

    const t = state.t + dt;
    const autoLiftAt = state.we + state.p.autoLiftAfter;
    if (t >= autoLiftAt) return finishPot(state, autoLiftAt, true);
    const events = input.stir ? [{ type: 'stirred' }] : [];
    if (state.t < state.ws && t >= state.ws) {
        if (state.glows) events.push({ type: 'glow' });
        if (state.floats) events.push({ type: 'float' });
        if (state.flares) events.push({ type: 'flare' });
    }
    return {
        ...state, t, doneness: Math.min(1, t / state.p.tMax), zone: zoneAt(state, t),
        calmUntil: input.stir ? t + state.p.stirCalmSec : state.calmUntil,
        events,
    };
}
