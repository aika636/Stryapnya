import { isThirteen } from '../data/party-thirteen-art.js?v=0.13.2';
import { thirteenOutcome, THIRTEEN_OUTCOMES } from '../data/party-thirteen-outcomes.js?v=0.13.2';
import { twelveHeatLabel, twelveOutcome, twelveTitles } from '../data/party-twelve-outcomes.js?v=0.13.2';
import { elevenDishOutcome, elevenTitles } from '../data/party-eleven-outcomes.js?v=0.13.2';
import { NEW_YEAR_LABELS, NEW_YEAR_TITLES } from '../data/new-year-outcomes.js?v=0.13.2';
import { newYearOutcome } from '../data/new-year-art.js?v=0.13.2';
import { TACOS_FILLED } from '../data/world-kitchen-outcomes.js?v=0.13.2';
import { mashPlateOutcome } from '../data/popular-frames.js?v=0.13.2';
import { BURGER_OUTCOMES, FAULT_OUTCOMES, MASH_PLATE_OUTCOMES, SUNDAE_OUTCOMES, TIRAMISU_OUTCOMES } from '../data/dish-outcomes.js?v=0.13.2';
import { dosePresentation } from '../data/dose-outcomes.js?v=0.13.2';
import { shapePresentation } from '../data/baking-outcomes.js?v=0.13.2';
import { deriveSeed, pickIdx } from './rng.js?v=0.13.2';
import { HEAT_OUTCOMES, heatPresentation } from '../data/heat-outcomes.js?v=0.13.2';
import { cutPresentation } from '../data/cut-outcomes.js?v=0.13.2';
import { caesarPresentationKey, mixPresentation } from '../data/mix-outcomes.js?v=0.13.2';
import { RECIPES } from '../data/recipes.js?v=0.13.2';

const ASSEMBLY_PRESENTATIONS = { 'tacos.filled': TACOS_FILLED, 'sundae.scooped': SUNDAE_OUTCOMES, 'burger.stacked': BURGER_OUTCOMES, 'tiramisu.layered': TIRAMISU_OUTCOMES };
const presentation = step => cutPresentation(step) ?? mixPresentation(step) ?? shapePresentation(step) ??
    dosePresentation(step) ?? heatPresentation(step) ?? ASSEMBLY_PRESENTATIONS[step?.output];

const TITLES = HEAT_OUTCOMES.fryer.potato.titles;
const ASSEMBLY_LABELS = { messy: 'Небрежно', scrambled: 'Слои перепутаны' };
const SKIM_LABELS = { cloudy: 'Мутный', foam_cap: 'Пенная шапка' };
export const LABELS_RU = { ...HEAT_OUTCOMES.fryer.potato.labels, ...SKIM_LABELS, ...NEW_YEAR_LABELS };
export const labelFor = (label, step) => {
    if (step?.params.layout === 'khachapuri' && label === 'messy') return 'Желток растёкся';
    if (step?.verb === 'assemble' && ASSEMBLY_LABELS[label]) return ASSEMBLY_LABELS[label];
    return twelveHeatLabel(label, step) ?? presentation(step)?.labels[label] ?? LABELS_RU[label] ?? label;
};

