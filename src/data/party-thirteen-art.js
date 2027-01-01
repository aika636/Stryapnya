export const THIRTEEN_IDS = ['spicy_cream_noodles', 'cheesecake', 'okroshka', 'avocado_toast'];
export const isThirteen = recipe => THIRTEEN_IDS.includes(recipe?.id) &&
    recipe.components[0]?.result.startsWith('thirteen_');

export const THIRTEEN_CUTS = {
    cheesecake_wedge: ['cake.whole.golden', 'cake.sliced'],
    okroshka_potato: ['okroshka.potatoes', 'okroshka.cut_potato'],
    okroshka_egg: ['okroshka.eggs_peeled', 'okroshka.cut_egg'],
    okroshka_cucumber: ['okroshka.cucumber', 'okroshka.cut_cucumber'],
    okroshka_sausage: ['big.bologna', 'okroshka.cut_sausage'],
    radish: ['okroshka.radishes_stock', 'okroshka.cut_radish'],
    okroshka_dill: ['okroshka.dill', 'okroshka.cut_dill'],
    green_onion: ['okroshka.onion_stock', 'okroshka.onion_pile'],
    toast_avocado: ['toast.avocado', 'toast.halves'],
};

export const thirteenFrame = key => `thirteen.${key}`;
const hot = (tags, step) => ['overdone', 'burnt', 'monolith'].some(zone => tags.includes(`${step}_${zone}`));

export function noodlesState(tags) {
    const soft = hot(tags, 'noodles_boil');
    const split = tags.includes('noodles_sauce_lumpy');
    if (soft && split) return 'mush_split';
    if (soft) return 'mush';
    if (split) return 'split';
    if (tags.includes('noodles_boil_pale')) return 'firm';
    return 'golden';
}

export function noodlesBeforeMix(tags) {
    if (hot(tags, 'noodles_boil')) return 'noodles.mush_split.unmixed';
    if (tags.includes('noodles_boil_pale')) return 'noodles.firm.unmixed';
    return 'noodles.split.unmixed';
}

export function cakeState(tags) {
    if (tags.includes('cheesecake_bake_burnt')) return 'burnt';
    if (tags.includes('cheesecake_bake_overdone')) return 'cracked';
    if (tags.includes('cheesecake_bake_pale')) return 'runny';
    return 'golden';
}

export function okroshkaState(tags) {
    if (['dose_kvass_overflow', 'dose_kefir_overflow', 'dose_mineral_water_overflow'].some(tag => tags.includes(tag))) return 'overflow';
    return okroshkaTexture(tags);
}

export function okroshkaTexture(tags) {
    if (tags.includes('okroshka_boil_pale')) return 'raw';
    if (tags.some(tag => tag.startsWith('okroshka_') && /_(rustic|chaos)$/.test(tag))) return 'coarse';
    return 'golden';
}

function toastBase(tags) {
    if (hot(tags, 'avocado_toast_bread')) return 'burnt';
    if (tags.includes('avocado_toast_mash_lumpy')) return 'dark';
    return '';
}

const paleToast = tags => tags.includes('avocado_toast_bread_pale');

export function toastAvocadoFrame(tags) {
    const base = toastBase(tags);
    return thirteenFrame(base ? `toast.avocado_spread_${base}` : 'toast.avocado_spread');
}

function toastEgg(tags) {
    if (hot(tags, 'avocado_toast_poach')) return 'hard';
    if (tags.includes('avocado_toast_poach_pale') || tags.includes('avocado_toast_vortex_lumpy')) return 'spread';
    return '';
}

export function toastState(tags) {
    return toastBase(tags) || toastEgg(tags) || 'golden';
}

export function toastFrame(tags, opened, topping) {
    const base = toastBase(tags);
    const egg = toastEgg(tags);
    const whole = [base, egg].filter(Boolean).join('_');
    if (!opened && !whole && topping === 'salmon') return 'toast.final.salmon_intact';
    if (!opened && egg !== 'spread') return `toast.final.intact${base && '_' + base}`;
    return `toast.final.${whole || topping || 'golden'}`;
}

export const THIRTEEN_STAGES = {
    spicy_cream_noodles: noodlesState, cheesecake: cakeState, okroshka: okroshkaState, avocado_toast: toastState,
};

export function thirteenStage(id, tags = []) {
    return THIRTEEN_STAGES[id]?.(tags);
}

