import { validNoodleToppings } from '../noodle-toppings.js?v=0.13.0';
import { thirteenAssemblyFrames } from '../../data/party-thirteen-art.js?v=0.13.0';
import { TWELVE_PLATES } from '../../data/party-twelve-art.js?v=0.13.0';
import { elevenPlateFrames } from '../../data/party-eleven-art.js?v=0.13.0';
import { decorateDessert, FLAVORS, isArtworkLayout, isDessert, icingOverflow, scoopPositions, scoopResult, toolsForArtwork, TOOLS } from '../desserts.js?v=0.13.0';
import { doseTag } from './dose.js?v=0.13.0';
import { kitchenHeat, KITCHEN_HEAT_STAGES } from '../../data/world-kitchen-art.js?v=0.13.0';
import { NEW_YEAR_PLATES, newYearOutcome } from '../../data/new-year-art.js?v=0.13.0';
import { BALANCE } from '../balance.js?v=0.13.0';
import { PLATE, PLATE_LAYOUTS, SHAKE_TOPPINGS, servingPlateOffset, servingScale } from '../../data/plate-layouts.js?v=0.13.0';
import { CHICKEN_BROTH_OUTCOMES, LEMONADE_OUTCOMES, TRIFLE_OUTCOMES } from '../../data/portion-frames.js?v=0.13.0';

const rules = BALANCE.assemble;
const HEAT_SEVERITY = ['golden', 'overdone', 'pale', 'burnt'];

const inside = (point, { x, y, radiusX, radiusY }) =>
    ((point.x - x) / radiusX) ** 2 + ((point.y - y) / radiusY) ** 2 <= 1;

function platePoint(point, layout) {
    const scale = servingScale(layout);
    const offset = servingPlateOffset(layout);
    return { x: PLATE.x + (point.x - PLATE.x - offset.x) / scale, y: PLATE.y + (point.y - PLATE.y - offset.y) / scale };
}

export const hitsPlate = (point, layout = '') =>
    inside(platePoint(point, layout), PLATE_LAYOUTS[layout]?.surface ?? PLATE);
// След на посуде не выходит за область раскладки, даже если порцию приняли у самого края рисунка.
function withinArea(point, { x, y, radiusX, radiusY }) {
    const reach = Math.hypot((point.x - x) / radiusX, (point.y - y) / radiusY);
    if (reach <= 1) return point;
    // Чуть внутрь, чтобы после округления точка осталась в области.
    const pull = .97 / reach;
    return { x: x + (point.x - x) * pull, y: y + (point.y - y) * pull };
}
const ready = placements => placements.every(Boolean);

export function acceptsPortion(state, index) {
    if (index < 0 || state.placements[index]) return false;
    const { ordered, layers } = PLATE_LAYOUTS[state.layout];
    if (layers && ordered) return index === state.placements.indexOf(null);
    if (layers) return index === state.portions.findIndex((portion, slot) =>
        portion === state.portions[index] && !state.placements[slot]);
    return !ordered || index === state.placements.indexOf(null);
}

function burgerResult(state, scrambled) {
    if (!state.layout.startsWith('burger_stack_')) return;
    if (scrambled) return 'scrambled';
    return state.pattyOutcome ?? 'golden';
}

function decorate(state, input) {
    if (input.auto) return finish(state, state.placements);
    if (state.artwork) return decorateDessert(state, input);
    if (state.toppings) {
        if (input.clear) return { ...state, toppings: [] };
        if (!input.garnish) return state;
        const toppings = [...state.toppings, input.garnish];
        return validNoodleToppings(toppings) ? { ...state, toppings } : state;
    }
    if (input.clear) return { ...state, decorations: {} };
    const topping = SHAKE_TOPPINGS.find(item => item.id === input.garnish);
    if (!topping) return state;
    const { id, pair } = topping;
    const decorations = { ...state.decorations };
    if (decorations[id] && !input.side) {
        delete decorations[id];
    } else {
        const side = [-1, 1].includes(input.side) ? input.side : topping.side;
        if (pair && decorations[pair] === side) decorations[pair] = -side;
        decorations[id] = side;
    }
    return { ...state, decorations };
}

