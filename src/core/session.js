import { isThirteen, thirteenPortion, thirteenStage } from '../data/party-thirteen-art.js?v=0.13.1';
import { previewTwelveDish, TWELVE_DISHES } from '../data/party-twelve-art.js?v=0.13.1';
import { twelveTags } from './party-twelve-heat.js?v=0.13.1';
import { PARTY_ELEVEN_IDS, mimosaStage, spratStage, meatballStage, bliniFillStage } from '../data/party-eleven-art.js?v=0.13.1';
import { getVerb } from './verbs/index.js?v=0.13.1';
import { isServingStep, stepParams } from './recipe.js?v=0.13.1';
import { deriveSeed } from './rng.js?v=0.13.1';

const fail = m => { throw new Error(`[session] ${m}`); };
const stepOf = (s, id) => s.recipe.steps.find(x => x.id === id) ?? fail(`нет шага «${id}»`);
const union = lists => [...new Set(lists.flat())];
const CUT_ORIGINS = {
    okroshka_potato: 'potato', okroshka_egg: 'egg', okroshka_cucumber: 'cucumber',
    okroshka_sausage: 'bologna', toast_avocado: 'avocado', herbs: 'dill',
};

/** Состояние готовки одного блюда. Все функции чистые: возвращают новую сессию, неверное действие — исключение. */
export function createSession(recipe, seed = 1) {
    return { recipe, seed, tray: [], used: [], done: {}, active: null, last: null };
}

export function takeIngredient(s, id) {
    if (!s.recipe.ingredients.includes(id)) fail(`ингредиента «${id}» нет в рецепте`);
    if (s.used.includes(id)) fail(`«${id}» уже взят`);
    return { ...s, used: [...s.used, id], tray: [...s.tray, { id, ingredients: [id], tags: [], critical: false }] };
}

const onTray = (s, id) => s.tray.some(t => t.id === id);
export const isStepReady = (s, step) => !s.done[step.id] && s.active?.stepId !== step.id &&
    (!step.after || Boolean(s.done[step.after])) && step.inputs.every(id => onTray(s, id));

export const availableSteps = s => s.recipe.steps.filter(step => isStepReady(s, step)).map(step => step.id);

export function startStep(s, stepId) {
    const st = stepOf(s, stepId);
    if (s.active) fail(`уже идёт шаг «${s.active.stepId}»`);
    if (s.done[stepId]) fail(`шаг «${stepId}» уже выполнен`);
    if (!isStepReady(s, st)) fail(`шаг «${stepId}» недоступен: ${st.after && !s.done[st.after]
        ? `сначала выполни «${st.after}»` : 'нет входов на подносе'}`);
    const inputs = st.inputs.map(i => s.tray.find(t => t.id === i));
    const tray = s.tray.filter(t => !inputs.includes(t));
    const state = getVerb(st.verb).create(stepParams(st), deriveSeed(s.seed, st.id), inputs);
    // Подача и карточка используют исход шага, который выдал порцию.
    const activeInputs = isServingStep(st) ? inputs.map(portion => portion.from
        ? { ...portion, outcome: s.done[portion.from]?.result.outcome ?? portion.outcome }
        : portion) : inputs;
    return { ...s, tray, active: { stepId, state, inputs: activeInputs } };
}

