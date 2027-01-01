import { BALANCE } from '../balance.js?v=0.13.0';

import { ELEVEN_SHAPES } from '../../data/party-eleven-art.js?v=0.13.0';
import { NEW_YEAR_SHAPES } from '../../data/new-year-art.js?v=0.13.0';

const rules = BALANCE.shape;
export const SHAPE_MOVE_SEC = .18;

export const SHAPE_BOARD = { x: 90, y: 163, radiusX: 48, radiusY: 28 };
export const COOKIE_FORMS = ['cookie_round', 'cookie_star', 'cookie_heart'];
export const SHAPE_SIZES = { pirozhok: [33, 17], loaf: [42, 16], pelmeni: [31, 19], syrniki: [26, 19], pizza: [38, 21], sushi_roll: [45, 23],
    taco_shells: [43, 24], khachapuri: [53, 28], khinkali: [31, 23],
    shawarma: [48, 25],
    chebureki: [44, 26], gnome_pockets: [36, 21],
    shashlik: [46, 18], cutlet: [30, 18], vareniki: [30, 18], doughnut: [26, 19],
    ...Object.fromEntries(Object.keys(ELEVEN_SHAPES).map(form => [form, [43, 26]])),
    herring_grate: [48, 25], ginger_roll: [48, 25], ginger_stamp: [48, 25], medovik_roll: [48, 25],
    cookie_round: [22, 16], cookie_star: [23, 18], cookie_heart: [23, 17] };
export const shapeInTarget = depth => depth >= rules.evenMin && depth <= rules.evenMax;

export const pocketSeamOpen = tags => tags?.some(tag => tag === 'overpressed' || tag === 'underpressed');

export function pelmeniSeal(depth) {
    if (depth < rules.evenMin) return 'open';
    return depth <= rules.evenMax ? 'sealed' : 'ear';
}

export const KHINKALI_OPEN_TAGS = ['split_khinkali', 'split_khinkali_2', 'split_khinkali_3'];
export const KHINKALI_SEAM_SUFFIXES = ['', '.open', '.open.2', '.open.3'];

export function khinkaliSeamCount(tags = []) {
    return KHINKALI_OPEN_TAGS.findIndex(tag => tags.includes(tag)) + 1;
}

export function khinkaliSeamSuffix(tags) {
    return KHINKALI_SEAM_SUFFIXES[khinkaliSeamCount(tags)];
}

function shawarmaOutcome(tags, fold) {
    for (const stage of ['burnt', 'pale', 'overdone']) {
        if (tags.includes(`shawarma_chicken_${stage}`)) return stage;
    }
    if (fold !== 'even') return fold;
    if (tags.includes('dose_mayonnaise_low')) return 'dry';
    if (tags.includes('dose_mayonnaise_overflow') || tags.includes('dose_mayonnaise_high')) return 'soggy';
    return fold;
}

function finishPress(state) {
    const pressure = [...state.pressure, state.depth];
    const next = { ...state, pressure, depth: 0, pressAge: 0, events: [{ type: 'pressed' }] };
    if (pressure.length < state.presses) return next;
    const pelmeni = ['pelmeni', 'vareniki', 'khinkali'].includes(state.form);
    const over = pressure.some(depth => pelmeni ? pelmeniSeal(depth) === 'ear' : depth >= rules.overMin);
    const under = pressure.every(depth => pelmeni ? pelmeniSeal(depth) === 'open' : depth < rules.underMax);
    const looseEnds = ['khachapuri', 'gnome_pockets'].includes(state.form) && pressure.at(-1) < rules.underMax;
    const even = pressure.every(shapeInTarget);
    let outcome = 'crooked';
    if (over) outcome = 'overpressed';
    else if (under || looseEnds) outcome = 'underpressed';
    else if (even) outcome = 'even';
    const error = pressure.reduce((total, depth) => total + Math.abs(1 - depth), 0) / pressure.length;
    const quality = Math.max(0, Math.min(rules.qualityCap[outcome], 1 - error));
    if (state.form === 'shawarma') {
        outcome = shawarmaOutcome(state.fillingTags, outcome);
        const critical = outcome === 'pale' || outcome === 'burnt';
        const tags = ['shape', outcome, `shawarma_${outcome}`];
        if (!even) tags.push('shawarma_open_seam');
        if (outcome === 'pale') tags.push('raw_center');
        return { ...next, phase: 'done', result: { outcome, labels: [outcome], tags, quality, critical } };
    }
    const tags = ['shape', outcome];
    if (state.form === 'khinkali') {
        const openSeams = pressure.filter(depth => pelmeniSeal(depth) !== 'sealed').length;
        if (openSeams) tags.push(KHINKALI_OPEN_TAGS[Math.min(openSeams, KHINKALI_OPEN_TAGS.length) - 1]);
    }
    return { ...next, phase: 'done', result: { outcome, labels: [outcome], tags, quality, critical: false } };
}

