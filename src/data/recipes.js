import { PARTY_THIRTEEN_RECIPES } from './party-thirteen-recipes.js?v=0.11.0';
import { PARTY_TWELVE_RECIPES } from './party-twelve-recipes.js?v=0.11.0';
import { BALANCE } from '../core/balance.js?v=0.11.0';

import { fryEgg, mixEgg, plate, scoring } from './recipe-parts.js?v=0.11.0';
import { COMPOTE, instantiate, TEMPLATES } from './templates.js?v=0.11.0';
import { OVEN_AND_SNACK_RECIPES } from './oven-and-snack-recipes.js?v=0.11.0';
import { WORLD_KITCHEN_RECIPES } from './world-kitchen-recipes.js?v=0.11.0';
import { FONDANT_LATTE_RECIPES } from './fondant-latte-recipes.js?v=0.11.0';
import { PARTY_ELEVEN_RECIPES } from './party-eleven-recipes.js?v=0.11.0';
import { NEW_YEAR_RECIPES } from './new-year-recipes.js?v=0.11.0';
import { CLASSIC_RECIPES } from './classic-recipes.js?v=0.11.0';
import { OLIVIER } from './popular-recipes.js?v=0.11.0';

const fryerHeat = {
    vessel: 'fryer', targetSec: 9, windowSec: 2.5,
    events: [{ type: 'separate', atProgress: 0.34 }, { type: 'separate', atProgress: 0.69 }],
};
export const RECIPES = {
    ...OVEN_AND_SNACK_RECIPES,
    ...WORLD_KITCHEN_RECIPES,
    ...CLASSIC_RECIPES,
    ...FONDANT_LATTE_RECIPES,
    ...NEW_YEAR_RECIPES,
    ...PARTY_ELEVEN_RECIPES,
    ...PARTY_TWELVE_RECIPES,
    ...PARTY_THIRTEEN_RECIPES,
    sprat_toasts: instantiate(TEMPLATES.sprat_toasts, { add: ['cucumber'] }),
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
};
const { meat_with_fries: meatWithFries } = RECIPES;
RECIPES.meat_bites = {
    ...meatWithFries, id: 'meat_bites', name: 'Жареное мясо кусочками', ingredients: ['meat'],
    components: [{ ...meatWithFries.components[0], qualityWeight: 1 }],
    steps: [...meatWithFries.steps.slice(0, 2), plate('meat.fried')],
    requirements: [{ component: 'main', state: 'cooked', weight: 1 }],
};
