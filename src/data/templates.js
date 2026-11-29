import { BALANCE } from '../core/balance.js?v=0.10.0';
import { baseComponent, cutIngredient, fryEgg, mixEgg, plate, scoring } from './recipe-parts.js?v=0.10.0';

const carrot = cutIngredient('carrot', 'dice', 'морковь');
const potato = { ...cutIngredient('potato', 'dice', 'картофель'), output: 'potato.diced' };
const onion = cutIngredient('onion', 'dice', 'лук');
const cucumber = cutIngredient('cucumber', 'slices', 'огурец');
const tomato = cutIngredient('tomato', 'slices', 'помидор');
const bread = cutIngredient('bread', 'slices', 'хлеб');
const cheese = cutIngredient('cheese', 'slices', 'сыр');
const apple = cutIngredient('apple', 'slices', 'яблоки');

function base(id, name, ingredients, steps, technique, state) {
    const result = steps.at(-1).output;
    return {
        id, name, ingredients, steps: [...steps, plate(result)],
        components: [baseComponent(result, technique)],
        requirements: [{ component: 'main', state, weight: 1 }],
        scoring: scoring(),
    };
}

function addition(step, attachTo, withLabel, withoutLabel, forms, included = false) {
    const product = step.params.product;
    return {
        product, steps: [step], portion: step.output, attachTo, included,
        weight: 1, requirement: { ingredient: product, present: true },
        withLabel, withoutLabel, forms, frames: [`${product}.raw`, `big.${product}`, step.output, `garnish.${product}`],
    };
}

const withTomato = target => addition(tomato, target, 'помидором', 'помидора',
    ['помидор', 'помидором', 'помидорами', 'помидора', 'помидоров', 'томат', 'томатом', 'томатами', 'томатов']);
const withMushroom = target => addition(cutIngredient('mushroom', 'slices', 'грибы'), target, 'грибами', 'грибов',
    ['грибы', 'грибами', 'грибов', 'грибом', 'шампиньонами', 'шампиньонов']);
const withCheese = target => addition(cheese, target, 'сыром', 'сыра', ['сыр', 'сыром', 'сыра']);
const withHerbs = target => addition(cutIngredient('herbs', 'chop', 'зелень'), target, 'зеленью', 'зелени',
    ['зелень', 'зеленью', 'зелени', 'укропом', 'укропа', 'петрушкой', 'петрушки']);
const withOnion = target => addition(onion, target, 'луком', 'лука', ['лук', 'луком', 'лука'], true);
const withBeet = addition(cutIngredient('beet', 'dice', 'свёклу'), 'boil_soup', 'свёклой', 'свёклы',
    ['свекла', 'свеклой', 'свеклою', 'свеклы', 'свеклу'], true);

function panStep(id, label, product, inputs, turns, sideTargetSec) {
    return { id, label, verb: 'turn', zone: 'heat', inputs, output: `${product}.fried`,
        params: { vessel: 'pan', product, turns, sideTargetSec, windowSec: 2.5 } };
}

const boilSoup = { id: 'boil_soup', label: 'Сварить суп', verb: 'heat', zone: 'heat',
    inputs: [carrot.output, potato.output], output: 'soup.boiled',
    params: { vessel: 'pot', targetSec: 12, windowSec: 3, events: [] } };
const mixSalad = { id: 'mix_salad', label: 'Перемешать овощи', verb: 'mix', zone: 'table',
    inputs: [cucumber.output, tomato.output], output: 'salad.mixed',
    params: { product: 'salad', passes: 4, targetUniformity: 1, clumps: false } };

