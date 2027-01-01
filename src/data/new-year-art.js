export const NEW_YEAR_SHAPES = {
    herring_grate: ['herring.vegetables', 'herring.grater', 'herring.grated', 'herring.raw_beet',
        'herring.peeled.beet', 'herring.peeled.potato', 'herring.peeled.carrot',
        'herring.beet', 'herring.potato', 'herring.carrot'],
    ginger_roll: ['gingerbread.ball', 'new_year.rolling_pin', 'gingerbread.sheet'],
    ginger_stamp: ['gingerbread.sheet', 'gingerbread.stamped', 'gingerbread.cutouts.raw', 'gingerbread.cutouts.torn.raw',
        'gingerbread.cutouts.tree.torn',
        'gingerbread.cutter.tree', 'gingerbread.cutter.star', 'gingerbread.cutter.person'],
    medovik_roll: ['medovik.ball', 'new_year.rolling_pin', 'medovik.sheets', 'medovik.sheets.uneven'],
};

export const NEW_YEAR_MIX = {
    ginger_dough: ['gingerbread.mix.raw', 'gingerbread.mix.rough', 'gingerbread.mix.smooth'],
    medovik_dough: ['medovik.mix.raw', 'medovik.mix.rough', 'medovik.mix.smooth'],
    medovik_cream: ['medovik.cream.raw', 'medovik.cream.rough', 'medovik.cream.smooth'],
};

export const NEW_YEAR_HEAT = {
    'herring_coat.boiled': ['herring.pot.raw', 'herring.pot.cooked', 'herring.pot.dry'],
    'medovik.warmed': ['medovik.bath.raw', 'medovik.bath.melted'],
    'mulled_drink.heated': ['mulled.pot.spiced', 'mulled.pot.foam'],
};

export function newYearHeatFrame(output, stage) {
    const frames = NEW_YEAR_HEAT[output];
    if (!frames) return;
    const dry = stage === 'burnt' || stage === 'monolith';
    if (output === 'mulled_drink.heated') return dry || stage === 'overdone' ? frames[1] : frames[0];
    if (dry && frames[2]) return frames[2];
    return ['golden', 'overdone', 'burnt'].includes(stage) ? frames[1] : frames[0];
}

export const NEW_YEAR_DOSE = {
    red_wine: ['red_wine.raw', 'mulled.bottle.tilt', 'mulled.pot.empty', 'mulled.wine.surface', 'mulled.wine.front', 'mulled.pot.wine'],
    mulled_ladle: ['mulled.pot.spiced.small', 'mulled.pot.foam.small', 'mulled.ladle', 'mulled.ladle.cloudy',
        'mulled.pot.spiced.low', 'mulled.pot.foam.low', 'mulled.ladle.empty',
        'mulled.mug.empty', 'mulled.mug.low', 'mulled.mug.full', 'mulled.mug.cloudy', 'mulled.mug.cloudy.low'],
};

export const NEW_YEAR_OVEN = ['gingerbread', 'medovik'];
export const OVEN_STAGES = ['raw', 'pale', 'golden', 'overdone', 'burnt'];
const MEDOVIK_BAKE_VARIANTS = ['burnt', 'overdone', 'pale'];
const MEDOVIK_STACK = Array.from({ length: 7 }, (_, stage) => `medovik.stack.${stage}`);
export const GINGERBREAD_PUDDLES = ['tree', 'star', 'person'].map(shape => `gingerbread.icing.${shape}`);

export const gingerRollTorn = (tags = []) => !tags.includes('gingerbread_roll_even');
export const gingerbreadTorn = (tags = []) => gingerRollTorn(tags) || !tags.includes('gingerbread_stamp_even');
export const medovikUnevenRoll = (tags = []) => tags.some(tag =>
    ['medovik_roll_crooked', 'medovik_roll_overpressed', 'medovik_roll_underpressed'].includes(tag));

export function gingerbreadServingFrame(tags = []) {
    const bake = OVEN_STAGES.slice(1).find(stage => tags.includes(`gingerbread_bake_${stage}`)) ?? 'golden';
    if (!gingerbreadTorn(tags)) return `gingerbread.serve.${bake}`;
    return bake === 'golden' ? 'gingerbread.serve.torn' : `gingerbread.serve.torn.${bake}`;
}

export function hasRawBeet(tags = []) {
    return tags.includes('herring_coat_boil_pale');
}

export function medovikBakeStage(tags = []) {
    return MEDOVIK_BAKE_VARIANTS.find(stage => tags.includes(`medovik_bake_${stage}`)) ?? 'golden';
}

export function medovikBakeFrame(frame, stage, uneven = false) {
    const baked = stage === 'golden' ? frame : `${frame.replace(/\.golden$/, '')}.${stage}`;
    return uneven ? baked + '.uneven' : baked;
}

function medovikBakeFrames(...frames) {
    return frames.flatMap(frame => [frame, ...MEDOVIK_BAKE_VARIANTS.map(stage => medovikBakeFrame(frame, stage))]);
}

function medovikUnevenFrames(...frames) {
    return medovikBakeFrames(...frames).map(frame => frame + '.uneven');
}

export function mulledMug(outcome) {
    return { boiled: 'mulled.mug.cloudy', cold: 'mulled.mug.full', golden: 'mulled.mug.hot' }[outcome];
}

