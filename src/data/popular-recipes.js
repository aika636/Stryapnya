import { BALANCE } from '../core/balance.js?v=0.11.0';
import { baseComponent, cutIngredient, scoring } from './recipe-parts.js?v=0.11.0';

function assemble(id, label, layout, inputs, output, zone = 'table') {
    return { id, label, verb: 'assemble', zone, inputs, output, params: { layout, snap: true } };
}

const serve = (layout, inputs) => assemble('plate', 'Подать блюдо', layout, inputs, 'dish', 'serve');

function dish(id, name, ingredients, steps, result, technique, state) {
    return {
        id, name, ingredients, steps, components: [baseComponent(result, technique)], scoring: scoring(),
        requirements: [{ component: 'main', state, weight: 1 }],
    };
}

function mix(id, label, product, inputs, output, clumps = true) {
    return { id, label, verb: 'mix', zone: 'table', inputs, output, params: { product, passes: 4, clumps } };
}

function dose(id, label, zone, inputs, output, source) {
    return { id, label, verb: 'dose', zone, inputs, output, params: { source } };
}

function turn(id, label, product, input, timing) {
    return { id, label, verb: 'turn', zone: 'heat', inputs: [input], output: `${product}.fried`,
        params: { vessel: 'pan', product, turns: 1, ...timing } };
}

function cutGroup(id, label, inputs, output, products) {
    return { id, label, verb: 'cut', zone: 'table', inputs, output,
        params: { products: products.map(([product, mode]) => ({ product, mode })) } };
}

function option(product, withLabel, forms, attachTo, cut) {
    return { product, withLabel, forms, attachTo, weight: 1, requirement: { ingredient: product, present: true },
        steps: cut ? [cut] : [], portion: cut?.output ?? product, frames: [`${product}.raw`] };
}

const pizzaDough = mix('mix_pizza', 'Замесить тесто', 'pizza_dough', ['flour', 'water', 'yeast'], 'pizza.mixed');
const pizzaShape = { id: 'shape_pizza', label: 'Раскатать круг', verb: 'shape', zone: 'table',
    inputs: ['pizza.mixed'], output: 'pizza.shaped', params: { form: 'pizza', presses: 3 } };
const tomato = cutIngredient('tomato', 'slices', 'помидор');
const pizzaBuild = assemble('build_pizza', 'Собрать пиццу', 'pizza_build_4',
    ['pizza.shaped', 'tomato_sauce', 'cheese', 'tomato.cut'], 'pizza.prepared');
const pizzaBake = { id: 'bake_pizza', label: 'Испечь пиццу', verb: 'heat', zone: 'heat',
    inputs: ['pizza.prepared'], output: 'pizza.baked',
    params: { vessel: 'oven', targetSec: BALANCE.pizza.targetSec, events: [{ type: 'rotate', atProgress: BALANCE.pizza.rotateAt }] } };

const pizza = {
    base: dish('pizza', 'Пицца', [...pizzaDough.inputs, 'tomato', 'tomato_sauce', 'cheese'],
        [pizzaDough, pizzaShape, tomato, pizzaBuild, pizzaBake, serve('pizza', ['pizza.baked'])],
        'pizza.baked', { mix_pizza: 0.1, shape_pizza: 0.15, cut_tomato: 0.1, build_pizza: 0.15, bake_pizza: 0.5 }, 'cooked'),
    additions: [
        option('pepperoni', 'пепперони', ['пепперони', 'колбасой'], 'build_pizza', cutIngredient('pepperoni', 'slices', 'пепперони')),
        option('mushroom', 'грибами', ['грибы', 'грибами', 'грибов', 'шампиньонами'], 'build_pizza', cutIngredient('mushroom', 'slices', 'грибы')),
        option('ham', 'ветчиной', ['ветчина', 'ветчиной', 'ветчины'], 'build_pizza'),
        option('olives', 'оливками', ['оливки', 'оливок', 'оливками', 'маслинами'], 'build_pizza'),
    ],
    exclusions: [],
    adjustRecipe(recipe) {
        const steps = recipe.steps.map(step => step.id === pizzaBuild.id
            ? { ...step, params: { ...step.params, layout: `pizza_build_${step.inputs.length}` } } : step);
        return { ...recipe, steps };
    },
};

const patty = turn('fry_patty', 'Пожарить котлету', 'patty', 'patty', BALANCE.burger.pan);
const burgerVegetables = cutGroup('cut_burger_vegetables', 'Нарезать овощи для бургера',
    ['tomato', 'cucumber', 'onion'], 'burger.vegetables', [['tomato', 'slices'], ['cucumber', 'slices'], ['onion', 'dice']]);
const burgerBuild = assemble('stack_burger', 'Сложить бургер', 'burger_stack_6',
    ['bun_bottom', 'lettuce', 'patty.fried', 'cheese', 'burger.vegetables', 'bun_top'], 'burger.stacked');

