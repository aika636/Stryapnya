const HEAT_STATES = ['pale', 'golden', 'overdone', 'burnt'];
const OLIVIER_STATES = ['dry', 'balanced', 'drowned', 'undercooked'];
const BURGER_STATES = [...HEAT_STATES, 'scrambled'];

const DISH_PORTIONS = {
    'tacos.filled': { family: 'tacos', outcomes: HEAT_STATES, ideal: 'golden' },
    'roast_chicken.baked': { family: 'roast_chicken', outcomes: HEAT_STATES, ideal: 'golden' },
    'steak.fried': { family: 'steak', outcomes: HEAT_STATES, ideal: 'golden' },
    'tom_yum.boiled': { family: 'tom_yum', outcomes: HEAT_STATES, ideal: 'golden' },
    'lasagna.baked': { family: 'lasagna', outcomes: HEAT_STATES, ideal: 'golden' },
    'khinkali.boiled': { family: 'khinkali', outcomes: HEAT_STATES, ideal: 'golden' },
    'nuggets.fried': { family: 'nuggets', outcomes: HEAT_STATES, ideal: 'golden' },
    'wedges.baked': { family: 'wedges', outcomes: HEAT_STATES, ideal: 'golden' },
    'potato_mash.mixed': { family: 'mashed_potatoes', outcomes: ['lumpy_mash', 'tender', 'gluey'], ideal: 'tender' },
    'vareniki.boiled': { family: 'vareniki', outcomes: HEAT_STATES, ideal: 'golden' },
    'doughnuts.glazed': { family: 'doughnuts', outcomes: HEAT_STATES, ideal: 'golden' },
    'cupcakes.frosted': { family: 'cupcakes', outcomes: [...HEAT_STATES, 'crooked_cream'], ideal: 'golden' },
    'sushi_roll.cut': { family: 'rolls', outcomes: ['fallen_apart', 'neat_roll', 'raw_rice', 'mushy_rice'], ideal: 'neat_roll' },
    'carbonara.mixed': { family: 'carbonara', outcomes: ['dry', 'creamy', 'curdled', 'burnt_bacon'], ideal: 'creamy' },
    'caesar.mixed': { family: 'caesar', outcomes: ['dry_chicken', 'juicy', 'wilted', 'burnt_croutons'], ideal: 'juicy' },
    'fried_potatoes.fried': { family: 'fried_potatoes', outcomes: HEAT_STATES, ideal: 'golden' },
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
    if (id === 'potato_mash.mixed' || id === 'cupcakes.frosted' && tags.includes('crooked_cream')) {
        return outcomes.find(state => tags.includes(state)) ?? ideal;
    }
    if (id === 'vareniki.boiled') return outcomes.find(state => tags.includes(`vareniki_${state}`)) ?? ideal;
    if (['sushi_roll.cut', 'carbonara.mixed', 'caesar.mixed'].includes(id)) {
        return outcomes.find(state => tags.includes(state)) ?? ideal;
    }
    if (id === 'burger.stacked' && tags.includes('scrambled')) return 'scrambled';
    if (id === 'olivier.mixed') return outcomes.find(state => tags.includes(`olivier_${state}`)) ?? ideal;
    return ['burnt', 'overdone', 'pale', 'golden'].find(state => tags.includes(state)) ?? (critical ? 'burnt' : ideal);
}

export function mashPlateOutcome(mash, cutlets) {
    const meat = cutlets?.outcome ?? ['burnt', 'pale', 'overdone', 'golden'].find(state => cutlets?.tags?.includes(state));
    if (meat === 'burnt') return 'burnt';
    if (meat === 'pale') return 'pale';
    const potato = popularOutcome(mash.id, mash.outcome, mash.tags, mash.critical);
    if (potato === 'gluey') return 'overdone';
    return potato === 'lumpy_mash' || meat === 'overdone' ? 'pale' : 'golden';
}

export const POPULAR_TOPPINGS = {
    mashed_potatoes: ['gravy', 'pickle', 'dill'],
    doughnuts: ['powdered_sugar', 'dark_chocolate', 'sprinkles'],
    cupcakes: ['raspberry', 'sprinkles', 'dark_chocolate'],
    rolls: ['salmon', 'avocado', 'sesame'],
    carbonara: ['black_pepper', 'extra_parmesan'],
    caesar: ['shrimp', 'cherry_tomato', 'parmesan'],
    fried_potatoes: ['dill'],
    pizza: ['pepperoni', 'mushroom', 'ham', 'olives'],
    burger: ['extra_cheese', 'bacon', 'burger_sauce'],
    pancakes: ['maple_syrup', 'berries', 'butter'],
};

export function toppingSuffix(family, ingredients) {
    return (POPULAR_TOPPINGS[family] ?? []).filter(product => ingredients.includes(product)).map(product => `.${product}`).join('');
}