export const TEMPLATES = {
    omelette: {
        base: base('omelette_plain', 'Омлет', ['egg'], [mixEgg, fryEgg], { mix_egg: 0.4, fry_egg: 0.6 }, 'cooked'),
        additions: [withTomato('fry_egg'), withMushroom('fry_egg'), withCheese('fry_egg'), withHerbs('fry_egg')],
        exclusions: [],
    },
    soup: {
        base: base('veg_soup', 'Овощной суп', ['carrot', 'potato'], [carrot, potato, boilSoup],
            { cut_carrot: 0.15, cut_potato: 0.15, boil_soup: 0.7 }, 'cooked'),
        additions: [withOnion('boil_soup')],
        exclusions: ['onion'],
    },
    beet_soup: {
        base: base('beet_soup', 'Борщ (игровая версия)', ['carrot', 'potato'],
            [carrot, potato, { ...boilSoup, label: 'Сварить суп со свёклой', output: 'beet_soup.boiled' }],
            { cut_carrot: 0.15, cut_potato: 0.15, boil_soup: 0.7 }, 'cooked'),
        additions: [withOnion('boil_soup'), withBeet],
        exclusions: ['onion'],
        gameVersion: true,
    },
    salad: {
        base: base('veg_salad', 'Овощной салат', ['cucumber', 'tomato'], [cucumber, tomato, mixSalad],
            { cut_cucumber: 0.25, cut_tomato: 0.25, mix_salad: 0.5 }, 'smooth'),
        additions: [withOnion('mix_salad'), withHerbs('mix_salad')],
        exclusions: ['onion'],
    },
    toast: {
        base: base('toast_plain', 'Гренки', ['bread'],
            [bread, panStep('fry_toast', 'Подрумянить гренки', 'plain_toast', [bread.output], 0, [6])],
            { cut_bread: 0.35, fry_toast: 0.65 }, 'cooked'),
        additions: [withMushroom('fry_toast'), withCheese('fry_toast')],
        exclusions: [],
    },
    sandwich: {
        base: base('hot_sandwich', 'Горячий бутерброд', ['bread', 'cheese'],
            [bread, cheese, panStep('fry_sandwich', 'Поджарить бутерброд', 'sandwich', [bread.output, cheese.output], 1, [6, 6])],
            { cut_bread: 0.15, cut_cheese: 0.15, fry_sandwich: 0.7 }, 'cooked'),
        additions: [withTomato('fry_sandwich'), withMushroom('fry_sandwich'), withHerbs('fry_sandwich')],
        exclusions: [],
    },
};

export const COMPOTE = {
    ...base('apple_compote', 'Компот из яблок', ['apple'], [
        apple,
        { id: 'boil_compote', label: 'Сварить компот', verb: 'heat', zone: 'heat',
            inputs: [apple.output], output: 'compote.boiled',
            params: { vessel: 'pot', targetSec: 10, windowSec: 3, events: [] } },
    ], { cut_apple: 0.3, boil_compote: 0.7 }, 'cooked'),
    showComposition: true,
};

const dishList = new Intl.ListFormat('ru');

const normalizeWeights = components => {
    const total = components.reduce((sum, component) => sum + component.qualityWeight, 0);
    return components.map(component => ({ ...component, qualityWeight: component.qualityWeight / total }));
};

export function instantiate(template, { add = [], remove = [] } = {}) {
    const { base: recipe, additions, exclusions, gameVersion } = template;
    const allowed = additions.filter(item => !item.included).map(item => item.product);
    if (add.some(product => !allowed.includes(product)) || remove.some(product => !exclusions.includes(product))) {
        throw new Error(`[template] недоступный состав для «${recipe.id}»`);
    }
    const selected = additions.filter(item => (item.included || add.includes(item.product)) && !remove.includes(item.product));
    const extras = selected.filter(item => !item.included);
    const excluded = additions.filter(item => remove.includes(item.product));
    const withExtras = dishList.format(extras.map(item => item.withLabel));
    const without = dishList.format(excluded.map(item => item.withoutLabel));
    const name = recipe.name + (withExtras ? ` с ${withExtras}` : '') + (without ? ` без ${without}` : '');
    const steps = recipe.steps.flatMap(step => {
        const attachments = selected.filter(item => item.attachTo === step.id);
        if (!attachments.length) return [step];
        return [...attachments.flatMap(item => item.steps),
            { ...step, inputs: [...step.inputs, ...attachments.map(item => item.portion)] }];
    });
    const components = [...recipe.components, ...selected.map(item => ({
        id: item.product, role: 'addition', required: true, result: item.portion,
        qualityWeight: BALANCE.recipe.additionQualityWeight * item.weight, technique: { [item.steps.at(-1).id]: 1 },
    }))];
    const order = [
        ...selected.map(item => ({ ...item.requirement, weight: item.weight })),
        ...excluded.map(item => ({ ingredient: item.product, present: false, weight: item.weight })),
    ];
    return { ...recipe, name, steps, components: normalizeWeights(components),
        ingredients: [...recipe.ingredients, ...selected.map(item => item.product)],
        order, gameVersion: Boolean(gameVersion), showComposition: true };
}
