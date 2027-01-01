export const PARTY_ELEVEN_IDS = ['mimosa', 'sprat_toasts', 'meatballs_mash'];

const heatStages = ['raw', 'pale', 'golden', 'overdone', 'burnt'];
const bliniStages = ['golden', 'pale', 'overdone', 'burnt'];
const fillings = ['sour_cream', 'jam', 'condensed_milk', 'curd', 'ham_cheese'];
export const ELEVEN_HEAT = Object.fromEntries(
    ['mimosa_eggs', 'mimosa_vegetables', 'sprat_egg', 'meatball_rice', 'meatball_stew'].map(product =>
        [product, heatStages.map(stage => product === 'meatball_rice'
            ? `depth.pot.sushi_rice.${stage}` : `eleven.pot.${product}.${stage}`)]),
);

export const ELEVEN_SHAPES = {
    mimosa_open: ['canned_fish.raw', 'mimosa.opened'],
    mimosa_fish: ['mimosa.opened', 'mimosa.fork', 'mimosa.mashed_can'],
    mimosa_grate: ['herring.grater', 'mimosa.vegetables.pale',
        ...['potato', 'carrot', 'white'].flatMap(id => [`mimosa.${id}`, `mimosa.grate.${id}`])],
    mimosa_yolk: ['mimosa.layer.7', 'herring.grater', 'mimosa.grate.yolk', 'mimosa.grate.yolk.gray',
        ...['golden', 'gray', 'pale'].flatMap(stage => [`mimosa.topping.${stage}`, `mimosa.crumb.${stage}`])],
    sprat_open: ['sprats.raw', 'sprat.can', 'sprat.can.lid', 'sprat.can.stuck'],
    sprat_rub: ['sprat.garlic.clove', ...heatStages.map(stage => `turn.sprat_toast.${stage}`)],
    sprat_lift: ['sprat.can', 'sprat.can.partial', 'sprat.fork.whole', 'sprat.fork.broken',
        'sprat.fork.whole.pair', 'sprat.fork.broken.pair', 'sprat.can.empty', 'sprat.can.front', 'sprat.can.lid'],
    meatballs: ['meatballs_mash.mixed', 'shape.meatballs.1', 'shape.meatballs.2', 'shape.meatballs', 'meatballs.broken'],
    blini_fold: ['blini.filled', 'blini.folded',
        ...fillings.flatMap(product => bliniStages.map(stage => `blini.${product}.half.${stage}`))],
};

export const ELEVEN_STEW_FRAMES = [...ELEVEN_HEAT.meatball_stew,
    ...['raw_broken', 'broken', 'burnt_broken', 'pale_broken'].map(stage => `eleven.pot.meatball_stew.${stage}`)];

export const ELEVEN_TURN = ['sprat_toast', 'meatballs'];
const SPRAT_BREADS = ['golden', 'pale', 'burnt', 'charred'];
export const SPRAT_STAGES = [...SPRAT_BREADS, 'broken', 'burnt_broken', 'pale_broken', 'charred_broken'];
export const MIMOSA_STAGES = ['golden', 'gray', 'slid', 'gray_slid', 'pale'];
export const MEATBALL_STAGES = ['golden', 'broken', 'burnt', 'burnt_broken', 'pale', 'lumpy'];
const MEATBALL_SERVING_STAGES = ['golden', 'broken', 'burnt', 'burnt_broken', 'pale', 'pale_broken'];

const overcooked = ['overdone', 'burnt', 'monolith'];
const imperfectShape = ['underpressed', 'overpressed', 'crooked'];

export function mimosaStage(tags) {
    const gray = overcooked.some(stage => tags.includes(`mimosa_boil_eggs_${stage}`));
    const slid = ['messy', 'scrambled'].some(stage => tags.includes(`mimosa_layer_${stage}`)) ||
        imperfectShape.some(stage => tags.includes(`mimosa_grate_${stage}`)) ||
        overcooked.some(stage => tags.includes(`mimosa_boil_vegetables_${stage}`));
    if (gray && slid) return 'gray_slid';
    if (gray) return 'gray';
    if (slid) return 'slid';
    if (tags.includes('mimosa_boil_eggs_pale') || tags.includes('mimosa_boil_vegetables_pale')) return 'pale';
    return 'golden';
}

function spratsBroken(tags) {
    return imperfectShape.some(stage => tags.includes(`sprat_toasts_lift_${stage}`));
}

export const spratLidStuck = tags => tags?.includes('sprat_toasts_open_crooked');