/** До трёх меток компонентов, основа первой; заглушки не описывают исход. */
export function labelsForDish(dish, recipe = RECIPES[dish.recipeId]) {
    const components = [...dish.components].sort((a, b) => Number(b.role === 'base') - Number(a.role === 'base'));
    const eleven = (isThirteen(recipe) ? thirteenOutcome(recipe, components) : twelveOutcome(recipe?.id, components)) ?? elevenDishOutcome(recipe, components);
    if (eleven) {
        const phrases = eleven.fact.split(', ');
        return phrases.map(phrase => phrase[0].toLocaleUpperCase('ru') + phrase.slice(1));
    }
    const rawHerringCoat = recipe?.id === 'herring_coat' &&
        components.some(component => component.tags?.includes('herring_coat_boil_pale'));
    const labels = components.flatMap(c => {
        if (!c.produced || !c.result) return [];
        const component = recipe?.components.find(x => x.id === c.id);
        const step = recipe?.steps.find(s => s.output === component?.result);
        const entries = [{ step, result: c.result }, ...(c.techniques ?? [])
            .filter(t => t.stepId !== step?.id && t.result.tags?.some(tag => tag === 'cut' || tag === 'mix' ||
                tag === 'shape' && t.result.outcome !== 'even'))
            .map(t => ({ step: recipe?.steps.find(s => s.id === t.stepId), result: t.result }))];
        return entries.flatMap(({ step, result }) => {
            if (result.labels?.includes('заглушка')) return [];
            const dough = ['dough', 'sponge_foam', 'sponge_batter', 'blini_batter', 'shortcrust', 'pizza_dough', 'pancake_batter'].includes(step?.params.product);
            if (dough && result.tags?.includes('mix') && result.outcome === 'smooth') return [];
            const own = result.labels?.length ? result.labels : presentation(step)?.labels[result.outcome] ? [result.outcome] : [];
            if (rawHerringCoat && step?.id === 'herring_coat.cut' && result.outcome === 'even') return [];
            return own.map(label => labelFor(label, step));
        });
    });
    const assemblyLabels = (dish.assemblies ?? []).flatMap(({ stepId, result }) => {
        const step = recipe?.steps.find(s => s.id === stepId);
        return result.labels.map(label => labelFor(label, step));
    });
    const lastSkimLabel = labels.findLastIndex(label => Object.values(SKIM_LABELS).includes(label));
    labels.splice(Math.max(1, lastSkimLabel + 1), 0, ...assemblyLabels);
    if (rawHerringCoat) labels.unshift(NEW_YEAR_LABELS.herring_coat_raw);
    return [...new Set(labels)].slice(0, 3);
}

/** Титул по исходу, детерминированно по seed. */
export function titleFor(result, seed, step) {
    const titles = step ? presentation(step)?.titles ?? {} : TITLES;
    const g = result.outcome === 'golden';
    const key = g && result.missed && titles.clumped ? 'clumped' : g && result.escaped && titles.escaped ? 'escaped' : result.outcome;
    const overcooked = step?.params.product === 'olivier' && result.labels?.includes('vegetables_overcooked');
    const list = titles[caesarPresentationKey(result) ?? (overcooked ? 'vegetables_overcooked' : key)] || titles.pale;
    if (!list) return null;
    return list[pickIdx(seed, list.length, 1)];
}

const GENERIC = [[2, 'Съедобно, если очень постараться'], [4, 'Вполне прилично'], [5, 'Шедевр без свидетелей']];
const MISSING_BASE_TITLE = 'Обед без главного';
const HEATED_OUTCOMES = ['pale', 'golden', 'overdone', 'burnt'];
const featuredTitle = step => ['porridge', 'moon_porridge', 'blini', 'cocoa', 'fondant'].includes(step?.params.product) ||
    ['chocolate', 'maple', 'latte_milk'].includes(step?.params.source) ||
    ['sundae.scooped', 'pizza.baked', 'burger.stacked', 'olivier.mixed', 'pancakes.fried', 'sushi_roll.cut', 'carbonara.mixed', 'caesar.mixed', 'fried_potatoes.fried', 'vareniki.boiled', 'doughnuts.glazed', 'cupcakes.frosted'].includes(step?.output);
const componentStep = (recipe, component) => recipe.steps.find(step => step.output === component?.result);

function dishTitleOutcomes(step, titles) {
    if (step.verb === 'turn') return HEATED_OUTCOMES;
    if (step.params.vessel === 'fryer') return [...HEATED_OUTCOMES, 'monolith', 'clumped', 'escaped'];
    if (step.params.vessel === 'oven') return HEATED_OUTCOMES;
    if (step.params.vessel === 'pot') {
        const { cloudyAsOutcome, autoOutcome = 'monolith' } = step.params;
        const outcomes = HEATED_OUTCOMES.map(outcome => cloudyAsOutcome && outcome === 'overdone' ? 'cloudy' : outcome);
        return [...new Set([...outcomes, autoOutcome])];
    }
    if (step.params.source === 'punch') return HEATED_OUTCOMES;
    if (step.params.product === 'cocoa') return ['smooth', 'lumpy', 'pale', 'overdone', 'burnt'];
    if (step.verb === 'mix' && Object.hasOwn(titles, 'lumpy')) return ['smooth', 'lumpy'];
    return Object.keys(titles);
}

