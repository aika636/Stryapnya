import { OKROSHKA_TEXTURES, SOUP_LEVELS, thirteenDoses } from '../../data/party-thirteen-art.js?v=0.13.2';
import { NEW_YEAR_DOSE } from '../../data/new-year-art.js?v=0.13.2';
import { isCooked } from '../heat-timing.js?v=0.13.2';
import { TRIFLE_OUTCOMES } from '../../data/portion-frames.js?v=0.13.2';
import { BALANCE } from '../balance.js?v=0.13.2';

const rules = BALANCE.dose;
const outcomes = ['low', 'exact', 'high', 'overflow'];
export const MULLED_SCOOP_SEC = 0.36;

export const doseTag = (source, outcome) => `dose_${source}_${outcome}`;
export const doseWarning = state => state.amount >= rules.slowAt;

export const RAMEN_FULL_LEVEL = 6;
const RAMEN_OVERFLOW_LEVEL = 8;

export function ramenLevel(amount) {
    if (amount >= rules.overFrom) return RAMEN_OVERFLOW_LEVEL;
    if (amount > rules.exactThrough) return RAMEN_FULL_LEVEL + 1;
    if (amount >= rules.lowBelow) return RAMEN_FULL_LEVEL;
    return Math.min(RAMEN_FULL_LEVEL - 1, Math.ceil(amount * RAMEN_FULL_LEVEL));
}


const VESSEL_FRAMES = { mash: 'mix.bowl', cupcakes: 'serve.cupcakes_plate', doughnuts: 'serve.doughnuts_plate',
    cupcake_tin: 'dose.cupcake_tin', pan: 'turn.pan', pot: 'station.pot', glass: 'dose.glass', mug: 'dose.mug', trifle: 'serve.trifle_glass',
    fondant_form: 'fondant.form.empty', latte_cup: 'latte.cup.espresso',
    wok: 'wok.pan', ramen: 'ramen.level.0', rice_bowl: 'dose.rice_bowl', tiramisu: 'tiramisu.dip.dry', caesar: 'serve.caesar_bowl', olivier: 'serve.olivier_bowl', pancakes: 'serve.pancakes_plate' };

function latteFault(coffee, foam) {
    if (!coffee || !foam) return null;
    if (['burnt', 'overdone', 'monolith'].includes(coffee.outcome)) return 'bitter_coffee';
    const tags = foam.tags ?? [];
    if (['burnt', 'overdone', 'monolith'].some(heat => tags.includes(`latte_milk_${heat}`))) return 'scalded_milk';
    if (coffee.outcome === 'pale') return 'weak_coffee';
    if (tags.includes('latte_milk_pale')) return 'cold_milk';
    return foam.outcome === 'smooth' ? null : 'coarse_foam';
}

