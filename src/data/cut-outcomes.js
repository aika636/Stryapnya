import { ROLL_OUTCOMES } from './dish-outcomes.js?v=0.13.2';

/** Нарезка: подписи общие, титулы и реплики различаются по продукту. */
export const CUT_LABELS = { even: 'Ровно', rustic: 'По настроению', chaos: 'Строительный набор' };

export const CUT_OUTCOMES = {
    loaf: { labels: CUT_LABELS, titles: { even: ['Три ровных надреза'], rustic: ['Батон с почерком'], chaos: ['Роспись на батоне'] } },
    toast: { labels: CUT_LABELS, titles: { even: ['Ломтик к ломтику'], rustic: ['Грибы разного калибра'], chaos: ['Грибная мозаика'] } },
    salad: { labels: CUT_LABELS, titles: { even: ['Ровный хруст'], rustic: ['Овощи вразнобой'], chaos: ['Салатный конструктор'] } },
    sandwich: { labels: CUT_LABELS, titles: { even: ['Сыр по размеру'], rustic: ['Щедрый край'], chaos: ['Бутерброд с перекосом'] } },
    potato: { labels: CUT_LABELS, titles: { even: ['Картофель по линейке'], rustic: ['Каждой палочке свой размер'], chaos: ['Картофельный конструктор'] } },
    tomato: { labels: CUT_LABELS, titles: { even: ['Кружки на парад'], rustic: ['Помидор в свободной форме'], chaos: ['Томатная архитектура'] } },
    vegetables: { labels: CUT_LABELS, titles: { even: ['Кубик к кубику'], rustic: ['Овощная вольница'], chaos: ['Овощной стройматериал'] } },
    meat: { labels: CUT_LABELS, titles: { even: ['Размеренный обед'], rustic: ['Кусочки с характером'], chaos: ['Мясная мозаика'] } },
};

const DEFAULT_CUT = { labels: CUT_LABELS };
const SHAPE_TITLES = { 'potato.dice': { rustic: ['Каждому кубику свой размер'] } };

/** Общая нарезка всех продуктов шага; у смешанной её нет. */
export function cutMode(step) {
    const params = step?.params ?? {};
    const modes = new Set((params.products ?? [params]).map(item => item.mode ?? params.mode));
    return modes.size === 1 ? [...modes][0] : undefined;
}

export function cutPresentation(step) {
    if (step?.verb !== 'cut') return;
    if (step.output === 'sushi_roll.cut') return ROLL_OUTCOMES;
    const product = step.output?.split('.')[0];
    const own = CUT_OUTCOMES[product] ?? DEFAULT_CUT;
    const titles = SHAPE_TITLES[`${product}.${cutMode(step)}`];
    return titles ? { ...own, titles: { ...own.titles, ...titles } } : own;
}
