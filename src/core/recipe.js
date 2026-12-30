import { BALANCE } from './balance.js?v=0.12.0';
import { GARNISH_FRAMES, portionFrameFor, portionGarnishes } from '../data/portion-frames.js?v=0.12.0';

const WEIGHT_TOLERANCE = 1e-6;
const sum = numbers => numbers.reduce((total, number) => total + number, 0);
const isWeight = number => Number.isFinite(number) && number > 0;
const normalized = weights => weights.every(isWeight) && Math.abs(sum(weights) - 1) <= WEIGHT_TOLERANCE;

export const stepParams = step => step.verb === 'assemble' ? { ...step.params, portions: step.inputs } : step.params;
export const isServingStep = step => step.verb === 'assemble' && step.zone === 'serve';

function checkUnique(list, label, error) {
    const seen = new Set();
    for (const id of list) {
        if (seen.has(id)) error(`повтор ${label} «${id}»`);
        seen.add(id);
    }
}

function reachablePortions(steps, ingredients) {
    const origins = new Map(ingredients.map(id => [id, [id]]));
    const pending = new Set(steps);
    const completed = new Set();
    for (let pass = 0; pending.size && pass < steps.length; pass++) {
        const previousSize = pending.size;
        for (const step of pending) {
            if (step.after && !completed.has(step.after)) continue;
            if (!step.inputs?.length || !step.inputs.every(input => origins.has(input))) continue;
            origins.set(step.output, [...new Set(step.inputs.flatMap(input => origins.get(input)))]);
            pending.delete(step);
            completed.add(step.id);
        }
        if (pending.size === previousSize) break;
    }
    return { origins, pending };
}

function plateAncestors(plate, producers) {
    const used = new Set();
    const stack = [plate.output];
    while (stack.length) {
        const id = stack.pop();
        if (used.has(id)) continue;
        used.add(id);
        stack.push(...(producers.get(id)?.inputs ?? []));
    }
    return used;
}

function checkStep(step, verb, error) {
    if (!verb || verb.stub) {
        error(`неизвестный или нереализованный глагол «${step.verb}»`);
        return null;
    }
    const zone = verb.zoneFor?.(step.params) ?? verb.zone;
    if (zone !== step.zone) error(`глагол «${step.verb}» недоступен на станции «${step.zone}»`);
    for (const parameter of Object.keys(step.params ?? {})) {
        if (!verb.params.includes(parameter)) error(`неизвестный параметр «${parameter}»`);
    }
    const events = step.params?.events ?? [];
    if (!Array.isArray(events) || events.some(event => !verb.events.includes(event?.type))) {
        error('неизвестный или нереализованный тип события');
        return null;
    }
    if (!step.inputs?.length) error('нет входных порций');
    try {
        const params = stepParams(step);
        const state = verb.create(params);
        return { state, seconds: verb.estimateSec(state, params) };
    } catch (cause) {
        error(cause.message);
        return null;
    }
}

function checkComponents(recipe, producers, error) {
    const components = recipe.components ?? [];
    checkUnique(components.map(item => item.id), 'компонента', error);
    const stepIds = new Set([...producers.values()].map(step => step.id));
    for (const component of components) {
        if (!producers.has(component.result)) error(`результат «${component.result}» компонента «${component.id}» не производится`);
        const technique = Object.entries(component.technique ?? {});
        for (const [id] of technique) {
            if (!stepIds.has(id)) error(`technique компонента «${component.id}» ссылается на неизвестный шаг «${id}»`);
        }
        if (!normalized(technique.map(([, weight]) => weight))) error(`веса technique компонента «${component.id}» в сумме не 1`);
    }
    if (!normalized(components.map(item => item.qualityWeight))) error('qualityWeight компонентов в сумме не 1');
    for (const requirement of recipe.requirements ?? []) {
        if (!components.some(item => item.id === requirement.component) || !isWeight(requirement.weight)) {
            error(`неверное требование к компоненту «${requirement.component}»`);
        }
    }
}

function checkFrames(step, verb, state, recipe, origins, frame) {
    for (const name of verb.framesFor?.(state, step) ?? []) frame(name);
    if (isServingStep(step)) return;
    frame(portionFrameFor(step.output));
    for (const outcome of verb.outcomes ?? []) frame(portionFrameFor(step.output, outcome));
    if (recipe.showComposition) {
        for (const product of portionGarnishes(step.output, origins.get(step.output))) frame(GARNISH_FRAMES[product]);
    }
}

/** frames — объединение ключей frames из assets/*.json. Без него проверяется только граф. */
export function validateRecipe(recipe, { verbs, ingredients, frames }) {
    const errors = [];
    const error = message => errors.push(`${recipe.id ?? '?'}: ${message}`);
    const steps = recipe.steps ?? [];
    const raw = recipe.ingredients ?? [];
    const producers = new Map(steps.map(step => [step.output, step]));
    const frame = name => {
        if (frames && !frames.has(name)) error(`нет кадра «${name}»`);
    };

    checkUnique(raw, 'ингредиента', error);
    checkUnique(steps.map(step => step.id), 'шага', error);
    checkUnique([...raw, ...steps.map(step => step.output)], 'порции или выхода', error);
    if (raw.length > BALANCE.recipe.shelfCapacity) error('продукты не помещаются в холодильник');
    for (const id of raw) {
        if (!Object.hasOwn(ingredients, id)) error(`неизвестный ингредиент «${id}»`);
        else frame(portionFrameFor(ingredients[id].asset));
    }

    const consumed = new Set();
    const { origins, pending } = reachablePortions(steps, raw);
    let seconds = 0;
    for (const step of steps) {
        for (const input of step.inputs ?? []) {
            if (!raw.includes(input) && !producers.has(input)) error(`неизвестный вход «${input}»`);
            if (consumed.has(input)) error(`двойной расход порции «${input}»`);
            consumed.add(input);
        }
        const verb = Object.hasOwn(verbs, step.verb) ? verbs[step.verb] : null;
        const checked = checkStep(step, verb, message => error(`шаг «${step.id}»: ${message}`));
        if (!checked) continue;
        seconds += checked.seconds;
        checkFrames(step, verb, checked.state, recipe, origins, frame);
    }

    if (pending.size) error('в графе есть цикл или недостижимые шаги');
    const plates = steps.filter(isServingStep);
    const plate = plates[0];
    if (plates.length !== 1 || plate.output !== 'dish' || !origins.has(plate.output) || consumed.has(plate.output)) {
        error('подача недостижима: нужен один конечный шаг сборки');
    } else {
        const ancestors = plateAncestors(plate, producers);
        if ([...producers.keys(), ...raw].some(id => !ancestors.has(id))) error('есть порции, которые не доходят до подачи');
        if (plate.inputs.some(id => !raw.includes(id) && !recipe.components?.some(component => component.result === id))) {
            error('в подаче есть порция без компонента для финала');
        }
        const dish = origins.get(plate.output);
        for (const { ingredient, present, weight } of recipe.order ?? []) {
            if (!Object.hasOwn(ingredients, ingredient) || present !== dish.includes(ingredient) || !isWeight(weight)) {
                error(`состав подачи не выполняет требование к «${ingredient}»`);
            }
        }
    }
    checkComponents(recipe, producers, error);

    const limit = BALANCE.recipe.ordinarySec;
    if (seconds > limit) error(`ориентир длительности ${seconds.toFixed(1)} с превышает ${limit} с`);
    return errors;
}
