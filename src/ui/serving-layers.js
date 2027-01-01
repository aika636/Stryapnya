import { scoopDuration, scoopSlot } from './serving-scoops.js?v=0.13.1';
import { brothHerbContact, brothServingStage } from './serving-additions.js?v=0.13.1';
import { LAYERED_RECIPES, SERVING_PORTION_SOURCE } from '../data/serving-art.js?v=0.13.1';
import { khinkaliSeamSuffix } from '../core/verbs/shape.js?v=0.13.1';
import { PLATE, PLATE_LAYOUTS, tableSetting } from '../data/plate-layouts.js?v=0.13.1';
import { bliniFoldedFrame, elevenStewFrame, mimosaStage, spratToastFrame } from '../data/party-eleven-art.js?v=0.13.1';
import { medovikBakeFrame, medovikBakeStage, medovikUnevenRoll, mulledMug, newYearOutcome } from '../data/new-year-art.js?v=0.13.1';
import { popularOutcome } from '../data/popular-frames.js?v=0.13.1';
import { kitchenHeat, tacoCrustSuffix, tacoFillingHeat } from '../data/world-kitchen-art.js?v=0.13.1';
import { noodleActions, NOODLE_GARNISH_LANDINGS, twelveStage } from '../data/party-twelve-art.js?v=0.13.1';
import { MIX_BOWL_FRONT_WITH_RIM } from './mix-art.js?v=0.13.1';
import { ROAST_FORM_WIDTH_PX, roastStage, roastTransferFrame } from './roast-form.js?v=0.13.1';
import { MIXING_BOWL_OPENING, clipVesselFood, vesselOpening } from './dish-fit.js?v=0.13.1';
import { drawVesselShadow } from './serving-support.js?v=0.13.1';
import { PUNCH_MOVE_SEC } from './punch-mugs.js?v=0.13.1';
import { steakVegetableFrame } from './pan-scene.js?v=0.13.1';

import { drawMedovikKnife, MEDOVIK_SLICE_REVEAL } from './new-year-scene.js?v=0.13.1';

const HOLIDAY_FOOT_Y = 179;
const ELEVEN_FOOT_Y = 187;
const FOLDED_BLINI_PLATE = { width: 104, y: ELEVEN_FOOT_Y - 4 };
const HAM_BLINI_PLATE_WIDTH_PX = 119;
const SPRAT_PLATE_PIVOT_OFFSET = 1.5;
const SPRAT_BOARD_WIDTH_PX = 87;
const SPRAT_BOARD_FOOT_Y = 227;
const SPRAT_BOARD_FOOD_Y = 214;
const TWELVE_FOOT_Y = 173;
const MUSSEL_PLATE_FOOT_Y = 182;
const MUSSEL_CARD_DEPTH = .73;
const RING_LIFT_PX = 95;
const RING_RISE_END = 0.63;
const HERRING_RING_SIDE_AT = .48;
const HERRING_RING_EXIT_X = 228;
const HERRING_REVEAL_END = .25;
const HERRING_CUT_AT = .86;
const HERRING_RING_WIDTH_PX = 80;
const HERRING_RING_OPENING = { x: PLATE.x, y: 113, front: 138, w: 76 };
const SKEWER_ON_PLATE = { y: PLATE.y - 13, width: 112, rotation: -0.28 };
const SKEWER_GARNISH = { x: PLATE.x + 14, y: PLATE.y - 2, width: 47 };
const MULLED_CUP_SCALE = 1.16;
const ORANGE_HOME = { x: 139, y: 207 };
const ORANGE_RIM = { x: 102, y: 151 };
const ORANGE_SAUCER_WIDTH_PX = 46;
const STEW_PAN_FOOT_Y = 231;
const MASH_BOWL_FOOT_Y = 228;
const STEW_PAN_WIDTH = 94;
const ROAST_CHICKEN_SERVING = { plateWidth: 96, plateFoot: 176, foodFoot: 170 };
const ROAST_CHICKEN_CARD = { foodWidth: 85, foodFoot: 171 };
const MASH_BOWL_WIDTH = 68;
const STEW_HANDLE_OFFSET_X = -12;
const STEW_SOURCE_FOOD_OFFSET = { x: -5, y: 1 };
const MASH_SPRITE_PIVOT_OFFSET = { x: 46.5 / 99, y: 25 / 99 };
const MASH_SOURCE_RIM_INSET_PX = 4;
const CUTLET_MASH_WIDTH_PX = 79;
const CUTLET_MASH_FOOT = { x: 70, y: 177 };
const MIXING_BOWL_RATIO = 134 / 198;
const MIXING_BOWL_FOOT_RATIO = 129 / 134;
const MASH_TEXTURE = { lumpy_mash: 'lumpy', gluey: 'gluey' };
const NOODLE_GARNISH = 'twelve.raw.sesame_scallion';
const EMPTY_GARNISH_TRAY = 'twelve.noodle_garnish.empty';
const GARNISH_TRAY_WIDTH = 29;
const GARNISH_LAYER_PIVOT = { x: 110, y: 164 };
const GARNISH_DROP = 0.42;
const GARNISH_TIP_AT = 0.08;
const GARNISH_LAUNCH_INTERVAL = 0.027;
const GARNISH_WITHDRAW_AT = 0.54;
const GARNISH_TRAY = { x: PLATE.x + 23, y: 108, rotation: -0.5 };
const GARNISH_HOME_FOOT = 218;
const PLAIN_NOODLE_BOWL_FOOT = 225;
export const NOODLE_BOWL_MOVE_SEC = 0.32;
const LEMON_SAUCER = { width: 46, foot: 220 };
const MUSSEL_GREENS_HOME_OFFSET = { x: 5, y: 7 };
const MUSSEL_GREENS_WIDTH = { onSaucer: 15, onPlate: 30.5 };
const MUSSEL_GREENS_START = 0.26;
const ADDITION_APPROACH = .43;
const ADDITION_LIFT_PX = 21;
const CREAM_FOOT = { x: 110, y: 145 };
const CHERRY_FOOT = { x: 110, y: 183 };
const CONDIMENT_FOOT_Y = 220;
const ONION_SAUCER_WIDTH_PX = 34;
const ONION_PILE_WIDTH_PX = 23;
const ONION_PILE_FOOT = { x: 85, y: 171 };
const ONION_SCATTER = [
    { x: -1.5, y: 0, delay: 0 },
    { x: 0, y: .8, delay: .025 },
    { x: 1.5, y: -.6, delay: .05 },
];
const BROTH_NOODLE_WIDTH_PX = 38;
const BROTH_SETTLED_NOODLE_WIDTH_PX = 52;
const BROTH_NOODLE_SAUCER_WIDTH_PX = 53;
const BROTH_NOODLE_FOOT = { x: 91, y: 149 };
const DRY_BROTH_NOODLES = { x: 86, y: 165, width: 35 };
// Внутренняя кромка в кадре выкипевшего бульона.
const DRY_BROTH_OPENING = { x: PLATE.x, w: 101, y: 132, front: 164 };
const BROTH_HERBS = { width: 43, foot: 6 };
const DRY_BROTH_HERBS = { width: 30, foot: 4.5 };
const BROTH_NOODLE_CONTACT = .8;
const CHERRY_SAUCER_SPACING_PX = 14;
const CHERRY_SAUCER_WIDTH_PX = 30;
const SUGAR_SAUCER_WIDTH_PX = 22;
const SUGAR_LANDINGS = [
    { x: 66, y: 152 }, { x: 71, y: 143 }, { x: 76, y: 154 }, { x: 82, y: 147 },
    { x: 87, y: 139 }, { x: 91, y: 152 }, { x: 98, y: 159 }, { x: 82, y: 165 },
    { x: 91, y: 168 }, { x: 76, y: 163 }, { x: 95, y: 148 }, { x: 100, y: 152 },
];
export const NOODLE_SPRINKLE_SEC = 0.62;
export const PASTRY_OPENING_SEC = 0.48;

