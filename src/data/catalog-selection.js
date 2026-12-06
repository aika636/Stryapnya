import { CATALOG, UNAVAILABLE_DISHES } from './catalog.js?v=0.11.0';
import { RECIPES } from './recipes.js?v=0.11.0';
import { instantiate, TEMPLATES } from './templates.js?v=0.11.0';

export function selectionFor(recipeId, options = {}) {
    const entry = CATALOG.find(item => item.recipeId === recipeId);
    const version = UNAVAILABLE_DISHES.flatMap(item => item.versions ?? []).find(item => item.recipeId === recipeId);
    return { recipeId, templateId: entry?.templateId ?? version?.templateId, add: entry?.add ?? [], remove: [], ...options };
}

export function selectedForm(template, add) {
    return add.find(product => Object.hasOwn(template.forms, product)) ?? template.defaultForm;
}

export function selectForm(template, add, product) {
    return [...add.filter(value => !Object.hasOwn(template.forms, value)), product];
}

export function recipeForSelection(selection) {
    const { recipeId, templateId, add, remove } = selection;
    if (recipeId === 'omelette' && add.length === 1 && add[0] === 'tomato' && !remove.length) return RECIPES.omelette;
    if (templateId) return instantiate(TEMPLATES[templateId], { add, remove });
    return RECIPES[recipeId];
}

export function matchLabel(match) {
    if (match.unavailable) return match.unavailable.name;
    const recipe = recipeForSelection(selectionFor(match.recipeId, match.variant));
    if (!match.adjustments?.length) {
        const entry = CATALOG.find(item => item.id === match.catalogId);
        if (!match.variant && entry?.accusative) return entry.accusative;
        return recipe.name;
    }
    return `${recipe.name} (${match.adjustments.join('. ')})`;
}
