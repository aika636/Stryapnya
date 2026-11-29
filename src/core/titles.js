import { pickIdx } from './rng.js?v=0.4.0';
import { HEAT_OUTCOMES, heatPresentation } from '../data/heat-outcomes.js?v=0.4.0';
import { cutPresentation } from '../data/cut-outcomes.js?v=0.4.0';
import { RECIPES } from '../data/recipes.js?v=0.4.0';

const presentation = step => cutPresentation(step) ?? heatPresentation(step);

const TITLES = HEAT_OUTCOMES.fryer.potato.titles;
export const LABELS_RU = HEAT_OUTCOMES.fryer.potato.labels;
export const labelFor = (label, step) => presentation(step)?.labels[label] ?? LABELS_RU[label] ?? label;

/** До трёх меток компонентов, основа первой; заглушки не описывают исход. */
export function labelsForDish(dish, recipe = RECIPES[dish.recipeId]) {
    const components = [...dish.components].sort((a, b) => Number(b.role === 'base') - Number(a.role === 'base'));
    const labels = components.flatMap(c => {
        if (!c.produced || !c.result) return [];
        const component = recipe?.components.find(x => x.id === c.id);
        const step = recipe?.steps.find(s => s.output === component?.result);
        const entries = [{ step, result: c.result }, ...(c.techniques ?? [])
            .filter(t => t.stepId !== step?.id && t.result.tags?.includes('cut'))
            .map(t => ({ step: recipe?.steps.find(s => s.id === t.stepId), result: t.result }))];
        return entries.flatMap(({ step, result }) => {
            if (result.labels?.includes('заглушка')) return [];
            const own = result.labels?.length ? result.labels : presentation(step)?.labels[result.outcome] ? [result.outcome] : [];
            return own.map(label => labelFor(label, step));
        });
    });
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
    const known = c => c.produced && presentation(stepFor(c))?.titles[c.result?.outcome];
    const pick = bases.find(c => c.critical && known(c)) ?? bases.find(known);
    if (pick) return titleFor(pick.result, seed, stepFor(pick));
    return GENERIC.find(([max]) => stars <= max)[1];
}
