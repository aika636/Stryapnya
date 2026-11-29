import { BALANCE } from '../balance.js?v=0.10.0';
import { lerpRange, mulberry32 } from '../rng.js?v=0.10.0';
import { isCooked } from '../heat-timing.js?v=0.10.0';

const rules = BALANCE.turn;
const severity = ['golden', 'overdone', 'pale', 'burnt'];
const lerp = (from, to, fraction) => from + (to - from) * fraction;

export const lastPanSide = state => state.side === state.windows.length - 1;

function create({ vessel = 'pan', product, turns, sideTargetSec, windowSec }, seed = 1) {
    if (vessel !== 'pan') throw new Error('[turn] для переворота нужна сковорода');
    if (!Number.isInteger(turns) || turns < 0 || turns > BALANCE.recipe.maxPanTurns || !Array.isArray(sideTargetSec) || sideTargetSec.length !== turns + 1 ||
        !Number.isFinite(windowSec) || windowSec <= 0 || windowSec > BALANCE.recipe.maxHeatWindowSec ||
        sideTargetSec.some(target => !Number.isFinite(target) || target <= windowSec / 2 + rules.targetJitterSec || target > BALANCE.recipe.maxPanSideSec)) {
        throw new Error('[turn] неверное время сторон или число переворотов');
    }
    const random = mulberry32(seed);
    const windows = sideTargetSec.map(target => {
        const center = target + lerpRange([-rules.targetJitterSec, rules.targetJitterSec], random());
        return { center, start: center - windowSec / 2, end: center + windowSec / 2 };
    });
    return { product, windows, side: 0, elapsed: 0, held: false, sides: [], flight: null, tossed: false,
        phase: 'frying', events: [], result: null };
}

export function panSideResult(state) {
    const { elapsed } = state;
    const { center, start, end } = state.windows[state.side];
    const quality = rules.quality;
    if (elapsed < start) return { outcome: 'pale', quality: lerp(quality.paleMin, quality.paleMax, elapsed / start) };
    if (elapsed <= end) {
        const distance = Math.abs(elapsed - center) / (end - center);
        return { outcome: 'golden', quality: lerp(1, quality.goldenEdge, distance) };
    }
    const late = elapsed - end;
    if (late <= rules.overdoneSec) {
        return { outcome: 'overdone', quality: lerp(quality.goldenEdge, quality.overdoneEnd, late / rules.overdoneSec) };
    }
    return { outcome: 'burnt', quality: quality.burnt };
}

export function panWarning(state) {
    return state.elapsed >= state.windows[state.side].end - rules.warningSec;
}

function remove(state, sideResult, auto) {
    const sides = [...state.sides, sideResult];
    const worst = sides.reduce((worst, side) => severity.indexOf(side.outcome) > severity.indexOf(worst.outcome) ? side : worst);
    const { outcome } = worst;
    const quality = Math.min(...sides.map(side => side.quality));
    const rawCenter = state.product === 'meat' && sides.some(side => side.outcome === 'pale');
    const labels = [outcome];
    if (auto) labels.push('auto_remove');
    if (state.tossed) labels.push('tossed');
    const tags = [...labels];
    if (rawCenter) tags.push('raw_center');
    if (isCooked(outcome)) tags.push('cooked');
    return { ...state, phase: 'done', held: false, sides, events: [{ type: 'remove' }],
        result: { outcome, quality, labels, tags, critical: rawCenter || outcome === 'burnt', auto, tossed: state.tossed } };
}

function step(state, dt, input = {}) {
    if (!(dt > 0) || state.phase === 'done') return state;
    if (state.flight) {
        const age = state.flight.age + dt;
        if (age < rules.flightSec) return { ...state, flight: { ...state.flight, age }, events: [] };
        return step({ ...state, flight: null, events: [] }, age - rules.flightSec, { hold: input.hold });
    }
    if (input.remove && lastPanSide(state)) return remove(state, panSideResult(state), false);
    const strength = input.flick?.strength;
    if (!lastPanSide(state) && (input.flip || strength === 'normal' || strength === 'strong')) {
        const tossed = strength === 'strong';
        return { ...state, side: state.side + 1, elapsed: 0, held: false,
            sides: [...state.sides, panSideResult(state)], flight: { age: 0, tossed }, tossed: state.tossed || tossed,
            events: [{ type: 'flip' }] };
    }
    const held = input.hold ?? state.held;
    const limit = state.windows[state.side].end + rules.autoRemoveSec;
    const elapsed = Math.min(limit, state.elapsed + dt * (held ? rules.heldHeatRate : 1));
    const next = { ...state, elapsed, held, events: [] };
    if (elapsed >= limit) return remove(next, panSideResult(next), true);
    return next;
}

export const turn = {
    params: ['vessel', 'product', 'turns', 'sideTargetSec', 'windowSec'],
    zone: 'heat',
    estimateSec: (state, params) => params.sideTargetSec.reduce((sum, target) => sum + target + rules.targetJitterSec, 0)
        + (state.windows.length - 1) * rules.flightSec + BALANCE.recipe.actionSec,
    framesFor: ({ product, windows }) => {
        const poses = windows.length > 1 ? ['edge.0', 'edge.1', 'bite'] : [];
        if (product === 'meat') poses.push('puck');
        return ['turn.pan', 'turn.pan.tilt', ...['raw', ...severity, ...poses].map(pose => `turn.${product}.${pose}`)];
    },
    outcomes: severity,
    id: 'turn', events: [], create, step,
    isDone: state => state.phase === 'done',
    result(state) {
        if (!state.result) throw new Error('[turn] результат недоступен до конца шага');
        return state.result;
    },
};
