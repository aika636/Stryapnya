export const scoring = () => ({
    criticalBaseTags: ['burnt', 'raw_center'], criticalBaseStarCap: 2, missingBaseStarCap: 2, incompatibleExtras: [],
});

export const mixEgg = { id: 'mix_egg', label: 'Смешать яйца', verb: 'mix', zone: 'table', inputs: ['egg'], output: 'egg.mixed', params: { product: 'egg', passes: 4, targetUniformity: 0.8 } };
export const fryEgg = { id: 'fry_egg', label: 'Пожарить омлет', verb: 'turn', zone: 'heat', inputs: ['egg.mixed'], output: 'egg.fried', params: { vessel: 'pan', product: 'egg', sideTargetSec: [9, 7], windowSec: 2.5, turns: 1 } };

const BROTH_PORTIONS = ['soup.boiled', 'beet_soup.boiled', 'compote.boiled'];

export function plate(...inputs) {
    let layout = 'single';
    if (inputs.length > 1) layout = 'main_and_side';
    else if (BROTH_PORTIONS.includes(inputs[0])) layout = 'bowl';
    return { id: 'plate', label: 'Собрать блюдо', verb: 'assemble', zone: 'serve', inputs, output: 'dish', params: { layout, snap: true } };
}

export function cutIngredient(product, mode, label) {
    return { id: `cut_${product}`, label: `Нарезать ${label}`, verb: 'cut', zone: 'table',
        inputs: [product], output: `${product}.cut`, params: { product, mode } };
}

export function baseComponent(result, technique) {
    return { id: 'main', role: 'base', required: true, result, qualityWeight: 1, technique };
}
