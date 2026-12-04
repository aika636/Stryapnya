export const scoring = () => ({
    criticalBaseTags: ['burnt', 'raw_center'], criticalBaseStarCap: 2, missingBaseStarCap: 2, incompatibleExtras: [],
});

export const mixEgg = { id: 'mix_egg', label: 'Смешать яйца', verb: 'mix', zone: 'table', inputs: ['egg'], output: 'egg.mixed', params: { product: 'egg', passes: 4, targetUniformity: 0.8 } };
export const fryEgg = { id: 'fry_egg', label: 'Пожарить омлет', verb: 'turn', zone: 'heat', inputs: ['egg.mixed'], output: 'egg.fried', params: { vessel: 'pan', product: 'egg', sideTargetSec: [9, 7], windowSec: 2.5, turns: 1 } };

const SERVING = {
    'moon_porridge.mixed': 'moon_porridge', 'cookie_trifle.poured': 'cookie_trifle',
    'chicken_broth.boiled': 'chicken_broth',
    'cookie_round.baked': 'cookies', 'cookie_star.baked': 'cookies', 'cookie_heart.baked': 'cookies',
    'lemonade.mixed': 'lemonade', 'dragon_punch.poured': 'dragon_punch',
    'pelmeni.boiled': 'pelmeni', 'syrniki.fried': 'syrniki',
    'porridge.mixed': 'porridge', 'blini.fried': 'blini',
    'potato.fried': 'fries', 'meat.fried': 'meat', 'egg.fried': 'omelette_single',
    'soup.boiled': 'soup', 'beet_soup.boiled': 'soup', 'compote.boiled': 'compote',
    'salad.mixed': 'salad', 'toast.fried': 'toast', 'plain_toast.fried': 'toast', 'sandwich.fried': 'sandwich',
    'pirozhki_cabbage.baked': 'pirozhki', 'pirozhki_apple.baked': 'pirozhki', 'home_bread.baked': 'home_bread',
    'charlotte.baked': 'charlotte', 'glowcap_soup.boiled': 'glowcap_soup',
    'buckwheat.boiled': 'buckwheat', 'pasta.boiled': 'pasta', 'fried_egg.fried': 'fried_egg', 'dragon_egg.fried': 'dragon_egg',
};

export function plate(...inputs) {
    const [main, side] = inputs;
    let layout = SERVING[main];
    if (side === 'tomato.cut') layout = 'omelette';
    else if (side === 'potato.fried') layout = 'meat_with_fries';
    return { id: 'plate', label: 'Подать блюдо', verb: 'assemble', zone: 'serve', inputs, output: 'dish', params: { layout, snap: true } };
}

export function cutIngredient(product, mode, label) {
    return { id: `cut_${product}`, label: `Нарезать ${label}`, verb: 'cut', zone: 'table',
        inputs: [product], output: `${product}.cut`, params: { product, mode } };
}

export function baseComponent(result, technique) {
    return { id: 'main', role: 'base', required: true, result, qualityWeight: 1, technique };
}