export const titleId = title => deriveSeed(0, title).toString(36);

export function titlesForRecipe(recipe) {
    const faults = Object.values(FAULT_OUTCOMES[recipe.id] ?? {}).map(([name]) => ({ id: titleId(name), name }));
    const own = isThirteen(recipe) || NEW_YEAR_TITLES[recipe.id] || twelveTitles(recipe.id).length || elevenTitles(recipe);
    // Сгоревший этап вне финальной порции тоже даёт титул.
    const burnt = (own ? [] : recipe.steps.flatMap(step => ['burnt', 'monolith'].flatMap(outcome => presentation(step)?.titles?.[outcome] ?? [])))
        .map(name => ({ id: titleId(name), name }));
    return [...new Map([...preparedTitles(recipe), ...faults, ...burnt].map(title => [title.id, title])).values()];
}

function preparedTitles(recipe) {
    const bases = recipe.components.filter(component => component.role === 'base');
    const names = new Set(bases.some(component => component.required) ? [MISSING_BASE_TITLE] : []);
    if (Object.hasOwn(NEW_YEAR_TITLES, recipe.id)) {
        return [...names, ...Object.values(NEW_YEAR_TITLES[recipe.id])].map(name => ({ id: titleId(name), name }));
    }
    if (isThirteen(recipe)) {
        for (const { title } of Object.values(THIRTEEN_OUTCOMES[recipe.id])) names.add(title);
        return [...names].map(name => ({ id: titleId(name), name }));
    }
    const titles = twelveTitles(recipe.id);
    if (titles.length) return [...names, ...titles].map(name => ({ id: titleId(name), name }));
    const partyTitles = elevenTitles(recipe);
    if (partyTitles) {
        for (const name of Object.values(partyTitles)) names.add(name);
        if (!recipe.filling) return [...names].map(name => ({ id: titleId(name), name }));
    }
    let generic = true;
    for (const component of bases) {
        const step = componentStep(recipe, component);
        if (recipe.filling) {
            const pancake = recipe.steps.find(item => item.id === 'fry_blini');
            for (const list of Object.values(presentation(pancake)?.titles ?? {})) {
                for (const name of list) names.add(name);
            }
        }
        const titles = presentation(step)?.titles ?? {};
        const outcomes = dishTitleOutcomes(step, titles);
        const alwaysTitled = outcomes.length > 0 && outcomes.every(outcome => Object.hasOwn(titles, outcome));
        if (component.required && alwaysTitled) generic = false;
        for (const outcome of outcomes) {
            for (const name of titles[outcome] ?? []) names.add(name);
        }
        if (alwaysTitled && featuredTitle(step)) continue;
        for (const technique of recipe.steps.filter(step => Object.hasOwn(component.technique, step.id) && step.verb === 'mix')) {
            const title = mixPresentation(technique)?.titles;
            for (const name of title?.lumpy ?? title?.pale ?? []) names.add(name);
        }
    }
    if (generic) for (const [, name] of GENERIC) names.add(name);
    if (recipe.id === 'mashed_potatoes') {
        for (const title of Object.values(MASH_PLATE_OUTCOMES.titles).flat()) names.add(title);
    }
    return [...names].map(name => ({ id: titleId(name), name }));
}

/** Итог, который есть у блюд с собственной таблицей исходов; у остальных undefined. */
function dishStage(dish, recipe) {
    if (isThirteen(recipe)) return thirteenOutcome(recipe, dish.components)?.stage;
    const own = twelveOutcome(recipe?.id, dish.components) ?? elevenDishOutcome(recipe, dish.components);
    if (own) return own.stage;
    const base = dish.components.find(c => c.role === 'base');
    if (NEW_YEAR_TITLES[recipe?.id]) return newYearOutcome(recipe.id, base?.tags);
    const cutlets = dish.components.find(c => c.id === 'cutlets');
    if (recipe?.id === 'mashed_potatoes' && base?.produced && cutlets?.produced) {
        return mashPlateOutcome({ ...base, id: 'potato_mash.mixed', outcome: base.result.outcome }, cutlets.result);
    }
}

