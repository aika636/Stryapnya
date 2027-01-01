import { assemble, cutGroup, dish, mix, turn } from './popular-recipe-parts.js?v=0.13.1';
import { baseComponent } from './recipe-parts.js?v=0.13.1';
import { HOMESTYLE_TEMPLATES } from './homestyle-recipes.js?v=0.13.1';

function boil(id, label, product, inputs, output, targetSec) {
    return { id, label, verb: 'heat', zone: 'heat', inputs, output,
        params: { vessel: 'pot', product, targetSec, windowSec: 2.5 } };
}

function shape(id, label, form, inputs, output, presses = 2) {
    return { id, label, verb: 'shape', zone: 'table', inputs, output, params: { form, presses } };
}

const eggs = boil('mimosa.boil_eggs', 'Сварить яйца', 'mimosa_eggs', ['egg'], 'mimosa.eggs', 7);
const vegetables = boil('mimosa.boil_vegetables', 'Сварить картофель и морковь', 'mimosa_vegetables',
    ['potato', 'carrot', 'water'], 'mimosa.vegetables', 8);
const openFish = shape('mimosa.open', 'Открыть рыбные консервы', 'mimosa_open', ['canned_fish'], 'mimosa.opened');
const mashFish = shape('mimosa.fish', 'Размять рыбу вилкой', 'mimosa_fish', [openFish.output], 'mimosa.fish');
const saladOnion = cutGroup('mimosa.cut', 'Нарезать лук для салата', ['onion'], 'mimosa.onion', [['onion', 'dice']]);
const grate = shape('mimosa.grate', 'Натереть овощи и белок', 'mimosa_grate', [vegetables.output, eggs.output], 'mimosa.grated', 3);
const layers = assemble('mimosa.layer', 'Выложить слои в кольцо', 'mimosa_layers',
    [mashFish.output, saladOnion.output, 'mayonnaise', grate.output], 'mimosa.layered');
const yolk = shape('mimosa.yolk', 'Натереть желток сверху', 'mimosa_yolk', [layers.output], 'mimosa.topped');
const saladServe = assemble('mimosa.serve', 'Снять кольцо и подать салат', 'mimosa', [yolk.output], 'dish', 'serve');
const mimosa = dish('mimosa', 'Салат «Мимоза»',
    ['egg', 'potato', 'carrot', 'water', 'canned_fish', 'onion', 'mayonnaise'],
    [eggs, vegetables, openFish, mashFish, saladOnion, grate, layers, yolk, saladServe], yolk.output,
    { [eggs.id]: 0.18, [vegetables.id]: 0.13, [mashFish.id]: 0.08, [saladOnion.id]: 0.07,
        [grate.id]: 0.15, [layers.id]: 0.28, [yolk.id]: 0.11 }, 'eleven_golden');

export const SPRAT_TOPPINGS = {
    cucumber: 'огурцом',
    tomato: 'помидором',
    egg: 'яйцом',
};

const slice = cutGroup('sprat_toasts.slice', 'Нарезать батон', ['baton'], 'sprat_toasts.sliced', [['baton', 'slices']]);
const toast = turn('sprat_toasts.fry', 'Обжарить ломтики батона', 'sprat_toast', slice.output, { sideTargetSec: [5, 4], windowSec: 2.5 });
const rub = shape('sprat_toasts.rub', 'Натереть гренки чесноком', 'sprat_rub', [toast.output, 'garlic'], 'sprat_toasts.rubbed');
const spread = assemble('sprat_toasts.spread', 'Намазать гренки майонезом', 'sprat_spread', [rub.output, 'mayonnaise'], 'sprat_toasts.spread');
const toastEgg = boil('sprat_toasts.boil_egg', 'Сварить яйцо для бутербродов', 'sprat_egg', ['egg'], 'sprat_toasts.egg', 7);
const openSprats = shape('sprat_toasts.open', 'Открыть банку шпрот', 'sprat_open', ['sprats'], 'sprat_toasts.opened');
const lift = shape('sprat_toasts.lift', 'Подхватить шпроты вилкой', 'sprat_lift', [openSprats.output], 'sprat_toasts.lifted');

function spratToasts(topping) {
    const garnish = cutGroup('sprat_toasts.topping', 'Нарезать ' + { cucumber: 'огурец', tomato: 'помидор', egg: 'яйцо' }[topping],
        [topping === 'egg' ? toastEgg.output : topping], `sprat_toasts.${topping}_sliced`,
        [[topping === 'egg' ? 'boiled_egg' : topping, 'slices']]);
    const layer = assemble('sprat_toasts.top', 'Выложить кружочки на гренки', 'sprat_top',
        [spread.output, garnish.output], 'sprat_toasts.topped');
    const build = assemble('sprat_toasts.build', 'Переложить шпроты на гренки', `sprat_build_${topping}`,
        [layer.output, lift.output], `sprat_toasts.ready.${topping}`);
    const serve = assemble('sprat_toasts.serve', 'Подать бутерброды', `sprat_serve_${topping}`, [build.output], 'dish', 'serve');
    const recipe = dish('sprat_toasts', 'Бутерброды со шпротами', ['baton', 'garlic', 'mayonnaise', 'sprats', topping],
        [slice, toast, rub, spread, ...(topping === 'egg' ? [toastEgg] : []), garnish, layer, openSprats, lift, build, serve],
        build.output, { [slice.id]: 0.08, [toast.id]: 0.35, [rub.id]: 0.07,
            [spread.id]: 0.1, [garnish.id]: 0.07, [lift.id]: 0.23, [build.id]: 0.10 }, 'eleven_golden');
    return { ...recipe, topping };
}

