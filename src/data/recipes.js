import { BALANCE } from '../core/balance.js?v=0.11.0';

import { fryEgg, mixEgg, plate, scoring } from './recipe-parts.js?v=0.11.0';
import { COMPOTE, instantiate, TEMPLATES } from './templates.js?v=0.11.0';
import { OLIVIER } from './popular-recipes.js?v=0.11.0';

const fryerHeat = {
    vessel: 'fryer', targetSec: 9, windowSec: 2.5,
    events: [{ type: 'separate', atProgress: 0.34 }, { type: 'separate', atProgress: 0.69 }],
};
const quick = BALANCE.quick;
const quickCuts = (...products) => ({ products: products.map(product => ({ product, mode: 'quick' })) });
export const RECIPES = {
    mashed_potatoes: instantiate(TEMPLATES.mashed_potatoes),
    vareniki: instantiate(TEMPLATES.vareniki),
    doughnuts: instantiate(TEMPLATES.doughnuts),
    cupcakes: instantiate(TEMPLATES.cupcakes),
    rolls: instantiate(TEMPLATES.rolls),
    carbonara: instantiate(TEMPLATES.carbonara),
    caesar: instantiate(TEMPLATES.caesar),
    fried_potatoes: instantiate(TEMPLATES.fried_potatoes),
    pizza: instantiate(TEMPLATES.pizza),
    burger: instantiate(TEMPLATES.burger),
    olivier: OLIVIER,
    pancakes: instantiate(TEMPLATES.pancakes),
    fries: {
        id: 'fries', name: 'Картошка фри',
        ingredients: ['potato'],
        components: [
            { id: 'main', role: 'base', required: true, result: 'potato.fried', qualityWeight: 1, technique: { cut_potato: 0.3, fry_potato: 0.7 } },
        ],
        steps: [
            { id: 'cut_potato', label: 'Нарезать картофель', verb: 'cut', zone: 'table', inputs: ['potato'], output: 'potato.cut', params: { product: 'potato', mode: 'sticks' } },
            { id: 'fry_potato', label: 'Пожарить фри', verb: 'heat', zone: 'heat', inputs: ['potato.cut'], output: 'potato.fried', params: fryerHeat },
            plate('potato.fried'),
        ],
        requirements: [{ component: 'main', state: 'cooked', weight: 1 }],
        scoring: scoring(),
    },
    meat_with_fries: {
        id: 'meat_with_fries', name: 'Жареное мясо кусочками с фри',
        ingredients: ['meat', 'potato'],
        components: [
            { id: 'main', role: 'base', required: true, result: 'meat.fried', qualityWeight: 0.6, technique: { cut_meat: 0.3, fry_meat: 0.7 } },
            { id: 'side', role: 'addition', required: true, result: 'potato.fried', qualityWeight: 0.4, technique: { cut_potato: 0.3, fry_potato: 0.7 } },
        ],
        steps: [
            { id: 'cut_meat', label: 'Нарезать мясо', verb: 'cut', zone: 'table', inputs: ['meat'], output: 'meat.cut', params: { product: 'meat', mode: 'chunks' } },
            { id: 'fry_meat', label: 'Перевернуть мясо', verb: 'turn', zone: 'heat', inputs: ['meat.cut'], output: 'meat.fried', params: { vessel: 'pan', product: 'meat', sideTargetSec: [8.5, 7.5], windowSec: 2.5, turns: 1 } },
            { id: 'cut_potato', label: 'Нарезать картофель', verb: 'cut', zone: 'table', inputs: ['potato'], output: 'potato.cut', params: { product: 'potato', mode: 'sticks' } },
            { id: 'fry_potato', label: 'Пожарить фри', verb: 'heat', zone: 'heat', inputs: ['potato.cut'], output: 'potato.fried', params: fryerHeat },
            plate('meat.fried', 'potato.fried'),
        ],
        requirements: [{ component: 'main', state: 'cooked', weight: 0.7 }, { component: 'side', state: 'cooked', weight: 0.3 }],
        scoring: scoring(),
    },
    omelette: {
        id: 'omelette', name: 'Омлет с помидором',
        ingredients: ['egg', 'tomato'],
        components: [
            { id: 'main', role: 'base', required: true, result: 'egg.fried', qualityWeight: 0.7, technique: { mix_egg: 0.4, fry_egg: 0.6 } },
            { id: 'side', role: 'addition', required: true, result: 'tomato.cut', qualityWeight: 0.3, technique: { cut_tomato: 1 } },
        ],
        steps: [
            mixEgg,
            fryEgg,
            { id: 'cut_tomato', label: 'Нарезать помидор', verb: 'cut', zone: 'table', inputs: ['tomato'], output: 'tomato.cut', params: { product: 'tomato', mode: 'slices' } },
            plate('egg.fried', 'tomato.cut'),
        ],
        requirements: [{ component: 'main', state: 'cooked', weight: 1 }],
        order: [{ ingredient: 'tomato', present: true, weight: 1 }],
        scoring: scoring(),
    },
    veg_soup: instantiate(TEMPLATES.soup),
    omelette_plain: instantiate(TEMPLATES.omelette),
    veg_salad: instantiate(TEMPLATES.salad),
    toast_plain: instantiate(TEMPLATES.toast),
    hot_sandwich: instantiate(TEMPLATES.sandwich),
    apple_compote: COMPOTE,
    beet_soup: instantiate(TEMPLATES.beet_soup),
    buckwheat_mushrooms: instantiate(TEMPLATES.buckwheat_mushrooms),
    fried_egg: instantiate(TEMPLATES.fried_egg),
    pasta_cheese: instantiate(TEMPLATES.pasta_cheese),
    dragon_egg: instantiate(TEMPLATES.dragon_egg),
    pirozhki_cabbage: instantiate(TEMPLATES.pirozhki, { add: ['cabbage'] }),
    pirozhki_apple: instantiate(TEMPLATES.pirozhki, { add: ['apple'] }),
    home_bread: instantiate(TEMPLATES.home_bread),
    semolina_porridge: instantiate(TEMPLATES.semolina_porridge),
    blini: instantiate(TEMPLATES.blini),
    cookies: instantiate(TEMPLATES.cookies),
    lemonade: instantiate(TEMPLATES.lemonade),
    dragon_punch: instantiate(TEMPLATES.dragon_punch),
    moon_porridge: instantiate(TEMPLATES.moon_porridge),
    cookie_trifle: instantiate(TEMPLATES.cookie_trifle),
    chicken_broth: instantiate(TEMPLATES.chicken_broth),
    pelmeni: instantiate(TEMPLATES.pelmeni),
    syrniki: instantiate(TEMPLATES.syrniki),
    charlotte: instantiate(TEMPLATES.charlotte),
    glowcap_soup: instantiate(TEMPLATES.glowcap_soup),
    mushroom_toast: {
        id: 'mushroom_toast', name: 'Грибная гренка', quick: true,
        ingredients: ['bread', 'mushroom'],
        components: [
            { id: 'main', role: 'base', required: true, result: 'toast.fried', qualityWeight: 1, technique: { cut_toast: 0.4, fry_toast: 0.6 } },
        ],
        steps: [
            { id: 'cut_toast', label: 'Нарезать хлеб и грибы', verb: 'cut', zone: 'table', inputs: ['bread', 'mushroom'], output: 'toast.cut', params: quickCuts('bread', 'mushroom') },
            { id: 'fry_toast', label: 'Подрумянить гренку', verb: 'turn', zone: 'heat', inputs: ['toast.cut'], output: 'toast.fried',
                params: { vessel: 'pan', product: 'toast', sideTargetSec: [quick.sideSec], windowSec: quick.panWindowSec, turns: 0 } },
            plate('toast.fried'),
        ],
        requirements: [{ component: 'main', state: 'cooked', weight: 1 }],
        scoring: scoring(),
    },
    quick_salad: {
        id: 'quick_salad', name: 'Овощной салат', quick: true,
        ingredients: ['cucumber', 'tomato'],
        components: [
            { id: 'main', role: 'base', required: true, result: 'salad.mixed', qualityWeight: 1, technique: { cut_salad: 0.5, mix_salad: 0.5 } },
        ],
        steps: [
            { id: 'cut_salad', label: 'Нарезать огурец и помидор', verb: 'cut', zone: 'table', inputs: ['cucumber', 'tomato'], output: 'salad.cut', params: quickCuts('cucumber', 'tomato') },
            { id: 'mix_salad', label: 'Перемешать овощи', verb: 'mix', zone: 'table', inputs: ['salad.cut'], output: 'salad.mixed',
                params: { product: 'salad', passes: quick.saladPasses, targetUniformity: 1, clumps: false } },
            plate('salad.mixed'),
        ],
        requirements: [{ component: 'main', state: 'smooth', weight: 1 }],
        scoring: scoring(),
    },
    cheese_sandwich: {
        id: 'cheese_sandwich', name: 'Горячий бутерброд', quick: true,
        ingredients: ['bread', 'cheese'],
        components: [
            { id: 'main', role: 'base', required: true, result: 'sandwich.fried', qualityWeight: 1, technique: { cut_sandwich: 0.3, fry_sandwich: 0.7 } },
        ],
        steps: [
            { id: 'cut_sandwich', label: 'Нарезать хлеб и сыр', verb: 'cut', zone: 'table', inputs: ['bread', 'cheese'], output: 'sandwich.cut', params: quickCuts('bread', 'cheese') },
            { id: 'fry_sandwich', label: 'Поджарить бутерброд', verb: 'turn', zone: 'heat', inputs: ['sandwich.cut'], output: 'sandwich.fried',
                params: { vessel: 'pan', product: 'sandwich', sideTargetSec: [quick.sideSec, quick.sideSec], windowSec: quick.panWindowSec, turns: 1 } },
            plate('sandwich.fried'),
        ],
        requirements: [{ component: 'main', state: 'cooked', weight: 1 }],
        scoring: scoring(),
    },
};
const { meat_with_fries: meatWithFries } = RECIPES;
RECIPES.meat_bites = {
    ...meatWithFries, id: 'meat_bites', name: 'Жареное мясо кусочками', ingredients: ['meat'],
    components: [{ ...meatWithFries.components[0], qualityWeight: 1 }],
    steps: [...meatWithFries.steps.slice(0, 2), plate('meat.fried')],
    requirements: [{ component: 'main', state: 'cooked', weight: 1 }],
};

export const QUICK_RECIPES = Object.values(RECIPES).filter(recipe => recipe.quick);