export const NEW_YEAR_PLATES = {
    herring_coat: ['herring.layer.8', 'herring.ring', 'herring.intact', 'herring.intact.slid', 'herring.intact.smeared',
        'herring.intact.raw', 'herring.serve.golden', 'herring.serve.slid', 'herring.serve.smeared', 'herring.serve.raw'],
    gingerbread: ['gingerbread.serve.golden', 'gingerbread.serve.pale', 'gingerbread.serve.overdone', 'gingerbread.serve.burnt',
        'gingerbread.serve.torn', 'gingerbread.serve.torn.pale', 'gingerbread.serve.torn.overdone',
        'gingerbread.serve.torn.burnt', 'gingerbread.bag',
        ...GINGERBREAD_PUDDLES],
    mulled_drink: ['orange.wheel', 'mulled.mug.full', 'mulled.mug.cloudy', 'mulled.mug.hot', 'mulled.serve.golden', 'mulled.serve.boiled', 'mulled.serve.cold'],
    medovik: ['knife.topdown', 'medovik.serve.runny', 'medovik.serve.crooked',
        ...medovikBakeFrames('medovik.coated', 'medovik.open', 'medovik.serve.golden'),
        ...medovikUnevenFrames('medovik.coated', 'medovik.open', 'serve.layer.medovik.coated', 'serve.layer.medovik.open')],
    herring_layers: [...Array.from({ length: 9 }, (_, stage) => `herring.layer.${stage}`),
        'herring.ring', 'herring.intact.raw.unfinished', 'herring.intact.raw', 'herring.beet.raw',
        'herring.cut.bowl', 'herring.mayonnaise'],
    medovik_stack: [MEDOVIK_STACK[0], 'medovik.cream.smooth', ...medovikBakeFrames('medovik.disk', ...MEDOVIK_STACK.slice(1)),
        ...medovikUnevenFrames('medovik.disk', 'serve.medovik.disk', ...MEDOVIK_STACK.slice(1))],
    medovik_crumb: [...medovikBakeFrames('medovik.stack.6', 'medovik.crumbs', 'transfer.medovik.crumbs', 'medovik.coated')],
    mulled_spice: ['mulled.pot.wine', 'mulled.pot.orange.fixed', 'mulled.pot.spiced',
        'mulled.spices.landed', 'mulled.spices.bowl', 'orange.rounds', 'orange.wheel', 'mulled_spices.raw'],
};

export function newYearOutcome(layout, tags = []) {
    if (layout === 'herring_coat') {
        if (hasRawBeet(tags)) return 'raw';
        if (tags.includes('herring_coat_layer_scrambled')) return 'slid';
        if (tags.some(tag => ['herring_coat_layer_messy', 'herring_coat_boil_overdone',
            'herring_coat_boil_burnt', 'herring_coat_boil_monolith'].includes(tag)) ||
            !tags.includes('herring_coat_grate_even')) return 'smeared';
    }
    if (layout === 'gingerbread') {
        if (tags.some(tag => ['gingerbread_bake_burnt', 'gingerbread_bake_overdone'].includes(tag))) return 'burnt';
        if (gingerbreadTorn(tags)) return 'torn';
        if (tags.includes('gingerbread_bake_pale')) return 'pale';
    }
    if (layout === 'mulled_drink') {
        if (tags.some(tag => ['mulled_drink_heat_burnt', 'mulled_drink_heat_overdone', 'mulled_drink_heat_monolith'].includes(tag))) return 'boiled';
        if (tags.includes('mulled_drink_heat_pale')) return 'cold';
    }
    if (layout === 'medovik') {
        const bake = medovikBakeStage(tags);
        if (bake === 'burnt' || bake === 'overdone') return 'burnt';
        if (bake === 'pale') return 'pale';
        if (!tags.includes('medovik_cream_smooth')) return 'runny';
        if (!tags.includes('medovik_stack_neat') || !tags.includes('medovik_roll_even')) return 'crooked';
    }
    return 'golden';
}

export const NEW_YEAR_PORTIONS = {
    'herring.cut': 'herring.cut',
    'orange.cut': 'orange.cut',
    'herring_coat.boiled': 'herring.vegetables',
    'herring_coat.diced': 'herring.cut',
    'herring_coat.grated': 'herring.grated',
    'herring_coat.layered': 'herring_coat.thumb',
    'gingerbread.dough': 'gingerbread.ball',
    'gingerbread.rolled': 'gingerbread.sheet',
    'gingerbread.cutouts': 'oven.gingerbread.raw',
    'gingerbread.baked': 'gingerbread.thumb',
    'mulled_drink.wine': 'mulled.pot.wine',
    'mulled_drink.orange': 'orange.cut',
    'mulled_drink.spiced': 'mulled.pot.spiced',
    'mulled_drink.heated': 'mulled.pot.spiced',
    'mulled_drink.poured': 'mulled_drink.thumb',
    'medovik.warmed': 'medovik.bath.melted',
    'medovik.dough': 'medovik.ball',
    'medovik.sheets': 'medovik.sheets',
    'medovik.baked': 'oven.medovik.golden',
    'medovik.cream': 'medovik.cream.smooth',
    'medovik.stacked': 'medovik.stack.6',
    'medovik.coated': 'medovik.thumb',
};
