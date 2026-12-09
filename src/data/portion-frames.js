import { popularDish, popularOutcome } from './popular-frames.js?v=0.11.0';
import { INGREDIENTS } from './ingredients.js?v=0.11.0';

const ALIASES = {
    'extra_parmesan.raw': 'parmesan.raw',
    'vegetables.raw': 'veg.raw', 'vegetables.cut': 'veg.cut', 'egg.fried': 'omelette.cooked',
    'soup.boiled': 'soup.plain', 'beet_soup.boiled': 'beet_soup.cooked',
    'loaf.shaped': 'shape.loaf', 'loaf.scored': 'shape.loaf.scored', 'pirozhok.shaped': 'shape.pirozhok',
    'compote.boiled': 'compote.cooked', 'potato.fried': 'fries.golden',
    'sponge.batter': 'sponge.pitcher',
    'glowcap.cut': 'glowcap.sliced',
};
const BROTH_OUTCOMES = ['compote.boiled', 'beet_soup.boiled'];
const BREAD = { 'toast.fried': 'toast', 'plain_toast.fried': 'plain_toast', 'sandwich.fried': 'sandwich' };
export const BAKED_PORTIONS = ['pirozhki_cabbage.baked', 'pirozhki_apple.baked', 'home_bread.baked', 'charlotte.baked'];
const BREAKFAST_PORTIONS = { 'moon_porridge.mixed': 'moon_porridge', 'porridge.mixed': 'porridge', 'blini.fried': 'blini' };
const COOKIE_PORTIONS = { 'cookie_round.baked': 'cookie_round', 'cookie_star.baked': 'cookie_star', 'cookie_heart.baked': 'cookie_heart' };
export const LEMONADE_OUTCOMES = ['sour', 'balanced', 'sweet', 'diluted'];
export const PUNCH_PORTIONS = ['dragon_punch.heated', 'dragon_punch.poured'];
export const TRIFLE_OUTCOMES = ['runny', 'layered', 'drowned', 'scrambled'];
export const CHICKEN_BROTH_OUTCOMES = ['pale', 'golden', 'cloudy', 'burnt'];

export function chickenBrothOutcome(outcome) {
    if (outcome === 'monolith') return 'burnt';
    if (outcome === 'overdone') return 'cloudy';
    return outcome ?? 'golden';
}

export const TOPPED_PORTIONS = {
    ...BREAKFAST_PORTIONS, 'cookie_trifle.poured': 'cookie_trifle', ...COOKIE_PORTIONS, 'lemonade.mixed': 'lemonade', 'dragon_punch.poured': 'dragon_punch',
    'pelmeni.boiled': 'pelmeni', 'syrniki.fried': 'syrniki',
};

export function breakfastOutcome(portion) {
    const family = BREAKFAST_PORTIONS[portion.id];
    const tag = family && portion.tags?.find(tag => tag.startsWith(family + '_'));
    return tag ? tag.slice(family.length + 1) : undefined;
}

const DISH_PORTIONS = [
    ...BAKED_PORTIONS, 'glowcap_soup.boiled', 'buckwheat.boiled', 'mushroom_onion.fried', 'pasta.boiled', 'fried_egg.fried', 'dragon_egg.fried',
];

export function trifleOutcome(portion) {
    const tag = portion?.tags?.find(value => value.startsWith('cookie_trifle_'));
    return portion?.outcome ?? tag?.slice('cookie_trifle_'.length) ?? 'layered';
}

