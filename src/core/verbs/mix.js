import { BALANCE } from '../balance.js?v=0.11.0';
import { measureMixPass, MIX_CLUMPS, mixTool } from '../mix.js?v=0.11.0';
import { doseTag } from './dose.js?v=0.11.0';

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

function porridgeOutcome(state, smooth) {
    const tags = state.porridgeTags;
    if (tags.includes('burnt') || tags.includes('overdone')) return 'burnt';
    if (tags.includes('pale') || tags.includes(doseTag('semolina', 'low')) ||
        tags.includes(doseTag('milk', 'high')) || tags.includes(doseTag('milk', 'overflow'))) return 'pale';
    if (!smooth || tags.includes(doseTag('milk', 'low')) || tags.includes(doseTag('semolina', 'high')) ||
        tags.includes(doseTag('semolina', 'overflow'))) return 'overdone';
    return 'golden';
}

const aboveMark = (tags, source) => ['high', 'overflow'].some(result => tags.includes(doseTag(source, result)));

function moonOutcome(tags, smooth) {
    if (tags.includes('burnt') || tags.includes('overdone')) return 'burnt';
    if (tags.includes('pale') || aboveMark(tags, 'milk')) return 'pale';
    if (!smooth || tags.includes(doseTag('milk', 'low'))) return 'overdone';
    return 'golden';
}

function lemonadeOutcome(tags, smooth) {
    if (aboveMark(tags, 'water')) return 'diluted';
    if (tags.includes(doseTag('syrup', 'low'))) return 'sour';
    if (aboveMark(tags, 'syrup') || tags.includes(doseTag('water', 'low'))) return 'sweet';
    return smooth ? 'balanced' : 'diluted';
}

function olivierOutcome(tags, smooth) {
    if (['pale', 'burnt'].some(outcome => tags.includes(outcome))) return 'undercooked';
    if (aboveMark(tags, 'mayonnaise')) return 'drowned';
    if (!smooth || tags.includes(doseTag('mayonnaise', 'low')) || tags.includes(doseTag('peas', 'low'))) return 'dry';
    return 'balanced';
}

function finish(state) {
    const smooth = state.uniformity >= state.targetUniformity;
    let outcome = smooth ? 'smooth' : 'lumpy';
    if (state.porridgeTags) outcome = porridgeOutcome(state, smooth);
    if (state.moonTags) outcome = moonOutcome(state.moonTags, smooth);
    if (state.lemonadeTags) outcome = lemonadeOutcome(state.lemonadeTags, smooth);
    if (state.olivierTags) outcome = olivierOutcome(state.olivierTags, smooth);
    const labels = state.splashes ? [outcome, 'splashed'] : [outcome];
    const penalty = Math.min(rules.maxSplashPenalty, state.splashes * rules.splashPenalty);
    const qualityCap = (state.olivierTags ? BALANCE.olivier.qualityCap : BALANCE.lemonade.qualityCap)[outcome] ?? 1;
    const quality = Math.max(0, Math.min(qualityCap, Math.min(1, state.uniformity / state.targetUniformity) - penalty));
    const tags = ['mix', ...labels];
    if (state.olivierTags) tags.push(`olivier_${outcome}`);
    if (state.porridgeTags) {
        tags.push(`porridge_${outcome}`);
        if (outcome === 'golden' || outcome === 'overdone') tags.push('cooked');
    }
    if (state.moonTags) {
        tags.push(`moon_porridge_${outcome}`);
        if (outcome === 'golden' || outcome === 'overdone') tags.push('cooked');
    }
    return { ...state, phase: 'done', result: { outcome, quality, labels, tags, critical: outcome === 'burnt' } };
}

export const mix = {
    params: ['product', 'passes', 'targetUniformity', 'clumps'],
    zoneFor: params => ['porridge', 'moon_porridge'].includes(params?.product) ? 'heat' : 'table',
    estimateSec: state => {
        const extra = state.product === 'porridge' ? BALANCE.porridge.extraPasses : 0;
        return (state.passes + extra) * BALANCE.recipe.mixPassSec + BALANCE.recipe.actionSec;
    },
    framesFor: ({ product }) => {
        const tool = mixTool(product);
        const splash = product === 'salad' ? 'mix.salad.splash' : 'mix.splash';
        const pot = ['porridge', 'moon_porridge'].includes(product);
        const textures = ['patches', 'ribbons', 'smooth'];
        if (pot) textures.push('pale', 'golden', 'overdone', 'burnt');
        if (product === 'lemonade') {
            return ['mix.lemonade.pitcher', 'mix.lemonade.ice', 'mix.lemonade.lemon', ...textures.map(texture => `mix.lemonade.${texture}`),
                ...['up', 'level', 'down'].map(pose => `mix.${tool}.${pose}`)];
        }
        return [pot ? 'station.pot' : 'mix.bowl', ...textures.map(texture => `mix.${product}.${texture}`),
            ...['up', 'level', 'down'].map(pose => `mix.${tool}.${pose}`), ...[0, 1, 2].map(index => `${splash}.${index}`)];
    },
    outcomes: ['smooth', 'lumpy', 'sour', 'balanced', 'sweet', 'diluted'],
    id: 'mix', stub: false, events: [],
    create(params = {}, seed, inputs = []) {
        const { product, passes = rules.defaultPasses, targetUniformity = rules.targetUniformity, clumps = true } = params;
        if (!Number.isSafeInteger(passes) || passes < 1 || passes > BALANCE.recipe.maxMixPasses || typeof clumps !== 'boolean' ||
            !Number.isFinite(targetUniformity) || !(targetUniformity > 0 && targetUniformity <= 1)) {
            throw new Error('[mix] нужны целое число проходов и цель однородности в диапазоне (0, 1]');
        }
        const porridgeTags = product === 'porridge' ? inputs.flatMap(input => input.tags) : null;
        const moonTags = product === 'moon_porridge' ? inputs.flatMap(input => input.tags) : null;
        const lemonadeTags = product === 'lemonade' ? inputs.flatMap(input => input.tags) : null;
        const olivierTags = product === 'olivier' ? inputs.flatMap(input => input.tags) : null;
        const extraPasses = porridgeTags?.includes(doseTag('semolina', 'fast')) ? BALANCE.porridge.extraPasses : 0;
        return {
            phase: 'mixing', product, passes: passes + extraPasses, targetUniformity, clumps, porridgeTags, moonTags, lemonadeTags, olivierTags, work: 0, uniformity: 0,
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