export function servingAdditionDuration(layout, index) {
    if (layout === 'dragon_punch' && index === 0) return PUNCH_MOVE_SEC;
    if (index >= 0 && index === scoopSlot(layout)) return scoopDuration(layout);
    if (layout === 'pirozhki' && index === 0) return PASTRY_OPENING_SEC;
    if (layout === 'tom_yum_load') return index === 0 ? .9 : .52;
    if (layout?.startsWith('chicken_broth') && index === 1) return .52;
    if (layout === 'cocoa' && index === 1) return .52;
    if (layout === 'vareniki' && index === 2) return .70;
    return 0;
}

const layer = (frame, x = PLATE.x, y = PLATE.y, width) => ({ frame, x, y, width });
const food = (frame, y, width) => layer(`serve.layer.${frame}`, PLATE.x, y, width);

export function drawServingLayer(ctx, atlas, sprite) {
    if (sprite.opening) {
        return clipVesselFood(ctx, sprite.opening, () => drawLayerSprite(ctx, atlas, sprite));
    }
    return drawLayerSprite(ctx, atlas, sprite);
}

function drawLayerSprite(ctx, atlas, sprite) {
    const { frame, x, y, width, flipX, rotation, filter, opacity, depth = 1, contactShadow } = sprite;
    const size = width && atlas.frameSize?.(frame);
    if (!size && !filter && opacity == null && depth === 1) {
        if (contactShadow) drawVesselShadow(ctx, atlas, frame, x, y);
        atlas.draw(ctx, frame, x, y);
        return;
    }
    const scale = size ? width / size.width : 1;
    ctx.save();
    if (filter) ctx.filter = filter;
    if (opacity != null) ctx.globalAlpha *= opacity;
    ctx.translate(x, y);
    if (rotation) ctx.rotate(rotation);
    ctx.scale(flipX ? -scale : scale, scale * depth);
    if (contactShadow) drawVesselShadow(ctx, atlas, frame, 0, 0);
    atlas.draw(ctx, frame, 0, 0);
    ctx.restore();
}

function holidayPlate() {
    return layer('serve.plate.ivory', PLATE.x, HOLIDAY_FOOT_Y, 130);
}

function finishRing(whole, open, beforeRise, progress, ring) {
    if (beforeRise || progress <= 0) return [whole];
    if (progress >= RING_RISE_END) return [progress < 0.86 ? ring.filling : open];
    const lifted = { ...ring.wall, y: ring.wall.y - RING_LIFT_PX * progress / RING_RISE_END };
    return [ring.filling, lifted];
}

function finishHerringRing(whole, intact, open, wall, progress) {
    if (progress <= 0) return [whole];
    if (progress >= HERRING_CUT_AT) return [open];
    if (progress >= RING_RISE_END) return [intact];
    const rise = Math.min(1, progress / HERRING_RING_SIDE_AT);
    const slide = Math.max(0, (progress - HERRING_RING_SIDE_AT) / (RING_RISE_END - HERRING_RING_SIDE_AT));
    const reveal = Math.min(1, progress / HERRING_REVEAL_END);
    const lifted = { ...wall, x: wall.x + (HERRING_RING_EXIT_X - wall.x) * slide, y: wall.y - RING_LIFT_PX * rise };
    if (reveal === 1) return [intact, lifted];
    const surface = { ...whole, opening: HERRING_RING_OPENING, opacity: 1 - reveal };
    return [intact, surface, lifted];
}

