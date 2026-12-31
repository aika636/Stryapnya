import { assemble, cutGroup, dish, dose, mix } from './popular-recipe-parts.js?v=0.12.1';

function heat(id, label, vessel, product, inputs, output, targetSec, windowSec) {
    return { id, label, verb: 'heat', zone: 'heat', inputs, output, params: { vessel, product, targetSec, windowSec } };
}

function shape(id, label, form, input, output, presses) {
    return { id, label, verb: 'shape', zone: 'table', inputs: [input], output, params: { form, presses } };
}

function serve(id, label, layout, inputs) {
    return assemble(id, label, layout, inputs, 'dish', 'serve');
}

const vegetables = heat('herring_coat.boil', 'Сварить свёклу, картофель и морковь', 'pot', 'herring_coat',
    ['beet', 'potato', 'carrot', 'water'], 'herring_coat.boiled', 10, 3);
const chopHerring = cutGroup('herring_coat.cut', 'Нарезать сельдь и лук', ['herring', 'onion'], 'herring_coat.diced',
    [['herring', 'dice'], ['onion', 'dice']]);
const grate = shape('herring_coat.grate', 'Натереть варёные овощи', 'herring_grate', vegetables.output, 'herring_coat.grated', 3);
const layerSalad = assemble('herring_coat.layer', 'Собрать шубу в кольце', 'herring_layers',
    [chopHerring.output, grate.output, 'mayonnaise'], 'herring_coat.layered');
const herringCoat = dish('herring_coat', 'Селёдка под шубой',
    [...vegetables.inputs, ...chopHerring.inputs, 'mayonnaise'],
    [vegetables, chopHerring, grate, layerSalad, serve('herring_coat.serve', 'Снять кольцо и открыть срез', 'herring_coat', [layerSalad.output])],
    layerSalad.output, { [vegetables.id]: 0.30, [chopHerring.id]: 0.15, [grate.id]: 0.20, [layerSalad.id]: 0.35 }, 'neat');

const gingerDough = mix('gingerbread.mix', 'Замесить медовое тесто со специями', 'ginger_dough',
    ['honey', 'flour', 'butter', 'egg', 'ginger_spice'], 'gingerbread.dough');
const gingerRoll = shape('gingerbread.roll', 'Раскатать медовое тесто', 'ginger_roll', gingerDough.output, 'gingerbread.rolled', 2);
const gingerStamp = shape('gingerbread.stamp', 'Вырезать ёлку, звезду и человечка', 'ginger_stamp', gingerRoll.output, 'gingerbread.cutouts', 3);
const gingerBake = heat('gingerbread.bake', 'Испечь пряники на противне', 'oven', 'gingerbread',
    [gingerStamp.output], 'gingerbread.baked', 9, 2.5);
const glaze = serve('gingerbread.glaze', 'Расписать пряники глазурью', 'gingerbread', [gingerBake.output, 'icing']);
const gingerbread = dish('gingerbread', 'Имбирные пряники', [...gingerDough.inputs, 'icing'],
    [gingerDough, gingerRoll, gingerStamp, gingerBake, glaze],
    gingerBake.output, { [gingerDough.id]: 0.15, [gingerRoll.id]: 0.10, [gingerStamp.id]: 0.20, [gingerBake.id]: 0.35, [glaze.id]: 0.20 }, 'golden');

const wine = dose('mulled_drink.pour', 'Налить красное вино в кастрюлю', 'table', ['red_wine'], 'mulled_drink.wine', 'red_wine');
const sliceOrange = cutGroup('mulled_drink.slice', 'Нарезать апельсин кружками', ['orange'], 'mulled_drink.orange', [['orange', 'slices']]);
const spiceDrink = assemble('mulled_drink.spice', 'Добавить апельсин и специи', 'mulled_spice',
    [wine.output, sliceOrange.output, 'mulled_spices'], 'mulled_drink.spiced');
const warmDrink = heat('mulled_drink.heat', 'Прогреть глинтвейн без кипения', 'pot', 'mulled_drink',
    [spiceDrink.output], 'mulled_drink.heated', 7, 2.5);
const ladle = dose('mulled_drink.ladle', 'Наполнить кружку половником', 'table', [warmDrink.output], 'mulled_drink.poured', 'mulled_ladle');
const mulledDrink = dish('mulled_drink', 'Глинтвейн', ['red_wine', 'orange', 'mulled_spices'],
    [wine, sliceOrange, spiceDrink, warmDrink, ladle, serve('mulled_drink.serve', 'Посадить апельсин на ободок', 'mulled_drink', [ladle.output])],
    ladle.output, { [wine.id]: 0.15, [sliceOrange.id]: 0.10, [spiceDrink.id]: 0.10, [warmDrink.id]: 0.50, [ladle.id]: 0.15 }, 'mulled_ready');

const bath = heat('medovik.bath', 'Прогреть мёд, сахар и масло на водяной бане', 'pot', 'medovik_bath',
    ['honey', 'sugar', 'butter'], 'medovik.warmed', 6, 2.5);
const honeyDough = mix('medovik.mix', 'Вмешать яйцо и муку', 'medovik_dough', [bath.output, 'egg', 'flour'], 'medovik.dough');
const rollLayers = shape('medovik.roll', 'Раскатать тонкие коржи', 'medovik_roll', honeyDough.output, 'medovik.sheets', 3);
const bakeLayers = heat('medovik.bake', 'Испечь коржи на противне', 'oven', 'medovik',
    [rollLayers.output], 'medovik.baked', 8, 2.5);
const cream = mix('medovik.cream', 'Взбить сметану с сахарной пудрой', 'medovik_cream', ['sour_cream', 'powdered_sugar'], 'medovik.cream', false);
const stack = assemble('medovik.stack', 'Переложить коржи сметанным кремом', 'medovik_stack', [bakeLayers.output, cream.output], 'medovik.stacked');
const crumb = assemble('medovik.crumb', 'Обсыпать торт крошкой из обрезков', 'medovik_crumb', [stack.output], 'medovik.coated');
const medovik = dish('medovik', 'Медовик', [...bath.inputs, 'egg', 'flour', ...cream.inputs],
    [bath, honeyDough, rollLayers, bakeLayers, cream, stack, crumb, serve('medovik.slice', 'Отрезать и подать кусочек', 'medovik', [crumb.output])],
    crumb.output, { [bath.id]: 0.10, [honeyDough.id]: 0.12, [rollLayers.id]: 0.13, [bakeLayers.id]: 0.24, [cream.id]: 0.14,
        [stack.id]: 0.20, [crumb.id]: 0.07 }, 'neat');
medovik.scoring.criticalBaseTags.push('medovik_bake_overdone');

export const NEW_YEAR_RECIPES = { herring_coat: herringCoat, gingerbread, mulled_drink: mulledDrink, medovik };
