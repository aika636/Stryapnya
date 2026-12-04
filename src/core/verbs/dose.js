import { isCooked } from '../heat-timing.js?v=0.10.0';
import { BALANCE } from '../balance.js?v=0.10.0';

const rules = BALANCE.dose;
const outcomes = ['low', 'exact', 'high', 'overflow'];

export const doseTag = (source, outcome) => `dose_${source}_${outcome}`;
export const doseWarning = state => state.amount >= rules.slowAt;

const VESSEL_FRAMES = { pan: 'turn.pan', pot: 'station.pot', glass: 'dose.glass', mug: 'dose.mug' };

function create({ source = 'milk', doses = rules.sources[source]?.doses } = {}, seed, inputs = []) {
    if (!Object.hasOwn(rules.sources, source)) throw new Error('[dose] неизвестный продукт для дозирования');
    if (!Number.isInteger(doses) || doses < rules.minDoses || doses > rules.maxDoses) {
        throw new Error('[dose] нужно от одной до трёх доз');
    }
    const { vessel, perSec } = rules.sources[source];
    const heat = source === 'punch'
        ? ['burnt', 'overdone', 'golden', 'pale'].find(outcome => inputs[0]?.tags.includes(outcome)) : undefined;
    return { source, vessel, perSec, doses, heat, used: 0, phase: 'dry', amount: 0, fastAmount: 0,
        fast: false, tilt: 0, flow: 0, drip: 0, events: [], result: null };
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
    if (state.fastAmount > amount * rules.fastShare) tags.push(doseTag(source, 'fast'));
    return { ...state, phase: 'done', tilt: 0, flow: 0, drip: 0,
        result: { outcome: state.heat ?? outcome, amount, quality: rules.quality[outcome], labels: state.heat ? [state.heat, outcome] : [outcome], tags, critical: false } };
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
    zoneFor: params => params?.source === 'batter' || params?.source === 'semolina' ? 'heat' : 'table',
    estimateSec: state => rules.capacity / (state.perSec * rules.buttonTilt * rules.slowRate)
        + state.doses * (rules.dripSec + BALANCE.recipe.actionSec),
    framesFor: state => [`dose.${state.source}`, VESSEL_FRAMES[state.vessel]],
    outcomes, create, step,
    isDone: state => state.phase === 'done',
    result(state) {
        if (!state.result) throw new Error('[dose] результат недоступен до конца шага');
        return state.result;
    },
};
