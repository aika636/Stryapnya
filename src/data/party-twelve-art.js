import { INGREDIENTS } from './ingredients.js?v=0.13.2';

export const TWELVE_DISHES = {
    spicy_cream_noodles: ['golden', 'soft', 'burnt', 'soft_burnt', 'pale', 'unmixed'],
    baked_mussels: ['golden', 'pale', 'burnt', 'dry'],
    risotto: ['golden', 'wet', 'stuck', 'dry'],
    popcorn: ['golden', 'kernels', 'burnt', 'burnt_kernels'],
};

const overheated = outcome => ['overdone', 'burnt', 'monolith'].includes(outcome);

export const noodleActionTag = (step, actions) => `${step}_actions_${actions}`;

export function noodleActions(step, tags) {
    return [0, 1, 2].find(actions => tags.includes(noodleActionTag(step, actions))) ?? 3;
}

export function noodleSauceFrame(actions, burnt) {
    if (!actions) return 'noodles.pan.empty';
    if (burnt) return 'noodles.sauce.burnt';
    return `noodles.sauce.${['cream', 'marbled', 'golden'][Math.min(2, actions - 1)]}`;
}

export function noodleTossFrame({ actions, foodTags, outcome }) {
    const stage = noodleThermalStage([...foodTags, `noodles_toss_${outcome}`]);
    if (!actions) return noodleSauceFrame(noodleActions('noodles_sauce', foodTags), stage.includes('burnt'));
    if (stage === 'pale') return `noodles.${actions < 3 ? 'loaded' : 'pan'}.pale`;
    const frame = ['loaded', 'cheese', 'pan'][Math.min(2, actions - 1)];
    return `noodles.${frame}.${stage}`;
}

export const risottoToastStuck = tags => ['overdone', 'burnt', 'monolith']
    .some(outcome => tags.includes(`risotto_toast_${outcome}`));

function noodleThermalStage(tags) {
    const hot = step => ['overdone', 'burnt', 'monolith'].some(outcome => tags.includes(`${step}_${outcome}`));
    const soft = hot('noodles_boil');
    const burnt = hot('noodles_sauce') || hot('noodles_toss');
    if (soft && burnt) return 'soft_burnt';
    if (burnt) return 'burnt';
    if (soft) return 'soft';
    return tags.includes('noodles_boil_pale') ? 'pale' : 'golden';
}

export function twelveStage(id, tags = []) {
    const has = (step, outcome) => tags.includes(`${step}_${outcome}`);
    if (id === 'spicy_cream_noodles') {
        const tossFinished = tags.some(tag => tag.startsWith('noodles_toss_'));
        const incomplete = ['noodles_sauce', 'noodles_toss'].some(step => noodleActions(step, tags) < 3);
        const thermal = noodleThermalStage(tags);
        if (thermal === 'golden' && tossFinished && incomplete) return 'unmixed';
        return thermal;
    }
    if (id === 'baked_mussels') {
        if (has('mussels_bake', 'burnt') || has('mussels_bake', 'monolith')) return 'dry';
        if (has('mussels_bake', 'overdone')) return 'burnt';
        return has('mussels_bake', 'pale') ? 'pale' : 'golden';
    }
    if (id === 'risotto') return ['stuck', 'dry', 'wet'].find(stage => has('risotto_broth', stage)) ?? 'golden';
    if (id === 'popcorn') return ['burnt_kernels', 'burnt', 'kernels'].find(stage => has('popcorn_pop', stage)) ?? 'golden';
}

export const twelveFinal = (id, tags) => `twelve.${id}.serve.${twelveStage(id, tags)}`;

const plainPortions = {
    'mussels.tray': 'mussels.tray.raw',
    'mussels.sauced': 'mussels.tray.sauce',
    'mussels.cheese': 'mussels.tray.cheese',
    'risotto.onion': 'risotto.onion.cut',
    'popcorn.oiled': 'popcorn.pot.oil',
    'popcorn.covered': 'popcorn.pot.closed',
};

