import { BALANCE } from '../balance.js?v=0.11.0';

const rules = BALANCE.shape;

export const SHAPE_BOARD = { x: 90, y: 163, radiusX: 48, radiusY: 28 };
export const COOKIE_FORMS = ['cookie_round', 'cookie_star', 'cookie_heart'];
export const SHAPE_SIZES = { pirozhok: [33, 17], loaf: [42, 16], pelmeni: [31, 19], syrniki: [26, 19], pizza: [38, 21], sushi_roll: [45, 23],
    cutlet: [30, 18], vareniki: [30, 18], doughnut: [26, 19],
    cookie_round: [22, 16], cookie_star: [23, 18], cookie_heart: [23, 17] };
export const shapeInTarget = depth => depth >= rules.evenMin && depth <= rules.evenMax;

export function pelmeniSeal(depth) {
    if (depth < rules.evenMin) return 'open';
    return depth <= rules.evenMax ? 'sealed' : 'ear';
}

function finishPress(state) {
    const pressure = [...state.pressure, state.depth];
    const next = { ...state, pressure, depth: 0, events: [{ type: 'pressed' }] };
    if (pressure.length < state.presses) return next;
    const pelmeni = ['pelmeni', 'vareniki'].includes(state.form);
    const over = pressure.some(depth => pelmeni ? pelmeniSeal(depth) === 'ear' : depth >= rules.overMin);
    const under = pressure.every(depth => pelmeni ? pelmeniSeal(depth) === 'open' : depth < rules.underMax);
    const even = pressure.every(shapeInTarget);
    let outcome = 'crooked';
    if (over) outcome = 'overpressed';
    else if (under) outcome = 'underpressed';
    else if (even) outcome = 'even';
    const error = pressure.reduce((total, depth) => total + Math.abs(1 - depth), 0) / pressure.length;
    const quality = Math.max(0, Math.min(rules.qualityCap[outcome], 1 - error));
    return { ...next, phase: 'done', result: {
        outcome, labels: [outcome], tags: ['shape', outcome], quality, critical: false,
    } };
}

export const shape = {
    id: 'shape',
    zone: 'table',
    params: ['form', 'presses', 'thickness', 'elasticity'],
    events: [],
    outcomes: ['even', 'crooked', 'overpressed', 'underpressed'],
    framesFor: ({ form }) => {
        if (form === 'vareniki') return ['shape.vareniki.filled', 'shape.vareniki.cherry', 'shape.vareniki.sealed', 'shape.vareniki.open', 'shape.vareniki.ear'];
        if (form === 'doughnut') return ['dough.round', 'shape.doughnut', 'cutter.doughnut'];
        if (form === 'cutlet') return ['cutlet_mince.mixed', 'shape.cutlet'];
        if (form === 'pelmeni') return ['shape.pelmeni.filled', 'shape.pelmeni.sealed', 'shape.pelmeni.open', 'shape.pelmeni.ear'];
        if (COOKIE_FORMS.includes(form)) return ['shortcrust.sheet', `shape.${form}`, `cutter.${form}`];
        if (form === 'sushi_roll') return ['roll.prepared', 'shape.sushi_roll'];
        if (form === 'pizza') return ['pizza.mixed', 'shape.pizza'];
        if (form === 'syrniki') return ['big.curd', 'shape.syrniki'];
        return ['dough.raw', 'dough.round', `shape.${form}`];
    },
    estimateSec: state => state.presses * (1 / state.rate + BALANCE.recipe.actionSec),
    create(params = {}) {
        const { form = 'pirozhok', presses = rules.defaultPresses, thickness = rules.thickness,
            elasticity = rules.elasticity } = params;
        if (!Object.hasOwn(SHAPE_SIZES, form) || !Number.isInteger(presses) || presses < rules.minPresses || presses > rules.maxPresses ||
            !Number.isFinite(thickness) || thickness <= 0 || thickness > 1 ||
            !Number.isFinite(elasticity) || elasticity <= 0 || elasticity > 1) {
            throw new Error('[shape] нужны известная форма, 2–4 нажатия, толщина и упругость в диапазоне (0, 1]');
        }
        const rate = rules.pressPerSec * (1 + rules.thickness - thickness) / elasticity;
        if (!Number.isFinite(rate)) throw new Error('[shape] слишком малая упругость');
        return { phase: 'shaping', form, presses, rate, depth: 0, pressure: [], events: [], result: null };
    },
    step(state, dt, input = {}) {
        if (!(dt > 0) || !Number.isFinite(dt) || state.phase === 'done') return state;
        if (input.cancel) return { ...state, depth: 0, events: [] };
        const travel = Number.isFinite(input.travel) ? Math.max(0, input.travel) : 0;
        const depth = state.depth + (input.hold ? dt * state.rate : 0) + travel * rules.dragPerPx;
        const next = { ...state, depth: Math.min(rules.pressLimit, depth), events: [] };
        return input.release ? finishPress(next) : next;
    },
    isDone: state => state.phase === 'done',
    result(state) {
        if (!state.result) throw new Error('[shape] результат недоступен до конца шага');
        return state.result;
    },
};
