import { getVerb } from './verbs/index.js?v=0.10.0';
import { stepParams } from './recipe.js?v=0.10.0';
import { deriveSeed } from './rng.js?v=0.10.0';

const fail = m => { throw new Error(`[session] ${m}`); };
const stepOf = (s, id) => s.recipe.steps.find(x => x.id === id) ?? fail(`нет шага «${id}»`);
const union = lists => [...new Set(lists.flat())];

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
const isReady = (s, st) => !s.done[st.id] && s.active?.stepId !== st.id && st.inputs.every(i => onTray(s, i));

export const availableSteps = s => s.recipe.steps.filter(st => isReady(s, st)).map(st => st.id);

export function startStep(s, stepId) {
    const st = stepOf(s, stepId);
    if (s.active) fail(`уже идёт шаг «${s.active.stepId}»`);
    if (s.done[stepId]) fail(`шаг «${stepId}» уже выполнен`);
    if (!isReady(s, st)) fail(`шаг «${stepId}» недоступен: нет входов на подносе`);
    const inputs = st.inputs.map(i => s.tray.find(t => t.id === i));
    const tray = s.tray.filter(t => !inputs.includes(t));
    const state = getVerb(st.verb).create(stepParams(st), deriveSeed(s.seed, st.id));
    return { ...s, tray, active: { stepId, state, inputs } };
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
    const rec = { verb: st.verb, quality: r.quality, outcome: r.outcome, labels: r.labels ?? [], tags: item.tags, own: r.tags ?? [], critical: item.critical, ingredients: item.ingredients, uneven: item.uneven, result: r };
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

/** Пройти шаг-заглушку целиком (старт и завершение). */
export function runStub(s, stepId, quality = 1) {
    const verb = getVerb(stepOf(s, stepId).verb);
    if (!verb.stub) fail(`шаг «${stepId}» — не заглушка`);
    return stepActive(startStep(s, stepId), 0.1, { done: true, quality });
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
    const P = assemblies.length ? assemblies.reduce((sum, { result }) => sum + result.quality, 0) / assemblies.length : 1;
    const extras = (r.scoring?.incompatibleExtras ?? []).filter(x => s.used.includes(x));
    const plate = r.steps.find(step => step.verb === 'assemble');
    const plated = assemblies.at(-1)?.result.placements.map(item => item.portion) ?? plate?.inputs;
    const served = plated
        ? plated.map(output => s.done[r.steps.find(step => step.output === output)?.id]).filter(Boolean)
        : components;
    return { recipeId: r.id, components, assemblies, P, extras,
        ingredients: union(served.map(item => item.ingredients ?? [])),
        uneven: union(served.map(item => item.uneven ?? [])) };
}
