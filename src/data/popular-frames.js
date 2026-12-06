const HEAT_STATES = ['pale', 'golden', 'overdone', 'burnt'];
const OLIVIER_STATES = ['dry', 'balanced', 'drowned', 'undercooked'];
const BURGER_STATES = [...HEAT_STATES, 'scrambled'];

const DISH_PORTIONS = {
    'pizza.baked': { family: 'pizza', outcomes: HEAT_STATES, ideal: 'golden' },
    'burger.stacked': { family: 'burger', outcomes: BURGER_STATES, ideal: 'golden' },
    'olivier.mixed': { family: 'olivier', outcomes: OLIVIER_STATES, ideal: 'balanced' },
    'pancakes.fried': { family: 'pancakes', outcomes: HEAT_STATES, ideal: 'golden' },
    'pancakes.syrup': { family: 'pancakes', outcomes: HEAT_STATES, ideal: 'golden' },
};

export const popularDish = id => DISH_PORTIONS[id];

export function popularOutcome(id, outcome, tags = [], critical = false) {
    const { outcomes, ideal } = DISH_PORTIONS[id];
    if (outcomes.includes(outcome)) return outcome;
    if (id === 'burger.stacked' && tags.includes('scrambled')) return 'scrambled';
    if (id === 'olivier.mixed') return outcomes.find(state => tags.includes(`olivier_${state}`)) ?? ideal;
    return ['burnt', 'overdone', 'pale', 'golden'].find(state => tags.includes(state)) ?? (critical ? 'burnt' : ideal);
}

export const POPULAR_TOPPINGS = {
    pizza: ['pepperoni', 'mushroom', 'ham', 'olives'],
    burger: ['extra_cheese', 'bacon', 'burger_sauce'],
    pancakes: ['maple_syrup', 'berries', 'butter'],
};

export function toppingSuffix(family, ingredients) {
    return (POPULAR_TOPPINGS[family] ?? []).filter(product => ingredients.includes(product)).map(product => `.${product}`).join('');
}
