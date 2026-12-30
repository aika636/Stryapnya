import { NOODLE_NAME } from '../core/noodle-toppings.js?v=0.11.0';
import { assemble, cutGroup, dish, mix } from './popular-recipe-parts.js?v=0.11.0';

function transfer(id, label, inputs, output = 'dish') {
    return assemble(id, label, id, inputs, output, output === 'dish' ? 'serve' : 'table');
}

function heat(id, label, inputs, output, targetSec, vessel = 'pot') {
    return { id, label, verb: 'heat', zone: 'heat', inputs, output,
        params: { vessel, product: `thirteen_${id}`, targetSec, windowSec: 3 } };
}

function cut(id, label, input, output, product, mode) {
    return cutGroup(id, label, [input], output, [[product, mode]]);
}

function variant(label, ingredients = [], steps = [], portion) {
    return { label, ingredients, steps, portion };
}

const noodlesOptions = { plain: variant(NOODLE_NAME) };

const cheesecakeOptions = {
    plain: variant('Без топпинга'),
    berry: variant('С ягодным соусом', ['cheesecake_berry'], [], 'cheesecake_berry'),
    caramel: variant('С солёной карамелью', ['salted_caramel'], [], 'salted_caramel'),
};

const okroshkaOptions = {
    kvass: variant('На квасе', ['kvass', 'sour_cream']),
    kefir: variant('На кефире', ['kefir', 'mineral_water']),
};

const toastOptions = {
    plain: variant('Без добавок'),
    salmon: variant('С красной рыбой', ['salmon'], [], 'salmon'),
    cherry: variant('С помидорами черри', ['cherry_tomato'], [
        cut('avocado_toast_cherry', 'Разрезать черри пополам', 'cherry_tomato', 'thirteen_toast.cherry', 'cherry_tomato', 'halves'),
    ], 'thirteen_toast.cherry'),
    sesame_chili: variant('С кунжутом и чили', ['sesame_chili'], [], 'sesame_chili'),
};

export const THIRTEEN_MENU = {
    spicy_cream_noodles: noodlesOptions, cheesecake: cheesecakeOptions,
    okroshka: okroshkaOptions, avocado_toast: toastOptions,
};

const noodleIngredients = ['instant_noodle_brick', 'water', 'cooking_cream', 'chili_oil', 'grated_parmesan'];

function noodles() {
    const result = 'thirteen_noodles.coated';
    return dish('spicy_cream_noodles', NOODLE_NAME, noodleIngredients, [
        heat('noodles_boil', 'Сварить лапшу', ['instant_noodle_brick', 'water'], 'thirteen_noodles.boiled', 7),
        transfer('noodles_drain', 'Слить часть воды', ['thirteen_noodles.boiled'], 'thirteen_noodles.drained'),
        transfer('noodles_season', 'Добавить приправу, сливки и сыр',
            ['thirteen_noodles.drained', 'chili_oil', 'cooking_cream', 'grated_parmesan'], 'thirteen_noodles.seasoned'),
        mix('noodles_sauce', 'Перемешать лапшу в соусе', 'thirteen_noodles', ['thirteen_noodles.seasoned'], result),
        transfer('thirteen_noodles_serve', 'Переложить лапшу в миску подачи', [result]),
    ], result, { noodles_boil: 0.5, noodles_sauce: 0.5 }, 'thirteen_ready');
}

