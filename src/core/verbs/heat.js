import { createFryer, stepFryer } from '../fryer.js?v=0.7.0';
import { BALANCE } from '../balance.js?v=0.7.0';
import { createPot, stepPot } from '../pot.js?v=0.7.0';

const KNOWN_EVENTS = ['separate', 'skim', 'rotate'];
const IMPLEMENTED = ['separate'];

/** params шага → числа фритюра; моменты событий separate — от atProgress·targetSec. */
function toFryerParams(params = {}) {
    const B = BALANCE.fryer;
    const center = params.targetSec ?? B.center;
    const events = params.events ?? [];
    for (const e of events) {
        if (!IMPLEMENTED.includes(e.type)) throw new Error(`[heat] событие «${e.type}» не реализовано`);
    }
    const clumpRanges = events.map(e => [e.atProgress * center, e.atProgress * center + B.clump.spread]);
    return { ...B, center, window: params.windowSec ?? B.window, clumpRanges };
}

export const heat = {
    id: 'heat',
    events: KNOWN_EVENTS,
    create(params = {}, seed = 1) {
        const vessel = params.vessel ?? 'fryer';
        if (vessel === 'fryer') return createFryer(toFryerParams(params), seed);
        if (vessel === 'pot' && !params.events?.length) return createPot(params, seed);
        if (vessel === 'pot') throw new Error('[heat] события для кастрюли не реализованы');
        throw new Error(`[heat] неподдерживаемая посуда «${vessel}»`);
    },
    step: (state, dt, input) => state.vessel === 'pot' ? stepPot(state, dt, input) : stepFryer(state, dt, input),
    isDone: state => state.phase === 'done',
    result(state) {
        const r = state.result;
        if (!r) throw new Error('[heat] результат недоступен до конца шага');
        const tags = [r.outcome];
        if (!r.auto) tags.push('cooked');
        if (r.critical) tags.push('burnt');
        if (r.missed) tags.push('clumped');
        return { ...r, tags };
    },
};
