import { createFryer, stepFryer } from '../fryer.js?v=0.10.0';
import { BALANCE } from '../balance.js?v=0.10.0';
import { createPot, stepPot } from '../pot.js?v=0.10.0';
import { isCooked } from '../heat-timing.js?v=0.10.0';
import { DISH_OUTCOMES } from '../../data/dish-outcomes.js?v=0.10.0';

const EVENTS = ['separate'];

function validateTiming(params, rules) {
    const target = params.targetSec ?? rules.center;
    const window = params.windowSec ?? rules.window;
    if (!Number.isFinite(target) || !Number.isFinite(window) || window <= 0 ||
        window > BALANCE.recipe.maxHeatWindowSec || target + window / 2 + rules.centerJitter > rules.tMax ||
        target <= window / 2 + rules.centerJitter) {
        throw new Error('[heat] неверная ширина или центр окна нагрева');
    }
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
        if (!EVENTS.includes(event.type)) throw new Error(`[heat] событие «${event.type}» не реализовано`);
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
    events: EVENTS,
    outcomes: ['pale', 'golden', 'overdone', 'burnt', 'monolith'],
    estimateSec: state => state.p.center + state.p.centerJitter + 2 * BALANCE.recipe.actionSec,
    framesFor: (state, step) => {
        if (state.vessel === 'pot') {
            const product = step.output.split('.')[0];
            const frames = [product === 'compote' ? 'station.compote' : 'station.pot'];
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
        if (vessel === 'pot' && !params.events?.length) {
            validateTiming(params, BALANCE.heat);
            return createPot(params, seed);
        }
        if (vessel === 'pot') throw new Error('[heat] события для кастрюли не реализованы');
        throw new Error(`[heat] неподдерживаемая посуда «${vessel}»`);
    },
    step: (state, dt, input) => state.vessel === 'pot' ? stepPot(state, dt, input) : stepFryer(state, dt, input),
    isDone: state => state.phase === 'done',
    result(state) {
        const r = state.result;
        if (!r) throw new Error('[heat] результат недоступен до конца шага');
        const tags = [r.outcome];
        if (isCooked(r.outcome)) tags.push('cooked');
        if (r.critical) tags.push('burnt');
        if (r.missed) tags.push('clumped');
        return { ...r, tags };
    },
};
