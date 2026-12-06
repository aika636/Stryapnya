import { INGREDIENTS } from '../data/ingredients.js?v=0.11.0';
import { takeIngredient } from './session.js?v=0.11.0';

export const ZONES = { stocks: 'Запасы', table: 'Стол', heat: 'Огонь', serve: 'Подача' };
const onTray = (s, id) => s.tray.some(p => p.id === id);

export function prepareIngredients(session) {
    return session.recipe.ingredients.filter(id => !session.used.includes(id)).reduce(takeIngredient, session);
}

/** Доступные шаги зоны в порядке рецепта. Активная операция занимает все станции. */
export function stepsForZone(session, recipe, zone) {
    if (session.active) return [];
    return recipe.steps.filter(s => s.zone === zone && !session.done[s.id] && s.inputs.every(id => onTray(session, id)));
}

/** Подсказка содержит цель навигации и готовую подпись для UI. */
export function nextHint(session, recipe) {
    const active = recipe.steps.find(s => s.id === session.active?.stepId);
    const step = active ?? recipe.steps.find(s => !session.done[s.id] && s.inputs.every(id => onTray(session, id)));
    if (step) return { kind: 'step', stepId: step.id, zone: step.zone, label: step.label, text: `${step.label} · ${ZONES[step.zone]}` };
    const ingredient = recipe.ingredients.find(id => !session.used.includes(id));
    if (ingredient) {
        const label = `Возьми ${INGREDIENTS[ingredient]?.name.toLocaleLowerCase('ru') ?? ingredient} в Запасах`;
        return { kind: 'ingredient', ingredient, zone: 'stocks', label, text: label };
    }
    return { kind: 'serve', zone: 'serve', label: 'Подай блюдо', text: 'Подай блюдо · Подача' };
}
