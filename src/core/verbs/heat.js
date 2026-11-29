import { createFryer, stepFryer } from '../fryer.js?v=0.3.0';
import { BALANCE } from '../balance.js?v=0.3.0';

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

/** Нагрев: фритюр (вовремя вытащить, встряхнуть слипшееся). input: { lower, lift, shake, escaped }. */
export const heat = {
    id: 'heat',
    events: KNOWN_EVENTS,
    create: (params, seed) => createFryer(toFryerParams(params), seed),
    step: (state, dt, input) => stepFryer(state, dt, input),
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
