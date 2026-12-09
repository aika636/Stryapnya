import { isCooked } from '../heat-timing.js?v=0.11.0';
import { TRIFLE_OUTCOMES } from '../../data/portion-frames.js?v=0.11.0';
import { BALANCE } from '../balance.js?v=0.11.0';

const rules = BALANCE.dose;
const outcomes = ['low', 'exact', 'high', 'overflow'];

export const doseTag = (source, outcome) => `dose_${source}_${outcome}`;
export const doseWarning = state => state.amount >= rules.slowAt;

const VESSEL_FRAMES = { mash: 'mix.bowl', cupcakes: 'serve.cupcakes_plate', doughnuts: 'serve.doughnuts_plate',
    cupcake_tin: 'dose.cupcake_tin', pan: 'turn.pan', pot: 'station.pot', glass: 'dose.glass', mug: 'dose.mug', trifle: 'serve.trifle_glass',
    rice_bowl: 'dose.rice_bowl', caesar: 'serve.caesar_bowl', olivier: 'serve.olivier_bowl', pancakes: 'serve.pancakes_plate' };

function create({ source = 'milk', doses = rules.sources[source]?.doses } = {}, seed, inputs = []) {
    if (!Object.hasOwn(rules.sources, source)) throw new Error('[dose] неизвестный продукт для дозирования');
    if (!Number.isInteger(doses) || doses < rules.minDoses || doses > rules.maxDoses) {
        throw new Error('[dose] нужно от одной до трёх доз');
    }
    const { vessel, perSec } = rules.sources[source];
    const heat = ['punch', 'maple', 'donut_glaze', 'buttercream'].includes(source)
        ? ['burnt', 'overdone', 'golden', 'pale'].find(outcome => inputs[0]?.tags.includes(outcome)) : undefined;
    const rice = inputs.some(input => input.id === 'moon_rice');
    const cherry = source === 'caesar_dressing' && inputs.some(input => input.id === 'cherry_tomato.cut');
    const stack = source === 'chocolate' ? trifleStackOutcome(inputs[0]?.tags) : undefined;
    return { source, vessel, perSec, doses, heat, rice, stack, cherry, used: 0, phase: 'dry', amount: 0, fastAmount: 0,
        fast: false, tilt: 0, flow: 0, drip: 0, events: [], result: null };
}

export function trifleStackOutcome(tags) {
    if (tags?.includes('scrambled')) return 'scrambled';
    if (tags?.includes('lumpy')) return 'runny';
    return 'layered';
}

function addAmount(state, added, fast) {
    const amount = Math.min(rules.capacity, state.amount + added);
    return { ...state, amount, fastAmount: state.fastAmount + (fast ? amount - state.amount : 0) };
}

function pour(state, dt, tilt) {
    const rate = state.perSec * tilt;
    const beforeWarning = Math.min(dt, Math.max(0, rules.slowAt - state.amount) / rate);
    const added = rate * (beforeWarning + (dt - beforeWarning) * rules.slowRate);
    const fast = tilt >= rules.fastTilt;
    const next = addAmount(state, added, fast);
    const flow = doseWarning(next) ? rate * rules.slowRate : rate;
    return { ...next, phase: 'pouring', flow, tilt, fast };
}

function drip(state, dt) {
    const remaining = Math.max(0, state.drip - dt);
    // Площадь под убывающей струёй даёт один и тот же остаток при разной частоте кадров.
    const added = state.flow * (state.drip ** 2 - remaining ** 2) / (2 * rules.dripSec);
    const next = addAmount(state, added, state.fast);
    if (remaining > 0) return { ...next, drip: remaining };
    return { ...next, phase: 'dry', drip: 0, tilt: 0, flow: 0, fast: false };
}

function finish(state) {
    const { amount, source } = state;
    let outcome = 'exact';
    if (amount < rules.lowBelow) outcome = 'low';
    else if (amount >= rules.overFrom) outcome = 'overflow';
    else if (amount > rules.exactThrough) outcome = 'high';
    const tags = ['dose', doseTag(source, outcome)];
    if (isCooked(state.heat)) tags.push('cooked');
    if (source === 'maple' && amount > 0) tags.push('maple_poured');
    let trifle = state.stack;
    if (trifle && ['high', 'overflow'].includes(outcome)) trifle = 'drowned';
    if (trifle) tags.push(`cookie_trifle_${trifle}`, trifle);
    if (state.fastAmount > amount * rules.fastShare) tags.push(doseTag(source, 'fast'));
    const heat = source === 'buttercream' && state.heat === 'golden' && outcome !== 'exact'
        ? 'crooked_cream' : state.heat;
    // Оценка блюда проверяет состояние, которое записал завершающий шаг.
    if (['donut_glaze', 'buttercream'].includes(source) && heat) tags.push(heat);
    const prepared = trifle ?? heat;
    const labels = prepared ? [prepared, outcome] : [outcome];
    return { ...state, phase: 'done', tilt: 0, flow: 0, drip: 0,
        result: { outcome: prepared ?? outcome, amount, quality: rules.quality[outcome], labels, tags, critical: false } };
}

function step(state, dt, input = {}) {
    if (!(dt > 0) || !Number.isFinite(dt) || state.phase === 'done') return state;
    if (input.cancel) {
        return state.phase === 'pouring' ? { ...state, phase: 'dry', tilt: 0, flow: 0, fast: false } : state;
    }
    if (state.phase === 'pouring' && (input.release || input.done)) {
        const released = { ...state, phase: 'dripping', used: state.used + 1, drip: rules.dripSec };
        return step(released, dt, input);
    }
    if (state.phase === 'dripping') {
        const next = drip(state, input.done ? state.drip : dt);
        return (input.done || next.used === next.doses && !next.drip) ? finish(next) : next;
    }
    if (input.done) return finish(state);
    if (input.release) return state;
    const tilt = Number.isFinite(input.tilt) ? Math.min(1, Math.max(0, input.tilt)) : 0;
    if (tilt > 0) return pour(state, dt, tilt);
    // Можно выпрямить ёмкость, не заканчивая дозу и не отпуская её.
    return state.tilt ? { ...state, tilt: 0, flow: 0 } : state;
}

export const dose = {
    id: 'dose', params: ['source', 'doses'], events: [],
    zoneFor: params => ['batter', 'pancake_batter', 'semolina'].includes(params?.source) ? 'heat' : 'table',
    estimateSec: state => rules.capacity / (state.perSec * rules.buttonTilt * rules.slowRate)
        + state.doses * (rules.dripSec + BALANCE.recipe.actionSec),
    framesFor(state, step) {
        const frames = [`dose.${state.source}`, VESSEL_FRAMES[state.vessel]];
        if (step?.inputs?.includes('moon_rice')) frames.push('dose.moon_rice');
        if (state.vessel === 'pancakes') {
            for (const outcome of ['pale', 'golden', 'overdone', 'burnt']) frames.push(`plated.pancakes.${outcome}`);
        }
        if (state.vessel === 'caesar') frames.push('dose.caesar.greens', 'dose.caesar.greens.cherry_tomato');
        if (state.vessel === 'olivier') frames.push('dose.olivier.diced', 'dose.olivier.peas');
        if (state.vessel === 'trifle') {
            for (const outcome of TRIFLE_OUTCOMES) frames.push(`trifle.stack.${outcome}`, `cookie_trifle.poured.${outcome}`);
        }
        return frames;
    },
    outcomes, create, step,
    isDone: state => state.phase === 'done',
    result(state) {
        if (!state.result) throw new Error('[dose] результат недоступен до конца шага');
        return state.result;
    },
};
