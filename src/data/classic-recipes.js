import { BALANCE } from '../core/balance.js?v=0.13.1';
import { baseComponent, cutIngredient } from './recipe-parts.js?v=0.13.1';
import { assemble, cutGroup, dish, dose, mix, serve, turn } from './popular-recipe-parts.js?v=0.13.1';

function potStep(id, label, product, inputs, output, timing) {
    return { id, label, verb: 'heat', zone: 'heat', inputs, output,
        params: { vessel: 'pot', product, ...timing, autoOutcome: 'burnt' } };
}

const waffleBatter = mix('mix_waffles', 'Взбить тесто для вафель', 'cupcake_batter',
    ['flour', 'egg', 'milk', 'sugar', 'baking_powder'], 'waffles.batter');
const fillIron = dose('fill_waffles', 'Налить тесто в вафельницу', 'table',
    [waffleBatter.output], 'waffles.filled', 'waffle_batter');
const bakeWaffles = {
    id: 'bake_waffles', label: 'Испечь вафли', verb: 'heat', zone: 'heat',
    inputs: [fillIron.output], output: 'waffles.baked',
    params: { vessel: 'waffle_iron', product: 'waffles', ...BALANCE.waffles },
};
const waffles = dish('waffles', 'Бельгийские вафли', waffleBatter.inputs,
    [waffleBatter, fillIron, bakeWaffles, serve('waffles', [bakeWaffles.output])],
    bakeWaffles.output, { mix_waffles: 0.2, fill_waffles: 0.3, bake_waffles: 0.5 }, 'cooked');

const boatDough = mix('mix_khachapuri', 'Замесить дрожжевое тесто', 'pizza_dough',
    ['flour', 'water', 'yeast'], 'khachapuri.mixed');
const boat = {
    id: 'shape_khachapuri', label: 'Сформировать лодочку', verb: 'shape', zone: 'table',
    inputs: [boatDough.output], output: 'khachapuri.shaped',
    params: { form: 'khachapuri', presses: BALANCE.khachapuri.presses },
};
const cheeseBoat = assemble('fill_khachapuri', 'Наполнить лодочку сыром', 'khachapuri_fill',
    [boat.output, 'cheese'], 'khachapuri.prepared');
const bakeBoat = {
    id: 'bake_khachapuri', label: 'Испечь хачапури', verb: 'heat', zone: 'heat',
    inputs: [cheeseBoat.output], output: 'khachapuri.baked',
    params: { vessel: 'oven', product: 'khachapuri', targetSec: BALANCE.khachapuri.targetSec,
        events: [{ type: 'rotate', atProgress: BALANCE.khachapuri.rotateAt }] },
};
const khachapuri = dish('khachapuri', 'Хачапури по-аджарски', [...boatDough.inputs, 'cheese', 'egg'],
    [boatDough, boat, cheeseBoat, bakeBoat, { ...serve('khachapuri', [bakeBoat.output, 'egg']), label: 'Разбить яйцо в центр' }],
    bakeBoat.output, { mix_khachapuri: 0.15, shape_khachapuri: 0.25, fill_khachapuri: 0.1, bake_khachapuri: 0.5 }, 'cooked');

const shakeMix = mix('mix_milkshake', 'Размешать клубнику с пломбиром', 'milkshake',
    ['strawberry', 'ice_cream', 'milk'], 'milkshake.mixed', false);
const shakePour = dose('pour_milkshake', 'Налить коктейль в стакан', 'table',
    [shakeMix.output], 'milkshake.poured', 'milkshake');
const milkshake = dish('milkshake', 'Клубничный молочный коктейль', [...shakeMix.inputs, 'whipped_cream'],
    [shakeMix, shakePour, serve('milkshake', [shakePour.output, 'whipped_cream'])],
    shakePour.output, { mix_milkshake: 0.6, pour_milkshake: 0.4 }, 'dose_milkshake_exact');

const milk = potStep('heat_cocoa_milk', 'Нагреть молоко', 'cocoa_milk', ['milk'], 'cocoa_milk.heated', BALANCE.cocoa.pot);
const cocoaMix = mix('mix_cocoa', 'Размешать какао в молоке', 'cocoa', [milk.output, 'cocoa_powder'], 'cocoa.mixed', false);
const cocoa = dish('cocoa', 'Какао с маршмеллоу', ['milk', 'cocoa_powder', 'marshmallow'],
    [milk, cocoaMix, serve('cocoa', [cocoaMix.output, 'marshmallow'])],
    cocoaMix.output, { heat_cocoa_milk: 0.4, mix_cocoa: 0.6 }, 'smooth');