function holiday(atlas, layout, state, tags, progress) {
    const outcome = newYearOutcome(layout, tags);
    const opening = state.phase === 'opening' || state.phase === 'plating';
    if (layout === 'herring_coat') {
        const ringFrame = outcome === 'smeared' ? 'herring.ring.food.smeared' : 'herring.ring.food';
        const whole = food(ringFrame, HOLIDAY_FOOT_Y, HERRING_RING_WIDTH_PX);
        const intact = food(outcome === 'golden' ? 'herring.intact' : `herring.intact.${outcome}`, HOLIDAY_FOOT_Y);
        const opened = food(`herring.serve.${outcome}`, HOLIDAY_FOOT_Y);
        const wall = food('herring.ring.wall', whole.y, whole.width);
        const plate = { ...holidayPlate(), contactShadow: true };
        return { plate: [plate], portions: [[whole]], finish: finishHerringRing(whole, intact, opened, wall, opening ? 0 : progress) };
    }
    if (layout === 'medovik') {
        const bake = medovikBakeStage(tags);
        const uneven = medovikUnevenRoll(tags) || outcome === 'crooked';
        const whole = food(medovikBakeFrame('medovik.coated', bake, uneven), HOLIDAY_FOOT_Y);
        const cut = bake === 'golden' ? `medovik.serve.${outcome}` : medovikBakeFrame('medovik.serve.golden', bake);
        const opened = progress < 0.86 ? medovikBakeFrame('medovik.open', bake, uneven) : cut;
        const slice = food(opened, HOLIDAY_FOOT_Y);
        if (uneven && progress >= .86 && outcome !== 'crooked') slice.rotation = -.10;
        const finish = [opening || progress < MEDOVIK_SLICE_REVEAL ? whole : slice];
        const knifeProgress = state.phase === 'opening' ? 0 : opening ? 1 : progress;
        return { plate: [holidayPlate()], portions: [[whole]], finish, knifeProgress };
    }
    const cupFrame = mulledMug(outcome);
    const cupSize = atlas.frameSize?.(cupFrame);
    const cup = layer(cupFrame, PLATE.x, HOLIDAY_FOOT_Y, cupSize && cupSize.width * MULLED_CUP_SCALE);
    const rim = { x: PLATE.x + (ORANGE_RIM.x - PLATE.x) * MULLED_CUP_SCALE,
        y: HOLIDAY_FOOT_Y + (ORANGE_RIM.y - HOLIDAY_FOOT_Y) * MULLED_CUP_SCALE };
    const orange = {
        x: ORANGE_HOME.x + (rim.x - ORANGE_HOME.x) * progress,
        y: ORANGE_HOME.y + (rim.y - ORANGE_HOME.y) * progress - Math.sin(Math.PI * progress) * 18,
    };
    return {
        plate: [],
        portions: [[cup]],
        finish: opening ? [cup] : [cup, layer('orange.wheel', orange.x, orange.y)],
        waiting: state.placements[0] ? [
            layer('serve.plate.ivory', ORANGE_HOME.x, ORANGE_HOME.y + 7, ORANGE_SAUCER_WIDTH_PX),
            ...(state.phase === 'opening' ? [layer('orange.wheel', ORANGE_HOME.x, ORANGE_HOME.y)] : []),
        ] : [],
    };
}

function mimosa(state, tags, progress) {
    const stage = mimosaStage(tags);
    const inRing = stage.startsWith('gray') ? 'gray' : stage === 'pale' ? 'pale' : 'golden';
    const whole = food(`mimosa.ring.${inRing}`, ELEVEN_FOOT_Y);
    const opened = food(`mimosa.serve.${stage}`, ELEVEN_FOOT_Y);
    const ring = {
        filling: food(`mimosa.intact.${stage}`, ELEVEN_FOOT_Y),
        wall: food(`mimosa.ring.${inRing}.wall`, whole.y),
    };
    const done = state.phase === 'done' || !state.phase;
    return { plate: [layer('serve.plate.ivory', PLATE.x, ELEVEN_FOOT_Y, 115)], portions: [[whole]],
        finish: finishRing(whole, opened, !done, progress, ring) };
}

function meatballsDinner(atlas, [stew, mash], tags) {
    const stewFrame = elevenStewFrame(tags, stew?.outcome);
    const stewStage = stewFrame.split('.').at(-1);
    const frame = `serve.layer.meatballs.serve.${stewStage}.meat`;
    const [panHome, bowlHome] = PLATE_LAYOUTS.meatballs_mash.homes;
    const pan = name => ({
        ...layer(name, panHome.x + STEW_HANDLE_OFFSET_X, STEW_PAN_FOOT_Y, STEW_PAN_WIDTH),
        flipX: true,
    });
    const bowl = name => layer(name, bowlHome.x, MASH_BOWL_FOOT_Y, MASH_BOWL_WIDTH);
    const mashTexture = MASH_TEXTURE[mash?.outcome] ?? 'smooth';
    const emptyBowl = bowl('depth.mix.bowl');
    const scorched = tags.some(tag => ['boil_mash_potatoes_burnt', 'boil_mash_potatoes_monolith'].includes(tag));
    const gluey = (scorched || mashTexture === 'gluey') && atlas.has('serve.layer.meatballs.serve.gluey.mash');
    const platedMash = gluey ? 'gluey' : mashTexture === 'lumpy' ? 'lumpy' : 'golden';
    const mashOnPlate = { ...food(`meatballs.serve.${platedMash}.mash`, ELEVEN_FOOT_Y - 8, 43), x: PLATE.x - 4 };
    const fit = tableSetting('meatballs_mash').scale;
    const mashWidth = mashOnPlate.width * fit;
    const bowlHeight = MASH_BOWL_WIDTH * MIXING_BOWL_RATIO;
    const opening = vesselOpening({ x: bowlHome.x - MASH_BOWL_WIDTH / 2,
        y: MASH_BOWL_FOOT_Y - bowlHeight * MIXING_BOWL_FOOT_RATIO, w: MASH_BOWL_WIDTH, h: bowlHeight }, MIXING_BOWL_OPENING);
    const mashInBowl = { ...mashOnPlate, x: bowlHome.x + mashWidth * MASH_SPRITE_PIVOT_OFFSET.x,
        width: mashWidth, y: opening.front + mashWidth * MASH_SPRITE_PIVOT_OFFSET.y - MASH_SOURCE_RIM_INSET_PX, opening };
    const stewOnPlate = layer(frame, PLATE.x + 6, ELEVEN_FOOT_Y - 9, 69);
    const stewInPan = { ...stewOnPlate, x: panHome.x + STEW_SOURCE_FOOD_OFFSET.x,
        y: STEW_PAN_FOOT_Y + STEW_SOURCE_FOOD_OFFSET.y };
    stewInPan.width *= fit;
    const emptyPan = pan('eleven.pot.meatball_stew.empty');
    return {
        plate: [layer('serve.plate.ivory', PLATE.x, ELEVEN_FOOT_Y + 4, 140)],
        portions: [[stewOnPlate], [mashOnPlate]],
        sourceDishes: [
            { full: [emptyPan, stewInPan], empty: [emptyPan] },
            { full: [emptyBowl, mashInBowl, bowl(MIX_BOWL_FRONT_WITH_RIM)], empty: [emptyBowl] },
        ],
    };
}

