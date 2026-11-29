const scoring = (extra = {}) => ({
    criticalBaseTags: ['burnt', 'raw_center'], criticalBaseStarCap: 2, missingBaseStarCap: 2, incompatibleExtras: [], ...extra,
});
const fryerHeat = {
    vessel: 'fryer', targetSec: 9, windowSec: 2.5,
    events: [{ type: 'separate', atProgress: 0.34 }, { type: 'separate', atProgress: 0.69 }],
};
const mixEgg = { id: 'mix_egg', label: 'Смешать яйца', verb: 'mix', zone: 'table', inputs: ['egg'], output: 'egg.mixed', params: { product: 'egg', passes: 4, targetUniformity: 0.8 } };
const fryEgg = { id: 'fry_egg', label: 'Пожарить омлет', verb: 'turn', zone: 'heat', inputs: ['egg.mixed'], output: 'egg.fried', params: { vessel: 'pan', product: 'egg', sideTargetSec: [9, 7], windowSec: 2.5, turns: 1 } };

export const RECIPES = {
    fries: {
        id: 'fries', name: 'Картошка фри',
        ingredients: ['potato'],
        components: [
            { id: 'main', role: 'base', required: true, result: 'potato.fried', qualityWeight: 1, technique: { cut_potato: 0.3, fry_potato: 0.7 } },
        ],
        steps: [
            { id: 'cut_potato', label: 'Нарезать картофель', verb: 'cut', zone: 'table', inputs: ['potato'], output: 'potato.cut', params: { product: 'potato', mode: 'sticks' } },
            { id: 'fry_potato', label: 'Пожарить фри', verb: 'heat', zone: 'heat', inputs: ['potato.cut'], output: 'potato.fried', params: fryerHeat },
            { id: 'plate', label: 'Собрать блюдо', verb: 'assemble', zone: 'serve', inputs: ['potato.fried'], output: 'dish', params: { layout: 'single', snap: true } },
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
            { id: 'plate', label: 'Собрать блюдо', verb: 'assemble', zone: 'serve', inputs: ['meat.fried', 'potato.fried'], output: 'dish', params: { layout: 'main_and_side', snap: true } },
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
            { id: 'plate', label: 'Собрать блюдо', verb: 'assemble', zone: 'serve', inputs: ['egg.fried', 'tomato.cut'], output: 'dish', params: { layout: 'main_and_side', snap: true } },
        ],
        requirements: [{ component: 'main', state: 'cooked', weight: 1 }],
        scoring: scoring(),
    },
    veg_soup: {
        id: 'veg_soup', name: 'Овощной суп',
        ingredients: ['vegetables'],
        components: [
            { id: 'main', role: 'base', required: true, result: 'soup.boiled', qualityWeight: 1, technique: { cut_veg: 0.3, boil_soup: 0.7 } },
        ],
        steps: [
            { id: 'cut_veg', label: 'Нарезать овощи', verb: 'cut', zone: 'table', inputs: ['vegetables'], output: 'vegetables.cut', params: { products: [{ product: 'carrot', mode: 'dice' }, { product: 'onion', mode: 'dice' }] } },
            { id: 'boil_soup', label: 'Сварить суп', verb: 'heat', zone: 'heat', inputs: ['vegetables.cut'], output: 'soup.boiled', params: { vessel: 'pot', targetSec: 12, windowSec: 3, events: [] } },
            { id: 'plate', label: 'Собрать блюдо', verb: 'assemble', zone: 'serve', inputs: ['soup.boiled'], output: 'dish', params: { layout: 'bowl', snap: true } },
        ],
        requirements: [{ component: 'main', state: 'cooked', weight: 1 }],
        scoring: scoring(),
    },
    omelette_plain: {
        id: 'omelette_plain', name: 'Омлет',
        ingredients: ['egg'],
        components: [
            { id: 'main', role: 'base', required: true, result: 'egg.fried', qualityWeight: 1, technique: { mix_egg: 0.4, fry_egg: 0.6 } },
        ],
        steps: [
            mixEgg,
            fryEgg,
            { id: 'plate', label: 'Собрать блюдо', verb: 'assemble', zone: 'serve', inputs: ['egg.fried'], output: 'dish', params: { layout: 'single', snap: true } },
        ],
        requirements: [{ component: 'main', state: 'cooked', weight: 1 }],
        scoring: scoring(),
    },
};