export const OKROSHKA_TEXTURES = ['golden', 'raw', 'coarse'];
export const okroshkaDryFrames = OKROSHKA_TEXTURES.flatMap(stage =>
    Array.from({ length: 7 }, (_, index) => `okroshka.dry.${stage}.${index + 1}`));

const NOODLE_STATES = ['golden', 'firm', 'mush', 'split', 'mush_split'];
const NOODLE_FALL = ['strands', 'firm', 'golden', 'split'].map(stage => 'noodles.fall.' + stage);
const NOODLE_UNMIXED = ['noodles.split.unmixed', 'noodles.mush_split.unmixed', 'noodles.firm.unmixed'];
const NOODLE_PORTIONS = ['drained', 'softening', 'soft', ...NOODLE_STATES].flatMap(stage =>
    [1, 2, 3].map(index => `noodles.${stage}.portion.${index}`));
const SOUP_CUTS = ['potato', 'egg', 'cucumber', 'radish', 'sausage', 'dill', 'onion'].flatMap(kind =>
    [0, 1].map(index => `okroshka.piece.${kind}.${index}`));
const SOUP_SURFACES = ['kvass', 'kvass.cream', 'kefir', 'kefir.water'].flatMap(liquid =>
    ['', '.raw', '.coarse'].map(texture => `okroshka.surface.${liquid}${texture}`));
export const SOUP_LEVELS = ['okroshka.front', 'okroshka.kvass.overflow', 'okroshka.kefir.overflow',
    'okroshka.spill.kvass', 'okroshka.spill.kefir', ...SOUP_SURFACES, ...SOUP_CUTS,
    'okroshka.piece.potato_raw.0', 'okroshka.piece.potato_raw.1'];

const TOAST_LAYERS = [
    'toast.open_base.golden', 'toast.open_base.salmon', 'toast.open_base.cherry', 'toast.open_base.sesame_chili',
    'toast.flakes.sesame_chili', 'toast.yolk.pool', 'toast.yolk.golden', 'toast.yolk.salmon', 'toast.yolk.cherry', 'toast.yolk.sesame_chili',
    'toast.closed.golden', 'toast.board.golden', 'toast.egg.golden', 'toast.egg_seasoned.golden',
    'toast.before_pepper.golden', 'toast.pepper.golden',
    'toast.closed.cherry', 'toast.board.cherry',
    'toast.closed.sesame_chili', 'toast.board.sesame_chili', 'toast.egg.sesame_chili', 'toast.seasoned.sesame_chili',
];
const ASSEMBLY_ART = {
    cheesecake_press: ['cake.crumb_heap', 'cake.crumbs_bowl', 'cake.crumbs_rim', 'cake.crumbs_mass',
        'cake.tipped_crumbs.full', 'cake.tipped_crumbs.half', 'cake.tipped_crumbs.rest'],
    cheesecake_fill: ['cake.crust', 'cake.filling', 'cake.filling_empty', 'cake.filling_bowl',
        'cake.filling_rim', 'cake.filling_mass', 'cake.tipped_cream', 'cake.batter'],
    noodles_drain: ['noodles.bowl', 'noodles.bowl_front', 'pot.water'],
    noodles_season: ['noodles.bowl', 'noodles.bowl_front', 'noodles.split', 'noodles.mush_split',
        'raw.cream_open', 'noodles.chili_bowl_empty', 'noodles.cheese_bowl', 'noodles.cheese_bowl_empty',
        'noodles.drained.cream', 'noodles.soft.cream', 'noodles.softening.cream',
        ...NOODLE_UNMIXED, ...NOODLE_PORTIONS, ...NOODLE_FALL],
    cheesecake_release: ['cake.ring', 'cake.whole.golden', 'cake.whole.cracked', 'cake.whole.burnt', 'cake.whole.runny'],
    okroshka_assemble: ['noodles.cheese_bowl_empty', 'okroshka.empty', ...SOUP_LEVELS, ...okroshkaDryFrames],
    avocado_toast_pit: ['toast.halves', 'toast.pitted', 'toast.avocado_pit'],
    avocado_toast_scoop: ['toast.avocado_in_bowl', 'toast.avocado_skins',
        'toast.avocado_flesh_left', 'toast.avocado_flesh_right', 'toast.avocado_bowl', 'toast.avocado_bowl_front'],
    avocado_toast_spread: ['toast.spread', 'toast.spread_burnt', 'toast.spread_dark', 'toast.spread.pale', 'toast.spread_dark.pale',
        'toast.mashed_mass', 'toast.mashed_dark_mass',
        'toast.avocado_spread', 'toast.avocado_spread_burnt', 'toast.avocado_spread_dark'],
    avocado_toast_place: ['toast.final.intact', 'toast.final.intact_burnt', 'toast.final.intact_dark', 'toast.final.spread',
        'toast.final.burnt_spread', 'toast.final.dark_spread', 'toast.final.intact.pale', 'toast.final.intact_dark.pale',
        'toast.final.spread.pale', 'toast.final.dark_spread.pale', 'toast.slotted_spoon', ...TOAST_LAYERS],
    avocado_toast_place_salmon: ['toast.salmon_for_toast', 'toast.salmon_board', 'toast.final.salmon_intact',
        'toast.egg_for_salmon', 'toast.egg_for_salmon_seasoned', 'toast.before_pepper.salmon', 'toast.pepper.salmon'],
};
export const NOODLE_FRAMES = {
    egg: 'noodles.egg', sausage_round: 'noodles.round_fried_top', sausage_bias: 'noodles.bias_fried_top',
    mushrooms: 'noodles.mushroom_top', chicken: 'noodles.chicken_top', sesame: 'noodles.sesame_top',
    onion: 'okroshka.cut_onion', corn: 'raw.sweet_corn', bok_choy: 'raw.pak_choi',
};
const NOODLE_SERVING = ['noodles.bowl', 'noodles.bowl_front', 'noodles.cheese_bowl_empty',
    ...Object.values(NOODLE_FRAMES), ...Object.keys(NOODLE_FRAMES).map(id => `noodles.plated.${id}`), 'okroshka.piece.onion.0', 'okroshka.piece.onion.1',
    ...['onion', 'sesame'].flatMap(id => [0, 1, 2].map(piece => `noodles.piece.${id}.${piece}`)),
    ...['sausage_round', 'sausage_bias'].flatMap(id => [0, 1].map(piece => `noodles.piece.${id}.${piece}`)),
    ...NOODLE_STATES.map(stage => 'noodles.' + stage), ...NOODLE_PORTIONS, ...NOODLE_FALL];