function additionAge(layout, index, motion) {
    if (motion?.release?.index !== index) return 1;
    return Math.max(0, Math.min(1, (motion.time - motion.release.at) / servingAdditionDuration(layout, index)));
}

function additionFlight(sprite, origin, age, delay = 0) {
    if (age >= 1) return sprite;
    const approach = Math.min(1, age / ADDITION_APPROACH);
    const fall = Math.max(0, (age - ADDITION_APPROACH - delay) / (1 - ADDITION_APPROACH - delay));
    const hoverY = sprite.y - ADDITION_LIFT_PX;
    return { ...sprite, x: origin.x + (sprite.x - origin.x) * approach,
        y: origin.y + (hoverY - origin.y) * approach - Math.sin(Math.PI * approach) * 9 + ADDITION_LIFT_PX * fall ** 2 };
}

function condiment(sprite, home, width, x = home.x) {
    const saucer = layer('serve.layer.condiment.saucer', x, CONDIMENT_FOOT_Y, width);
    const onSaucer = { ...sprite, x, y: CONDIMENT_FOOT_Y - 4 };
    return { empty: [saucer], full: [saucer, onSaucer], carry: [sprite] };
}

function cherryGarnish(home, age, drop) {
    const spacing = CHERRY_SAUCER_SPACING_PX;
    const cherries = layer('serve.layer.vareniki.cherries', CHERRY_FOOT.x, CHERRY_FOOT.y, 31);
    const sugar = layer('serve.layer.vareniki.sugar', home.x + spacing, CONDIMENT_FOOT_Y - 4, 16);
    const berriesDish = condiment(cherries, home, CHERRY_SAUCER_WIDTH_PX, home.x - spacing);
    const sugarDish = condiment(sugar, home, SUGAR_SAUCER_WIDTH_PX, home.x + spacing);
    const dish = {
        full: [...berriesDish.full, ...sugarDish.full],
        empty: [...berriesDish.empty, ...sugarDish.empty],
        carry: [{ ...cherries, x: cherries.x - spacing }, { ...sugarDish.full[0], x: cherries.x + spacing, y: cherries.y }],
        whileCarried: berriesDish.empty,
    };
    dish.carry.push({ ...sugar, x: cherries.x + spacing, y: cherries.y - 4 });
    const origin = drop?.start ? { x: drop.point.x, y: drop.point.y - ADDITION_LIFT_PX } :
        { x: home.x, y: CONDIMENT_FOOT_Y - 4 };
    const sprites = [additionFlight(cherries, { ...origin, x: origin.x - spacing }, age)];
    for (const [index, spot] of SUGAR_LANDINGS.entries()) {
        const delay = index * .024;
        if (age < ADDITION_APPROACH + delay) continue;
        const grain = layer('serve.layer.vareniki.sugar_grain', spot.x, spot.y, 1 + index % 3 * .28);
        const fall = Math.min(1, (age - ADDITION_APPROACH - delay) / .29);
        sprites.push({ ...grain, x: 96 + (spot.x - 96) * fall, y: 117 + (spot.y - 117) * fall ** 2 });
    }
    if (age < 1) {
        const bowl = additionFlight(layer(sugarDish.empty[0].frame, 102, 139, SUGAR_SAUCER_WIDTH_PX),
            { ...origin, x: origin.x + spacing }, age);
        const returning = Math.max(0, (age - .75) / .25);
        const bowlX = bowl.x + (sugar.x - bowl.x) * returning;
        const bowlY = bowl.y + (CONDIMENT_FOOT_Y - bowl.y) * returning;
        sprites.push({ ...bowl, x: bowlX, y: bowlY, rotation: -.44 * Math.min(1, age / ADDITION_APPROACH) * (1 - returning) });
        if (age < ADDITION_APPROACH) {
            sprites.push({ ...sugar, x: bowlX, y: bowlY - 4 });
        }
        dish.empty = berriesDish.empty;
    }
    return { sprites, dish };
}

function onionGarnish(home, age, drop) {
    const center = ONION_PILE_FOOT;
    const onion = layer('serve.layer.vareniki.onion', center.x, center.y, ONION_PILE_WIDTH_PX);
    const dish = condiment(onion, home, ONION_SAUCER_WIDTH_PX);
    const contact = layer('serve.shadow', home.x, CONDIMENT_FOOT_Y - 4, ONION_PILE_WIDTH_PX);
    dish.full.splice(1, 0, contact);
    const origin = drop?.start ? { x: center.x, y: center.y - ADDITION_LIFT_PX } :
        { x: home.x, y: CONDIMENT_FOOT_Y - 4 };
    if (age < ADDITION_APPROACH) return { sprites: [additionFlight(onion, origin, age)], dish };
    const launch = { x: center.x, y: center.y - ADDITION_LIFT_PX };
    const shadows = [];
    const sprites = ONION_SCATTER.map(({ x, y, delay }, index) => {
        const fall = Math.max(0, (age - ADDITION_APPROACH - delay) / (1 - ADDITION_APPROACH - delay));
        const piece = layer(`serve.layer.vareniki.onion.scatter.${index}`, launch.x + x * fall,
            launch.y + (ADDITION_LIFT_PX + y) * fall ** 2, ONION_PILE_WIDTH_PX);
        shadows.push({ ...layer('serve.shadow', center.x + x * 2, center.y + y, ONION_PILE_WIDTH_PX / 2),
            opacity: .58 * fall ** 2 });
        return piece;
    });
    return { sprites: [...shadows, ...sprites], dish };
}