export function spratStage(tags) {
    let heat = 'golden';
    if (overcooked.some(stage => tags.includes(`sprat_toasts_fry_${stage}`))) heat = 'burnt';
    if (tags.includes('sprat_toasts_fry_pale')) heat = 'pale';
    if (!spratsBroken(tags)) return heat;
    return heat === 'golden' ? 'broken' : `${heat}_broken`;
}

export function graySpratEgg(tags) {
    return overcooked.some(stage => tags.includes(`sprat_toasts_boil_egg_${stage}`));
}

function spratHeat(tags) {
    return ['burnt', 'monolith', 'overdone', 'pale'].find(stage => tags.includes(`sprat_toasts_fry_${stage}`)) ?? 'golden';
}

export function spratBreadFrameStage(tags) {
    const heat = spratHeat(tags);
    if (heat === 'burnt' || heat === 'monolith') return 'charred';
    // В ранних атласах коричневые гренки сохранены под именем burnt.
    return heat === 'overdone' ? 'burnt' : heat;
}

export function spratToastFrame(product, tags, topped = false) {
    const bread = spratBreadFrameStage(tags);
    const stage = spratsBroken(tags) ? (bread === 'golden' ? 'broken' : `${bread}_broken`) : bread;
    let egg = '';
    if (product === 'egg') {
        if (graySpratEgg(tags)) egg = '.gray';
        else if (tags?.includes('sprat_toasts_boil_egg_pale')) egg = '.soft';
    }
    return topped ? `sprat.top.${product}.${bread}${egg}` : `sprat.${product}.${stage}${egg}`;
}

export function meatballsBroken(tags) {
    return imperfectShape.some(stage => tags.includes(`meatballs_mash_shape_${stage}`));
}

export function meatballPanFrame(stage, broken) {
    if (!broken) return `turn.meatballs.${stage}`;
    if (stage === 'raw') return 'meatballs.broken';
    if (stage === 'pale') return 'turn.meatballs.broken.pale';
    if (overcooked.includes(stage)) return 'turn.meatballs.broken.burnt';
    return 'turn.meatballs.broken';
}

export function meatballStage(tags) {
    const broken = meatballsBroken(tags);
    const burnt = overcooked.some(stage => tags.includes(`meatballs_mash_stew_${stage}`) ||
        tags.includes(`meatballs_mash_fry_${stage}`));
    if (burnt) return broken ? 'burnt_broken' : 'burnt';
    if (broken) return 'broken';
    if (['rice', 'fry', 'stew'].some(step => tags.includes(`meatballs_mash_${step}_pale`))) return 'pale';
    if (tags.some(tag => ['mash_potatoes_lumpy_mash', 'mash_potatoes_gluey', 'boil_mash_potatoes_pale', 'boil_mash_potatoes_burnt'].includes(tag))) return 'lumpy';
    return 'golden';
}

export function bliniHeatStage(tags) {
    for (const stage of ['burnt', 'pale', 'overdone']) {
        if (tags.includes(`blini_${stage}`) || tags.includes(`fry_blini_${stage}`)) return stage;
    }
    return 'golden';
}

export function bliniFillStage(tags) {
    const stage = bliniHeatStage(tags);
    return stage === 'golden' && bliniTorn(tags) ? 'torn' : stage;
}

function bliniTorn(tags) {
    return imperfectShape.some(stage => tags.includes(`blini_fold_${stage}`));
}

export function bliniFoldedFrame(product, tags) {
    const stage = bliniHeatStage(tags);
    if (bliniTorn(tags)) return `blini.${product}.unfolded.${stage}`;
    return `blini.${product}.folded.${stage}`;
}