const coffee = dose('soak_tiramisu', 'Пропитать савоярди кофе', 'table', ['savoiardi', 'coffee'], 'savoiardi.soaked', 'coffee');
const layers = assemble('build_tiramisu', 'Выложить печенье, крем и какао', 'tiramisu_build',
    [coffee.output, 'mascarpone', 'cocoa_powder'], 'tiramisu.layered');
const tiramisu = dish('tiramisu', 'Тирамису', ['savoiardi', 'coffee', 'mascarpone', 'cocoa_powder'],
    [coffee, layers, serve('tiramisu', [layers.output])], layers.output, { soak_tiramisu: 0.45, build_tiramisu: 0.55 }, 'exact');

const pocketMushrooms = cutIngredient('mushroom', 'slices', 'шампиньоны');
const pockets = {
    id: 'shape_gnome_pockets', label: 'Сложить грибные кармашки', verb: 'shape', zone: 'table',
    inputs: ['flour', 'water', pocketMushrooms.output], output: 'gnome_pockets.shaped',
    params: { form: 'gnome_pockets', presses: BALANCE.gnomePockets.presses },
};
const friedPockets = turn('fry_gnome_pockets', 'Обжарить кармашки', 'gnome_pockets', pockets.output, BALANCE.gnomePockets.pan);
const gnome_pockets = dish('gnome_pockets', 'Грибные кармашки гнома', ['mushroom', 'flour', 'water'],
    [pocketMushrooms, pockets, friedPockets, serve('gnome_pockets', [friedPockets.output])],
    friedPockets.output, { cut_mushroom: 0.2, shape_gnome_pockets: 0.35, fry_gnome_pockets: 0.45 }, 'golden');

const dough = mix('mix_chebureki', 'Замесить пресное тесто', 'dough', ['flour', 'water', 'egg'], 'dough.mixed');
const turnovers = {
    id: 'shape_chebureki', label: 'Слепить чебуреки', verb: 'shape', zone: 'table',
    inputs: [dough.output, 'mince'], output: 'chebureki.shaped', params: { form: 'chebureki', presses: BALANCE.chebureki.presses },
};
const friedTurnovers = turn('fry_chebureki', 'Обжарить с двух сторон', 'chebureki', turnovers.output, BALANCE.chebureki.pan);
const chebureki = dish('chebureki', 'Чебуреки', [...dough.inputs, 'mince'],
    [dough, turnovers, friedTurnovers, serve('chebureki', [friedTurnovers.output])], friedTurnovers.output,
    { mix_chebureki: 0.2, shape_chebureki: 0.3, fry_chebureki: 0.5 }, 'golden');

const skewerCuts = cutGroup('cut_shashlik', 'Нарезать мясо и лук', ['meat', 'onion'], 'shashlik.cut',
    [['meat', 'chunks'], ['onion', 'dice']]);
const skewer = { id: 'shape_shashlik', label: 'Нанизать мясо и лук на шампур', verb: 'shape', zone: 'table',
    inputs: [skewerCuts.output], output: 'shashlik.shaped', params: { form: 'shashlik', presses: BALANCE.shashlik.presses } };
const grill = turn('grill_shashlik', 'Обжарить шашлык на углях', 'shashlik', skewer.output, BALANCE.shashlik.pan);
const shashlik = dish('shashlik', 'Шашлык', ['meat', 'onion'],
    [skewerCuts, skewer, grill, serve('shashlik', [grill.output])], grill.output,
    { cut_shashlik: 0.15, shape_shashlik: 0.25, grill_shashlik: 0.6 }, 'golden');

const wokCuts = cutGroup('cut_wok', 'Нарезать перец и морковь соломкой', ['bell_pepper', 'carrot'], 'wok.cut',
    [['bell_pepper', 'sticks'], ['carrot', 'sticks']]);
const stirFry = {
    ...turn('fry_wok', 'Подбросить лапшу с курицей и овощами', 'wok', wokCuts.output, BALANCE.wok.pan),
    inputs: [wokCuts.output, 'egg_noodles', 'chicken_strips'],
};
const soy = dose('dress_wok', 'Добавить соевый соус', 'table', [stirFry.output, 'soy_sauce'], 'wok.dressed', 'soy_sauce');
const wok = dish('wok', 'Вок с курицей', [...wokCuts.inputs, 'egg_noodles', 'chicken_strips', 'soy_sauce'],
    [wokCuts, stirFry, soy, serve('wok', [soy.output])], soy.output,
    { cut_wok: 0.2, fry_wok: 0.55, dress_wok: 0.25 }, 'golden');