function platedDinner(atlas, recipe, portions, motion) {
    const [main = {}, side = {}] = portions.map(portion => portion ?? undefined);
    const { id, outcome, critical } = main;
    if (recipe.id === 'mashed_potatoes') {
        const potato = main.id ? popularOutcome(main.id, main.outcome, main.tags, main.critical) : 'tender';
        const scorched = main.tags?.some(tag => tag === 'burnt' || tag === 'monolith');
        const wetMash = 'serve.layer.mashed_potatoes.mash.gluey';
        const dry = 'serve.layer.mashed_potatoes.whole.burnt.mash';
        const mashFrame = {
            tender: 'serve.layer.mashed_potatoes.whole.golden.mash',
            lumpy_mash: 'serve.layer.mashed_potatoes.whole.pale.mash',
            gluey: 'serve.layer.mashed_potatoes.whole.overdone.mash',
        }[potato];
        let mash = scorched ? dry : mashFrame;
        if ((scorched || potato === 'gluey') && atlas.has(wetMash)) mash = wetMash;
        const meat = kitchenHeat(side.outcome ? [side.outcome] : side.tags);
        const garnishes = portions.slice(2).map(portion => {
            if (portion?.id === 'gravy') {
                return [
                    layer('serve.garnish.gravy', 91, 161, 36),
                    { ...layer('serve.garnish.gravy', 112, 166, 29), rotation: .23 },
                ];
            }
            if (portion?.id === 'pickle') return [layer('serve.garnish.pickle', 70, 177, 24)];
            if (portion?.id === 'dill') return [layer('serve.garnish.dill', 67, 147, 23)];
            return [];
        });
        const cutlets = `serve.layer.mashed_potatoes.whole.${meat}.cutlets`;
        const stage = scorched ? 'gluey' : potato;
        const swipe = `serve.layer.mashed_potatoes.swipe.${stage}`;
        const mashLayer = frame => layer(frame, CUTLET_MASH_FOOT.x, CUTLET_MASH_FOOT.y, CUTLET_MASH_WIDTH_PX);
        const swipes = [0, 1, 2].map(index => mashLayer(swipe + '.' + index));
        const scoopLayers = swipes.every(sprite => atlas.has(sprite.frame)) ? swipes : null;
        return { plate: [layer('serve.mashed_potatoes_plate', PLATE.x, PLATE.y + 2, 119)],
            portions: [[mashLayer(mash)], [layer(cutlets, 108, 182)], ...garnishes],
            ...(scoopLayers && { scoopLayers }) };
    }
    const cherry = main.ingredients?.includes('sour_cherry') ? '.cherry' : '';
    const stage = popularOutcome(id ?? 'vareniki.boiled', outcome, main.tags, critical);
    const [, , garnishHome] = PLATE_LAYOUTS.vareniki.homes;
    const cream = layer('serve.garnish.cream', CREAM_FOOT.x, CREAM_FOOT.y, 25);
    const drop = motion?.release;
    const garnishAge = additionAge('vareniki', 2, motion);
    const garnish = cherry ? cherryGarnish(garnishHome, garnishAge, drop) : onionGarnish(garnishHome, garnishAge, drop);
    const filling = cherry ? 'cherry' : 'potato';
    const dumplings = layer(`serve.layer.vareniki.${filling}.${stage}`, 85, 180, 71);
    return {
        plate: [layer('serve.vareniki_plate', PLATE.x, PLATE.y + 2, 111)],
        portions: [[dumplings], [cream], garnish.sprites],
        sourceDishes: [null, null, garnish.dish],
        carryLift: [0, ADDITION_LIFT_PX, ADDITION_LIFT_PX],
    };
}

function servedPelmeni(portions) {
    const main = portions[0];
    const stages = ['pale', 'overdone', 'burnt'];
    const stage = stages.find(value => main?.outcome === value || main?.tags?.includes(value)) ?? 'golden';
    const dumplings = layer(`serve.layer.pelmeni.whole.${stage}`, PLATE.x, 170);
    const toppings = portions.slice(1).map(portion => {
        if (portion?.id === 'sour_cream') return [layer('serve.garnish.cream', 118, 161, 22)];
        return portion ? [layer('serve.garnish.dill', 88, 147, 21)] : [];
    });
    return { plate: [layer('serve.plate.dumplings', PLATE.x, 182)], portions: [[dumplings], ...toppings] };
}

function noodleGarnish(progress, home) {
    const sprites = [];
    for (const [index, [left, top]] of NOODLE_GARNISH_LANDINGS.entries()) {
        const fall = Math.min(1, (progress - GARNISH_TIP_AT - index * GARNISH_LAUNCH_INTERVAL) / GARNISH_DROP);
        if (fall < 0) continue;
        const offsetX = (left - GARNISH_LAYER_PIVOT.x) / 2;
        const offsetY = (top - GARNISH_LAYER_PIVOT.y) / 2;
        const landingX = PLATE.x + offsetX;
        const landingY = TWELVE_FOOT_Y + offsetY;
        const lipX = GARNISH_TRAY.x - 12 + index % 5;
        const x = landingX - offsetX + (lipX - landingX) * (1 - fall);
        const y = landingY - offsetY + (GARNISH_TRAY.y + 4 - landingY) * (1 - fall ** 2);
        sprites.push(layer(`serve.layer.noodles.sprinkle.${index}`, x, y));
    }
    const withdrawal = Math.max(0, (progress - GARNISH_WITHDRAW_AT) / (1 - GARNISH_WITHDRAW_AT));
    const frame = progress < GARNISH_WITHDRAW_AT ? NOODLE_GARNISH : EMPTY_GARNISH_TRAY;
    const tray = layer(frame, GARNISH_TRAY.x + (home.x - GARNISH_TRAY.x) * withdrawal,
        GARNISH_TRAY.y + (GARNISH_HOME_FOOT - GARNISH_TRAY.y) * withdrawal, GARNISH_TRAY_WIDTH);
    sprites.push({ ...tray, rotation: GARNISH_TRAY.rotation * (1 - withdrawal) });
    return sprites;
}