/** Сгоревший или сырой этап, о котором должны сказать титул и реплика. Удачный итог финальной порции его не скрывает. */
export function dishFault(dish, recipe, seed = 0) {
    const bases = dish.components.filter(c => c.role === 'base');
    const stage = dishStage(dish, recipe);
    if (!dish.faults || bases.some(c => c.required && !c.produced)) return null;
    const burnt = ({ result }) => ['burnt', 'monolith'].includes(result.outcome);
    // Провал самой порции основы с готовыми титулом и репликой описывает обычный разбор.
    if (stage === undefined && bases.some(c => c.critical && (c.result?.critical || c.result && burnt(c)) &&
        presentation(componentStep(recipe, recipe.components.find(x => x.id === c.id)))?.titles?.[c.result.outcome])) return null;
    const based = ({ stepId }) => bases.some(c => c.techniques?.some(t => t.stepId === stepId));
    const [worst] = [...dish.faults].sort((a, b) => burnt(b) - burnt(a) || based(b) - based(a));
    const step = recipe.steps.find(s => s.id === worst.stepId);
    const [title, ...comments] = burnt(worst) ? FAULT_OUTCOMES[recipe.id]?.[step.id] ?? [] : [];
    if (!title && (stage ?? 'golden') !== 'golden') return null;
    if (title) return { step, result: worst.result, title, comments };
    // Без своих текстов этапа сбой описывает обычный разбор.
    return presentation(step)?.titles?.[worst.result.outcome]
        ? { step, result: worst.result, title: titleFor(worst.result, seed, step), comments: null } : null;
}

/** Титул блюда по самой заметной черте: провал основы, затем её метка, затем общий по звёздам. */
export function titleForDish(dish, stars, seed, recipe = RECIPES[dish.recipeId]) {
    const bases = dish.components.filter(c => c.role === 'base');
    if (bases.some(c => c.required && !c.produced)) return MISSING_BASE_TITLE;
    const fault = dishFault(dish, recipe, seed);
    if (fault?.title) return fault.title;
    const eleven = (isThirteen(recipe) ? thirteenOutcome(recipe, dish.components) : twelveOutcome(recipe?.id, dish.components)) ?? elevenDishOutcome(recipe, dish.components);
    if (eleven) return eleven.title;
    const newYearTitles = NEW_YEAR_TITLES[recipe?.id];
    if (newYearTitles) {
        const preparation = newYearOutcome(recipe.id, bases[0]?.tags);
        const glaze = dish.assemblies.find(({ result }) => result.layout === 'gingerbread')?.result.outcome;
        const outcome = preparation === 'golden' && Object.hasOwn(newYearTitles, glaze) ? glaze : preparation;
        return newYearTitles[outcome];
    }
    if (recipe?.id === 'mashed_potatoes') {
        const mash = dish.components.find(component => component.id === 'main');
        const cutlets = dish.components.find(component => component.id === 'cutlets');
        if (mash?.produced && cutlets?.produced) {
            const outcome = mashPlateOutcome({ ...mash, id: 'potato_mash.mixed', outcome: mash.result.outcome }, cutlets.result);
            return MASH_PLATE_OUTCOMES.titles[outcome][0];
        }
    }
    const stepFor = c => recipe && componentStep(recipe, recipe.components.find(x => x.id === c.id));
    const known = c => c.produced && presentation(stepFor(c))?.titles?.[c.result?.outcome];
    const failed = bases.find(c => c.critical && known(c));
    if (failed) return titleFor(failed.result, seed, stepFor(failed));
    const featured = bases.find(c => known(c) && featuredTitle(stepFor(c)));
    if (featured) return titleFor(featured.result, seed, stepFor(featured));
    const lumpy = bases.flatMap(c => c.produced ? c.techniques ?? [] : [])
        .find(t => t.result.outcome === 'lumpy' && t.result.tags?.includes('mix'));
    const mixStep = lumpy && recipe?.steps.find(s => s.id === lumpy.stepId);
    const mixTitle = mixStep && titleFor(lumpy.result, seed, mixStep);
    if (mixTitle) return mixTitle;
    const pick = bases.find(known);
    if (pick) return titleFor(pick.result, seed, stepFor(pick));
    return GENERIC.find(([max]) => stars <= max)[1];
}