export const SPRAT_TOASTS_TEMPLATE = {
    base: spratToasts('cucumber'),
    additions: Object.entries(SPRAT_TOPPINGS).map(([product, withLabel]) => ({
        product, withLabel, form: true, forms: [{ cucumber: 'огурец', tomato: 'помидор', egg: 'яйцо' }[product], withLabel],
        frames: [`${product}.raw`],
    })),
    forms: Object.fromEntries(Object.keys(SPRAT_TOPPINGS).map(topping => [topping, spratToasts(topping)])),
    defaultForm: 'cucumber',
    exclusions: [],
    adjustRecipe: recipe => ({ ...recipe, name: `${recipe.name} с ${SPRAT_TOPPINGS[recipe.topping]}` }),
};

const rice = boil('meatballs_mash.rice', 'Отварить рис', 'meatball_rice', ['long_grain_rice'], 'meatballs_mash.rice', 7);
const meatOnion = cutGroup('meatballs_mash.onion', 'Нарезать лук для фарша', ['onion'], 'meatballs_mash.onion', [['onion', 'dice']]);
const mince = mix('meatballs_mash.mix', 'Смешать фарш с рисом и луком', 'meatball_mince',
    ['mince', rice.output, meatOnion.output], 'meatballs_mash.mixed');
const balls = shape('meatballs_mash.shape', 'Скатать три тефтели', 'meatballs', [mince.output], 'meatballs_mash.shaped', 3);
const sear = turn('meatballs_mash.fry', 'Обжарить тефтели', 'meatballs', balls.output, { sideTargetSec: [6, 5], windowSec: 3 });
const stew = boil('meatballs_mash.stew', 'Потушить в томатно-сметанном соусе', 'meatball_stew',
    [sear.output, 'tomato_sauce', 'sour_cream'], 'meatballs_mash.stewed', 8);
const [potatoes, milk, mash] = HOMESTYLE_TEMPLATES.mashed_potatoes.base.steps;
const meatServe = assemble('meatballs_mash.serve', 'Подать тефтели с пюре', 'meatballs_mash',
    [stew.output, mash.output], 'dish', 'serve');
const meatballs = dish('meatballs_mash', 'Тефтели с картофельным пюре',
    ['long_grain_rice', 'onion', 'mince', 'tomato_sauce', 'sour_cream', 'potato', 'water', 'milk', 'butter'],
    [rice, meatOnion, mince, balls, sear, stew, { ...potatoes, after: stew.id }, milk, mash, meatServe], stew.output,
    { [rice.id]: 0.09, [meatOnion.id]: 0.05, [mince.id]: 0.12, [balls.id]: 0.23, [sear.id]: 0.20, [stew.id]: 0.31 },
    'eleven_golden');
meatballs.components[0].qualityWeight = 0.65;
meatballs.components.push({ ...baseComponent(mash.output, HOMESTYLE_TEMPLATES.mashed_potatoes.base.components[0].technique),
    id: 'mash', qualityWeight: 0.35 });
meatballs.requirements = [{ component: 'main', state: 'eleven_golden', weight: 0.65 },
    { component: 'mash', state: 'tender', weight: 0.35 }];

export const PARTY_ELEVEN_RECIPES = { mimosa, meatballs_mash: meatballs };

export const BLINI_FILLINGS = {
    sour_cream: ['сметаной'],
    jam: ['вареньем', 'джемом'],
    condensed_milk: ['сгущёнкой', 'сгущённым молоком'],
    curd: ['творогом'],
    ham_cheese: ['ветчиной и сыром', 'сыром и ветчиной'],
};

export function foldFilledBlini(recipe) {
    const product = recipe.filling;
    if (!product) return recipe;
    const plate = recipe.steps.at(-1);
    const fillLabel = product === 'sour_cream' ? 'Положить сметану' : 'Выложить начинку';
    const foldLabel = product === 'sour_cream' ? 'Сложить блин со сметаной' : 'Свернуть блин с начинкой';
    const fill = assemble('blini.fill', fillLabel, `blini_fill_${product}`, [...plate.inputs, product], 'blini.filled');
    const fold = shape('blini.fold', foldLabel, 'blini_fold', [fill.output], 'blini.folded');
    const serve = assemble('blini.serve', 'Подать свёрнутый блин', `blini_serve_${product}`, [fold.output], 'dish', 'serve');
    const [main] = recipe.components;
    return { ...recipe, requirements: [{ component: 'main', state: 'eleven_golden', weight: 1 }], steps: [...recipe.steps.slice(0, -1), fill, fold, serve],
        components: [{ ...main, result: fold.output, technique: {
            mix_blini: 0.20, pour_blini: 0.23, fry_blini: 0.37, 'blini.fill': 0.08, 'blini.fold': 0.12,
        } }] };
}