const CAKE_SERVING = ['golden', 'cracked', 'burnt', 'runny'].map(stage => 'cake.slice.' + stage);
const TOAST_SERVING = [...TOAST_LAYERS, 'toast.cherry_registered', 'toast.egg_for_salmon_seasoned', 'toast.fork',
    ...['golden', 'intact', 'dark', 'burnt', 'hard', 'spread', 'intact_burnt', 'intact_dark',
    'burnt_hard', 'burnt_spread', 'dark_hard', 'dark_spread'].map(stage => 'toast.final.' + stage)];
const TOPPING_ART = {
    cheesecake_berry: ['cake.cheesecake_berry_glass', 'cake.falling_berry', 'cake.runny_glaze.berry',
        ...['golden', 'cracked', 'burnt'].map(stage => `cake.glaze.${stage}.berry`),
        ...['berry', 'cracked.berry', 'burnt.berry', 'runny.berry'].flatMap(stage =>
            [`cake.slice.${stage}`, `cake.fruit.${stage}`, `cake.syrup.${stage}`])],
    salted_caramel: ['cake.salted_caramel_glass', 'cake.slice.caramel', 'cake.runny_glaze.caramel',
        ...['golden', 'cracked', 'burnt'].map(stage => `cake.glaze.${stage}.caramel`),
        ...['cracked', 'burnt', 'runny'].map(stage => `cake.slice.${stage}.caramel`),
        ...['golden', 'cracked', 'burnt', 'runny'].map(stage => `cake.caramel_drips.${stage}`)],
    sour_cream: ['okroshka.sour_cream', 'noodles.cheese_bowl_empty'],
    salmon: ['toast.final.salmon', 'toast.final.salmon_intact', 'toast.salmon_for_toast'],
    'thirteen_toast.cherry': ['toast.final.cherry', 'toast.cherry_top', ...[0, 1, 2].map(index => 'toast.cherry_half.' + index)],
    sesame_chili: ['toast.final.sesame_chili', 'toast.chili_top', 'toast.spice_heap', 'noodles.cheese_bowl_empty'],
};