export const shape = {
    id: 'shape',
    zone: 'table',
    params: ['form', 'presses', 'thickness', 'elasticity'],
    events: [],
    outcomes: ['even', 'crooked', 'overpressed', 'underpressed'],
    framesFor: ({ form }) => {
        if (ELEVEN_SHAPES[form]) return ['station.board', ...ELEVEN_SHAPES[form]];
        if (NEW_YEAR_SHAPES[form]) return ['station.board', ...NEW_YEAR_SHAPES[form]];
        if (form === 'taco_shells') return ['shape.taco_shells.dough', 'shape.taco_shells.first', 'shape.taco_shells'];
        if (form === 'khinkali') return ['filled', 'open', 'sealed', 'ear'].map(stage => `shape.khinkali.${stage}`);
        if (form === 'vareniki') return ['shape.vareniki.filled', 'shape.vareniki.cherry', 'shape.vareniki.cherry.flap',
            'shape.vareniki.sealed', 'shape.vareniki.open', 'shape.vareniki.ear'];
        if (form === 'doughnut') return ['dough.round', 'shape.doughnut', 'cutter.doughnut'];
        if (form === 'cutlet') return ['shape.cutlet.raw', 'shape.cutlet'];
        if (form === 'pelmeni') return ['shape.pelmeni.filled', 'shape.pelmeni.sealed', 'shape.pelmeni.open', 'shape.pelmeni.ear'];
        if (COOKIE_FORMS.includes(form)) return ['shortcrust.sheet', `shape.${form}`, `cutter.${form}`];
        if (form === 'khachapuri') return ['pizza.mixed', 'boat.flat', 'boat.empty'];
        if (form === 'shawarma') return ['shape.shawarma.0', 'shape.shawarma.1', 'shape.shawarma.2', 'shape.shawarma.3'];
        if (form === 'gnome_pockets') {
            return ['shape.gnome_pockets.dough', 'shape.gnome_pockets.filled', 'shape.gnome_pockets.roller',
                'shape.gnome_pockets.closed', 'shape.gnome_pockets.sealed', 'shape.gnome_pockets.split'];
        }
        if (form === 'chebureki') {
            return ['shape.chebureki.disk', 'shape.chebureki.roller', 'shape.chebureki.mince', 'shape.chebureki.closed',
                'shape.chebureki.sealed', 'shape.chebureki.split'];
        }
        if (form === 'shashlik') {
            return ['shashlik.cut', 'shape.shashlik.empty', 'shape.shashlik.1', 'shape.shashlik.2', 'shape.shashlik'];
        }
        if (form === 'sushi_roll') return ['serve.roll_mat', 'roll.prepared', 'roll.prepared.salmon', 'shape.sushi_roll'];
        if (form === 'pizza') return ['pizza.mixed', 'shape.pizza', 'pizza.layer.pizza.shaped'];
        if (form === 'syrniki') return ['bowl.fill.curd.12', 'big.curd', 'shape.syrniki'];
        return ['dough.raw', 'dough.round', `shape.${form}`];
    },
    estimateSec: state => state.presses * (1 / state.rate + BALANCE.recipe.actionSec),
    create(params = {}, seed, inputs = []) {
        const { form = 'pirozhok', presses = rules.defaultPresses, thickness = rules.thickness,
            elasticity = rules.elasticity } = params;
        if (!Object.hasOwn(SHAPE_SIZES, form) || !Number.isInteger(presses) || presses < rules.minPresses || presses > rules.maxPresses ||
            !Number.isFinite(thickness) || thickness <= 0 || thickness > 1 ||
            !Number.isFinite(elasticity) || elasticity <= 0 || elasticity > 1) {
            throw new Error('[shape] нужны известная форма, 2–4 нажатия, толщина и упругость в диапазоне (0, 1]');
        }
        const rate = rules.pressPerSec * (1 + rules.thickness - thickness) / elasticity;
        if (!Number.isFinite(rate)) throw new Error('[shape] слишком малая упругость');
        const fillingTags = form === 'shawarma' ? inputs.flatMap(input => input.tags) : undefined;
        return { phase: 'shaping', form, fillingTags, presses, rate, depth: 0, pressure: [], events: [], result: null };
    },
    step(state, dt, input = {}) {
        if (!(dt > 0) || !Number.isFinite(dt) || state.phase === 'done') return state;
        if (input.cancel) return { ...state, depth: 0, events: [] };
        const travel = Number.isFinite(input.travel) ? Math.max(0, input.travel) : 0;
        const depth = state.depth + (input.hold ? dt * state.rate : 0) + travel * rules.dragPerPx;
        const moving = state.pressAge !== undefined && state.pressAge < SHAPE_MOVE_SEC;
        const next = { ...state, depth: Math.min(rules.pressLimit, depth), events: [],
            ...(moving && { pressAge: state.pressAge + dt }) };
        return input.release ? finishPress(next) : next;
    },
    isDone: state => state.phase === 'done',
    result(state) {
        if (!state.result) throw new Error('[shape] результат недоступен до конца шага');
        return state.result;
    },
};