export function elevenPlateFrames(layout) {
    if (layout === 'mimosa_layers') return ['transfer.mimosa.fish',
        ...Array.from({ length: 8 }, (_, index) => `mimosa.layer.${index}`)];
    if (layout === 'mimosa') return ['herring.ring', ...MIMOSA_STAGES.flatMap(stage => [`mimosa.intact.${stage}`, `mimosa.serve.${stage}`])];
    if (layout === 'meatballs_mash') return [
        ...MEATBALL_STAGES.map(stage => `meatballs.serve.${stage}`),
        ...MEATBALL_SERVING_STAGES.map(stage => `serve.layer.meatballs.serve.${stage}.meat`),
        ...['golden', 'lumpy'].map(stage => `serve.layer.meatballs.serve.${stage}.mash`),
    ];
    if (layout === 'sprat_spread') return SPRAT_BREADS.flatMap(stage =>
        [`sprat.plate.toast.${stage}`, `sprat.spread.${stage}`]);
    if (layout === 'sprat_top') return SPRAT_BREADS.flatMap(stage =>
        [`sprat.spread.${stage}`, `sprat.top.cucumber.${stage}`, `sprat.top.tomato.${stage}`,
            `sprat.top.egg.${stage}`, `sprat.top.egg.${stage}.gray`]);
    const sprats = /^sprat_(?:build|serve)_(.+)$/.exec(layout);
    if (sprats) {
        const [, product] = sprats;
        const frames = SPRAT_STAGES.map(stage => `sprat.${product}.${stage}`);
        if (layout.startsWith('sprat_build_')) {
            frames.push(...SPRAT_BREADS.map(stage => `sprat.top.${product}.${stage}`));
        }
        return product === 'egg' ? [...frames, ...frames.map(frame => `${frame}.gray`)] : frames;
    }
    const pancake = /^blini_(fill|serve)_(.+)$/.exec(layout);
    if (!pancake) return null;
    const [, action, product] = pancake;
    const pose = action === 'fill' ? 'filled' : 'folded';
    const frames = bliniStages.map(stage => `blini.${product}.${pose}.${stage}`);
    if (action === 'fill') frames.push(...bliniStages.map(stage => `blini.open.${stage}`));
    if (action === 'serve') frames.push(...bliniStages.map(stage => `blini.${product}.unfolded.${stage}`));
    if (action === 'serve' && ['sour_cream', 'jam'].includes(product)) {
        // Старые карточки альбома показывают блины с добавкой без сгиба.
        frames.push(...bliniStages.map(stage => `plated.blini.${stage}.${product}`));
    }
    return frames;
}

export const ELEVEN_PORTIONS = {
    'mimosa.eggs': 'mimosa.egg.golden',
    'mimosa.vegetables': 'mimosa.vegetables',
    'mimosa.opened': 'mimosa.opened',
    'mimosa.fish': 'mimosa.mashed_can',
    'mimosa.onion': 'mimosa.onion',
    'mimosa.grated': 'mimosa.grated',
    'mimosa.layered': 'mimosa.layer.7',
    'mimosa.topped': 'mimosa.ring.golden',
    'sprat_toasts.sliced': 'baton.cut',
    'sprat_toast.fried': 'turn.sprat_toast.golden',
    'sprat_toasts.rubbed': 'turn.sprat_toast.golden',
    'sprat_toasts.spread': 'sprat.spread.golden',
    'sprat_toasts.topped': 'sprat.spread.golden',
    'sprat_toasts.egg': 'mimosa.egg.golden',
    'sprat_toasts.cucumber_sliced': 'sprat.cucumber',
    'sprat_toasts.tomato_sliced': 'sprat.tomato',
    'sprat_toasts.egg_sliced': 'sprat.egg',
    'sprat_toasts.opened': 'sprat.can',
    'sprat_toasts.lifted': 'sprat.fork.whole',
    'sprat_toasts.ready.cucumber': 'sprat.cucumber.golden',
    'sprat_toasts.ready.tomato': 'sprat.tomato.golden',
    'sprat_toasts.ready.egg': 'sprat.egg.golden',
    'meatballs_mash.rice': 'meatballs.rice',
    'meatballs_mash.onion': 'twelve.risotto.onion.diced',
    'meatballs_mash.mixed': 'meatballs_mash.mixed',
    'meatballs_mash.shaped': 'shape.meatballs',
    'meatballs.fried': 'turn.meatballs.golden',
    'meatballs_mash.stewed': 'eleven.pot.meatball_stew.golden',
    'blini.filled': 'blini.filled',
    'blini.folded': 'blini.folded',
};