const pilafCuts = cutGroup('cut_pilaf', 'Нарезать мясо, лук и морковь', ['meat', 'onion', 'carrot'], 'pilaf.cut',
    [['meat', 'chunks'], ['onion', 'dice'], ['carrot', 'dice']]);
const zirvak = turn('fry_pilaf', 'Обжарить мясо с луком и морковью', 'pilaf_zirvak', pilafCuts.output, BALANCE.pilaf.pan);
const rice = potStep('boil_pilaf', 'Довести плов с рисом', 'pilaf', [zirvak.output, 'long_grain_rice'], 'pilaf.boiled', BALANCE.pilaf.pot);
const riceDish = dish('pilaf', 'Плов', ['meat', 'onion', 'carrot', 'long_grain_rice'],
    [pilafCuts, zirvak, rice, serve('pilaf', [rice.output])], rice.output, { boil_pilaf: 1 }, 'golden');
const pilaf = {
    ...riceDish,
    components: [
        { ...riceDish.components[0], qualityWeight: 0.55 },
        { ...baseComponent(zirvak.output, { cut_pilaf: 0.3, fry_pilaf: 0.7 }),
            id: 'zirvak', role: 'addition', qualityWeight: 0.45 },
    ],
    requirements: [{ component: 'main', state: 'golden', weight: 0.55 }, { component: 'zirvak', state: 'golden', weight: 0.45 }],
};

const noodles = potStep('boil_ramen', 'Сварить лапшу', 'ramen_noodles', ['ramen_noodles', 'water'],
    'ramen_noodles.boiled', BALANCE.ramen.pot);
const broth = dose('pour_ramen', 'Залить лапшу бульоном', 'table', [noodles.output, 'ramen_broth'], 'ramen.poured', 'ramen_broth');
const ramenDish = dish('ramen', 'Рамен', ['ramen_noodles', 'water', 'ramen_broth', 'chashu', 'ajitama'],
    [noodles, broth, serve('ramen', [broth.output, 'chashu', 'ajitama'])], broth.output, { pour_ramen: 1 }, 'dose_ramen_broth_exact');
const ramen = {
    ...ramenDish,
    components: [
        { ...ramenDish.components[0], qualityWeight: 0.4 },
        { ...baseComponent(noodles.output, { boil_ramen: 1 }), id: 'noodles', role: 'addition', qualityWeight: 0.6 },
    ],
    requirements: [{ component: 'main', state: 'dose_ramen_broth_exact', weight: 0.4 }, { component: 'noodles', state: 'golden', weight: 0.6 }],
};

const shawarmaChicken = turn('fry_shawarma', 'Обжарить курицу', 'shawarma_chicken', 'chicken', BALANCE.caesar.chicken);
const shawarmaCuts = cutGroup('cut_shawarma', 'Нарезать помидор и огурец', ['tomato', 'cucumber'], 'shawarma.vegetables',
    [['tomato', 'slices'], ['cucumber', 'slices']]);
const shawarmaSauce = dose('dress_shawarma', 'Полить начинку майонезом', 'table',
    ['lavash', shawarmaChicken.output, shawarmaCuts.output, 'mayonnaise'], 'shawarma.dressed', 'mayonnaise');
const wrap = { id: 'wrap_shawarma', label: 'Завернуть шаурму', verb: 'shape', zone: 'table',
    inputs: [shawarmaSauce.output], output: 'shawarma.wrapped', params: { form: 'shawarma', presses: BALANCE.shawarma.presses } };
const shawarma = dish('shawarma', 'Шаурма с курицей', ['lavash', 'chicken', ...shawarmaCuts.inputs, 'mayonnaise'],
    [shawarmaChicken, shawarmaCuts, shawarmaSauce, wrap, serve('shawarma', [wrap.output])], wrap.output,
    { fry_shawarma: 0.35, cut_shawarma: 0.15, dress_shawarma: 0.2, wrap_shawarma: 0.3 }, 'even');

const scoops = assemble('scoop_sundae', 'Сложить шарики в креманку', 'sundae_build',
    ['vanilla_ice', 'chocolate_ice', 'strawberry_ice'], 'sundae.scooped');
const sundae = dish('sundae', 'Мороженое в креманке', scoops.inputs,
    [scoops, { ...serve('sundae', [scoops.output]), label: 'Украсить мороженое' }],
    scoops.output, { scoop_sundae: 1 }, 'scooped');

export const CLASSIC_RECIPES = { waffles, sundae, khachapuri, chebureki, gnome_pockets, shawarma, ramen, milkshake, cocoa, tiramisu, shashlik, pilaf, wok };
