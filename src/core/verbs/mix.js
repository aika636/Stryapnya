import { CAESAR_LOAD_SEC } from '../mix.js?v=0.13.2';
import { THIRTEEN_MIXES, thirteenFrame } from '../../data/party-thirteen-art.js?v=0.13.2';
import { NEW_YEAR_MIX } from '../../data/new-year-art.js?v=0.13.2';
import { BALANCE } from '../balance.js?v=0.13.2';
import { measureMixPass, MIX_CLUMPS, mixBowl, mixTool } from '../mix.js?v=0.13.2';
import { doseTag } from './dose.js?v=0.13.2';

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

function carbonaraOutcome(state, smooth) {
    if (state.hotSec >= BALANCE.carbonara.curdleAtSec) return 'curdled';
    if (state.baconTags.some(tag => tag === 'overdone' || tag === 'burnt')) return 'burnt_bacon';
    if (!smooth || ['pale', 'overdone', 'burnt'].some(tag => state.pastaTags.includes(tag)) ||
        state.sauceTags.includes('lumpy') || state.baconTags.includes('pale')) return 'dry';
    return 'creamy';
}

function caesarOutcome(tags, smooth) {
    if (tags.includes('croutons_burnt')) return 'burnt_croutons';
    if (['pale', 'overdone', 'burnt'].some(outcome => tags.includes(`caesar_chicken_${outcome}`) ||
        tags.includes(`caesar_shrimp_${outcome}`))) return 'dry_chicken';
    if (aboveMark(tags, 'caesar_dressing') || !smooth) return 'wilted';
    if (tags.includes(doseTag('caesar_dressing', 'low'))) return 'dry_chicken';
    return 'juicy';
}

function caesarProteinLabel(tags) {
    if (tags.includes('caesar_chicken_burnt')) return 'burnt_chicken';
    if (tags.includes('caesar_chicken_pale')) return 'raw_chicken';
    if (tags.includes('caesar_shrimp_burnt')) return 'burnt_shrimp';
    if (tags.includes('caesar_shrimp_pale')) return 'raw_shrimp';
}

export function mashOutcome(state, smooth = state.uniformity >= state.targetUniformity) {
    const tags = state.mashTags;
    if (state.work >= state.passes + BALANCE.mashedPotatoes.glueyPasses) return 'gluey';
    if (!smooth || tags.includes('pale') || tags.includes('monolith') || tags.includes('burnt') ||
        tags.includes(doseTag('mash_milk', 'low')) || aboveMark(tags, 'mash_milk')) return 'lumpy_mash';
    return 'tender';
}

function finish(state) {
    const smooth = state.uniformity >= state.targetUniformity;
    let outcome = smooth ? 'smooth' : 'lumpy';
    if (state.porridgeTags) outcome = porridgeOutcome(state, smooth);
    if (state.moonTags) outcome = moonOutcome(state.moonTags, smooth);
    if (state.lemonadeTags) outcome = lemonadeOutcome(state.lemonadeTags, smooth);
    if (state.olivierTags) outcome = olivierOutcome(state.olivierTags, smooth);
    if (state.product === 'carbonara') outcome = carbonaraOutcome(state, smooth);
    if (state.mashTags) outcome = mashOutcome(state, smooth);
    if (state.caesarTags) outcome = caesarOutcome(state.caesarTags, smooth);
    if (state.cocoaHeat && state.cocoaHeat !== 'golden') outcome = state.cocoaHeat;
    if (state.product === 'latte_foam' && state.work > state.passes + BALANCE.latte.extraFoamPasses) outcome = 'coarse_foam';
    const vegetablesOvercooked = state.olivierTags?.some(tag => tag === 'overdone' || tag === 'burnt');
    const label = vegetablesOvercooked ? 'vegetables_overcooked' : outcome;
    const labels = state.splashes ? [label, 'splashed'] : [label];
    const penalty = Math.min(rules.maxSplashPenalty, state.splashes * rules.splashPenalty);
    const caps = BALANCE[state.product]?.qualityCap ?? BALANCE.lemonade.qualityCap;
    const qualityCap = outcome === 'coarse_foam' ? BALANCE.latte.coarseQuality
        : state.mashTags && outcome !== 'tender' ? BALANCE.mashedPotatoes.flawedQuality : caps[outcome] ?? 1;
    const quality = Math.max(0, Math.min(qualityCap, Math.min(1, state.uniformity / state.targetUniformity) - penalty));
    const tags = ['mix', ...labels];
    const proteinLabel = state.caesarTags && caesarProteinLabel(state.caesarTags);
    if (proteinLabel) {
        if (label === 'dry_chicken') labels[0] = proteinLabel;
        else labels.unshift(proteinLabel);
    }
    if (vegetablesOvercooked) tags.push(outcome);
    if (state.olivierTags) tags.push(`olivier_${outcome}`);
    if (state.latteMilkHeat) tags.push(`latte_milk_${state.latteMilkHeat}`);
    if (state.porridgeTags) {
        tags.push(`porridge_${outcome}`);
        if (outcome === 'golden' || outcome === 'overdone') tags.push('cooked');
    }
    if (state.moonTags) {
        tags.push(`moon_porridge_${outcome}`);
        if (outcome === 'golden' || outcome === 'overdone') tags.push('cooked');
    }
    const result = { outcome, quality, labels, tags, critical: outcome === 'burnt' };
    if (state.caesarTags) {
        result.dressingAmount = state.dressingAmount;
        result.caesarMixed = Math.min(1, state.uniformity / state.targetUniformity);
    }
    return { ...state, phase: 'done', result };
}