export function elevenPortion(portion, recipe) {
    const { id, tags = [], outcome } = portion;
    if (recipe?.id === 'meatballs_mash' && id === 'mash_potato.milk') {
        return tags.some(tag => ['boil_mash_potatoes_burnt', 'boil_mash_potatoes_monolith'].includes(tag))
            ? 'mash_potato.scorched' : 'mash_potato.milk';
    }
    if (!Object.hasOwn(ELEVEN_PORTIONS, id)) return null;
    if (id === 'sprat_toasts.egg' && (overcooked.includes(outcome) || graySpratEgg(tags))) {
        return 'sprat.boiled.gray';
    }
    if (id === 'mimosa.eggs' || id === 'sprat_toasts.egg') {
        return overcooked.includes(outcome) ? 'mimosa.egg.gray' : 'mimosa.egg.golden';
    }
    if (id === 'mimosa.vegetables' && tags.includes('mimosa_boil_vegetables_pale')) return 'mimosa.vegetables.pale';
    if (id === 'mimosa.topped') {
        const stage = mimosaStage(tags);
        return `mimosa.ring.${stage.startsWith('gray') ? 'gray' : stage === 'pale' ? 'pale' : 'golden'}`;
    }
    if (id === 'sprat_toasts.spread') return `sprat.spread.${spratBreadFrameStage(tags)}`;
    if (id === 'sprat_toast.fried' || id === 'sprat_toasts.rubbed') {
        const heat = spratHeat(tags);
        const stage = heat === 'golden' && id === 'sprat_toast.fried' && heatStages.includes(outcome) ? outcome : heat;
        return `turn.sprat_toast.${stage === 'monolith' ? 'burnt' : stage}`;
    }
    if (id === 'sprat_toasts.topped') {
        return spratToastFrame(recipe?.topping ?? 'cucumber', tags, true);
    }
    if (id === 'sprat_toasts.egg_sliced' && graySpratEgg(tags)) return 'sprat.egg.gray';
    if (id === 'sprat_toasts.egg_sliced' && tags.includes('sprat_toasts_boil_egg_pale')) return 'sprat.egg.soft';
    if (id === 'sprat_toasts.opened' && spratLidStuck(tags)) return 'sprat.can.stuck';
    if (id === 'sprat_toasts.lifted') return spratsBroken(tags) ? 'sprat.fork.broken' : 'sprat.fork.whole';
    if (id.startsWith('sprat_toasts.ready.')) return spratToastFrame(id.split('.').at(-1), tags);
    if (id === 'meatballs_mash.shaped' && meatballsBroken(tags)) return 'meatballs.broken';
    if (id === 'meatballs.fried') {
        return meatballPanFrame(outcome ?? 'golden', meatballsBroken(tags));
    }
    if (id === 'meatballs_mash.stewed') return elevenStewFrame(tags, outcome);
    if (recipe?.filling && id === 'blini.filled') {
        return `blini.${recipe.filling}.filled.${bliniFillStage(tags)}`;
    }
    if (recipe?.filling && id === 'blini.folded') return bliniFoldedFrame(recipe.filling, tags);
    return ELEVEN_PORTIONS[id];
}

export function elevenStewFrame(tags, stage = 'golden') {
    const broken = meatballsBroken(tags);
    let pose = stage;
    if (overcooked.some(outcome => tags.includes(`meatballs_mash_fry_${outcome}`)) || overcooked.includes(stage)) {
        pose = 'burnt';
    }
    if (broken) pose = pose === 'golden' ? 'broken' : `${pose}_broken`;
    return `eleven.pot.meatball_stew.${pose}`;
}

export const ELEVEN_CUT_ACTIONS = {
    'mimosa.cut': 'Мелко нарезать лук',
    'sprat_toasts.slice': 'Отрезать ломтик батона',
    'sprat_toasts.topping': 'Отрезать кружочек',
    'meatballs_mash.onion': 'Нарезать лук для фарша',
};

export const ELEVEN_HEAT_ACTIONS = {
    mimosa_eggs: 'Вынуть яйца', mimosa_vegetables: 'Слить воду с овощей',
    sprat_egg: 'Достать яйцо для бутербродов', meatball_rice: 'Снять рис с огня',
    meatball_stew: 'Закончить тушение',
};

export const ELEVEN_SHAPE_ACTIONS = {
    mimosa_open: 'Поднять крышку консервы', mimosa_fish: 'Размять вилкой',
    mimosa_grate: 'Натереть овощи и белок', mimosa_yolk: 'Натереть желток сверху',
    sprat_open: 'Открыть банку шпрот', sprat_rub: 'Натереть чесноком',
    sprat_lift: 'Подхватить шпроты вилкой', meatballs: 'Скатать тефтели',
    blini_fold: 'Сложить блин',
};

export const ELEVEN_SHAPE_TRAY = {
    mimosa_open: 'Рыбные консервы на доске', mimosa_fish: 'Рыба для салата на доске',
    mimosa_grate: 'Овощи и яйца на доске', mimosa_yolk: 'Салат в кольце',
    sprat_open: 'Банка шпрот на доске', sprat_rub: 'Гренки и чеснок на доске',
    sprat_lift: 'Открытая банка шпрот на доске', meatballs: 'Фарш для тефтелей на доске',
    blini_fold: 'Блин с начинкой на тарелке',
};
