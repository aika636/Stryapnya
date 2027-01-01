import { INGREDIENTS } from '../data/ingredients.js?v=0.13.1';
import { isStepReady, takeIngredient } from './session.js?v=0.13.1';

export const ZONES = { stocks: 'Запасы', table: 'Стол', heat: 'Огонь', serve: 'Подача' };

export function prepareIngredients(session) {
    return session.recipe.ingredients.filter(id => !session.used.includes(id)).reduce(takeIngredient, session);
}

/** Доступные шаги зоны в порядке рецепта. Активная операция занимает все станции. */
export function stepsForZone(session, recipe, zone) {
    if (session.active) return [];
    return recipe.steps.filter(step => step.zone === zone && isStepReady(session, step));
}

/** Подсказка содержит цель навигации и готовую подпись для UI. */
export function nextHint(session, recipe) {
    const active = recipe.steps.find(s => s.id === session.active?.stepId);
    const step = active ?? recipe.steps.find(step => isStepReady(session, step));
    if (step) return { kind: 'step', stepId: step.id, zone: step.zone, label: step.label, text: `${step.label} · ${ZONES[step.zone]}` };
    const ingredient = recipe.ingredients.find(id => !session.used.includes(id));
    if (ingredient) {
        const label = `Возьми в Запасах «${INGREDIENTS[ingredient]?.name ?? ingredient}»`;
        return { kind: 'ingredient', ingredient, zone: 'stocks', label, text: label };
    }
    return { kind: 'serve', zone: 'serve', label: 'Подай блюдо', text: 'Подай блюдо · Подача' };
}