function platedTwelve(recipe, state, tags, progress, motion, final) {
    const stage = twelveStage(recipe.id, tags);
    const plain = state.layout === 'noodles_serve' && noodleActions('noodles_toss', tags) === 0;
    const frame = `${recipe.id}.${plain ? 'unmixed' : stage}`;
    const foot = state.layout === 'mussels_serve' ? MUSSEL_PLATE_FOOT_Y : TWELVE_FOOT_Y;
    const plate = food(recipe.id + '.plate', foot);
    const portions = [[{ ...plate, contactShadow: state.layout === 'mussels_serve' && Boolean(state.placements[0]) },
        food(frame + '.food', foot)]];
    if (state.layout === 'noodles_serve') {
        const [bowlHome, garnishHome] = PLATE_LAYOUTS[state.layout].homes;
        let bowlSource = null;
        if (plain) {
            const bowl = portions[0];
            bowlSource = { empty: [], full: bowl.map(sprite =>
                ({ ...sprite, x: bowlHome.x, y: PLAIN_NOODLE_BOWL_FOOT })), carry: bowl };
            const release = motion?.release;
            const placement = release?.index === 0 && !release.start && state.placements[0] && !state.placements[1];
            const travel = placement ? Math.min(1, (motion.time - release.at) / NOODLE_BOWL_MOVE_SEC) : 1;
            const hop = Math.sin(Math.PI * travel) * 9;
            portions[0] = bowl.map(sprite => ({ ...sprite, x: bowlHome.x + (sprite.x - bowlHome.x) * travel,
                y: PLAIN_NOODLE_BOWL_FOOT + (sprite.y - PLAIN_NOODLE_BOWL_FOOT) * travel - hop }));
        }
        const topping = plain || stage === 'unmixed' ? recipe.id + '.golden' : frame;
        const sprinkling = motion?.release?.index === 1 && progress < 1;
        portions.push(sprinkling ? noodleGarnish(progress, garnishHome) : [food(topping + '.garnish', TWELVE_FOOT_Y)]);
        const emptyTray = layer(EMPTY_GARNISH_TRAY, garnishHome.x, GARNISH_HOME_FOOT, GARNISH_TRAY_WIDTH);
        return { plate: [], portions, placeSetting: true, sourceDishes: [
            bowlSource, {
                empty: sprinkling ? [] : [emptyTray],
                full: [layer(NOODLE_GARNISH, garnishHome.x, GARNISH_HOME_FOOT, GARNISH_TRAY_WIDTH)],
                carry: [layer(NOODLE_GARNISH, PLATE.x + 14, 122, GARNISH_TRAY_WIDTH)],
                movesWithPortion: true,
            },
        ] };
    }
    if (state.layout === 'mussels_serve') {
        const home = PLATE_LAYOUTS[state.layout].homes[1];
        const lemon = food('baked_mussels.lemon', foot);
        const greens = food('baked_mussels.greens', foot);
        const saucer = layer('twelve.mussels.garnish.empty', home.x, LEMON_SAUCER.foot, LEMON_SAUCER.width);
        const fullSaucer = { ...saucer, frame: 'twelve.mussels.garnish.full' };
        const greensOnSaucer = { ...greens, x: home.x + MUSSEL_GREENS_HOME_OFFSET.x,
            y: LEMON_SAUCER.foot + MUSSEL_GREENS_HOME_OFFSET.y, width: MUSSEL_GREENS_WIDTH.onSaucer };
        const greensMoving = state.placements[1] && progress >= MUSSEL_GREENS_START;
        const garnish = [lemon];
        if (greensMoving) {
            const travel = Math.min(1, (progress - MUSSEL_GREENS_START) / (1 - MUSSEL_GREENS_START));
            garnish.push({ ...greens, x: greens.x + (greensOnSaucer.x - greens.x) * (1 - travel),
                y: greens.y + (greensOnSaucer.y - greens.y) * (1 - travel) - Math.sin(Math.PI * travel) * 9,
                width: MUSSEL_GREENS_WIDTH.onSaucer + (MUSSEL_GREENS_WIDTH.onPlate - MUSSEL_GREENS_WIDTH.onSaucer) * travel });
        }
        const remainingSaucer = greensMoving ? saucer : { ...saucer, frame: 'twelve.mussels.garnish.greens' };
        const dish = portions[0];
        if (final) {
            const perspective = sprite => ({ ...sprite, depth: MUSSEL_CARD_DEPTH });
            return { plate: [], portions: [dish.map(perspective), garnish.map(perspective)] };
        }
        return { plate: [], portions: [dish, garnish], placeSetting: true, sourceDishes: [
            null, { empty: [remainingSaucer], full: [fullSaucer], carry: [lemon] },
        ] };
    }
    return { plate: [], portions, placeSetting: true };
}

export function cocoaCupFrame(portion) {
    const failed = ['pale', 'burnt', 'overdone', 'lumpy'].some(stage =>
        portion?.outcome === stage || portion?.tags?.includes(stage));
    return failed ? 'cocoa.mix.patches' : 'cocoa.mix.smooth';
}

function cocoa(main, motion) {
    const cup = cocoaCupFrame(main);
    const pieces = [{ x: 79, y: 145 }, { x: 91, y: 136 }, { x: 94, y: 152 }]
        .map((spot, index) => layer(`serve.layer.cocoa.piece.${index}`, spot.x, spot.y));
    const home = PLATE_LAYOUTS.cocoa.homes[1];
    const age = additionAge('cocoa', 1, motion);
    const fallen = pieces.map((piece, index) => additionFlight(piece, motion?.release?.start ?
        { x: piece.x, y: piece.y - ADDITION_LIFT_PX } : { x: home.x, y: CONDIMENT_FOOT_Y - 4 }, age, index * .06));
    const dish = condiment(layer('cocoa.marshmallow.saucer', home.x, CONDIMENT_FOOT_Y - 4, 28), home, 37);

    return { plate: [layer('serve.plate.ivory', PLATE.x - 6, 185, 71)],
        portions: [[layer(cup, PLATE.x, 176)], fallen], sourceDishes: [null, dish],
        carryLift: [0, ADDITION_LIFT_PX] };
}