const burger = {
    base: dish('burger', 'Бургер', ['patty', ...burgerVegetables.inputs, 'bun_bottom', 'lettuce', 'cheese', 'bun_top'],
        [patty, burgerVegetables, burgerBuild, serve('burger', ['burger.stacked'])],
        'burger.stacked', { fry_patty: 0.55, cut_burger_vegetables: 0.15, stack_burger: 0.3 }, 'layered'),
    additions: [
        option('extra_cheese', 'двойным сыром', ['сыр', 'сыром', 'двойным сыром', 'добавочным сыром'], 'stack_burger'),
        option('bacon', 'беконом', ['бекон', 'бекона', 'беконом'], 'stack_burger'),
        { ...option('burger_sauce', 'соусом', ['соус', 'соуса', 'соусом', 'бургерным соусом'], 'stack_burger'), connector: ' с ' },
    ],
    exclusions: [],
    adjustRecipe(recipe) {
        const steps = recipe.steps.map(step => {
            if (step.id !== burgerBuild.id) return step;
            const inputs = step.inputs.filter(input => input !== 'bun_top').concat('bun_top');
            return { ...step, inputs, params: { ...step.params, layout: `burger_stack_${inputs.length}` } };
        });
        return { ...recipe, steps };
    },
};

const boilOlivier = { id: 'boil_olivier', label: 'Сварить картофель, морковь и яйца', verb: 'heat', zone: 'heat',
    inputs: ['potato', 'carrot', 'egg'], output: 'olivier_veg.boiled',
    params: { vessel: 'pot', ...BALANCE.olivier.pot, autoOutcome: 'burnt' } };
const diceOlivier = cutGroup('dice_olivier', 'Нарезать кубиком', ['olivier_veg.boiled', 'bologna'], 'olivier.diced',
    [['potato', 'dice'], ['carrot', 'dice'], ['boiled_egg', 'dice'], ['bologna', 'dice']]);
const peas = dose('dose_peas', 'Всыпать горошек', 'table', ['olivier.diced', 'peas'], 'olivier.peas', 'peas');
const mayo = dose('dose_mayo', 'Добавить майонез', 'table', ['olivier.peas', 'mayonnaise'], 'olivier.dressed', 'mayonnaise');
const stirOlivier = mix('mix_olivier', 'Перемешать оливье', 'olivier', ['olivier.dressed'], 'olivier.mixed', false);

const olivier = dish('olivier', 'Оливье', [...boilOlivier.inputs, 'bologna', 'peas', 'mayonnaise'],
    [boilOlivier, diceOlivier, peas, mayo, stirOlivier, serve('olivier', ['olivier.mixed'])],
    'olivier.mixed', { boil_olivier: 0.25, dice_olivier: 0.2, dose_peas: 0.1, dose_mayo: 0.2, mix_olivier: 0.25 }, 'balanced');

const pancakeBatter = mix('mix_pancakes', 'Смешать тесто для панкейков', 'pancake_batter',
    ['flour', 'milk', 'egg', 'sugar', 'baking_powder'], 'pancakes.batter');
const pourPancakes = dose('pour_pancakes', 'Налить тесто кругом', 'heat', ['pancakes.batter'], 'pancakes.poured', 'pancake_batter');
const fryPancakes = turn('fry_pancakes', 'Пожарить панкейки', 'pancakes', 'pancakes.poured', BALANCE.pancakes.pan);
const maple = dose('pour_maple', 'Полить кленовым сиропом', 'table', ['pancakes.fried', 'maple_syrup'], 'pancakes.syrup', 'maple');
const pancakeTechnique = { mix_pancakes: 0.2, pour_pancakes: 0.25, fry_pancakes: 0.55 };

const pancakes = {
    base: dish('pancakes', 'Панкейки', pancakeBatter.inputs,
        [pancakeBatter, pourPancakes, fryPancakes, serve('pancakes', ['pancakes.fried'])],
        'pancakes.fried', pancakeTechnique, 'cooked'),
    additions: [
        option('maple_syrup', 'кленовым сиропом', ['кленовым', 'сиропом']),
        option('berries', 'ягодами', ['ягоды', 'ягодами', 'ягод']),
        option('butter', 'сливочным маслом', ['масло', 'маслом', 'сливочным']),
    ],
    exclusions: [],
    adjustRecipe(recipe, selected) {
        const syrup = selected.some(item => item.product === 'maple_syrup');
        const extras = selected.filter(item => item.product !== 'maple_syrup').map(item => item.portion);
        const inputs = [syrup ? maple.output : fryPancakes.output, ...extras];
        const layout = extras.length ? `pancakes_topped_${extras.length}` : 'pancakes';
        const steps = [...recipe.steps.slice(0, -1), ...(syrup ? [maple] : []), serve(layout, inputs)];
        if (!syrup) return { ...recipe, steps };
        const technique = { mix_pancakes: 0.2, pour_pancakes: 0.2, fry_pancakes: 0.45, pour_maple: 0.15 };
        return { ...recipe, steps, components: [baseComponent(maple.output, technique)] };
    },
};

export const POPULAR_TEMPLATES = { pizza, burger, pancakes };
export const OLIVIER = olivier;