function create({ source = 'milk', doses = rules.sources[source]?.doses } = {}, seed, inputs = []) {
    if (!Object.hasOwn(rules.sources, source)) throw new Error('[dose] неизвестный продукт для дозирования');
    if (!Number.isInteger(doses) || doses < rules.minDoses || doses > rules.maxDoses) {
        throw new Error('[dose] нужно от одной до трёх доз');
    }
    const { vessel, perSec } = rules.sources[source];
    const heat = ['soy_sauce', 'punch', 'maple', 'donut_glaze', 'buttercream'].includes(source)
        ? ['burnt', 'overdone', 'golden', 'pale'].find(outcome => inputs[0]?.tags.includes(outcome)) : undefined;
    const shawarma = source === 'mayonnaise' && inputs.some(input => input.id === 'lavash');
    const fillingTags = shawarma ? inputs.flatMap(input => input.tags) : undefined;
    const scorchedMilk = source === 'semolina' && inputs[0]?.tags.some(tag => tag === 'burnt' || tag === 'monolith');
    const scorchedPotato = source === 'mash_milk' && inputs[0]?.tags.some(tag => tag === 'burnt' || tag === 'monolith');
    const rice = inputs.some(input => input.id === 'moon_rice');
    const cherry = source === 'caesar_dressing' && inputs.some(input => input.id === 'cherry_tomato.cut');
    const stack = source === 'chocolate' ? trifleStackOutcome(inputs[0]?.tags) : undefined;
    const noodleStage = source === 'ramen_broth'
        ? ['burnt', 'overdone', 'golden', 'pale'].find(stage => inputs[0]?.tags.includes(stage)) : undefined;
    const mulledHeat = source === 'mulled_ladle' ? inputs[0]?.outcome : null;
    const fault = source === 'latte_milk' ? latteFault(...inputs) : null;
    return { source, vessel, perSec, doses,
        ...(thirteenDoses.includes(source) && { thirteenTags: inputs[0]?.tags ?? [] }), ...(source === 'mulled_ladle' && { mulledHeat, scoop: 0 }), fillingTags, heat, rice, ...(scorchedPotato && { scorchedPotato }), noodleStage, stack, cherry, ...(stack && { trifleLayers: inputs[0]?.trifleLayers }), ...(fault && { latteFault: fault }),
        ...(scorchedMilk && { scorchedMilk }),
        used: 0, phase: 'dry', amount: 0, fastAmount: 0,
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
    return { ...next, phase: 'dry', drip: 0, tilt: 0, flow: 0, fast: false,
        ...(state.source === 'mulled_ladle' && { scoop: 0 }) };
}

function finish(state) {
    const { amount, source } = state;
    let outcome = 'exact';
    if (amount < rules.lowBelow) outcome = 'low';
    else if (amount >= rules.overFrom) outcome = 'overflow';
    else if (amount > rules.exactThrough) outcome = 'high';
    const tags = ['dose'];
    if (state.mulledHeat === 'golden' && outcome === 'exact') tags.push('mulled_ready');
    if (!state.latteFault || outcome !== 'exact') tags.push(doseTag(source, outcome));
    if (isCooked(state.heat)) tags.push('cooked');
    if (source === 'milkshake' && outcome === 'low') tags.push(`shake_fill_${Math.round(amount * 100)}`);
    if (source === 'ramen_broth') tags.push(`broth_level_${ramenLevel(amount)}`);
    if (source === 'maple' && amount > 0) tags.push('maple_poured');
    let trifle = state.stack;
    if (trifle && ['high', 'overflow'].includes(outcome)) trifle = 'drowned';
    if (trifle) tags.push(`cookie_trifle_${trifle}`, trifle);
    if (state.fastAmount > amount * rules.fastShare) tags.push(doseTag(source, 'fast'));
    const heat = source === 'buttercream' && state.heat === 'golden' && outcome !== 'exact'
        ? 'crooked_cream' : state.heat;
    // Оценка блюда проверяет состояние, которое записал завершающий шаг.
    if (['soy_sauce', 'donut_glaze', 'buttercream'].includes(source) && heat) tags.push(heat);
    const prepared = trifle ?? heat ?? state.latteFault;
    const labels = prepared ? [prepared, outcome] : [outcome];
    if (state.latteFault) tags.push(state.latteFault);
    return { ...state, phase: 'done', tilt: 0, flow: 0, drip: 0,
        result: { outcome: prepared ?? outcome, amount, quality: rules.quality[outcome], labels, tags, critical: false } };
}

function step(state, dt, input = {}) {
    if (!(dt > 0) || !Number.isFinite(dt) || state.phase === 'done') return state;
    if (input.cancel) {
        if (state.phase !== 'pouring' && !state.scoop) return state;
        return { ...state, phase: 'dry', tilt: 0, flow: 0, fast: false,
            ...(state.source === 'mulled_ladle' && { scoop: 0 }) };
    }
    if (state.phase === 'pouring' && (input.release || input.done)) {
        const released = { ...state, phase: 'dripping', used: state.used + 1, drip: rules.dripSec, releasedAmount: state.amount };
        return step(released, dt, input);
    }
    if (state.phase === 'dripping') {
        const next = drip(state, input.done ? state.drip : dt);
        return (input.done || next.used === next.doses && !next.drip) ? finish(next) : next;
    }
    if (input.done) return finish(state);
    if (input.release) return state.scoop ? { ...state, scoop: 0 } : state;
    const tilt = Number.isFinite(input.tilt) ? Math.min(1, Math.max(0, input.tilt)) : 0;
    if (tilt > 0 && state.scoop < MULLED_SCOOP_SEC) {
        const scooping = Math.min(dt, MULLED_SCOOP_SEC - state.scoop);
        const lifted = { ...state, scoop: state.scoop + scooping };
        return dt > scooping ? pour(lifted, dt - scooping, tilt) : lifted;
    }
    if (tilt > 0) return pour(state, dt, tilt);
    // Можно выпрямить ёмкость, не заканчивая дозу и не отпуская её.
    return state.tilt ? { ...state, tilt: 0, flow: 0 } : state;
}

export const dose = {
    id: 'dose', params: ['source', 'doses'], events: [],
    zoneFor: params => ['batter', 'pancake_batter', 'semolina'].includes(params?.source) ? 'heat' : 'table',
    estimateSec: state => rules.capacity / (state.perSec * rules.buttonTilt * rules.slowRate)
        + state.doses * (rules.dripSec + BALANCE.recipe.actionSec + (state.source === 'mulled_ladle' ? MULLED_SCOOP_SEC : 0)),
    framesFor(state, step) {
        if (thirteenDoses.includes(state.source)) {
            const key = state.source === 'kvass' ? 'kvass' : 'kefir';
            return [`thirteen.raw.${state.source}`, ...SOUP_LEVELS.map(frame => `thirteen.${frame}`),
                ...OKROSHKA_TEXTURES.flatMap(stage => [`thirteen.okroshka.dry.${stage}.7`,
                    `thirteen.okroshka.${key}_low.${stage}`, `thirteen.okroshka.${key}.${stage}`])];
        }
        if (NEW_YEAR_DOSE[state.source]) return NEW_YEAR_DOSE[state.source];
        if (state.source === 'waffle_batter') {
            return ['dose.cupcake_batter', 'iron.base', 'iron.open', 'iron.pool', 'iron.batter', 'iron.spill'];
        }
        if (state.source === 'fondant_batter') {
            return ['dose.fondant_batter', 'dose.fondant_batter.tilt', 'fondant.form.empty', 'fondant.form.low', 'oven.fondant.raw'];
        }
        if (state.source === 'latte_milk') {
            return ['dose.latte_milk', 'dose.latte_milk.tilt', 'latte.cup.espresso', 'latte.cup.blended', 'latte.cup.full'];
        }
        if (state.source === 'milkshake') return ['dose.milkshake', 'milkshake.empty', 'milkshake.plain'];
        const source = state.source === 'sugar' ? 'big.powdered_sugar' : `dose.${state.source}`;
        const frames = [source, VESSEL_FRAMES[state.vessel]];
        if (state.vessel === 'mug') {
            for (const stage of ['pale', 'golden', 'overdone', 'burnt']) {
                frames.push(`dose.mug.punch.${stage}`, `dose.mug.garnish.${stage}`);
            }
        }
        if (state.source === 'pancake_batter') frames.push('turn.pancakes.raw');
        if (state.source === 'mash_milk') frames.push('mash_potato.scorched');
        if (step?.inputs?.includes('moon_rice')) frames.push('dose.moon_rice');
        if (state.vessel === 'pancakes') {
            for (const outcome of ['pale', 'golden', 'overdone', 'burnt']) frames.push(`plated.pancakes.${outcome}`);
        }
        if (state.vessel === 'caesar') frames.push('dose.caesar.greens', 'dose.caesar.greens.cherry_tomato');
        if (step?.inputs?.includes('lavash')) {
            return ['dose.mayonnaise', 'shape.shawarma.0', 'shawarma.open.pale', 'shawarma.open.burnt', 'shawarma.open.overdone'];
        }
        if (state.vessel === 'olivier') {
            frames.push('dose.olivier.diced', 'dose.olivier.peas', 'dose.olivier.pea');
            for (const size of ['small', 'medium', 'large']) frames.push(`dose.olivier.mayo.${size}`);
        }
        if (state.vessel === 'tiramisu') frames.push('tiramisu.dip.soaked', 'tiramisu.dip.soggy');
        if (state.vessel === 'ramen') {
            for (let level = 1; level <= RAMEN_OVERFLOW_LEVEL; level++) frames.push(`ramen.level.${level}`);
            for (const stage of ['pale', 'golden', 'overdone', 'burnt']) frames.push(`ramen.strands.${stage}`);
        }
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