function brothNoodles(atlas, layout, stage, motion) {
    const dry = stage === 'burnt';
    const firm = stage === 'pale' && atlas.has('serve.layer.chicken_broth.noodles.firm');
    const raw = food(firm ? 'chicken_broth.noodles.firm' : 'chicken_broth.noodles', BROTH_NOODLE_FOOT.y, BROTH_NOODLE_WIDTH_PX);
    raw.x = BROTH_NOODLE_FOOT.x;
    const home = PLATE_LAYOUTS[layout].homes[1];
    const dish = condiment(raw, home, BROTH_NOODLE_SAUCER_WIDTH_PX);
    const contact = layer('serve.shadow', home.x, CONDIMENT_FOOT_Y - 4, BROTH_NOODLE_WIDTH_PX);
    dish.full.splice(1, 0, contact);
    const noodles = { ...raw, ...(dry && DRY_BROTH_NOODLES) };
    const age = additionAge(layout, 1, motion);
    const origin = motion?.release?.start ? { x: noodles.x, y: noodles.y - ADDITION_LIFT_PX } :
        { x: home.x, y: CONDIMENT_FOOT_Y - 4 };
    if (age <= BROTH_NOODLE_CONTACT) {
        const flight = age / BROTH_NOODLE_CONTACT;
        const sprite = additionFlight(noodles, origin, flight);
        if (dry && flight >= ADDITION_APPROACH) sprite.opening = DRY_BROTH_OPENING;
        return { dish, sprites: [sprite] };
    }
    if (firm) return { dish, sprites: [noodles] };
    const settling = (age - BROTH_NOODLE_CONTACT) / (1 - BROTH_NOODLE_CONTACT);
    if (dry) noodles.opening = DRY_BROTH_OPENING;
    else noodles.width += (BROTH_SETTLED_NOODLE_WIDTH_PX - noodles.width) * settling;
    const settled = {
        ...noodles,
        frame: `${noodles.frame}.${dry ? 'burnt' : 'soaked'}`,
        opacity: settling,
    };
    return { dish, sprites: [{ ...noodles, opacity: 1 - settling }, settled] };
}

function broth(atlas, layout, main, motion, herbPlacement) {
    const stage = brothServingStage(main);
    const full = `depth.plated.chicken_broth.base.${stage}`;
    const frame = atlas.findServingFrame('chicken_broth', full);
    const base = [layer(atlas.has(frame) ? frame : full)];
    if (stage === 'cloudy' && main?.tags?.includes('foam_cap')) {
        const foam = atlas.findServingFrame('chicken_broth', 'depth.plated.chicken_broth.foam');
        if (atlas.has(foam)) base.push(layer(foam));
    }
    const noodles = brothNoodles(atlas, layout, stage, motion);
    const drop = motion?.release?.index === 2 ? motion.release.point : herbPlacement ?? PLATE_LAYOUTS[layout].zones[2] ?? PLATE;
    const point = brothHerbContact(drop, stage);
    const dry = stage === 'burnt';
    const { width, foot } = dry ? DRY_BROTH_HERBS : BROTH_HERBS;
    const herbs = layer('serve.condiment.herbs', point.x, point.y + foot, width);
    if (dry) herbs.opening = DRY_BROTH_OPENING;
    return {
        plate: [],
        portions: [base, noodles.sprites, [herbs]],
        sourceDishes: [null, noodles.dish],
        carryLift: [0, ADDITION_LIFT_PX, ADDITION_LIFT_PX],
    };
}

const SNACKS = new Set(['lasagna', 'khinkali', 'nuggets', 'wedges']);
const ALIGNED_PLATE_FOOT = PLATE.y + 26;
const BLINI_FOOT = PLATE.y + 35;

function snack(atlas, state, portions, recipe) {
    const main = portions[0];
    const { id } = recipe;
    const stage = main && popularOutcome(main.id, main.outcome, main.tags, main.critical);
    if (id === 'wedges' && stage) {
        const plate = layer('serve.plate', PLATE.x, ALIGNED_PLATE_FOOT);
        const trayFood = layer(`oven.wedges.${stage}`, PLATE.x, PLATE.y + 16, 94);
        return { plate: [plate], portions: [[trayFood]] };
    }
    const seam = id === 'khinkali' ? khinkaliSeamSuffix(main?.tags) : '';
    const frame = `plated.${id}.${stage}`;
    const sprite = food(frame + seam);
    if (!atlas.has(sprite.frame)) return null;
    const sides = portions.slice(1).map((portion, index) => {
        if (!portion) return [];
        const { x, y } = PLATE_LAYOUTS[state.layout].zones[index + 1];
        return [layer(`${portion.id}.raw`, x, y)];
    });
    return { plate: [layer('serve.plate', PLATE.x, ALIGNED_PLATE_FOOT)], portions: [[sprite], ...sides] };
}

function bliniStack(portions) {
    const main = portions[0];
    const stages = ['pale', 'overdone', 'burnt'];
    const stage = stages.find(value => value === main?.outcome || main?.tags?.includes(value)) ?? 'golden';
    const toppings = portions.slice(1).map(portion => portion ? [food(`blini.garnish.${portion.id}`)] : []);
    return { plate: [layer('serve.plate', PLATE.x, BLINI_FOOT)],
        portions: [[food(`plated.blini.${stage}`)], ...toppings] };
}

const WORLD_PLATES = new Set(['tacos', 'roast_chicken', 'steak']);
const STEAK_PLATE_SCALE = .90;
const STEAK_PLATE_WIDTH_PX = 126;
const STEAK_ON_PLATE_X = PLATE.x - 16;
const STEAK_VEGETABLES_ON_PLATE_X = PLATE.x + 28;