function finish(state, placements) {
    if (state.scoops) return { ...state, placements, phase: 'done', result: scoopResult(state, placements) };
    if (isArtworkLayout(state.layout) && state.phase !== 'decorating') {
        return { ...state, placements, phase: 'decorating', artwork: [], tool: toolsForArtwork(state.layout)[0] };
    }
    if ((state.layout === 'fondant' || PLATE_LAYOUTS[state.layout].finishAction) && state.phase !== 'opening') {
        return { ...state, placements, phase: 'opening' };
    }
    if (state.layout === 'thirteen_noodles_serve' && state.phase !== 'decorating') {
        return { ...state, placements, phase: 'decorating', toppings: [] };
    }
    if (state.layout === 'milkshake' && state.phase !== 'decorating') {
        return { ...state, placements, phase: 'decorating', decorations: {} };
    }
    const { preplaced = 0 } = PLATE_LAYOUTS[state.layout];
    const moved = placements.slice(preplaced);
    const average = moved.reduce((sum, item) => sum + item.quality, 0) / moved.length;
    const messy = moved.some(item => item.quality === rules.messyQuality);
    const handling = messy ? 'messy' : 'neat';
    const scrambled = state.layerOrder?.some((index, position) => index !== position);
    const burger = burgerResult(state, scrambled);
    const wrongOrderQuality = burger ? BALANCE.burger.wrongOrderQuality : BALANCE.cookieTrifle.wrongOrderQuality;
    let quality = scrambled ? Math.min(average, wrongOrderQuality) : average;
    const tiramisu = state.layout === 'tiramisu_build' ? state.coffeeDose ?? 'exact' : null;
    const shellWorse = HEAT_SEVERITY.indexOf(state.shellHeat) > HEAT_SEVERITY.indexOf(state.tacoHeat);
    const tacoOutcome = shellWorse ? `taco_shells_${state.shellHeat}` : state.tacoHeat;
    let outcome = tacoOutcome ?? burger ?? (scrambled ? 'scrambled' : tiramisu ?? handling);
    const labels = messy ? [handling] : [];
    if (scrambled || tiramisu) labels.unshift(outcome);
    if (state.tacoHeat) {
        labels.unshift(state.tacoHeat);
        if (state.shellHeat !== 'golden') labels.unshift(`taco_shells_${state.shellHeat}`);
    }
    if (state.layout === 'gingerbread') {
        if (!state.artwork.length) {
            outcome = 'icing_missing';
            quality *= rules.icingMissingQuality;
            labels.unshift(outcome);
        } else if (icingOverflow(state.artwork)) {
            outcome = 'icing_runny';
            quality *= rules.icingFloodQuality;
            labels.unshift(outcome);
        }
    }
    if (PLATE_LAYOUTS[state.layout].finishAction || state.layout === 'gingerbread') {
        const fault = newYearOutcome(state.layout, state.foodTags ?? []);
        if (fault !== 'golden') labels.unshift(`${state.layout}_${fault}`);
    }
    const tags = ['assemble', outcome];
    if (state.shellHeat) tags.push(`taco_shells_${state.shellHeat}`, `taco_filling_${state.tacoHeat}`);
    if (burger && !scrambled) {
        labels.unshift(outcome);
        tags.push('layered');
    }
    const result = { outcome, quality, labels, tags, critical: false, layout: state.layout, placements };
    if (state.artwork) result.artwork = state.artwork;
    if (state.toppings) result.toppings = state.toppings;
    if (state.decorations) result.decorations = state.decorations;
    if (burger) {
        result.burgerLayers = state.layerOrder.map(index => {
            const id = state.portions[index];
            if (id === 'patty.fried') return { id, outcome: state.pattyOutcome ?? 'golden' };
            return { id };
        });
    }
    return {
        ...state, placements, phase: 'done', result,
    };
}

function atTarget(portion, { x, y, id: zone }, quality) {
    return { portion, x, y, zone, quality };
}

function place(state, point) {
    const index = state.portions.findIndex((portion, slot) => portion === point.portion && acceptsPortion(state, slot));
    const { zones, preplaced = 0 } = PLATE_LAYOUTS[state.layout];
    // Приём по нарисованной посуде решает сцена; область раскладки остаётся для подачи без неё.
    if (!acceptsPortion(state, index) || !(point.onDish || hitsPlate(point, state.layout))) return state;
    const local = platePoint(point, state.layout);
    const target = zones[index];
    const neat = inside(local, target);
    const other = zones.find((zone, zoneIndex) => zoneIndex >= preplaced && inside(local, zone));
    const zone = neat ? target.id : other?.id ?? 'rim';
    const position = neat && state.snap && target.snap !== false ? target
        : withinArea(local, PLATE_LAYOUTS[state.layout].surface ?? PLATE);
    const placements = [...state.placements];
    // Положение отпускания нужно для следа на посуде. Блюдо всегда собирается по рисунку.
    placements[index] = {
        portion: point.portion, x: Math.round(position.x), y: Math.round(position.y),
        zone, quality: neat ? 1 : rules.messyQuality,
    };
    if (state.scoops) {
        const stacked = { ...state, placements, scoops: [...state.scoops, index] };
        return ready(placements) ? finish(stacked, placements) : stacked;
    }
    const next = state.layerOrder ? { ...state, layerOrder: [...state.layerOrder, index] } : state;
    return ready(placements) ? finish(next, placements) : { ...next, placements };
}

