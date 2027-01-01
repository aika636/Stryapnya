import { ELEVEN_TURN, meatballPanFrame, meatballsBroken } from '../../data/party-eleven-art.js?v=0.13.0';
import { BALANCE } from '../balance.js?v=0.13.0';
import { lerpRange, mulberry32 } from '../rng.js?v=0.13.0';
import { isCooked } from '../heat-timing.js?v=0.13.0';
import { doseTag } from './dose.js?v=0.13.0';
import { pocketSeamOpen } from './shape.js?v=0.13.0';

const rules = BALANCE.turn;
const severity = ['golden', 'overdone', 'pale', 'burnt'];
const lerp = (from, to, fraction) => from + (to - from) * fraction;

export const lastPanSide = state => state.side === state.windows.length - 1;
export const panHasSparks = state => Number.isFinite(state.sparkAge) && state.sparkAge < rules.sparkSec;

function create({ vessel = 'pan', product, turns, sideTargetSec, windowSec, crack = false, events = [] }, seed = 1, inputs = []) {
    if (vessel !== 'pan') throw new Error('[turn] для переворота нужна сковорода');
    if (!Number.isInteger(turns) || turns < 0 || turns > BALANCE.recipe.maxPanTurns || !Array.isArray(sideTargetSec) || sideTargetSec.length !== turns + 1 ||
        !Number.isFinite(windowSec) || windowSec <= 0 || windowSec > BALANCE.recipe.maxHeatWindowSec ||
        sideTargetSec.some(target => !Number.isFinite(target) || target <= windowSec / 2 + rules.targetJitterSec || target > BALANCE.recipe.maxPanSideSec)) {
        throw new Error('[turn] неверное время сторон или число переворотов');
    }
    if (typeof crack !== 'boolean' || crack && turns !== 0 || !Array.isArray(events) ||
        events.length > 1 || events.some(event => event?.type !== 'sparks' ||
            !(event.atProgress > 0 && event.atProgress < 1) || !Number.isFinite(event.atProgress))) {
        throw new Error('[turn] неверные параметры разбивания яйца или искр');
    }
    const random = mulberry32(seed);
    const windows = sideTargetSec.map(target => {
        const center = target + lerpRange([-rules.targetJitterSec, rules.targetJitterSec], random());
        return { center, start: center - windowSec / 2, end: center + windowSec / 2 };
    });
    const sparkAt = events.length ? events[0].atProgress * windows[0].center : null;
    return { product, windows, side: 0, elapsed: 0, held: false, sides: [], flight: null, tossed: false,
        phase: crack ? 'ready' : 'frying', events: [], result: null, sparkAt, sparkAge: null,
        splitSeam: product === 'gnome_pockets' ? inputs.some(input => pocketSeamOpen(input.tags))
            : product === 'chebureki' && inputs.some(input => input.tags.includes('overpressed')),
        brokenMeatballs: product === 'meatballs' && meatballsBroken(inputs[0]?.tags ?? []),
        batterTags: ['blini', 'pancakes'].includes(product) ? inputs.flatMap(input => input.tags) : null };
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

export function panBatterThickness(state) {
    const tags = state.batterTags;
    const source = state.product === 'pancakes' ? 'pancake_batter' : 'batter';
    if (tags?.includes(doseTag(source, 'low'))) return 'thin';
    if (tags?.includes(doseTag(source, 'high')) || tags?.includes(doseTag(source, 'overflow'))) return 'thick';
    return 'regular';
}

export const bliniThickness = panBatterThickness;

export function pancakeBubbles(state) {
    return state.product === 'pancakes' && state.side === 0 && !state.flight &&
        state.elapsed >= state.windows[0].start - BALANCE.pancakes.bubbleLeadSec &&
        state.elapsed <= state.windows[0].end;
}

function pancakeOutcome(state, worst) {
    if (worst !== 'golden') return worst === 'overdone' ? 'burnt' : worst;
    if (panBatterThickness(state) !== 'regular' || state.batterTags.includes('lumpy')) return 'overdone';
    return 'golden';
}

function bliniOutcome(state, sides) {
    if (sides.some(side => side.outcome === 'overdone' || side.outcome === 'burnt')) return 'burnt';
    const thickness = bliniThickness(state);
    if (thickness === 'thin' || state.batterTags.includes('lumpy') || sides.some(side => side.outcome === 'pale')) return 'pale';
    return thickness === 'thick' ? 'overdone' : 'golden';
}

function remove(state, sideResult, auto) {
    const sides = [...state.sides, { ...sideResult, elapsed: state.elapsed }];
    const worst = sides.reduce((worst, side) => severity.indexOf(side.outcome) > severity.indexOf(worst.outcome) ? side : worst);
    const pancakes = state.product === 'pancakes';
    let outcome = worst.outcome;
    if (pancakes) outcome = pancakeOutcome(state, outcome);
    else if (state.batterTags) outcome = bliniOutcome(state, sides);
    else if (state.product === 'patty' && outcome === 'golden' &&
        sides.every((side, index) => side.elapsed <= state.windows[index].start + BALANCE.burger.juicyWindowSec)) outcome = 'pale';
    if (state.product === 'cutlet' && auto) outcome = 'burnt';
    const qualityCap = pancakes && outcome === 'overdone' ? BALANCE.pancakes.rubberyQuality : 1;
    const quality = Math.min(qualityCap, ...sides.map(side => side.quality));
    const rawCenter = ['meat', 'cutlet', 'chebureki', 'shashlik', 'tacos', 'steak', 'meatballs'].includes(state.product) && sides.some(side => side.outcome === 'pale');
    const labels = [outcome];
    if (auto) labels.push('auto_remove');
    if (state.tossed) labels.push('tossed');
    if (Number.isFinite(state.sparkAge)) labels.push('sparks');
    const tags = [...labels];
    if (rawCenter) tags.push('raw_center');
    if (['shawarma_chicken', 'caesar_chicken', 'caesar_shrimp', 'croutons', 'pilaf_zirvak', 'taco_shells'].includes(state.product)) tags.push(`${state.product}_${outcome}`);
    if (state.product === 'bacon') tags.push(`bacon_${outcome}`);
    if (state.batterTags) tags.push(`${state.product}_${outcome}`);
    if (outcome !== 'burnt' && (isCooked(worst.outcome) || state.product === 'patty' && outcome === 'pale')) tags.push('cooked');
    return { ...state, phase: 'done', held: false, sides, events: [{ type: 'remove' }],
        result: { outcome, quality, labels, tags, critical: rawCenter || outcome === 'burnt', auto, tossed: state.tossed } };
}

function step(state, dt, input = {}) {
    if (!(dt > 0) || state.phase === 'done') return state;
    if (state.phase === 'ready') {
        return input.crack ? { ...state, phase: 'frying', events: [{ type: 'crack' }] } : state;
    }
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
            sides: [...state.sides, { ...panSideResult(state), elapsed: state.elapsed }], flight: { age: 0, tossed }, tossed: state.tossed || tossed,
            events: [{ type: 'flip' }] };
    }
    const held = input.hold ?? state.held;
    const limit = state.windows[state.side].end + rules.autoRemoveSec;
    const elapsed = Math.min(limit, state.elapsed + dt * (held ? rules.heldHeatRate : 1));
    const spark = state.sparkAt !== null && state.sparkAge === null && elapsed >= state.sparkAt;
    let sparkAge = state.sparkAge;
    if (spark) sparkAge = 0;
    else if (sparkAge !== null && sparkAge < rules.sparkSec) sparkAge += dt;
    const next = { ...state, elapsed, held, sparkAge, events: spark ? [{ type: 'sparks' }] : [] };
    if (elapsed >= limit) return remove(next, panSideResult(next), true);
    return next;
}