const stagePortions = {
    'mussels.baked': ['baked_mussels', 'mussels.baked'],
    'risotto.cooked': ['risotto', 'risotto.pan'],
    'risotto.finished': ['risotto', 'risotto.finish'],
    'popcorn.popped': ['popcorn', 'popcorn.pot'],
    'popcorn.salted': ['popcorn', 'popcorn.pot'],
};

export function twelvePortion({ id, tags = [], outcome }) {
    const raw = INGREDIENTS[id]?.asset;
    if (raw?.startsWith('twelve.raw.')) return raw;
    if (id === 'noodles.boiled') {
        const stage = outcome ?? ['pale', 'burnt', 'monolith', 'overdone'].find(value => tags.includes(`noodles_boil_${value}`));
        return `twelve.noodles.pot.${overheated(stage) ? 'soft' : stage === 'pale' ? 'pale' : 'golden'}`;
    }
    if (id === 'noodles.drained') {
        const boiled = ['pale', 'overdone', 'burnt', 'monolith'].find(value => tags.includes(`noodles_boil_${value}`));
        const stage = overheated(boiled) ? 'soft' : boiled === 'pale' ? 'pale' : 'golden';
        return `twelve.noodles.drain.${stage}`;
    }
    if (id === 'noodles.sauce') {
        const actions = noodleActions('noodles_sauce', tags);
        const stage = twelveStage('spicy_cream_noodles', tags);
        return `twelve.${noodleSauceFrame(actions, stage === 'burnt')}`;
    }
    if (id === 'noodles.coated') {
        const actions = noodleActions('noodles_toss', tags);
        const previous = tags.filter(tag => !tag.startsWith('noodles_toss_'));
        const finish = outcome ?? ['pale', 'golden', 'overdone', 'burnt', 'monolith']
            .find(value => tags.includes(`noodles_toss_${value}`));
        return `twelve.${noodleTossFrame({ actions, foodTags: previous, outcome: finish })}`;
    }
    if (id === 'risotto.toasted') {
        return overheated(outcome) || risottoToastStuck(tags)
            ? 'twelve.risotto.pan.stuck' : 'twelve.risotto.pan.toast';
    }
    if (plainPortions[id]) return `twelve.${plainPortions[id]}`;
    const staged = stagePortions[id];
    if (staged) return `twelve.${staged[1]}.${twelveStage(staged[0], tags)}`;
}

export const TWELVE_HEAT_FRAMES = {
    noodles_boil: ['noodles.pot.empty', 'noodles.pot.pale', 'noodles.pot.golden', 'noodles.pot.soft',
        'noodles.drain.golden', 'noodles.drain.soft', 'noodles.drain.pale'],
    noodles_sauce: ['noodles.pan.empty', 'noodles.sauce.cream', 'noodles.sauce.marbled',
        'noodles.sauce.golden', 'noodles.sauce.burnt', 'cream.open'],
    noodles_toss: ['noodles.pan.empty', 'noodles.sauce.cream', 'noodles.sauce.marbled', 'noodles.sauce.golden', 'noodles.sauce.burnt',
        ...TWELVE_DISHES.spicy_cream_noodles.filter(stage => stage !== 'unmixed').flatMap(stage => stage === 'pale' ? ['noodles.pan.pale', 'noodles.loaded.pale'] :
            [`noodles.pan.${stage}`, `noodles.loaded.${stage}`, `noodles.cheese.${stage}`])],
    risotto_toast: ['risotto.pan.empty', 'risotto.pan.oil', 'risotto.pan.onion', 'risotto.pan.toast',
        'risotto.pan.stuck', 'risotto.stock.onion.empty', 'risotto.stock.rice.empty', 'popcorn.oil.open'],
    risotto_broth: ['risotto.pan.toast', 'risotto.pan.reduced', 'risotto.pan.stirred', 'risotto.pan.wet.stuck', 'risotto.pan.stirred.stuck',
        ...TWELVE_DISHES.risotto.map(stage => `risotto.pan.${stage}`),
        'risotto.broth.jug', 'risotto.spatula'],
    popcorn_pop: ['popcorn.pot.closed', 'popcorn.pot.first', 'popcorn.pot.popping', 'popcorn.grain', 'popcorn.flake',
        ...TWELVE_DISHES.popcorn.map(stage => `popcorn.pot.${stage}`)],
    baked_mussels: ['mussels.tray.cheese', ...TWELVE_DISHES.baked_mussels.map(stage => `mussels.baked.${stage}`)],
};