export function thirteenAssemblyFrames(layout, portions) {
    const bases = {
        thirteen_noodles_serve: NOODLE_SERVING,
        thirteen_cake_serve: CAKE_SERVING, thirteen_cake_topped: CAKE_SERVING,
        thirteen_toast_serve: TOAST_SERVING, thirteen_toast_topped: TOAST_SERVING,
        thirteen_okroshka_topped: ['okroshka.empty', 'okroshka.empty_small', ...SOUP_LEVELS],
        thirteen_okroshka_serve: ['okroshka.empty', 'okroshka.empty_small', ...SOUP_LEVELS],
    };
    const frames = bases[layout] ?? ASSEMBLY_ART[layout];
    if (layout === 'thirteen_noodles_serve') return ['serve.bread_board', ...frames.map(thirteenFrame)];
    if (frames) return [...frames, ...(TOPPING_ART[portions[1]] ?? [])].map(thirteenFrame);
}

export const thirteenDoses = ['kvass', 'kefir', 'mineral_water'];

export const THIRTEEN_HOT = ['noodles_boil', 'cheesecake_bake',
    'okroshka_boil', 'okroshka_boil_egg', 'avocado_toast_bread', 'avocado_toast_poach'];

export const THIRTEEN_MIXES = {
    thirteen_noodles: ['noodles.drained', 'noodles.golden', 'noodles.split', 'noodles.mush', 'noodles.mush_split', 'noodles.spoon.coated', ...NOODLE_UNMIXED],
    thirteen_crumbs: ['cake.crumb_mix', 'cake.crumbs', 'cake.crumb_mix_front', 'cake.crumbs_front',
        'cake.crumbs_bowl', 'cake.crumbs_mass', 'cake.crumbs_rim', 'cake.mix_mass.crumbs'],
    thirteen_filling: ['cake.filling_raw', 'cake.filling', 'cake.filling_raw_front', 'cake.filling_front',
        'cake.filling_bowl', 'cake.filling_mass', 'cake.filling_rim', 'cake.mix_mass.filling'],
    thirteen_avocado: ['toast.avocado_in_bowl', 'toast.mashed', 'toast.mashed_dark'],
    thirteen_vortex: ['pot.water', 'pot.vortex'],
};

const portionNames = {
    'noodles.boiled': 'Лапша в воде', 'noodles.drained': 'Лапша с отваром', 'noodles.seasoned': 'Лапша с приправой',
    'noodles.coated': 'Лапша в остром сливочном соусе',
    'cake.crumbs': 'Крошка с маслом', 'cake.crust': 'Основа в форме', 'cake.filling': 'Кремовая начинка',
    'cake.batter': 'Форма с начинкой', 'cake.baked': 'Чизкейк из духовки', 'cake.cooled': 'Остывший чизкейк',
    'cake.whole': 'Чизкейк без кольца', 'cake.slice': 'Кусок чизкейка',
    'okroshka.potatoes': 'Отварной картофель', 'okroshka.eggs': 'Варёные яйца', 'okroshka.mixed': 'Нарезка для окрошки',
    'okroshka.kefir_base': 'Окрошка с кефиром', 'okroshka.kefir': 'Окрошка на кефире', 'okroshka.kvass': 'Окрошка на квасе',
    'okroshka.cut_potato': 'Кубики картофеля', 'okroshka.cut_egg': 'Рубленое яйцо', 'okroshka.cut_cucumber': 'Кубики огурца',
    'okroshka.cut_radish': 'Нарезанный редис', 'okroshka.cut_sausage': 'Кубики колбасы',
    'okroshka.cut_dill': 'Рубленый укроп', 'okroshka.cut_onion': 'Рубленый зелёный лук',
    'toast.toasted': 'Подсушенный хлеб', 'toast.halves': 'Половинки авокадо', 'toast.pitted': 'Авокадо без косточки',
    'toast.flesh': 'Мякоть в миске', 'toast.mashed': 'Мякоть с лимоном и солью', 'toast.spread': 'Тост с авокадо', 'toast.vortex': 'Кастрюля с воронкой',
    'toast.poached': 'Яйцо пашот', 'toast.prepared': 'Тост с пашотом', 'toast.cherry': 'Половинки черри',
};
const portionKey = id => id.match(/^thirteen_(.+)$/)?.[1];
export const thirteenPortionName = id => portionNames[portionKey(id)];