function cheesecake(option) {
    const serving = option.portion ? [option.portion] : [];
    const result = 'thirteen_cake.slice';
    return dish('cheesecake', 'Чизкейк «Нью-Йорк»', ['base_biscuits', 'butter', 'cream_cheese', 'sugar', 'egg', ...option.ingredients], [
        mix('cheesecake_crumbs', 'Измельчить печенье с маслом', 'thirteen_crumbs', ['base_biscuits', 'butter'], 'thirteen_cake.crumbs'),
        transfer('cheesecake_press', 'Утрамбовать основу', ['thirteen_cake.crumbs'], 'thirteen_cake.crust'),
        mix('cheesecake_whisk', 'Взбить сыр с сахаром и яйцами', 'thirteen_filling', ['cream_cheese', 'sugar', 'egg'], 'thirteen_cake.filling'),
        transfer('cheesecake_fill', 'Вылить начинку', ['thirteen_cake.crust', 'thirteen_cake.filling'], 'thirteen_cake.batter'),
        heat('cheesecake_bake', 'Запечь чизкейк', ['thirteen_cake.batter'], 'thirteen_cake.baked', 11, 'oven'),
        transfer('cheesecake_cool', 'Остудить чизкейк', ['thirteen_cake.baked'], 'thirteen_cake.cooled'),
        transfer('cheesecake_release', 'Снять кольцо', ['thirteen_cake.cooled'], 'thirteen_cake.whole'),
        cut('cheesecake_slice', 'Отрезать кусок', 'thirteen_cake.whole', result, 'cheesecake_wedge', 'wedge'),
        transfer(serving.length ? 'thirteen_cake_topped' : 'thirteen_cake_serve', 'Переложить кусок', [result, ...serving]),
    ], result, { cheesecake_crumbs: 0.15, cheesecake_whisk: 0.2, cheesecake_bake: 0.5, cheesecake_slice: 0.15 }, 'thirteen_ready');
}

const okroshkaCuts = [
    ['potato', 'Нарезать картофель', 'thirteen_okroshka.potatoes', 'okroshka_potato', 'dice'],
    ['egg', 'Нарезать яйцо', 'thirteen_okroshka.eggs', 'okroshka_egg', 'dice'],
    ['cucumber', 'Нарезать огурец', 'cucumber', 'okroshka_cucumber', 'dice'],
    ['radish', 'Нарезать редис', 'radish', 'radish', 'dice'],
    ['sausage', 'Нарезать колбасу', 'bologna', 'okroshka_sausage', 'dice'],
    ['dill', 'Порубить укроп', 'dill', 'okroshka_dill', 'chop'],
    ['onion', 'Порубить зелёный лук', 'green_onion', 'green_onion', 'chop'],
];

function okroshka(option) {
    const kvass = option === okroshkaOptions.kvass;
    const liquid = kvass ? 'kvass' : 'kefir';
    const result = 'thirteen_okroshka.' + liquid;
    return dish('okroshka', 'Окрошка ' + option.label.toLowerCase(), [
        'potato', 'egg', 'water', 'cucumber', 'radish', 'bologna', 'dill', 'green_onion', ...option.ingredients,
    ], [
        heat('okroshka_boil', 'Отварить картофель', ['potato', 'water'], 'thirteen_okroshka.potatoes', 10),
        heat('okroshka_boil_egg', 'Отварить яйца', ['egg'], 'thirteen_okroshka.eggs', 7),
        ...okroshkaCuts.map(([key, label, input, product, mode]) =>
            cut('okroshka_' + key, label, input, 'thirteen_okroshka.cut_' + key, product, mode)),
        transfer('okroshka_assemble', 'Сложить нарезку', okroshkaCuts.map(([key]) => 'thirteen_okroshka.cut_' + key), 'thirteen_okroshka.mixed'),
        { id: 'okroshka_pour', label: kvass ? 'Влить квас' : 'Влить кефир', verb: 'dose', zone: 'table',
            inputs: ['thirteen_okroshka.mixed', liquid], output: kvass ? result : 'thirteen_okroshka.kefir_base', params: { source: liquid } },
        ...(!kvass ? [{ id: 'okroshka_water', label: 'Добавить минералку', verb: 'dose', zone: 'table',
            inputs: ['thirteen_okroshka.kefir_base', 'mineral_water'], output: result, params: { source: 'mineral_water' } }] : []),
        transfer(kvass ? 'thirteen_okroshka_topped' : 'thirteen_okroshka_serve', 'Подать окрошку', kvass ? [result, 'sour_cream'] : [result]),
    ], result, { okroshka_boil: 0.25, okroshka_boil_egg: 0.1, okroshka_potato: 0.15,
        okroshka_cucumber: 0.1, okroshka_radish: 0.1, okroshka_pour: 0.3 }, 'thirteen_ready');
}

