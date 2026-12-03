import { BALANCE } from './balance.js?v=0.10.0';
import { heatWindow, heatQuality, zoneAt } from './heat-timing.js?v=0.10.0';
import { mulberry32 } from './rng.js?v=0.10.0';

export function createPot(params, seed) {
    const p = { ...BALANCE.heat, center: params.targetSec ?? BALANCE.heat.center, window: params.windowSec ?? BALANCE.heat.window };
    const roll = mulberry32(seed);
    return {
        vessel: 'pot', phase: 'ready', t: 0, p, ...heatWindow(p, roll()),
        doneness: 0, zone: 'raw', calmUntil: 0, events: [], result: null, autoOutcome: params.autoOutcome ?? 'monolith',
    };
}

export const potIsCalm = state => state.t < state.calmUntil;
export const potHasFoam = state => state.phase === 'frying' && !potIsCalm(state) && state.t >= state.we - state.p.foamLeadSec;

function finishPot(state, time, auto) {
    const zone = auto ? state.autoOutcome : zoneAt(state, time);
    const outcome = zone === 'raw' ? 'pale' : zone;
    const result = {
        outcome, quality: heatQuality(state, time, auto), labels: [outcome],
        critical: outcome === 'burnt' || auto, liftTime: time, auto, missed: 0, escaped: false,
    };
    return {
        ...state, t: time, phase: 'done', zone: outcome, doneness: Math.min(1, time / state.p.tMax),
        events: [{ type: 'lifted', auto }], result,
    };
}

export function stepPot(state, dt, input = {}) {
    if (!(dt > 0) || state.phase === 'done') return state;
    if (state.phase === 'ready') return input.lower ? { ...state, phase: 'frying' } : state;
    if (input.lift) return finishPot(state, state.t, false);

    const t = state.t + dt;
    if (t >= state.we + state.p.autoLiftAfter) return finishPot(state, t, true);
    return {
        ...state, t, doneness: Math.min(1, t / state.p.tMax), zone: zoneAt(state, t),
        calmUntil: input.stir ? t + state.p.stirCalmSec : state.calmUntil,
        events: input.stir ? [{ type: 'stirred' }] : [],
    };
}
