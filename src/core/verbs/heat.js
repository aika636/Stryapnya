import { createFryer, stepFryer } from '../fryer.js?v=0.10.0';
import { BALANCE } from '../balance.js?v=0.10.0';
import { createPot, stepPot } from '../pot.js?v=0.10.0';
import { createOven, stepOven } from '../oven.js?v=0.10.0';
import { isCooked } from '../heat-timing.js?v=0.10.0';
import { COOKIE_FORMS } from './shape.js?v=0.10.0';
import { DISH_OUTCOMES } from '../../data/dish-outcomes.js?v=0.10.0';

const VESSEL_STEPS = { fryer: stepFryer, pot: stepPot, oven: stepOven };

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
    params: ['vessel', 'targetSec', 'windowSec', 'events', 'autoOutcome'],
    id: 'heat',
    zone: 'heat',
    events: ['separate', 'rotate', 'glow', 'float', 'flare'],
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
            if (DISH_OUTCOMES.pot[product]) {
                for (const zone of ['raw', 'pale', 'golden', 'overdone', 'burnt']) frames.push(`pot.${product}.${zone}`);
            }
            return frames;
        }
        return ['fryer.body', 'basket.up', 'basket.down', 'fries.raw', 'fries.clump'];
    },
    create(params = {}, seed = 1) {
        const vessel = params.vessel ?? 'fryer';
        if (params.autoOutcome !== undefined && (vessel !== 'pot' || params.autoOutcome !== 'burnt')) {
            throw new Error('[heat] неверный исход автоснятия');
        }
        if (vessel === 'fryer') return createFryer(toFryerParams(params), seed);
        if (vessel === 'pot') {
            const events = params.events ?? [];
            if (events.length > 1 || events.some(event => !['glow', 'float', 'flare'].includes(event?.type) || event.atProgress !== undefined)) {
                throw new Error('[heat] кастрюля принимает одно событие glow, float или flare');
            }
            validateTiming(params, BALANCE.heat);
            return createPot(params, seed);
        }
        if (vessel === 'oven') {
            validateTiming(params, BALANCE.oven);
            const events = params.events ?? [];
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
        return { ...r, tags };
    },
};