export function portionFrameFor(id, outcome, critical = false) {
    if (popularDish(id)) return `${id}.${popularOutcome(id, outcome, [], critical)}`;
    if (['patty.fried', 'cutlet.fried', 'mash_potato.boiled', 'vareniki_potato.boiled', 'cupcakes.baked', 'doughnuts.fried', 'olivier_veg.boiled', 'sushi_rice.boiled', 'spaghetti.boiled', 'bacon.fried',
        'croutons.fried', 'caesar_chicken.fried', 'caesar_shrimp.fried'].includes(id)) {
        const heat = ['pale', 'overdone', 'golden', 'burnt'].includes(outcome) ? outcome : critical ? 'burnt' : 'golden';
        return `${id}.${heat}`;
    }
    if (id.startsWith('olivier.')) return id;
    if (id === 'cookie_trifle.poured') return `${id}.${TRIFLE_OUTCOMES.includes(outcome) ? outcome : 'layered'}`;
    if (id === 'cookie_trifle.stacked') return `${id}.${['scrambled', 'runny'].includes(outcome) ? outcome : 'layered'}`;
    if (id === 'cream.whipped') return `${id}.${outcome === 'lumpy' ? 'runny' : 'peaks'}`;
    if (id === 'moon_rice.boiled') {
        return `${id}.${['pale', 'golden', 'overdone', 'burnt'].includes(outcome) ? outcome : critical ? 'burnt' : 'golden'}`;
    }
    if (id === 'chicken_broth.boiled') return `${id}.${chickenBrothOutcome(outcome ?? (critical ? 'burnt' : undefined))}`;
    if (id === 'lemonade.mixed') {
        return `lemonade.mixed.${LEMONADE_OUTCOMES.includes(outcome) ? outcome : 'balanced'}`;
    }
    if (Object.hasOwn(TOPPED_PORTIONS, id) || PUNCH_PORTIONS.includes(id)) {
        const heat = ['pale', 'golden', 'overdone', 'burnt'].includes(outcome) ? outcome : critical ? 'burnt' : 'golden';
        return `${id}.${heat}`;
    }
    if (['milk.poured', 'milk.heated', 'semolina.poured', 'blini.poured', 'blini.batter'].includes(id)) {
        return id;
    }
    if (DISH_PORTIONS.includes(id)) {
        const heat = critical || outcome === 'monolith' ? 'burnt' : outcome ?? 'golden';
        return `${id}.${heat}`;
    }
    if (BREAD[id]) return `${BREAD[id]}.${outcome ?? 'golden'}`;
    if (id === 'pelmeni.shaped') {
        if (outcome === 'overpressed') return 'pelmeni.shaped.ear';
        if (outcome === 'underpressed' || outcome === 'crooked') return 'pelmeni.shaped.open';
    }
    if (id === 'dough.mixed') return outcome === 'lumpy' ? 'dough.lumpy' : 'dough.raw';
    if (id === 'sponge.foam' && outcome === 'lumpy') return 'sponge.foam.low';
    if (id === 'salad.mixed' && outcome === 'lumpy') return 'salad.cut';
    if (id === 'potato.fried') {
        const state = outcome ?? (critical ? 'burnt' : 'golden');
        return `fries.${state}`;
    }
    if (id === 'meat.fried' && outcome === 'pale') return 'meat.cut';
    if (critical || outcome === 'burnt' || outcome === 'monolith') {
        if (id === 'meat.fried' && outcome === 'burnt') return 'meat.puck';
        if (id === 'egg.fried') return 'omelette.burnt';
        return `${id.split('.')[0]}.burnt`;
    }
    if (id === 'egg.fried' && outcome === 'pale') return 'egg.mixed';
    if (BROTH_OUTCOMES.includes(id) && (outcome === 'pale' || outcome === 'overdone')) {
        return `${id.split('.')[0]}.${outcome}`;
    }
    const frame = INGREDIENTS[id]?.asset ?? id;
    return ALIASES[frame] ?? frame;
}

export const GARNISH_FRAMES = {
    tomato: 'garnish.tomato', mushroom: 'garnish.mushroom', cheese: 'garnish.cheese', herbs: 'garnish.herbs',
    carrot: 'garnish.carrot', potato: 'garnish.potato', onion: 'garnish.onion', beet: 'garnish.beet',
    apple: 'garnish.apple',
};

export function portionGarnishes(id, ingredients) {
    if (!ingredients) return [];
    let shown = [];
    if (id === 'egg.fried' || id === 'plain_toast.fried') shown = ['tomato', 'mushroom', 'cheese', 'herbs'];
    if (id === 'sandwich.fried') shown = ['tomato', 'mushroom', 'herbs'];
    if (id === 'salad.mixed') shown = ['onion', 'herbs'];
    if (id === 'soup.boiled' || id === 'beet_soup.boiled') shown = ['carrot', 'potato', 'onion', 'beet'];
    if (id === 'compote.boiled') shown = ['apple'];
    if (id === 'fried_egg.fried') shown = ['tomato', 'cheese', 'herbs'];
    if (id === 'mushroom_onion.fried') shown = ['herbs'];
    return shown.filter(product => ingredients.includes(product));
}