function finishStep(s, state) {
    const a = s.active, st = stepOf(s, a.stepId), r = getVerb(st.verb).result(state);
    const item = {
        id: st.output, from: st.id,
        ingredients: union(a.inputs.map(input => input.ingredients)),
        uneven: union([...a.inputs.map(input => input.uneven ?? []), r.uneven ?? []]),
        tags: union([...a.inputs.map(i => i.tags), r.tags ?? []]),
        critical: a.inputs.some(i => i.critical) || !!r.critical,
    };
    if (st.output === 'waffles.filled') item.batterAmount = r.amount;
    if (st.output === 'caesar.dressed') item.dressingAmount = r.amount;
    if (st.output === 'caesar.mixed') {
        item.dressingAmount = r.dressingAmount;
        item.caesarMixed = r.caesarMixed;
    }
    if (st.output === 'cookie_trifle.stacked') {
        const textures = ['biscuit', a.inputs[1].tags.includes('lumpy') ? 'runny' : 'cream', 'biscuit'];
        item.trifleLayers = state.layerOrder.map(index => textures[index]);
    }
    if (st.output === 'cookie_trifle.poured') {
        item.trifleLayers = state.trifleLayers;
        item.syrupAmount = r.amount;
        r.trifleLayers = item.trifleLayers;
    }
    if (st.output === 'shawarma.dressed') item.sauceAmount = r.amount;
    if (st.output === 'mash_potato.milk') item.milkAmount = r.amount;
    if (st.output === 'dragon_punch.poured') item.punchAmount = r.amount;
    if (st.output.startsWith('fondant.') || st.output.startsWith('latte.')) item.outcome = r.outcome;
    if (['herring_coat', 'gingerbread', 'mulled_drink', 'medovik'].includes(s.recipe.id)) {
        item.outcome = r.outcome;
        item.tags.push(`${st.id.replace('.', '_')}_${r.outcome}`);
    }
    let own = r.tags ?? [];
    if (isThirteen(s.recipe)) {
        const tag = `${st.id}_${r.outcome}`;
        item.tags.push(tag);
        item.uneven = item.uneven.map(product => CUT_ORIGINS[product] ?? product).filter(product => item.ingredients.includes(product));
        item.outcome = r.outcome;
        const stage = thirteenStage(s.recipe.id, item.tags);
        const fault = stage !== 'golden';
        if (fault) item.critical = true;
        own = [...own, tag, ...(!fault ? ['thirteen_ready'] : [])];
    } else if (Object.hasOwn(TWELVE_DISHES, s.recipe.id)) {
        const outcome = twelveTags(st, r, item.tags);
        item.outcome = r.outcome;
        item.tags = outcome.tags;
        if (outcome.tag) own = [...own, outcome.tag];
        if (outcome.critical) item.critical = true;
    }
    if (PARTY_ELEVEN_IDS.includes(s.recipe.id) || s.recipe.filling) {
        item.outcome = r.outcome;
        item.tags.push(`${st.id.replace('.', '_')}_${r.outcome}`);
        const stages = { 'mimosa.topped': mimosaStage, 'meatballs_mash.stewed': meatballStage,
            'blini.folded': bliniFillStage };
        const stage = stages[st.output] ?? (st.output.startsWith('sprat_toasts.ready.') ? spratStage : null);
        if (stage) {
            const undercookedEgg = st.output.startsWith('sprat_toasts.ready.') && item.tags.includes('sprat_toasts_boil_egg_pale');
            const outcome = undercookedEgg ? 'pale' : stage(item.tags);
            const tag = `eleven_${outcome}`;
            own = [...own, tag];
            item.tags.push(tag);
            if (outcome !== 'golden') item.critical = true;
        }
    }
    if (r.burgerLayers) item.burgerLayers = r.burgerLayers;
    const rec = { verb: st.verb, quality: r.quality, outcome: r.outcome, labels: r.labels ?? [], tags: item.tags, own, critical: item.critical, ingredients: item.ingredients, uneven: item.uneven, result: r };
    return { ...s, tray: [...s.tray, item], done: { ...s.done, [st.id]: rec }, active: null, last: { stepId: st.id, state } };
}

/** Шаг активной операции; по завершению выход ложится на поднос. dt = 0 возвращает ту же сессию. */
export function stepActive(s, dt, input = {}) {
    if (!s.active) fail('нет активной операции');
    const verb = getVerb(stepOf(s, s.active.stepId).verb);
    const state = verb.step(s.active.state, dt, input);
    if (state === s.active.state) return s;
    return verb.isDone(state) ? finishStep(s, state) : { ...s, active: { ...s.active, state } };
}

/** Итог для оценки; недоделанное подавать можно. */
export function serve(s) {
    const r = s.recipe;
    const components = r.components.map(c => {
        const stepId = Object.keys(s.done).find(k => stepOf(s, k).output === c.result);
        const d = stepId ? s.done[stepId] : null;
        const quality = d ? Object.entries(c.technique).reduce((a, [k, w]) => a + w * (s.done[k]?.quality ?? 0), 0) : 0;
        return {
            id: c.id, role: c.role, required: c.required, produced: !!d, quality,
            techniques: Object.keys(c.technique).filter(id => s.done[id]).map(stepId => ({ stepId, result: s.done[stepId].result })),
            ingredients: d?.ingredients ?? [], uneven: d?.uneven ?? [],
            tags: d?.tags ?? [], own: d?.own ?? [], critical: d?.critical ?? false, result: d?.result ?? null,
        };
    });
    const assemblies = Object.entries(s.done).filter(([, record]) => record.verb === 'assemble')
        .map(([stepId, record]) => ({ stepId, result: record.result }));
    const faults = Object.entries(s.done)
        .filter(([, { verb, outcome, result }]) => verb !== 'assemble' && (result.critical || ['burnt', 'monolith'].includes(outcome)))
        .map(([stepId, { result }]) => ({ stepId, result }));
    const extras = (r.scoring?.incompatibleExtras ?? []).filter(x => s.used.includes(x));
    const plate = r.steps.find(isServingStep);
    const plated = s.done[plate?.id];
    const P = plated?.quality ?? 1;
    const served = plated ? [plated] : plate
        ? plate.inputs.map(output => s.done[r.steps.find(step => step.output === output)?.id]).filter(Boolean)
        : components;
    if (isThirteen(r) && components[0]?.produced && served.some(item => item.critical)) {
        const main = components[0];
        main.critical = true;
        main.own = main.own.filter(tag => tag !== 'thirteen_ready');
    }
    const twelvePreview = !isThirteen(r) && previewTwelveDish(s);
    const recent = isThirteen(r) && r.id === 'spicy_cream_noodles' && !plated && !components[0]?.produced &&
        [...s.tray, ...(s.active?.inputs ?? [])].reverse().find(item =>
            ['thirteen_noodles.boiled', 'thirteen_noodles.drained', 'thirteen_noodles.seasoned'].includes(item.id));
    const thirteenPreview = recent && thirteenPortion(recent.id, recent.tags);
    return { recipeId: r.id, components, assemblies, P, extras, ...(faults.length && { faults }), ...(twelvePreview && { twelvePreview }),
        ...(thirteenPreview && { thirteenPreview }),
        ingredients: union(served.map(item => item.ingredients ?? [])),
        uneven: union(served.map(item => item.uneven ?? [])) };
}
