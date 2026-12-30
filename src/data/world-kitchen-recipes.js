import { BALANCE } from '../core/balance.js?v=0.11.0';
import { assemble, cutGroup, dish, mix, turn } from './popular-recipe-parts.js?v=0.11.0';

import { baseComponent } from './recipe-parts.js?v=0.11.0';

function serve(family, inputs) {
    return assemble(`serve_${family}`, 'Подать блюдо', family, inputs, 'dish', 'serve');
}

const tacoDough = mix('mix_tacos_dough', 'Замесить кукурузное тесто', 'taco_dough',
    ['corn_flour', 'water'], 'tacos.dough');
const tacoShells = {
    id: 'shape_tacos_shells', label: 'Сформовать две лепёшки', verb: 'shape', zone: 'table',
    inputs: [tacoDough.output], output: 'tacos.shells', params: { form: 'taco_shells', presses: 2 },
};
const toastShells = {
    ...turn('toast_tacos_shells', 'Поджарить лепёшки на сухой сковороде', 'taco_shells', tacoShells.output, BALANCE.tacos.shellPan),
    output: 'tacos.toasted',
};
const cutTacoTomato = {
    ...cutGroup('cut_tacos_tomato', 'Нарезать помидор кубиками', ['tomato'], 'tacos.tomato', [['tomato', 'dice']]),
    after: toastShells.id,
};
const minceTacoBeef = {
    ...cutGroup('cut_tacos_beef', 'Мелко порубить говядину', ['taco_beef'], 'tacos.minced', [['taco_beef', 'chop']]),
    after: toastShells.id,
};
const fryTacos = turn('fry_tacos', 'Обжарить фарш', 'tacos', minceTacoBeef.output, BALANCE.tacos.pan);
const fillTacos = assemble('fill_tacos', 'Наполнить кукурузные лепёшки', 'tacos_fill',
    [toastShells.output, fryTacos.output, cutTacoTomato.output, 'lettuce'], 'tacos.filled');
const tacos = dish('tacos', 'Тако', [...tacoDough.inputs, 'tomato', 'taco_beef', 'lettuce'],
    [tacoDough, tacoShells, toastShells, cutTacoTomato, minceTacoBeef, fryTacos, fillTacos, serve('tacos', [fillTacos.output])],
    fillTacos.output, { mix_tacos_dough: 0.1, shape_tacos_shells: 0.1, toast_tacos_shells: 0.2, cut_tacos_tomato: 0.08,
        cut_tacos_beef: 0.12, fry_tacos: 0.3, fill_tacos: 0.1 }, 'golden');
tacos.requirements = [{ component: 'main', state: 'taco_filling_golden', weight: 0.65 },
    { component: 'main', state: 'taco_shells_golden', weight: 0.35 }];

const cutRoastPotato = cutGroup('cut_roast_potato', 'Нарезать картофель дольками',
    ['potato'], 'roast_chicken.cut', [['potato', 'wedges']]);
const arrangeRoast = assemble('arrange_roast_chicken', 'Выложить ножки и дольки в форму', 'roast_chicken_arrange',
    ['chicken_drumsticks', cutRoastPotato.output], 'roast_chicken.arranged');
const bakeRoast = {
    id: 'bake_roast_chicken', label: 'Запечь курицу с картошкой', verb: 'heat', zone: 'heat',
    inputs: [arrangeRoast.output], output: 'roast_chicken.baked',
    params: { vessel: 'oven', product: 'roast_chicken', targetSec: BALANCE.oven.center,
        events: [{ type: 'rotate', atProgress: 0.5 }] },
};
const roastChicken = dish('roast_chicken', 'Запечённая курица с картошкой', ['chicken_drumsticks', 'potato'],
    [cutRoastPotato, arrangeRoast, bakeRoast, serve('roast_chicken', [bakeRoast.output])],
    bakeRoast.output, { cut_roast_potato: 0.2, arrange_roast_chicken: 0.15, bake_roast_chicken: 0.65 }, 'golden');

const frySteak = turn('fry_steak', 'Обжарить стейк с двух сторон', 'steak', 'beef_steak', BALANCE.steak.pan);
const cutSteakVegetables = cutGroup('cut_steak_vegetables', 'Нарезать перец и спаржу', ['bell_pepper', 'asparagus'],
    'steak.vegetables_cut', [['bell_pepper', 'sticks'], ['asparagus', 'chop']]);
const frySteakVegetables = {
    ...turn('fry_steak_vegetables', 'Обжарить овощи, перемешав', 'steak_vegetables',
        cutSteakVegetables.output, BALANCE.steak.vegetablesPan),
    output: 'steak.vegetables_fried',
};
const steak = dish('steak', 'Стейк с овощами', ['beef_steak', ...cutSteakVegetables.inputs],
    [frySteak, cutSteakVegetables, frySteakVegetables, serve('steak', [frySteak.output, frySteakVegetables.output])],
    frySteak.output, { fry_steak: 1 }, 'golden');
steak.components[0].qualityWeight = 0.65;
steak.components.push({
    ...baseComponent(frySteakVegetables.output, { cut_steak_vegetables: 0.4, fry_steak_vegetables: 0.6 }),
    id: 'vegetables', role: 'addition', required: false, qualityWeight: 0.35,
});
steak.requirements = [{ component: 'main', state: 'golden', weight: 0.65 },
    { component: 'vegetables', state: 'golden', weight: 0.35 }];

const cutTomYumMushroom = cutGroup('cut_tom_yum_mushroom', 'Нарезать грибы', ['mushroom'],
    'tom_yum.mushroom', [['mushroom', 'slices']]);
const mixTomYumBase = mix('mix_tom_yum_base', 'Размешать пасту в бульоне', 'tom_yum_base',
    ['prawn_stock', 'tom_yum_paste'], 'tom_yum.base');
const loadTomYumPot = assemble('load_tom_yum_pot', 'Собрать том-ям в кастрюле', 'tom_yum_load',
    [mixTomYumBase.output, cutTomYumMushroom.output, 'shrimp'], 'tom_yum.loaded');
const boilTomYum = {
    id: 'boil_tom_yum', label: 'Сварить том-ям', verb: 'heat', zone: 'heat',
    inputs: [loadTomYumPot.output], output: 'tom_yum.boiled',
    params: { vessel: 'pot', product: 'tom_yum', targetSec: BALANCE.heat.center, autoOutcome: 'burnt' },
};
const tomYum = dish('tom_yum', 'Том-ям', ['shrimp', 'mushroom', ...mixTomYumBase.inputs],
    [cutTomYumMushroom, mixTomYumBase, loadTomYumPot, boilTomYum, serve('tom_yum', [boilTomYum.output])],
    boilTomYum.output, { cut_tom_yum_mushroom: 0.15, mix_tom_yum_base: 0.22, load_tom_yum_pot: 0.15, boil_tom_yum: 0.48 }, 'golden');

export const WORLD_KITCHEN_RECIPES = { tacos, roast_chicken: roastChicken, steak, tom_yum: tomYum };