export function twelveOvenFrame(zone) {
    return `twelve.mussels.baked.${{ raw: 'pale', pale: 'pale', golden: 'golden', overdone: 'burnt', burnt: 'dry' }[zone]}`;
}

export const TWELVE_PLATES = {
    noodles_serve: TWELVE_DISHES.spicy_cream_noodles.flatMap(stage => [`noodles.bowl.${stage}`, `spicy_cream_noodles.serve.${stage}`]),
    mussels_tray: ['mussels.tray.raw'],
    mussels_sauce: ['mussels.tray.fill_1', 'mussels.tray.fill_3', 'mussels.tray.fill_5', 'mussels.tray.fill_7', 'mussels.tray.one', 'mussels.tray.two', 'mussels.tray.three', 'mussels.tray.sauce', 'mussels.spoon'],
    mussels_cheese: ['mussels.tray.cheese', 'parmesan.empty'],
    mussels_serve: TWELVE_DISHES.baked_mussels.flatMap(stage => [`mussels.plate.${stage}`, `baked_mussels.serve.${stage}`]),
    risotto_finish: TWELVE_DISHES.risotto.flatMap(stage => [
        `risotto.finish_pan.${stage}`, `risotto.cheese.${stage}`, `risotto.finish.${stage}`,
    ]),
    risotto_serve: TWELVE_DISHES.risotto.map(stage => `risotto.serve.${stage}`),
    popcorn_oil: ['popcorn.pot.oil', 'popcorn.oil.pour', 'popcorn.oil.open'],
    popcorn_kernels: ['popcorn.pot.kernels_raw', 'popcorn.lid', 'popcorn.pot.closed'],
    popcorn_salt: TWELVE_DISHES.popcorn.map(stage => `popcorn.pot.${stage}`),
    popcorn_serve: ['popcorn.pot.empty', 'popcorn.flake', 'popcorn.flake.burnt', 'popcorn.grain', 'popcorn.grain.burnt',
        'popcorn.flake.golden.0', 'popcorn.flake.golden.1', 'popcorn.flake.golden.2', 'popcorn.flake.golden.3',
        ...TWELVE_DISHES.popcorn.map(stage => `popcorn.serve.${stage}`)],
};

const PREVIEW_GROUPS = {
    spicy_cream_noodles: ['noodles_toss', 'noodles_sauce', 'noodles_boil'],
    baked_mussels: ['baked_mussels', 'mussels_cheese', 'mussels_sauce', 'mussels_tray'],
    risotto: ['risotto_finish', 'risotto_broth', 'risotto_toast'],
    popcorn: ['popcorn_pop', 'popcorn_kernels', 'popcorn_oil'],
};

export function isTwelvePreview(recipeId, frame) {
    return PREVIEW_GROUPS[recipeId]?.some(group =>
        (TWELVE_PLATES[group] ?? TWELVE_HEAT_FRAMES[group]).some(key => frame === `twelve.${key}`)) ?? false;
}

export function previewTwelveDish(session) {
    const { recipe, done } = session;
    if (!Object.hasOwn(TWELVE_DISHES, recipe.id) || done[recipe.steps.at(-1).id]) return;
    if (recipe.components.some(component => recipe.steps.some(step => step.output === component.result && done[step.id]))) return;
    const available = [...recipe.steps].reverse().find(step => done[step.id]);
    if (!available) return;
    const { tags, outcome } = done[available.id];
    const frame = twelvePortion({ id: available.output, tags, outcome });
    if (isTwelvePreview(recipe.id, frame)) return frame;
}
// Координаты кусочков на слое посыпки ×2, от верхнего левого угла миски.
export const NOODLE_GARNISH_LANDINGS = [
    [70, 59], [106, 84], [132, 49], [86, 40], [116, 65], [143, 78],
    [66, 84], [91, 71], [110, 53], [79, 88], [152, 57], [114, 99],
    [135, 91], [97, 48], [62, 72], [121, 76], [88, 95], [99, 63]
];