export function thirteenPortion(id, tags = [], outcome) {
    const key = portionKey(id);
    if (!key) return;
    if (key === 'noodles.coated') return thirteenFrame(`noodles.${noodlesState(tags)}`);
    if (key === 'noodles.seasoned') return thirteenFrame(noodlesBeforeMix(tags));
    if (key === 'noodles.boiled' || key === 'noodles.drained') {
        return thirteenFrame(hot(tags, 'noodles_boil') ? 'noodles.soft' : tags.includes('noodles_boil_pale') ? 'noodles.softening' : 'noodles.drained');
    }
    if (['cake.baked', 'cake.cooled', 'cake.whole', 'cake.slice'].includes(key)) {
        const station = key === 'cake.cooled' ? 'cake.baked' : key;
        return thirteenFrame(`${station}.${cakeState(tags)}`);
    }
    if (key === 'okroshka.eggs') return thirteenFrame('noodles.eggs');
    if (key === 'okroshka.potatoes') return thirteenFrame(tags.includes('okroshka_boil_pale') ? 'okroshka.potatoes_raw' : 'okroshka.potatoes');
    if (key === 'okroshka.kefir_base') {
        const stage = okroshkaState(tags);
        return thirteenFrame(stage === 'overflow' ? 'okroshka.kefir.overflow' : `okroshka.kefir_low.${stage}`);
    }
    if (key === 'okroshka.cut_potato' && tags.includes('okroshka_boil_pale')) return thirteenFrame('okroshka.cut_potato_raw');
    if (key === 'okroshka.mixed') return thirteenFrame(`okroshka.dry.${okroshkaTexture(tags)}.7`);
    if (key === 'okroshka.kefir' || key === 'okroshka.kvass') return thirteenFrame(`${key}.${okroshkaState(tags)}`);
    if (key === 'toast.toasted') {
        if (hot(tags, 'avocado_toast_bread')) return thirteenFrame('toast.burnt_bread');
        return thirteenFrame(paleToast(tags) || outcome === 'pale' ? 'toast.pale_bread' : 'toast.toasted');
    }
    if (key === 'toast.flesh') return thirteenFrame('toast.avocado_in_bowl');
    if (key === 'toast.mashed') return thirteenFrame(tags.includes('avocado_toast_mash_lumpy') ? 'toast.mashed_dark' : key);
    if (key === 'toast.vortex') return thirteenFrame('pot.vortex');
    if (key === 'toast.poached') return thirteenFrame(toastEgg(tags) === 'spread' ? 'toast.poach_spread' : 'toast.poached');
    if (key === 'toast.spread') {
        const base = toastBase(tags);
        const frame = base ? `toast.spread_${base}` : key;
        return thirteenFrame(paleToast(tags) && base !== 'burnt' ? frame + '.pale' : frame);
    }
    if (key === 'toast.prepared' && tags.length) {
        const frame = toastFrame(tags, false);
        return thirteenFrame(paleToast(tags) && toastBase(tags) !== 'burnt' ? frame + '.pale' : frame);
    }
    if (key === 'toast.cherry') return thirteenFrame('toast.cherry_top');
    return thirteenFrame(key);
}

export function thirteenHeatPortion(output, zone) {
    const key = portionKey(output);
    if (!key) return;
    if (key === 'noodles.boiled') return thirteenFrame({
        raw: 'noodles.brick', pale: 'noodles.softening', golden: 'noodles.drained',
    }[zone] ?? 'noodles.soft');
    if (key === 'cake.baked') return thirteenFrame(zone === 'raw' ? 'cake.batter' : `cake.baked.${{
        pale: 'runny', golden: 'golden', overdone: 'cracked', burnt: 'burnt',
    }[zone] ?? 'burnt'}`);
    if (key === 'toast.toasted') return thirteenFrame({
        raw: 'toast.bread', pale: 'toast.pale_bread', golden: 'toast.toasted',
    }[zone] ?? 'toast.burnt_bread');
    if (key === 'toast.poached') return thirteenFrame({
        raw: 'pot.egg_raw', pale: 'toast.poach_spread',
    }[zone] ?? 'toast.poach_lifted');
    return thirteenPortion(output, [`okroshka_boil_${zone}`], zone);
}