export const assemble = {
    params: ['layout', 'snap'],
    zone: 'serve',
    zoneFor: params => PLATE_LAYOUTS[params?.layout]?.zone,
    estimateSec(state) {
        const { preplaced = 0 } = PLATE_LAYOUTS[state.layout];
        return (state.portions.length - preplaced) * BALANCE.recipe.platePortionSec;
    },
    framesFor({ layout, portions }) {
        const { frame, tools } = PLATE_LAYOUTS[layout];
        const thirteen = thirteenAssemblyFrames(layout, portions);
        if (thirteen) return [frame, ...thirteen];
        if (TWELVE_PLATES[layout]) return [frame, 'serve.shadow', ...TWELVE_PLATES[layout].map(key => `twelve.${key}`)];
        const eleven = elevenPlateFrames(layout);
        if (eleven) return [frame, ...eleven];
        if (Object.hasOwn(NEW_YEAR_PLATES, layout)) return [frame, ...NEW_YEAR_PLATES[layout]];
        if (layout === 'sundae_build' || isDessert(layout)) {
            const toppings = TOOLS.map(tool => `dessert.${tool}`);
            if (layout === 'waffles') {
                const stages = ['golden', 'pale', 'overdone', 'burnt', 'overflow'];
                return [frame, ...toppings, ...stages.map(stage => `waffles.${stage}`)];
            }
            const flavors = FLAVORS.flatMap(flavor => [`sundae.${flavor}`, `sundae.melt.${flavor}`,
                `big.${flavor}_ice`, `sundae.tub.${flavor}.scooped`]);
            return ['sundae.bowl', 'sundae.front', ...flavors, ...toppings];
        }
        if (layout === 'fondant') {
            return [frame, 'fondant.intact', ...['pale', 'golden', 'overdone', 'burnt'].map(stage => `fondant.open.${stage}`)];
        }
        if (layout === 'latte') return [frame, 'latte.pitcher.draw'];
        if (layout.startsWith('lemonade')) {
            const fallback = LEMONADE_OUTCOMES.flatMap(outcome => {
                const glass = `plated.lemonade.${outcome}`;
                return layout === 'lemonade_mint' ? [glass, glass + '.mint'] : [glass];
            });
            return ['pour.glass.back', 'pour.glass.front', 'pour.ice', ...fallback];
        }
        if (layout === 'khachapuri_fill') return [frame, 'serve.pizza_board', 'boat.cheese', 'boat.filled', 'serve.shadow',
            'depth.mix.bowl', 'depth.mix.bowl.front_with_rim'];
        if (layout === 'khachapuri') {
            return [frame, 'serve.pizza_board', 'boat.egg', 'boat.shell', 'boat.yolk', 'boat.broken', 'serve.shadow'];
        }
        if (layout.startsWith('rolls_build_')) return [frame, ...portions.map(portion => `rolls.layer.${portion}`), 'serve.shadow'];
        if (layout === 'tacos_fill') {
            return [frame, 'shelf.tomato', 'shelf.lettuce', 'tacos.fill.shell', ...KITCHEN_HEAT_STAGES.flatMap(stage =>
                [`tacos.bowl.${stage}`, `tacos.fill.meat.${stage}`, `tacos.fill.tomato.${stage}`, `tacos.filled.${stage}`]), 'serve.shadow'];
        }
        if (layout === 'roast_chicken') {
            return [frame, 'roast_chicken.arrange.empty', 'plated.roast_chicken.uneven', 'serve.shadow',
                ...KITCHEN_HEAT_STAGES.map(stage => `roast_chicken.transfer.${stage}`)];
        }
        if (layout === 'toast') return [frame, 'turn.pan', 'turn.plain_toast.pan.front'];
        if (layout === 'tom_yum_load') {
            return [frame, 'depth.station.pot.front', ...['base', 'mushroom', 'raw'].map(stage => `pot.tom_yum.${stage}`),
                'tom_yum.base.jug', 'tom_yum.shrimp.transfer', 'tom_yum.shrimp.dish',
                'serve.ladle', 'serve.shadow'];
        }
        if (layout === 'steak') {
            return [frame, ...KITCHEN_HEAT_STAGES.flatMap(stage => [`plated.steak.base.${stage}`, `plated.steak.garnish.${stage}`]), 'serve.shadow'];
        }
        if (layout === 'tom_yum') return [frame, 'serve.ladle', 'serve.shadow'];
        if (layout === 'roast_chicken_arrange') {
            return [frame, 'transfer.chicken_drumsticks', 'roast_chicken.wedge.0', 'roast_chicken.wedge.1',
                'depth.mix.bowl', 'depth.mix.bowl.front_with_rim', 'serve.shadow'];
        }
        if (layout === 'lasagna_layers') {
            return [frame, ...[1, 2, 3, 4, 5].map(layer => `lasagna.layer.${layer}`), 'serve.shadow',
                'table.meat_sauce.raw', 'table.lasagna_sheets.raw', 'lasagna.sauce', 'lasagna.cheese', 'serve.plate.ivory'];
        }
        if (layout === 'nuggets_breading' || layout === 'wedges_seasoning') {
            return [frame, `${layout}.coated`, 'serve.shadow'];
        }
        if (layout === 'tiramisu_build') {
            return [frame, ...[1, 2, 3, 4, 5].map(layer => `tiramisu.layer.${layer}`), 'serve.shadow'];
        }
        if (layout === 'trifle_layers') return [frame, 'trifle.layer.biscuit', 'trifle.layer.cream',
            'trifle.layer.runny', 'serve.shadow', 'depth.mix.bowl', 'depth.mix.bowl.front_with_rim'];
        if (layout.startsWith('moon_porridge') || layout.startsWith('cookie_trifle')) {
            const moon = layout.startsWith('moon_porridge');
            const family = moon ? 'moon_porridge' : 'cookie_trifle';
            const outcomes = moon ? ['pale', 'golden', 'overdone', 'burnt'] : TRIFLE_OUTCOMES;
            const finals = outcomes.flatMap(outcome => {
                const name = `plated.${family}.${outcome}`;
                return portions[1] ? [name, `${name}.${portions[1]}`] : [name];
            });
            return [frame, ...finals, 'serve.shadow', ...(moon ? ['serve.ladle'] : [])];
        }
        if (layout === 'cake_tin') return [frame, 'cake_tin.apples', 'cake_tin.batter', 'sponge.pitcher', 'serve.shadow'];
        const plated = layout === 'charlotte_dusted'
            ? ['pale', 'golden', 'overdone', 'burnt'].map(outcome => `plated.charlotte.${outcome}.dusted`) : [];
        if (layout.startsWith('porridge') || ['blini', 'blini_topped', 'blini_both'].includes(layout)) {
            const family = layout.split('_')[0];
            const toppings = portions.slice(1);
            const suffixes = ['', ...toppings.map(topping => '.' + topping)];
            // Для старых карточек с двумя добавками по-прежнему нужен исходный рендер блинов.
            if (layout === 'blini') suffixes.push('.sour_cream-jam');
            if (toppings.length > 1) suffixes.push('.' + toppings.join('-'));
            for (const outcome of ['pale', 'golden', 'overdone', 'burnt']) {
                for (const suffix of suffixes) plated.push(`plated.${family}.${outcome}${suffix}`);
                if (family === 'porridge') plated.push(`serve.porridge.surface.${outcome}`);
            }
        }
        if (layout === 'glowcap_soup') {
            for (const outcome of ['pale', 'golden', 'overdone', 'burnt']) plated.push(`plated.glowcap_soup.${outcome}`);
        }
        if (layout === 'chicken_broth' || layout === 'chicken_broth_herbs') {
            for (const outcome of CHICKEN_BROTH_OUTCOMES) {
                plated.push(`plated.chicken_broth.${outcome}`, `plated.chicken_broth.base.${outcome}`);
                if (layout === 'chicken_broth_herbs') plated.push(`plated.chicken_broth.${outcome}.herbs`);
            }
        }
        if (layout === 'milkshake') {
            plated.push('shake.cream', ...SHAKE_TOPPINGS.map(item => `shake.${item.id}`));
        }
        const soup = { 'soup.boiled': 'soup', 'beet_soup.boiled': 'beet' }[portions[0]];
        if (soup) {
            for (const outcome of ['pale', 'golden', 'overdone', 'burnt']) {
                plated.push(`plated.soup.cloudy.${soup}.${outcome}`, `plated.soup.foam_cap.${outcome}`);
                if (soup === 'beet') plated.push(`plated.soup.cloudy.soup.${outcome}`);
            }
        }
        return [frame, tools.includes('ladle') && 'serve.ladle',
            ...(tools.includes('basket') ? ['basket.back', 'basket.front'] : []),
            'serve.shadow', 'serve.spill', ...plated].filter(Boolean);
    },
    id: 'assemble', stub: false, events: [], outcomes: ['neat', 'messy', 'scrambled'],
    create({ layout, snap = true, portions }, seed, inputs = []) {
        const { zones, preplaced = 0, layers, serveInVessel } = PLATE_LAYOUTS[layout] ?? {};
        const expected = layers ? new Set(layers).size : zones?.length;
        if (!zones || typeof snap !== 'boolean' || !Array.isArray(portions) || portions.length !== expected || new Set(portions).size !== expected) {
            throw new Error('[assemble] подача должна задавать место для каждой порции');
        }
        const slots = layers ? layers.map(index => portions[index]) : [...portions];
        const placements = slots.map((portion, index) => index < preplaced ? atTarget(portion, zones[index], 1) : null);
        if (serveInVessel && slots.length === 1) {
            return { layout, snap, portions: slots, placements: [atTarget(slots[0], zones[0], 1)],
                phase: 'opening', events: [], result: null };
        }
        if (layout === 'gingerbread') {
            return finish({ layout, snap, portions: slots, foodTags: inputs[0]?.tags, phase: 'plating', events: [] },
                slots.map((portion, index) => atTarget(portion, zones[index], 1)));
        }
        if (layout === 'latte' || layout === 'sundae' || layout === 'sundae_build') {
            const state = { layout, snap, portions: slots, placements, phase: 'plating', events: [], result: null };
            if (layout === 'sundae_build') return { ...state, scoops: [], elapsed: 0, melted: false };
            if (layout === 'sundae') state.surface = scoopPositions(inputs[0]?.tags ?? []);
            return finish(state, [atTarget(slots[0], zones[0], 1)]);
        }
        const patty = layout.startsWith('burger_stack_') && inputs.find(input => input.id === 'patty.fried');
        const pattyOutcome = patty && ['burnt', 'overdone', 'golden', 'pale'].find(outcome => patty.tags.includes(outcome));
        const coffee = layout === 'tiramisu_build' && inputs.find(input => input.id === 'savoiardi.soaked');
        const coffeeDose = coffee && ['overflow', 'high', 'low', 'exact'].find(outcome =>
            coffee.tags.includes(doseTag('coffee', outcome)));
        let tacoHeat;
        let shellHeat;
        if (layout === 'tacos_fill') {
            const filling = inputs.find(input => input.id === 'tacos.fried');
            const shells = inputs.find(input => input.id === 'tacos.toasted');
            tacoHeat = kitchenHeat(filling?.tags);
            shellHeat = kitchenHeat(shells?.tags, 'taco_shells_');
        }
        return {
            layout, snap, pattyOutcome, portions: slots, placements, phase: 'plating', events: [], result: null,
            ...(tacoHeat && { tacoHeat, shellHeat }),
            ...(layout === 'tiramisu_build' ? { coffeeDose } : {}),
            ...(NEW_YEAR_PLATES[layout] && { foodTags: inputs[0]?.tags }),
            ...(layers ? { layerOrder: Array.from({ length: preplaced }, (_, index) => index) } : {}) };
    },
    step(state, dt, input = {}) {
        if (!(dt > 0) || !Number.isFinite(dt) || state.phase === 'done') return state;
        if (state.scoops?.length && !state.melted) {
            const elapsed = state.elapsed + dt;
            state = { ...state, elapsed, melted: elapsed >= BALANCE.sundae.meltSec };
        }
        if (state.phase === 'decorating') return decorate(state, input);
        if (state.phase === 'opening') return input.auto ? finish(state, state.placements) : state;
        if (input.place) return place(state, input.place);
        if (!input.auto) return state;
        const { zones, ordered } = PLATE_LAYOUTS[state.layout];
        if (state.layerOrder) {
            const index = state.placements.indexOf(null);
            const placement = atTarget(state.portions[index], zones[index], rules.autoQuality);
            const placements = state.placements.map((item, slot) => slot === index ? placement : item);
            const next = { ...state, placements, layerOrder: [...state.layerOrder, index] };
            return ready(placements) ? finish(next, placements) : next;
        }
        const placements = state.portions.map((portion, index) =>
            acceptsPortion(state, index) ? atTarget(portion, zones[index], rules.autoQuality) : state.placements[index]);
        return ordered && !ready(placements) ? { ...state, placements } : finish(state, placements);
    },
    isDone: state => state.phase === 'done',
    result(state) {
        if (!state.result) throw new Error('[assemble] результат недоступен до подачи');
        return state.result;
    },
};