export const turn = {
    params: ['vessel', 'product', 'turns', 'sideTargetSec', 'windowSec', 'crack', 'events'],
    zone: 'heat',
    estimateSec: (state, params) => params.sideTargetSec.reduce((sum, target) => sum + target + rules.targetJitterSec, 0)
        + (state.windows.length - 1) * rules.flightSec + (params.crack ? 2 : 1) * BALANCE.recipe.actionSec,
    framesFor: ({ product, windows, phase }) => {
        if (product === 'wok') return ['wok.pan', ...severity.map(stage => `turn.wok.${stage}`)];
        if (ELEVEN_TURN.includes(product)) {
            return ['turn.pan', 'turn.pan.tilt', ...['raw', ...severity].map(stage => `turn.${product}.${stage}`),
                ...(product === 'meatballs' ? ['pale', 'golden', 'burnt'].map(stage => meatballPanFrame(stage, true)) : [])];
        }
        const special = ['pancakes', 'patty', 'cutlet', 'bacon', 'shawarma_chicken', 'caesar_chicken', 'caesar_shrimp', 'tacos', 'steak', 'taco_shells', 'steak_vegetables',
            'fried_potatoes', 'chebureki', 'gnome_pockets', 'shashlik', 'pilaf_zirvak', 'plain_toast'];
        const poses = windows.length > 1 && !special.includes(product) ? ['edge.0', 'edge.1', 'bite'] : [];
        if (product === 'steak') poses.push('edge.0', 'edge.1');
        if (product === 'meat') poses.push('puck');
        if (['chebureki', 'gnome_pockets'].includes(product)) poses.push(...['raw', ...severity].map(stage => `split.${stage}`));
        if (product === 'pancakes') poses.push('bubbles');
        if (product === 'blini') poses.push('thin.raw', 'thin.golden', 'thick.raw', 'thick.golden');
        const vessel = product === 'shashlik' ? ['station.mangal', 'station.mangal.front'] : ['turn.pan', 'turn.pan.tilt'];
        const frames = [...vessel, ...['raw', ...severity, ...poses].map(pose => `turn.${product}.${pose}`)];
        if (['steak', 'tacos', 'taco_shells', 'steak_vegetables'].includes(product)) frames.push('turn.dinner_pan.front', 'turn.dinner_pan.front.tilt');
        if (phase === 'ready' && product === 'dragon_egg') frames.push('big.dragon_egg', 'turn.dragon_egg.crack');
        else if (phase === 'ready') frames.push('big.egg');
        return frames;
    },
    outcomes: severity,
    id: 'turn', events: ['sparks'], create, step,
    isDone: state => state.phase === 'done',
    result(state) {
        if (!state.result) throw new Error('[turn] результат недоступен до конца шага');
        return state.result;
    },
};