function worldPlate(atlas, recipe, [main, side], final) {
    if (!main) return null;
    const stage = popularOutcome(main.id, main.outcome, main.tags, main.critical);
    const plate = atlas.findServingFrame(recipe.id, 'world.plate');
    if (recipe.id === 'tacos') {
        const crust = tacoCrustSuffix(kitchenHeat(main.tags, 'taco_shells_'));
        const frame = `tacos.filled.${tacoFillingHeat(main.tags, stage)}${crust}`;
        return { plate: [layer(plate, PLATE.x, PLATE.y - 4, 122)], portions: [[layer(frame, PLATE.x, PLATE.y + 18, 75)]] };
    }
    if (recipe.id === 'roast_chicken') {
        const roast = roastStage(stage, main.tags?.includes('uneven_crust'));
        const { plateWidth, plateFoot, foodFoot } = ROAST_CHICKEN_SERVING;
        const serving = final ? ROAST_CHICKEN_CARD : { foodWidth: ROAST_FORM_WIDTH_PX, foodFoot };
        const chicken = layer(roastTransferFrame(roast), PLATE.x, serving.foodFoot, serving.foodWidth);
        const dish = layer('serve.plate.ivory', PLATE.x, plateFoot, plateWidth);
        const shadow = layer('serve.shadow', PLATE.x, plateFoot + 2, plateWidth);
        return { plate: [shadow, dish], portions: [[chicken]] };
    }
    const vegetables = side?.outcome ?? kitchenHeat(side?.tags);
    const garnish = steakVegetableFrame(vegetables);
    const steak = `serve.layer.plated.steak.base.${stage}`;
    const width = atlas.frameSize?.(steak)?.width;
    const mainLayers = [layer(steak, STEAK_ON_PLATE_X, PLATE.y, width && width * STEAK_PLATE_SCALE)];
    const garnishWidth = atlas.frameSize?.(garnish)?.width;
    const tableScale = final ? 1 : tableSetting('steak').scale;
    const sideLayers = [layer(garnish, STEAK_VEGETABLES_ON_PLATE_X, PLATE.y + 4,
        garnishWidth && garnishWidth / tableScale)];
    if (!side && main.ingredients?.includes('bell_pepper')) mainLayers.push(...sideLayers);
    return { plate: [layer(plate, PLATE.x, PLATE.y, STEAK_PLATE_WIDTH_PX)], portions: [mainLayers, sideLayers] };
}

export function servingLayers(atlas, state, portions, recipe, progress = 1, motion, final = false) {
    if (state.layout === 'shashlik' && atlas.has('turn.shashlik.golden')) {
        const portion = portions[0];
        const stage = ['burnt', 'overdone', 'pale'].find(value =>
            portion?.outcome === value || portion?.tags?.includes(value)) ?? 'golden';
        const { y, width, rotation } = SKEWER_ON_PLATE;
        const skewer = { ...layer(`turn.shashlik.${stage}`, PLATE.x, y, width), rotation };
        const garnish = layer('shashlik.garnish', SKEWER_GARNISH.x, SKEWER_GARNISH.y, SKEWER_GARNISH.width);
        return { plate: [holidayPlate()], portions: [[skewer]], finish: [skewer, garnish] };
    }
    if (!LAYERED_RECIPES.has(recipe.id) || !atlas.hasSources?.([SERVING_PORTION_SOURCE])) return null;
    const { layout } = state;
    const tags = portions.flatMap(portion => portion?.tags ?? []);
    if (['herring_coat', 'medovik', 'mulled_drink'].includes(layout)) return holiday(atlas, layout, state, tags, progress);
    if (layout === 'mimosa') return mimosa(state, tags, progress);
    if (layout === 'meatballs_mash') return meatballsDinner(atlas, portions, tags);
    if (layout.startsWith('mashed_potatoes_') || layout === 'vareniki') {
        return platedDinner(atlas, recipe, portions, motion);
    }
    if (['noodles_serve', 'mussels_serve', 'risotto_serve'].includes(layout)) return platedTwelve(recipe, state, tags, progress, motion, final);
    if (layout === 'cocoa') return cocoa(portions[0], motion);
    if (recipe.id === 'pelmeni') return servedPelmeni(portions);
    if (WORLD_PLATES.has(layout) && atlas.findServingFrame) return worldPlate(atlas, recipe, portions, final);
    if (SNACKS.has(layout)) return snack(atlas, state, portions, recipe);
    if (layout === 'blini' || ['blini_topped', 'blini_both'].includes(layout)) return bliniStack(portions);
    if (layout.startsWith('chicken_broth')) return broth(atlas, layout, portions[0], motion, state.placements[2]);
    if (layout.startsWith('blini_serve_')) {
        const filling = layout.slice('blini_serve_'.length);
        const frame = bliniFoldedFrame(filling, tags);
        const { y, width } = filling === 'ham_cheese'
            ? { y: ELEVEN_FOOT_Y, width: HAM_BLINI_PLATE_WIDTH_PX }
            : FOLDED_BLINI_PLATE;
        return { plate: [layer('serve.plate.ivory', PLATE.x, y, width)],
            portions: [[{ ...food(frame, ELEVEN_FOOT_Y - 10), depth: .61 }]] };
    }
    if (layout.startsWith('sprat_serve_')) {
        const frame = spratToastFrame(layout.split('_').at(-1), tags);
        const plate = layer('serve.plate', PLATE.x, ELEVEN_FOOT_Y + SPRAT_PLATE_PIVOT_OFFSET, 116);
        const [home] = PLATE_LAYOUTS[layout].homes;
        const toast = food(frame, ELEVEN_FOOT_Y - 5);
        const board = layer('serve.bread_board', home.x, SPRAT_BOARD_FOOT_Y, SPRAT_BOARD_WIDTH_PX);
        return { plate: [plate], portions: [[toast]], sourceDishes: [{
            empty: [board], full: [board, { ...toast, x: home.x, y: SPRAT_BOARD_FOOD_Y }], carry: [toast],
        }] };
    }
    return null;
}

export function drawServingLayers(ctx, atlas, layers, placements) {
    for (const sprite of layers.plate) drawServingLayer(ctx, atlas, sprite);
    for (const [index, placement] of placements.entries()) {
        if (!placement) continue;
        const sprites = index === 0 && layers.finish ? layers.finish : layers.portions[index];
        for (const sprite of sprites ?? []) {
            if (sprite && atlas.has(sprite.frame)) drawServingLayer(ctx, atlas, sprite);
        }
        if (index === 0 && layers.knifeProgress < 1) {
            drawMedovikKnife(ctx, atlas, layers.knifeProgress, target => drawServingLayer(target, atlas, sprites[0]));
        }
    }
}
