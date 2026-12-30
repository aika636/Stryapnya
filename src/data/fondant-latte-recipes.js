import { assemble, dish, dose, mix } from './popular-recipe-parts.js?v=0.12.0';

const FONDANT_TIMING = {
    melt: { targetSec: 6, windowSec: 2.5 },
    bake: { targetSec: 10, windowSec: 2 },
};
const LATTE_TIMING = {
    brew: { targetSec: 7, windowSec: 2.5 },
    heat: { targetSec: 6, windowSec: 2.5 },
};

function heatStep(id, label, vessel, product, inputs, output, timing) {
    return { id, label, verb: 'heat', zone: 'heat', inputs, output, params: { vessel, product, ...timing } };
}

const melt = heatStep('fondant.melt', 'Растопить шоколад с маслом', 'pot', 'fondant_chocolate',
    ['dark_chocolate', 'butter'], 'fondant.melted', FONDANT_TIMING.melt);
const whisk = mix('fondant.whisk', 'Взбить яйца с сахаром', 'fondant_eggs',
    ['egg', 'sugar'], 'fondant.whipped', false);
const batter = mix('fondant.mix', 'Замесить тесто с шоколадом и мукой', 'fondant_batter',
    [whisk.output, melt.output, 'flour'], 'fondant.batter');
const fill = dose('fondant.fill', 'Заполнить форму', 'table', [batter.output], 'fondant.filled', 'fondant_batter');
const bake = heatStep('fondant.bake', 'Испечь фондан', 'oven', 'fondant',
    [fill.output], 'fondant.baked', FONDANT_TIMING.bake);
const open = assemble('fondant.open', 'Переложить и раскрыть фондан', 'fondant', [bake.output], 'dish', 'serve');

const brew = heatStep('latte.brew', 'Приготовить кофе', 'pot', 'latte_coffee',
    ['ground_coffee', 'water'], 'latte.brewed', LATTE_TIMING.brew);
const warm = heatStep('latte.heat', 'Нагреть молоко', 'pot', 'latte_milk',
    ['milk'], 'latte.warmed', LATTE_TIMING.heat);
const foam = mix('latte.foam', 'Вспенить молоко', 'latte_foam', [warm.output], 'latte.foamed', false);
const pour = dose('latte.pour', 'Влить молоко в кофе', 'table',
    [brew.output, foam.output], 'latte.poured', 'latte_milk');
const draw = assemble('latte.draw', 'Нарисовать пеной', 'latte', [pour.output], 'dish', 'serve');

const fondant = dish('fondant', 'Шоколадный фондан', ['dark_chocolate', 'butter', 'egg', 'sugar', 'flour'],
    [melt, whisk, batter, fill, bake, open], bake.output,
    { [melt.id]: 0.1, [whisk.id]: 0.1, [batter.id]: 0.2, [fill.id]: 0.1, [bake.id]: 0.5 }, 'golden');

const latte = dish('latte', 'Латте', ['ground_coffee', 'water', 'milk'], [brew, warm, foam, pour, draw],
    pour.output, { [brew.id]: 0.3, [warm.id]: 0.15, [foam.id]: 0.3, [pour.id]: 0.25 }, 'dose_latte_milk_exact');

export const FONDANT_LATTE_RECIPES = { fondant, latte };
