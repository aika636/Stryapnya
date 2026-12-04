import { dosePresentation } from '../data/dose-outcomes.js?v=0.10.0';
import { shapePresentation } from '../data/baking-outcomes.js?v=0.10.0';
import { pickIdx } from './rng.js?v=0.10.0';
import { HEAT_OUTCOMES, heatPresentation } from '../data/heat-outcomes.js?v=0.10.0';
import { cutPresentation } from '../data/cut-outcomes.js?v=0.10.0';
import { mixPresentation } from '../data/mix-outcomes.js?v=0.10.0';
import { RECIPES } from '../data/recipes.js?v=0.10.0';

const presentation = step => cutPresentation(step) ?? mixPresentation(step) ?? shapePresentation(step) ?? dosePresentation(step) ?? heatPresentation(step);

const TITLES = HEAT_OUTCOMES.fryer.potato.titles;
const ASSEMBLY_LABELS = { messy: 'Небрежно', scrambled: 'Слои перепутаны' };
const SKIM_LABELS = { cloudy: 'Мутный', foam_cap: 'Пенная шапка' };
export const LABELS_RU = { ...HEAT_OUTCOMES.fryer.potato.labels, ...SKIM_LABELS };
export const labelFor = (label, step) => {
    if (step?.verb === 'assemble' && ASSEMBLY_LABELS[label]) return ASSEMBLY_LABELS[label];
    return presentation(step)?.labels[label] ?? LABELS_RU[label] ?? label;
};

/** До трёх меток компонентов, основа первой; заглушки не описывают исход. */
export function labelsForDish(dish, recipe = RECIPES[dish.recipeId]) {
    const components = [...dish.components].sort((a, b) => Number(b.role === 'base') - Number(a.role === 'base'));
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
            const dough = ['dough', 'sponge_foam', 'sponge_batter', 'blini_batter', 'shortcrust'].includes(step?.params.product);
            if (dough && result.tags?.includes('mix') && result.outcome === 'smooth') return [];
            const own = result.labels?.length ? result.labels : presentation(step)?.labels[result.outcome] ? [result.outcome] : [];
            return own.map(label => labelFor(label, step));
        });
    });
    const assemblyLabels = (dish.assemblies ?? []).flatMap(({ stepId, result }) => {
        const step = recipe?.steps.find(s => s.id === stepId);
        return result.labels.map(label => labelFor(label, step));
    });
    const lastSkimLabel = labels.findLastIndex(label => Object.values(SKIM_LABELS).includes(label));
    labels.splice(Math.max(1, lastSkimLabel + 1), 0, ...assemblyLabels);
    return [...new Set(labels)].slice(0, 3);
}

/** Титул по исходу, детерминированно по seed. */
export function titleFor(result, seed, step) {
    const titles = step ? presentation(step)?.titles ?? {} : TITLES;
    const g = result.outcome === 'golden';
    const key = g && result.missed && titles.clumped ? 'clumped' : g && result.escaped && titles.escaped ? 'escaped' : result.outcome;
    const list = titles[key] || titles.pale;
    if (!list) return null;
    return list[pickIdx(seed, list.length, 1)];
}

const GENERIC = [[2, 'Съедобно, если очень постараться'], [4, 'Вполне прилично'], [5, 'Шедевр без свидетелей']];

/** Титул блюда по самой заметной черте: провал основы, затем её метка, затем общий по звёздам. */
export function titleForDish(dish, stars, seed, recipe = RECIPES[dish.recipeId]) {
    const bases = dish.components.filter(c => c.role === 'base');
    if (bases.some(c => c.required && !c.produced)) return 'Обед без главного';
    const stepFor = c => recipe?.steps.find(s => s.output === recipe.components.find(x => x.id === c.id)?.result);
    const known = c => c.produced && presentation(stepFor(c))?.titles?.[c.result?.outcome];
    const failed = bases.find(c => c.critical && known(c));
    if (failed) return titleFor(failed.result, seed, stepFor(failed));
    const featured = bases.find(c => known(c) && (
        ['porridge', 'moon_porridge', 'blini'].includes(stepFor(c)?.params.product) || stepFor(c)?.params.source === 'chocolate'));
    if (featured) return titleFor(featured.result, seed, stepFor(featured));
    const lumpy = bases.flatMap(c => c.produced ? c.techniques ?? [] : [])
        .find(t => t.result.outcome === 'lumpy' && t.result.tags?.includes('mix'));
    const mixStep = lumpy && recipe?.steps.find(s => s.id === lumpy.stepId);
    if (mixStep) return titleFor(lumpy.result, seed, mixStep);
    const pick = bases.find(known);
    if (pick) return titleFor(pick.result, seed, stepFor(pick));
    return GENERIC.find(([max]) => stars <= max)[1];
}