function toast(option) {
    const result = 'thirteen_toast.prepared';
    const salmon = option.portion === 'salmon';
    const topping = option.portion && !salmon ? [option.portion] : [];
    const recipe = dish('avocado_toast', 'Тост с авокадо и яйцом пашот',
        ['sourdough', 'avocado', 'lemon', 'fine_salt', 'egg', 'water', ...option.ingredients], [
        heat('avocado_toast_bread', 'Поджарить ломоть в тостере', ['sourdough'], 'thirteen_toast.toasted', 7, 'oven'),
        cut('avocado_toast_cut', 'Разрезать авокадо пополам', 'avocado', 'thirteen_toast.halves', 'toast_avocado', 'halves'),
        transfer('avocado_toast_pit', 'Вынуть косточку', ['thirteen_toast.halves'], 'thirteen_toast.pitted'),
        transfer('avocado_toast_scoop', 'Переложить мякоть в миску', ['thirteen_toast.pitted'], 'thirteen_toast.flesh'),
        mix('avocado_toast_mash', 'Размять с лимоном и солью', 'thirteen_avocado',
            ['thirteen_toast.flesh', 'lemon', 'fine_salt'], 'thirteen_toast.mashed'),
        transfer('avocado_toast_spread', 'Намазать авокадо', ['thirteen_toast.toasted', 'thirteen_toast.mashed'], 'thirteen_toast.spread'),
        mix('avocado_toast_vortex', 'Сделать воронку', 'thirteen_vortex', ['water'], 'thirteen_toast.vortex', false),
        heat('avocado_toast_poach', 'Сварить пашот', ['thirteen_toast.vortex', 'egg'], 'thirteen_toast.poached', 7),
        ...option.steps,
        salmon ? transfer('avocado_toast_place_salmon', 'Собрать тост с лососем',
            ['thirteen_toast.spread', 'salmon', 'thirteen_toast.poached'], result)
            : transfer('avocado_toast_place', 'Выложить яйцо', ['thirteen_toast.spread', 'thirteen_toast.poached'], result),
        transfer(topping.length ? 'thirteen_toast_topped' : 'thirteen_toast_serve', 'Подать тост', [result, ...topping]),
    ], result, { avocado_toast_bread: 0.25, avocado_toast_mash: 0.25, avocado_toast_poach: 0.5 }, 'thirteen_ready');
    return withServingComponents(recipe, topping);
}

function withServingComponents(recipe, toppings) {
    const result = toppings[0];
    const added = recipe.steps.find(step => step.output === result);
    if (!added) return recipe;
    const [main] = recipe.components;
    return { ...recipe, components: [
        { ...main, qualityWeight: 0.85 },
        { id: 'topping', role: 'addition', required: true, result, qualityWeight: 0.15, technique: { [added.id]: 1 } },
    ] };
}

const builders = { cheesecake, okroshka, avocado_toast: toast };
export const PARTY_THIRTEEN_TEMPLATES = Object.fromEntries(Object.entries(builders).map(([id, build]) => {
    const options = THIRTEEN_MENU[id];
    const recipes = Object.fromEntries(Object.entries(options).map(([key, option]) => [key, build(option)]));
    const [defaultForm] = Object.keys(options);
    const additions = Object.entries(options).map(([product, option]) =>
        ({ product, label: option.label, forms: [option.label.toLowerCase()], form: true, frames: [] }));
    return [id, { base: recipes[defaultForm], forms: recipes, defaultForm, additions, exclusions: [] }];
}));
export const PARTY_THIRTEEN_RECIPES = {
    spicy_cream_noodles: noodles(),
    ...Object.fromEntries(Object.entries(PARTY_THIRTEEN_TEMPLATES).map(([id, template]) => [id, template.base])),
};
