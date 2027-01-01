// Звуки жидкостей и сыпучих продуктов: чем звучит каждый источник и каждая порция.
// Событие текстуры: perSec — частота, hz — высота, rise — подъём тона к концу, sec — длина,
// amp — громкость, noise — доля шума, partial — призвук стенки миски.
const bubbles = (perSec, hz, rise, sec, amp = [0.3, 1]) => ({ perSec, hz, rise, sec, amp });

export const POUR_TYPES = {
    thin: { gain: 0.34, rise: 0.28, layers: [{
        bed: { low: 2200, high: 350, level: 0.11, wobble: 0.35 },
        events: [bubbles(26, [330, 760], 1.6, [0.018, 0.05])] }] },
    fizzy: { gain: 0.32, rise: 0.22, layers: [{
        bed: { low: 3200, high: 500, level: 0.09, wobble: 0.3 },
        events: [bubbles(17, [380, 880], 1.6, [0.015, 0.04]),
            { perSec: 170, hz: [4200, 8500], rise: 1, sec: [0.002, 0.006], amp: [0.14, 0.6], noise: 0.7 }] }] },
    thick: { gain: 0.36, rise: 0.15, layers: [{
        bed: { low: 500, high: 90, level: 0.035, wobble: 0.6 },
        events: [bubbles(4.5, [125, 240], 1.5, [0.07, 0.13], [0.55, 1]),
            { perSec: 4.5, hz: [90, 180], rise: 0.8, sec: [0.04, 0.08], amp: [0.25, 0.6], noise: 0.8 }] }] },
    syrup: { gain: 0.32, rise: 0.12, layers: [{
        bed: { low: 850, high: 180, level: 0.16, wobble: 0.55 },
        events: [bubbles(3, [300, 460], 1.3, [0.07, 0.14], [0.15, 0.45])] }] },
    powder: { gain: 0.25, rise: 0.08, layers: [{
        bed: { low: 6500, high: 2200, level: 0.4, wobble: 0.5 },
        events: [{ perSec: 110, hz: [2500, 5500], rise: 1, sec: [0.003, 0.008], amp: [0.03, 0.15], noise: 0.9 }] }] },
    grain: { gain: 0.3, rise: 0.08, layers: [
        { events: [{ perSec: 34, hz: [2400, 5200], rise: 1, sec: [0.005, 0.012], amp: [0.25, 1], noise: 0.35 }] },
        { events: [{ perSec: 65, hz: [2800, 6200], rise: 1, sec: [0.004, 0.01], amp: [0.2, 0.75], noise: 0.4 }] },
    ] },
    beads: { gain: 0.33, rise: 0.08, layers: [
        { events: [{ perSec: 9, hz: [650, 1500], rise: 0.92, sec: [0.035, 0.06], amp: [0.4, 1], partial: 2.32 }] },
        { events: [{ perSec: 10, hz: [800, 1850], rise: 0.92, sec: [0.025, 0.045], amp: [0.25, 0.8], partial: 2.32 }] },
    ] },
};

const byType = groups => Object.fromEntries(Object.entries(groups)
    .flatMap(([type, ids]) => ids.split(' ').map(id => [id, type])));

export const DOSE_SOUNDS = byType({
    thin: 'kefir milk water red_wine mulled_ladle latte_milk coffee soy_sauce ramen_broth punch mash_milk',
    fizzy: 'mineral_water kvass',
    thick: 'batter pancake_batter waffle_batter cupcake_batter fondant_batter milkshake mayonnaise caesar_dressing buttercream',
    syrup: 'syrup chocolate donut_glaze maple',
    powder: 'semolina sugar',
    grain: 'sushi_rice',
    beads: 'peas',
});

// Порции при сборке блюда. Всё, чего здесь нет, кладётся с мягким стуком.
const PORTION_SOUNDS = byType({
    thin: 'popcorn_oil_bottle chili_oil cooking_cream tom_yum.base tom_yum.boiled',
    thick: 'sour_cream condensed_milk jam mayonnaise ketchup mustard gravy burger_sauce tomato_sauce garlic_cream_sauce ' +
        'thirteen_cake.filling cream_cheese mascarpone medovik.cream cream.whipped whipped_cream meat_sauce sponge.batter ' +
        'thirteen_toast.mashed',
    syrup: 'maple_syrup icing',
    powder: 'powdered_sugar cocoa_powder paprika fine_salt black_pepper mulled_spices dill herbs.cut thirteen_okroshka.cut_dill ' +
        'grated_parmesan extra_parmesan parmesan cheese',
    grain: 'sprinkles sesame breadcrumbs fried_onion dark_chocolate thirteen_cake.crumbs popcorn.salted',
    beads: 'popping_corn',
});
// Когда звук зависит не только от порции, но и от посуды.
const LAYOUT_SOUNDS = {
    soup: ['thin'], glowcap_soup: ['thin'], compote: ['thin'], dragon_punch: ['thin'],
    porridge: ['thick'], porridge_topped: ['thick'], porridge_both: ['thick'],
    moon_porridge: ['thick'], moon_porridge_topped: ['thick'],
    thirteen_okroshka_serve: ['thin'], thirteen_okroshka_topped: ['thin'],
    noodles_drain: ['thin'], medovik_crumb: ['grain'],
};
const PLACEMENT_TIMING = {
    thin: { delay: 0.25, seconds: 0.65 }, thick: { delay: 0.28, seconds: 0.45 }, syrup: { delay: 0.28, seconds: 0.5 },
    powder: { delay: 0.3, seconds: 0.4 }, grain: { delay: 0.3, seconds: 0.45 }, beads: { delay: 0.3, seconds: 0.55 },
};

export function placementSound(layout, portion, index) {
    const type = LAYOUT_SOUNDS[layout]?.[index] ?? PORTION_SOUNDS[portion];
    return type ? { type, ...PLACEMENT_TIMING[type] } : { type: 'put' };
}

// Действия у плиты: влить, досыпать, встряхнуть.
export const TOOL_SOUNDS = {
    pour: { type: 'thin', seconds: 0.7 }, cream: { type: 'thin', seconds: 0.5 }, chili: { type: 'thick', seconds: 0.35 },
    cheese: { type: 'powder', seconds: 0.4 }, load: { type: 'put' }, shake: { type: 'beads', seconds: 0.35 },
    toast: { type: 'grain', seconds: 0.35 }, stir: { type: 'stir' }, absorb: { type: 'stir' }, blend: { type: 'stir' },
    toss: { type: 'stir' },
};
// Украшение: добавки в миску и бокал, мазки по десерту.
export const GARNISH_SOUNDS = { sesame: 'grain', onion: 'powder', corn: 'beads', chips: 'grain' };
export const ART_SOUNDS = { syrup: 'syrup', icing: 'syrup', cream: 'thick', sprinkles: 'grain', nuts: 'grain', foam: 'thin' };
