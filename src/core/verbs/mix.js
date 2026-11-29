import { BALANCE } from '../balance.js?v=0.6.0';
import { measureMixPass, MIX_CLUMPS } from '../mix.js?v=0.6.0';

const rules = BALANCE.mix;

export function mixClump(state) {
    return state.clumps && state.uniformity < state.targetUniformity ? MIX_CLUMPS[state.clumpIndex] : null;
}

function applyPass(state, pass) {
    const work = state.work + (pass.hitsClump || !mixClump(state) ? 1 : rules.plainPass);
    const splash = pass.rushed ? { age: 0, direction: pass.direction } : state.splash;
    return {
        ...state,
        work,
        uniformity: Math.min(1, state.targetUniformity * (work / state.passes)),
        clumpIndex: (state.clumpIndex + Number(pass.hitsClump)) % MIX_CLUMPS.length,
        splashes: state.splashes + Number(pass.rushed),
        splash,
    };
}

function finish(state) {
    const outcome = state.uniformity >= state.targetUniformity ? 'smooth' : 'lumpy';
    const labels = state.splashes ? [outcome, 'splashed'] : [outcome];
    const penalty = Math.min(rules.maxSplashPenalty, state.splashes * rules.splashPenalty);
    const quality = Math.max(0, Math.min(1, state.uniformity / state.targetUniformity) - penalty);
    return { ...state, phase: 'done', result: { outcome, quality, labels, tags: ['mix', ...labels], critical: false } };
}

export const mix = {
    id: 'mix', stub: false, events: [],
    create(params = {}) {
        const { product, passes = rules.defaultPasses, targetUniformity = rules.targetUniformity, clumps = true } = params;
        if (!Number.isSafeInteger(passes) || passes < 1 || !(targetUniformity > 0 && targetUniformity <= 1)) {
            throw new Error('[mix] нужны целое число проходов и цель однородности в диапазоне (0, 1]');
        }
        return {
            phase: 'mixing', product, passes, targetUniformity, clumps, work: 0, uniformity: 0,
            clumpIndex: 0, splashes: 0, splash: null, events: [], result: null,
        };
    },
    step(state, dt, input = {}) {
        if (!(dt > 0) || !Number.isFinite(dt) || state.phase === 'done') return state;
        if (input.done) return finish(state);
        const splash = state.splash;
        const age = (splash?.age ?? 0) + dt;
        const next = splash ? { ...state, splash: age < rules.splashSec ? { ...splash, age } : null } : state;
        if (input.pass) return applyPass(next, { hitsClump: true, rushed: false });
        const pass = measureMixPass(input.stroke, mixClump(next));
        return pass ? applyPass(next, pass) : next;
    },
    isDone: state => state.phase === 'done',
    result(state) {
        if (!state.result) throw new Error('[mix] результат недоступен до конца шага');
        return state.result;
    },
};
