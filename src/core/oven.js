import { BALANCE } from './balance.js?v=0.11.0';
import { heatQuality, heatWindow, zoneAt } from './heat-timing.js?v=0.11.0';
import { mulberry32 } from './rng.js?v=0.11.0';

export const OVEN_TRAY = {
    rest: { x: 90, y: 168 },
    inside: { x: 90, y: 137 },
    hitX: 58,
    hitY: 23,
};

export function createOven(params, seed) {
    const p = { ...BALANCE.oven, center: params.targetSec ?? BALANCE.oven.center, window: params.windowSec ?? BALANCE.oven.window };
    const window = heatWindow(p, mulberry32(seed)());
    const event = params.events?.[0];
    const rotateAt = event ? window.center * event.atProgress : Infinity;
    const rotateUntil = event ? rotateAt + (window.center - rotateAt) * p.rotateUntilProgress : Infinity;
    return { vessel: 'oven', phase: 'ready', t: 0, doneness: 0, zone: 'raw', p, ...window,
        rotateAt, rotateUntil, rotated: false, sideHeat: [0, 0], events: [], result: null };
}

export function ovenCanRotate(state) {
    return state?.phase === 'frying' && !state.rotated && state.t >= state.rotateAt && state.t <= state.rotateUntil;
}

function advanceCrust(state, time, rotated) {
    const elapsed = time - state.t;
    const unevenTime = Math.max(0, time - Math.max(state.t, state.rotateAt));
    const extra = unevenTime * (state.p.hotSideRate - 1);
    const [left, right] = state.sideHeat;
    return [left + elapsed + (rotated ? 0 : extra), right + elapsed + (rotated ? extra : 0)];
}

function finishOven(state, time, auto, trayMoved = false) {
    const zone = auto ? 'burnt' : zoneAt(state, time);
    let outcome = zone === 'raw' ? 'pale' : zone;
    const missed = Number(time >= state.rotateAt && !state.rotated);
    if (state.cupcakes && outcome === 'golden' && state.collapsedBatter) outcome = 'overdone';
    const cap = state.cupcakes && outcome === 'overdone' ? BALANCE.cupcakes.collapsedQuality : 1;
    const quality = Math.max(0, Math.min(cap, heatQuality(state, time, auto) - missed * state.p.unevenPenalty));
    const labels = missed ? [outcome, 'uneven_crust'] : [outcome];
    if (state.overflow) labels.push('waffles_overflow');
    return { ...state, t: time, phase: 'done', trayMoved, zone: outcome, doneness: Math.min(1, time / state.p.tMax),
        events: [{ type: 'lifted', auto }],
        result: { outcome, labels, quality, critical: outcome === 'burnt', liftTime: time, auto, missed } };
}

export function stepOven(state, dt, input = {}) {
    if (!(dt > 0) || !Number.isFinite(dt) || state.phase === 'done') return state;
    if (state.phase === 'ready') {
        if (!input.lower) return state;
        return { ...state, phase: 'frying', trayMoved: Boolean(input.trayMoved) };
    }
    if (input.lift) return finishOven(state, state.t, false, input.trayMoved);

    const rotated = input.rotate && ovenCanRotate(state);
    const t = Math.min(state.t + dt, state.we + state.p.autoLiftAfter);
    const next = { ...state, t, rotated: state.rotated || Boolean(rotated),
        sideHeat: advanceCrust(state, t, state.rotated || rotated),
        doneness: Math.min(1, t / state.p.tMax), zone: zoneAt(state, t), events: rotated ? [{ type: 'rotated' }] : [] };
    if (t >= state.we + state.p.autoLiftAfter) return finishOven(next, t, true);
    return next;
}