export const mix = {
    params: ['product', 'passes', 'targetUniformity', 'clumps'],
    zoneFor: params => ['porridge', 'moon_porridge', 'carbonara'].includes(params?.product) ? 'heat' : 'table',
    estimateSec: state => {
        const extra = state.product === 'porridge' ? BALANCE.porridge.extraPasses : 0;
        return (state.passes + extra) * BALANCE.recipe.mixPassSec + BALANCE.recipe.actionSec;
    },
    framesFor: ({ product }) => {
        const tool = mixTool(product);
        const poses = tool === 'whisk' ? [] : ['up', 'level', 'down'].map(pose => `mix.${tool}.${pose}`);
        if (THIRTEEN_MIXES[product]) {
            const tools = product === 'thirteen_avocado' ? ['thirteen.toast.fork'] : poses;
            return [...tools, ...THIRTEEN_MIXES[product].map(thirteenFrame)];
        }
        if (NEW_YEAR_MIX[product]) return [...poses, ...NEW_YEAR_MIX[product]];
        if (product === 'fondant_eggs' || product === 'fondant_batter') {
            const mixture = product === 'fondant_eggs' ? 'fondant.eggs' : 'fondant.batter';
            return [...poses, ...['raw', 'ribbons', 'smooth'].map(stage => `${mixture}.${stage}`)];
        }
        if (product === 'latte_foam') return ['mix.whisk.foam', 'latte.pitcher.milk', 'latte.pitcher.coarse', 'latte.pitcher.foam'];
        if (product === 'moon_porridge') {
            return ['station.pot', 'depth.station.pot', 'depth.station.pot.front', ...poses,
                'pot.moon_rice.cooked', 'serve.liquid.moon.golden',
                ...['pale', 'overdone', 'burnt'].map(stage => `depth.pot.moon_rice.${stage}`)];
        }
        const splash = product === 'salad' ? 'mix.salad.splash' : 'mix.splash';
        const pot = ['porridge', 'moon_porridge'].includes(product);
        const textures = ['patches', 'ribbons', 'smooth'];
        if (product === 'potato_mash') textures.push('gluey');
        if (product === 'carbonara') textures.push('dry', 'creamy', 'curdled', 'burnt_bacon');
        if (product === 'caesar') textures.push('dry_chicken', 'juicy', 'wilted', 'burnt_croutons');
        if (pot) textures.push('pale', 'golden', 'overdone', 'burnt');
        if (product === 'cocoa' || product === 'milkshake') {
            const drink = [...textures.map(texture => `${product}.mix.${texture}`), 'mix.spoon.bar'];
            if (product === 'milkshake') drink.push('milkshake.mix.front');
            return drink;
        }
        if (product === 'lemonade') {
            return ['mix.lemonade.pitcher', 'mix.lemonade.ice', 'mix.lemonade.lemon', ...textures.map(texture => `mix.lemonade.${texture}`),
                'mix.spoon.bar'];
        }
        const vessel = product === 'carbonara' ? 'mix.carbonara.pan' : pot ? 'station.pot' : 'mix.bowl';
        const frames = [vessel, ...textures.map(texture => `mix.${product}.${texture}`),
            ...poses, ...[0, 1, 2].map(index => `${splash}.${index}`)];
        if (product === 'potato_mash') frames.push('mash_potato.scorched', 'mash_potato.scorched_lumpy');
        if (product === 'porridge') frames.push('depth.mix.porridge.front');
        return frames;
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
        const mashTags = product === 'potato_mash' ? inputs.flatMap(input => input.tags) : null;
        const milkAmount = mashTags ? inputs.find(input => input.id === 'mash_potato.milk')?.milkAmount : undefined;
        const caesarTags = product === 'caesar' ? inputs.flatMap(input => input.tags) : null;
        const milkTags = product === 'cocoa' && inputs.find(input => input.id === 'cocoa_milk.heated')?.tags;
        const cocoaHeat = ['burnt', 'overdone', 'pale', 'golden'].find(outcome => milkTags && milkTags.includes(outcome));
        const latteMilkHeat = product === 'latte_foam' ? inputs[0]?.outcome : undefined;
        const carbonara = product === 'carbonara' ? {
            fire: false, hotSec: 0,
            pastaTags: inputs.find(input => input.id === 'spaghetti.boiled')?.tags ?? [],
            baconTags: inputs.find(input => input.id === 'bacon.fried')?.tags ?? [],
            sauceTags: inputs.find(input => input.id === 'carbonara.sauce')?.tags ?? [],
        } : null;
        const extraPasses = porridgeTags?.includes(doseTag('semolina', 'fast')) ? BALANCE.porridge.extraPasses : 0;
        return {
            phase: 'mixing', product, passes: passes + extraPasses, targetUniformity, clumps, porridgeTags, moonTags, lemonadeTags, olivierTags, work: 0, uniformity: 0,
            ...(THIRTEEN_MIXES[product] && { thirteenTags: inputs.flatMap(input => input.tags) }),
            clumpIndex: 0, splashes: 0, splash: null, events: [], result: null, caesarTags, mashTags,
            ...(milkAmount !== undefined && { milkAmount }),
            ...(caesarTags && { caesarAge: 0, dressingAmount: inputs[0]?.dressingAmount ?? 1 }),
            ...(product === 'cocoa' ? { cocoaHeat } : {}), ...(latteMilkHeat && { latteMilkHeat }), ...carbonara,
        };
    },
    step(state, dt, input = {}) {
        if (!(dt > 0) || !Number.isFinite(dt) || state.phase === 'done') return state;
        if (input.done) return finish(state);
        const splash = state.splash;
        const age = (splash?.age ?? 0) + dt;
        let next = splash ? { ...state, splash: age < rules.splashSec ? { ...splash, age } : null } : state;
        if (state.caesarAge < CAESAR_LOAD_SEC) {
            next = { ...next, caesarAge: Math.min(CAESAR_LOAD_SEC, state.caesarAge + dt) };
        }
        if (state.product === 'carbonara') {
            const fire = input.toggleFire ? !state.fire : state.fire;
            const hotSec = fire ? Math.min(BALANCE.carbonara.curdleAtSec, state.hotSec + dt) : state.hotSec;
            if (fire !== state.fire || hotSec !== state.hotSec) next = { ...next, fire, hotSec };
        }
        if (input.pass) return applyPass(next, { hitsClump: true, rushed: false });
        const pass = measureMixPass(input.stroke, mixClump(next), mixBowl(state.product));
        return pass ? applyPass(next, pass) : next;
    },
    isDone: state => state.phase === 'done',
    result(state) {
        if (!state.result) throw new Error('[mix] результат недоступен до конца шага');
        return state.result;
    },
};
