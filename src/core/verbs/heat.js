import { createFryer, stepFryer } from '../fryer.js?v=0.10.0';
import { BALANCE } from '../balance.js?v=0.10.0';
import { createPot, stepPot } from '../pot.js?v=0.10.0';
import { createOven, stepOven } from '../oven.js?v=0.10.0';
import { isCooked } from '../heat-timing.js?v=0.10.0';
import { COOKIE_FORMS } from './shape.js?v=0.10.0';
import { DISH_OUTCOMES } from '../../data/dish-outcomes.js?v=0.10.0';

const VESSEL_STEPS = { fryer: stepFryer, pot: stepPot, oven: stepOven };
const POT_EVENTS = ['glow', 'float', 'flare', 'skim', 'moon'];
const SKIM_FRAMES = ['skim.island.0', 'skim.island.1', 'skim.island.2', 'skim.spoon',
    'skim.spill', 'skim.spill.fall', 'skim.spill.rise'];

function validateTiming(params, rules) {
    const target = params.targetSec ?? rules.center;
    const window = params.windowSec ?? rules.window;
    if (!Number.isFinite(target) || !Number.isFinite(window) || window <= 0 ||
        window > BALANCE.recipe.maxHeatWindowSec || target + window / 2 + rules.centerJitter > rules.tMax ||
        target <= window / 2 + rules.centerJitter) {
        throw new Error('[heat] неверная ширина или центр окна нагрева');
    }
}

function estimateSec(state) {
    const actions = state.vessel === 'oven' && Number.isFinite(state.rotateAt) ? 3 : 2;
    return state.p.center + state.p.centerJitter + actions * BALANCE.recipe.actionSec;
}

/** params шага → числа фритюра; моменты событий separate — от atProgress·targetSec. */
function toFryerParams(params = {}) {
    const B = BALANCE.fryer;
    validateTiming(params, B);
    const center = params.targetSec ?? B.center;
    const events = params.events ?? [];
    if (events.length > BALANCE.recipe.maxFryerEvents) throw new Error('[heat] слишком много событий фритюра');
    let previousProgress = 0;
    for (const event of events) {
        if (event.type !== 'separate') throw new Error(`[heat] событие «${event.type}» не реализовано`);
        if (!Number.isFinite(event.atProgress) || event.atProgress <= previousProgress || event.atProgress >= 1) {
            throw new Error('[heat] моменты событий должны возрастать в диапазоне (0, 1)');
        }
        previousProgress = event.atProgress;
    }
    const clumpRanges = events.map(event => [event.atProgress * center, event.atProgress * center + B.clump.spread]);
    return { ...B, center, window: params.windowSec ?? B.window, clumpRanges };
}

export const heat = {
    params: ['vessel', 'targetSec', 'windowSec', 'events', 'autoOutcome', 'cloudyAsOutcome'],
    id: 'heat',
    zone: 'heat',
    events: ['separate', 'rotate', ...POT_EVENTS],
    outcomes: ['pale', 'golden', 'overdone', 'burnt', 'monolith'],
    estimateSec,
    framesFor: (state, step) => {
        if (state.vessel === 'oven') {
            const dish = step.output.split('.')[0];
            const family = dish === 'home_bread' ? 'loaf' : 'pirozhok';
            const stages = dish === 'charlotte' || COOKIE_FORMS.includes(dish)
                ? ['raw', 'pale', 'golden', 'overdone', 'burnt'].map(outcome => `oven.${dish}.${outcome}`)
                : [`oven.${family}.raw`, `oven.${family}.golden`];
            return ['bg.oven', 'oven.tray', 'oven.door', 'oven.door.open',
                ...stages,
                ...['pale', 'golden', 'overdone', 'burnt'].map(outcome => `plated.${dish}.${outcome}`)];
        }
        if (state.vessel === 'pot') {
            const product = step.output.split('.')[0];
            const frames = [product === 'compote' ? 'station.compote' : 'station.pot'];
            if (state.flares) frames.push('station.cauldron', 'punch.flare');
            if (state.skim) frames.push(...SKIM_FRAMES);
            if (state.moon) frames.push('pot.moon_rice.crescent', 'pot.moon_rice.waxing');
            if (state.cloudyAsOutcome) frames.push(`pot.${product}.cloudy`, `${step.output}.cloudy`);
            if (DISH_OUTCOMES.pot[product]) {
                for (const zone of ['raw', 'pale', 'golden', 'overdone', 'burnt']) frames.push(`pot.${product}.${zone}`);
            }
            return frames;
        }
        const stages = ['raw', 'pale', 'golden', 'overdone', 'burnt'];
        return ['fryer.body', 'basket.back', 'basket.front', 'fries.basket.monolith',
            ...stages.flatMap(stage => [`fries.basket.${stage}`, `fries.basket.clump.${stage}`])];
    },
    create(params = {}, seed = 1) {
        const vessel = params.vessel ?? 'fryer';
        const events = params.events ?? [];
        if (params.autoOutcome !== undefined && (vessel !== 'pot' || params.autoOutcome !== 'burnt')) {
            throw new Error('[heat] неверный исход автоснятия');
        }
        if (params.cloudyAsOutcome !== undefined && (typeof params.cloudyAsOutcome !== 'boolean' ||
            vessel !== 'pot' || !events.some(event => event?.type === 'skim'))) {
            throw new Error('[heat] исход мутности требует события skim у кастрюли');
        }
        if (vessel === 'fryer') return createFryer(toFryerParams(params), seed);
        if (vessel === 'pot') {
            if (events.length > 1 || events.some(event => !POT_EVENTS.includes(event?.type) || event.atProgress !== undefined)) {
                throw new Error('[heat] кастрюля принимает одно событие glow, float, flare, moon или skim без atProgress');
            }
            validateTiming(params, BALANCE.heat);
            return createPot(params, seed);
        }
        if (vessel === 'oven') {
            validateTiming(params, BALANCE.oven);
            if (events.length > 1 || events.some(event => event?.type !== 'rotate' ||
                !Number.isFinite(event.atProgress) || event.atProgress <= 0 || event.atProgress >= 1)) {
                throw new Error('[heat] духовка принимает одно событие rotate в диапазоне (0, 1)');
            }
            return createOven(params, seed);
        }
        throw new Error(`[heat] неподдерживаемая посуда «${vessel}»`);
    },
    step: (state, dt, input) => VESSEL_STEPS[state.vessel ?? 'fryer'](state, dt, input),
    isDone: state => state.phase === 'done',
    result(state) {
        const r = state.result;
        if (!r) throw new Error('[heat] результат недоступен до конца шага');
        const tags = [r.outcome];
        if (isCooked(r.outcome)) tags.push('cooked');
        if (r.critical) tags.push(state.floats && r.outcome === 'pale' ? 'raw_center' : 'burnt');
        if (r.missed) tags.push(state.vessel === 'oven' ? 'uneven_crust' : 'clumped');
        for (const label of ['cloudy', 'foam_cap']) {
            if (label !== r.outcome && r.labels.includes(label)) tags.push(label);
        }
        return { ...r, tags };
    },
};
