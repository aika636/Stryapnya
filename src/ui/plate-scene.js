import { CAESAR_SERVING_SCALE, caesarPlateLayers } from './caesar-art.js?v=0.13.1';
import { clipVesselFood } from './dish-fit.js?v=0.13.1';
import { drawPunchMug, PUNCH_MOVE_SEC, punchHeat, punchMugAmount } from './punch-mugs.js?v=0.13.1';
import { drawLiquidTexture, ladleFamily, ladleLiquid } from './serving-liquid.js?v=0.13.1';
import { drawDippedScoop, drawScoop, scoopLip } from './serving-ladle.js?v=0.13.1';
import { STEEL_WELL, clipPot, drawOpenPot, drawPotLiquid } from './pot-opening.js?v=0.13.1';
import { drawDoseStream, drawLiquidStream, drawRecessedSurface, drawReleasingStream } from './pour-effects.js?v=0.13.1';
import { condimentTransfer, drawServingCondiments, isServingCondiment } from './serving-additions.js?v=0.13.1';
import { drawRoastForm, ROAST_FORM_BOTTOM_PX, ROAST_FORM_WIDTH_PX, roastStage, roastTransferFrame } from './roast-form.js?v=0.13.1';
import { drawThirteenPlate } from './party-thirteen-scene.js?v=0.13.1';
import { isThirteen, noodlesState, thirteenFrame } from '../data/party-thirteen-art.js?v=0.13.1';
import { drawTwelvePlate, potTransferDuration } from './party-twelve-scene.js?v=0.13.1';
import { drawElevenPlate } from './party-eleven-scene.js?v=0.13.1';
import { drawNewYearPlate } from './new-year-scene.js?v=0.13.1';
import { drawWokPortion, drawWokSource } from './wok.js?v=0.13.1';
import { kitchenHeat, tacoCrustSuffix } from '../data/world-kitchen-art.js?v=0.13.1';
import { drawTomYumPot } from './pot-scene.js?v=0.13.1';
import { drawPanSource, drawToastServingPan } from './pan-scene.js?v=0.13.1';
import { drawBoat, drawBoatSource } from './khachapuri.js?v=0.13.1';
import { dryRender, heldInView } from './held-view.js?v=0.13.1';
import { nextServingPortion, paintServingTarget, servingTargetGuide } from './serving-target.js?v=0.13.1';
import { drawnDropArea, drawnSources } from './drop-area.js?v=0.13.1';
import { drawFillingBlend, drawFillingBowls, drawFillingLayer, fillingPour, isFillingBowl } from './filling-bowls.js?v=0.13.1';
import { drawToppingTray } from './shake-art.js?v=0.13.1';
import { drawNoodleSurfaceGuide } from './noodle-tray.js?v=0.13.1';
import { COMPOTE_POUR_SEC, drawCompoteServing } from './compote-scene.js?v=0.13.1';
import { drawCakeBatterSource, drawCakePour } from './cake-pour.js?v=0.13.1';
import { H, W } from './scene.js?v=0.13.1';
import { SCENE_SCALE } from './scene-canvas.js?v=0.13.1';
import { SALAD_LAYERS } from './salad-pieces.js?v=0.13.1';
import { scoopCount, scoopDuration, scoopSlot, servingScoops } from './serving-scoops.js?v=0.13.1';
import { acceptsPortion, hitsPlate } from '../core/verbs/assemble.js?v=0.13.1';
import { TOPPED_PORTIONS } from '../data/portion-frames.js?v=0.13.1';
import { drawFondantLattePlate } from './fondant-latte-scene.js?v=0.13.1';
import { isDessert } from '../core/desserts.js?v=0.13.1';
import { drawDessert, drawDessertPalette, drawDessertStation } from './dessert-art.js?v=0.13.1';
import { PIZZA_ASSEMBLY_Y, PLATE, PLATE_LAYOUTS, SHAKE_TOPPINGS, servingPlateOffset, servingScale, servingTableFit, tableInputPoint,
    tableScenePoint, tableSetting } from '../data/plate-layouts.js?v=0.13.1';
import { TRANSFER_RECIPES } from '../data/serving-art.js?v=0.13.1';
import { isServingStep } from '../core/recipe.js?v=0.13.1';
import { wrappedShawarmaFrame, LOOSE_SHAWARMA_FRAME, WRAPPED_SHAWARMA_FRAME } from './shawarma.js?v=0.13.1';
import { drawBreadSource, drawDishLayers, heatOf, drawPastaCheese, drawLemonadeSource, drawSaladCarry, drawSaladInWell, drawSaladServingBowl, drawSaladSource, drawServedToast, hasPlatedArt, pastaServingFrame, TOAST_PLATE_FOOT_PX } from './dish-art.js?v=0.13.1';
import { drawTrifleGlass, drawTrifleStack, TRIFLE_GLASS_FOOT_PX } from './trifle-scene.js?v=0.13.1';
import { depthFrame, PAL } from './atlas.js?v=0.13.1';
import { drawPortion, portionFrame } from './portions.js?v=0.13.1';
import { drawBasketBack, drawBasketFood, drawBasketFront } from './fryer-basket.js?v=0.13.1';
import { servingArtwork, withServingSize } from './serving-size.js?v=0.13.1';
import { drawEmptyServingSupport, drawServingSprite, placeServingPreview, servingLayerDraw,
    servingSpriteOnPlate, servingSprites, tableTarget } from './serving-carry.js?v=0.13.1';
import { drawServingSupport, drawVesselShadow, servingSupportPlacement } from './serving-support.js?v=0.13.1';

import { drawServingLayer, drawServingLayers, servingAdditionDuration, servingLayers } from './serving-layers.js?v=0.13.1';

import { popularDish, popularOutcome } from '../data/popular-frames.js?v=0.13.1';
import { drawClassicPlate, drawBurgerSource, drawPlatedPancake, drawPopularAssembly, drawPopularPlate } from './popular-art.js?v=0.13.1';

const TIRAMISU_HEIGHT = 56;
import { drawPizzaKnife } from './pizza-slice.js?v=0.13.1';

const PIZZA_SLICE_EXIT = .94;
export const PIZZA_SLICE_SEC = 2.55;
const PLATE_BOTTOM = PLATE.y + 35;
const EGG_PLATTERS = {
    fried_egg: { width: 106, y: PLATE.y + 29 },
    omelette: { width: 115, y: PLATE.y + 31 },
    omelette_single: { width: 114, y: PLATE.y + 31 },
};
const CARRY_LIFT_PX = 12;
const FRIED_EGGS = ['fried_egg.fried', 'dragon_egg.fried'];
export const TRANSFER_BAKERY = /^(?:charlotte(?:_dusted)?|cookies(?:_iced)?|pirozhki)$/;
const SEPARATE_PLATE_FOOD = new Set([
    'fries', 'meat', 'meat_with_fries', 'omelette_single', 'sandwich', 'buckwheat',
    'fried_egg', 'dragon_egg', 'gnome_pockets', 'home_bread',
]);
const SYRNIKI_TRANSFER_FOOT = PLATE.y + 13;
const SERVING_TOOLS_WITH_VESSEL = new Set(['meat', 'omelette', 'basket', 'ladle', 'salad', 'bread']);
const PORTIONS_IN_VESSELS = new Set([
    ...FRIED_EGGS, 'wok.dressed', 'lemonade.mixed', 'cookie_trifle.poured', 'compote.boiled',
    'milkshake.poured', 'cocoa.mixed', 'mulled_drink.poured', 'tiramisu.layered', 'risotto.finished',
    'steak.fried', 'steak.vegetables_fried', 'tom_yum.boiled',
    'fried_potatoes.fried',
    'icing', 'jam', 'sour_cream', 'ketchup', 'mustard', 'maple_syrup',
]);
const GENERIC_SOURCE_WIDTH_PX = 44;
const GENERIC_SOURCE_FOOT_PX = 7;
const TOMATO_CENTER_Y = 7;
const SHADOW_Y = 11;
const SIDE_PLATE_BOTTOM_Y = 7;
const BREAD_SOURCE_Y_PX = 6;
const LEMONADE_FOOT_OFFSET_PX = 33;
const MASH_SIDE_PLATES = new Set(['potato_mash.mixed', 'cutlet.fried', 'pickle']);
const TABLE_GARNISH = {
    chashu: { w: 42, h: 29 },
    ajitama: { w: 40, h: 27 },
    mascarpone: { w: 36, h: 27 },
    marshmallow: { w: 35, h: 28 },
    gravy: { w: 42, h: 31 },
    pickle: { w: 38, h: 27 },
    powdered_sugar: { w: 35, h: 34 },
    dark_chocolate: { w: 38, h: 29 },
    sprinkles: { w: 36, h: 30 },
    raspberry: { w: 37, h: 29 },
    fried_onion: { w: 36, h: 30 },
    tomato_sauce: { w: 29, h: 23 },
    ham: { w: 29, h: 22 },
    olives: { w: 29, h: 22 },
    bun_bottom: { w: 27, h: 22 },
    bun_top: { w: 27, h: 22 },
    lettuce: { w: 27, h: 23 },
    extra_cheese: { w: 27, h: 21 },
    bacon: { w: 27, h: 21 },
    burger_sauce: { w: 27, h: 22 },
    sour_cream: { w: 36, h: 30 },
    jam: { w: 31, h: 36 },
    dill: { w: 47, h: 34 },
    icing: { w: 35, h: 37 },
    mint: { w: 32, h: 27 },
};
const TACO_BOARD_FOOD_BOTTOM = 12;
const WORLD_SERVING_SOURCE = { width: 52, height: 27, bottom: 11 };
const TACO_PREP_SOURCE = { width: 34, height: 23, bottom: 11 };
const SERVING_VESSEL_LAYOUTS = new Set(['toast', 'pasta', 'roast_chicken', 'wedges', 'shashlik']);
const VESSEL_LIFTOFF_PX = 12;
const SCOOP_DRAG_THRESHOLD_PX = 2;
const SCOOP_DRAG_LIFT_PX = 16;
const VESSEL_LIFT_FRACTION = .25;
const VESSEL_TRANSFER_SEC = .32;
const NOODLE_SERVING_LAYOUT = 'thirteen_noodles_serve';
const NOODLE_BOWL_FOOT_Y = PLATE.y + 22;
const NOODLE_BOWL_CONTENTS_Y = NOODLE_BOWL_FOOT_Y - 13;
// Кромки уже отрисованных салатников в координатах стола подачи.
const SCOOP_TARGET_RIMS = {
    caesar: { w: 77, sides: -8, front: 11 },
    olivier: { w: 76, sides: -9, front: 10 },
    salad: { w: 76, sides: -13, front: 12 },
    wok: { w: 103, sides: -7, front: 9 },
    [NOODLE_SERVING_LAYOUT]: { w: 86, sides: -11, front: 11 },
};

function scoopSupport(layout) {
    if (layout === 'pasta') return 'pasta_pot';
    if (layout === 'noodles_serve') return 'wok';
    if (layout === NOODLE_SERVING_LAYOUT) return 'noodle_bowl';
    if (layout === 'meatballs_mash') return 'mash_bowl';
    if (layout === 'buckwheat' || layout.startsWith('mashed_potatoes_')) return 'mash_bowl';
    return layout;
}
export const isOvenTransfer = layout => layout === 'pizza' || layout === 'pirozhki' || layout?.startsWith('cupcakes_');
export function vesselTransferDuration(layout) {
    if (scoopSlot(layout) >= 0) return scoopDuration(layout);
    return SERVING_VESSEL_LAYOUTS.has(layout) || isOvenTransfer(layout) ? VESSEL_TRANSFER_SEC : 0;
}
const PASTA_LIFTOFF_PX = 24;
const PASTA_POT_SCALE = { x: 1.84, y: 1.65 };
const PASTA_IN_POT_Y_PX = -48;
const CHEESE_BOWL_SCALE = .59;
const CHEESE_IN_BOWL_Y_PX = -28;
const TOAST_IN_PAN_Y_PX = -7;
const PAPRIKA_SPRINKLE = { liftAt: .25, landAt: .73, hoverX: 97, hoverY: 128,
    angle: -.85, lipX: -4, lipY: -3, landingY: 151 };
const PAPRIKA_DUST = { body: '#B65228', light: '#E2864C', edge: '#7E351D' };
const WEDGES_TRAY_WIDTH_PX = 102;
const WEDGES_TRAY_INSET_PX = 17;
const SKEWER_BOARD_SIZE = { w: 118, h: 31 };
const SKEWER_BOARD_CENTER_Y_PX = 18;
const TOM_YUM_JUG = { width: 40.2, height: 36, bottom: 11 };
const JUG_SPOUT = { x: 16.8, y: -16 };
const JUG_MOUTH = { x: 5, y: -15.5, radiusX: 10, radiusY: 6 };
const JUG_DRAIN_DEPTH_PX = 7;
const TOM_YUM_SHRIMP = { width: 28, height: 19, bottom: 5 };
const TOM_YUM_MUSHROOMS = { width: 37, height: 25, bottom: 11 };
const TOM_YUM_SCORCHED_PIECES = { width: 30, height: 13, bottom: 5 };
export const SOUP_POUR_SEC = 1.15;
export const DECORATION_CLEAR_SEC = .26;
const DECORATION_CLEAR_SLIDE_PX = 36;
const SOUP_POUR_START = .28;
const SOUP_POUR_END = .72;
const SOUP_DRIP_END = .91;
const SOUP_COLORS = { edge: '#ab491d', body: '#d56a24', light: '#ffc16a' };
const LADLE_POUR_TILT = .64;
const LADLE_POUR_HEIGHT_PX = 13;
const LADLE_POT_SCALE = 1.94;
const PUNCH_MUG_FOOT_OFFSET = 4;
const PUNCH_CARD_SCALE = 1.28;
const SECOND_PUNCH_MUG_X = 146;
const EMPTY_PUNCH_POT_X = 39;
const LADLE_POT_FOOT = { x: 57, y: 228 };
const LADLE_AFTER_SCOOP_PX = 2;
const LADLE_DIP_PX = 5;
const LADLE_PICKUP_RISE_PX = 13;
const LADLE_TRAVEL_RISE_PX = 11;
const SHAKE_DECORATION_SIDE_PX = 8;
const SHAKE_DECORATION_RADIUS = { radiusX: 6, radiusY: 3 };
const PIZZA_DEPOSIT = { x: PLATE.x, y: PIZZA_ASSEMBLY_Y - 5, radiusX: 49, radiusY: 26 };
const PIZZA_CHEESE_DEPOSIT = { ...PIZZA_DEPOSIT, y: PIZZA_ASSEMBLY_Y - 9, radiusX: 26, radiusY: 19, grain: 1.65 };
const PIZZA_DOUGH_SHADOW_INSET_PX = 22;
const LADLE_WELLS = {
    bowl: { bottom: 1, rise: 13, radiusX: 49, radiusY: 19 },
    moon: { bottom: 1, rise: 21, radiusX: 46, radiusY: 23 },
    glowcap: { bottom: 3, rise: 12, radiusX: 47, radiusY: 13.5 },
    tomYum: { bottom: 10, rise: 13, radiusX: 42, radiusY: 22 },
    scorched: { bottom: 4, rise: 2, radiusX: 28, radiusY: 10 },
};
const LADLE_SPREAD_FRACTION = .2;
const PORRIDGE_WELL = { floor: -5, surface: -13, floorWidth: 36, width: 52, depth: 20 };
const PORRIDGE_OPENING = { x: PLATE.x, y: PLATE.y - 17, radiusX: 52.4, radiusY: 24.9 };
const TOM_YUM_LOAD_STAGES = [null, 'base', 'mushroom', 'raw'];
const TOM_YUM_LOAD_HOVER_PX = 22;
const TOM_YUM_LOAD_APPROACH = .54;
const STOCK_POUR = { start: .32, finish: .78, lift: 24, tilt: .77 };


// Увеличиваем глубину столешницы для порций в размере подачи.
const COUNTER_BACK_Y = 126;
const SERVING_COUNTER_BACK_Y = 94;
const COUNTER_FRONT_Y = 216;
const SERVING_COUNTER_FRONT_Y = 233;

export function drawServingBackdrop(ctx, atlas) {
    const wallCrop = COUNTER_BACK_Y - SERVING_COUNTER_BACK_Y;
    atlas.drawRegion(ctx, 'bg.serve', { x: 0, y: wallCrop, w: W, h: SERVING_COUNTER_BACK_Y }, 0, 0);
    const depth = COUNTER_FRONT_Y - COUNTER_BACK_Y;
    ctx.save();
    ctx.translate(0, SERVING_COUNTER_BACK_Y);
    ctx.scale(1, (SERVING_COUNTER_FRONT_Y - SERVING_COUNTER_BACK_Y) / depth);
    atlas.drawRegion(ctx, 'bg.serve', { x: 0, y: COUNTER_BACK_Y, w: W, h: depth }, 0, 0);
    ctx.restore();
    const apron = { x: 0, y: COUNTER_FRONT_Y, w: W, h: H - SERVING_COUNTER_FRONT_Y };
    atlas.drawRegion(ctx, 'bg.serve', apron, 0, SERVING_COUNTER_FRONT_Y);
}

function drawSourcePortion(ctx, atlas, portion, point, recipe) {
    ctx.save();
    ctx.translate(Math.round(point.x), Math.round(point.y));
    drawPortion(ctx, atlas, portion, 0, 7, recipe);
    ctx.restore();
}

function plateFrame(atlas, frame) {
    return frame?.startsWith('serve.plate.') && !atlas.has?.(frame) ? 'serve.plate' : frame;
}

function drawFallback(ctx, atlas, state, portions, recipe, target, foodOnly) {
    const { frame, zones } = PLATE_LAYOUTS[state.layout];
    if (!foodOnly) atlas.draw(ctx, plateFrame(atlas, frame) ?? 'serve.bowl', PLATE.x, PLATE_BOTTOM);
    for (const [index, portion] of [...portions.entries()].reverse()) {
        const zone = zones[index];
        if (state.placements[index] && portion) drawSourcePortion(ctx, atlas, portion, zone, recipe);
        if (!target || target !== portion?.id) continue;
        ctx.save();
        ctx.beginPath();
        ctx.strokeStyle = PAL.cream;
        ctx.ellipse(zone.x, zone.y, zone.radiusX, zone.radiusY, 0, 0, 2 * Math.PI);
        ctx.stroke();
        ctx.restore();
    }
}


function withTableScale(ctx, layout, draw) {
    const { scale } = tableSetting(layout);
    if (scale === 1 || !ctx.save) return draw();
    ctx.save();
    ctx.translate(PLATE.x, PLATE.y);
    ctx.scale(scale, scale);
    ctx.translate(-PLATE.x, -PLATE.y);
    draw();
    ctx.restore();
}

export function drawPlate(ctx, atlas, state, portions, recipe, options) {
    const paint = () => drawPortionPlate(ctx, atlas, state, portions, recipe, options);
    if ((options?.final && state.layout !== 'waffles') || !ctx.save) paint();
    else withTableScale(ctx, state.layout, paint);
}

function drawPortionPlate(ctx, atlas, state, portions, recipe, options) {
    if (state.layout === 'dragon_punch' && portions[0]) {
        const { x, y } = PLATE;
        ctx.save();
        ctx.translate(x, y + PUNCH_MUG_FOOT_OFFSET);
        ctx.scale(PUNCH_CARD_SCALE, PUNCH_CARD_SCALE);
        drawPunchMug(ctx, atlas, 0, 0, punchHeat(portions[0]), punchMugAmount(portions[0].punchAmount ?? 1, 0));
        ctx.restore();
        return;
    }
    if (drawThirteenPlate(ctx, atlas, state, portions, recipe)) return;
    const layers = servingLayers(atlas, state, portions, recipe, 1, undefined, options?.final);
    if (layers) {
        drawServingLayers(ctx, atlas, layers, state.placements);
        return;
    }
    if (drawTwelvePlate(ctx, atlas, state, portions, recipe)) return;
    const artwork = ['salad', 'caesar'].includes(state.layout) || recipe.id === 'pancakes'
        ? atlas : servingArtwork(atlas, recipe.id, state.layout);
    const draw = () => drawPlatedPortions(ctx, artwork, state, portions, recipe, options);
    if (artwork.servingLayout) draw();
    else withServingSize(ctx, state.layout, draw);
}

function drawTablePlate(ctx, atlas, state, portions, recipe, options) {
    const { x, y } = tableSetting(state.layout);
    ctx.save();
    ctx.translate(x, y);
    withTableScale(ctx, state.layout, () => drawPortionPlate(ctx, atlas, state, portions, recipe, options));
    ctx.restore();
}

function drawPlatedPortions(ctx, atlas, state, portions, recipe, { target, preparing = false, ingredients, uneven, cheeseMelt, foodOnly,
    pizzaSlice, pastryOpening } = {}) {
    const { layout, placements } = state;
    if (drawElevenPlate(ctx, atlas, state, portions, recipe) || drawNewYearPlate(ctx, atlas, state, portions)) return;
    const mainId = portions[0]?.id ?? recipe.steps.find(isServingStep).inputs[0];
    if (layout === 'fondant' || layout === 'latte') {
        drawFondantLattePlate(ctx, atlas, state, portions[0]);
        return;
    }
    if (isDessert(layout)) {
        drawDessert(ctx, atlas, state, portions[0]);
        return;
    }
    if (layout === 'khachapuri') {
        drawBoat(ctx, atlas, state, portions[0], target);
        return;
    }
    if (['wok', 'ramen', 'milkshake', 'cocoa', 'tiramisu', 'pilaf', 'shawarma', 'chebureki', 'gnome_pockets', 'shashlik'].includes(layout)) {
        drawClassicPlate(ctx, atlas, state, portions[0], preparing, target, foodOnly);
        return;
    }
    if (popularDish(mainId)) {
        drawPopularPlate(ctx, atlas, mainId, PLATE_LAYOUTS[layout], portions, placements, target, ingredients, pizzaSlice, foodOnly);
        return;
    }
    if (!hasPlatedArt(atlas, mainId)) {
        drawFallback(ctx, atlas, state, portions, recipe, target, foodOnly);
        return;
    }
    const { frame } = PLATE_LAYOUTS[layout];
    const wholePlate = (mainId === 'charlotte.baked' || TOPPED_PORTIONS[mainId]) && placements[0] && portions[0];
    if (!foodOnly && !wholePlate && (frame?.startsWith('serve.plate') || frame === 'serve.bread_board')) {
        const dish = plateFrame(atlas, frame);
        if (layout === 'toast') drawServingLayer(ctx, atlas, { frame: dish, x: PLATE.x, y: PLATE_BOTTOM - 3, width: 87 });
        else if (EGG_PLATTERS[layout]) {
            drawServingLayer(ctx, atlas, { frame: dish, x: PLATE.x, ...EGG_PLATTERS[layout] });
        } else if (layout === 'home_bread') {
            const foot = { x: PLATE.x, y: PLATE_BOTTOM };
            const boardFoot = foot.y + 8;
            drawVesselShadow(ctx, atlas, 'serve.bread_board.deep', foot.x, boardFoot);
            atlas.draw(ctx, 'serve.bread_board.deep', foot.x, boardFoot);
        } else {
            if (layout === 'waffles') drawVesselShadow(ctx, atlas, dish, PLATE.x, PLATE_BOTTOM);
            atlas.draw(ctx, dish, PLATE.x, PLATE_BOTTOM);
        }
    }
    const served = portions.filter((portion, index) => portion && placements[index]);
    drawDishLayers(ctx, atlas, {
        layout, portions, placements, target, preparing, mainId, cheeseMelt, pastryOpening,
        ingredients: ingredients ?? served.flatMap(portion => portion.ingredients ?? []),
        uneven: uneven ?? served.flatMap(portion => portion.uneven ?? []),
    });
}

function drawLadle(ctx, atlas, portion, { x, y }) {
    const { colors, texture } = ladleServingProfile(portion);
    ctx.save();
    ctx.translate(x, y);
    drawScoop(ctx, atlas, colors, 1, texture);
    ctx.restore();
}

export function ladleTransferDuration(layout, index) {
    if (index !== 0 || PLATE_LAYOUTS[layout]?.tools?.[0] !== 'ladle') return 0;
    return layout === 'compote' ? COMPOTE_POUR_SEC : SOUP_POUR_SEC;
}

function drawBrothSurface(ctx, { x, y, radiusX, radiusY }, colors, amount) {
    if (amount <= 0) return;
    const height = radiusY * Math.sqrt(amount);
    const surface = ctx.createLinearGradient(x, y - height, x, y + height);
    surface.addColorStop(0, colors.edge);
    surface.addColorStop(.65, colors.body);
    surface.addColorStop(.9, colors.light);
    surface.addColorStop(1, colors.body);
    ctx.fillStyle = surface;
    ctx.beginPath();
    ctx.ellipse(x, y, radiusX * Math.sqrt(amount), height, 0, 0, Math.PI * 2);
    ctx.fill();
}

function drawLadlePot(ctx, atlas, profile, scooped) {
    const { colors, texture, dry, glowcap } = profile;
    ctx.save();
    ctx.translate(LADLE_POT_FOOT.x, LADLE_POT_FOOT.y);
    const scale = LADLE_POT_SCALE;
    ctx.scale(scale, scale);
    const opening = STEEL_WELL;
    drawOpenPot(ctx, atlas, 0, 0, () => {
        const drop = LADLE_AFTER_SCOOP_PX * scooped;
        const surface = {
            x: 0, y: opening.y + (dry ? 2.8 : 1.5) + (dry ? drop / 3 : drop),
            radiusX: opening.radiusX * (dry ? .56 : .97), radiusY: opening.radiusY * (dry ? .54 : .87),
        };
        const residue = { porridge: 'pot.residue.porridge', soup: 'pot.residue.soup',
            beet: 'pot.residue.beet' }[profile.family];
        if (dry && profile.family === 'tom_yum') {
            if (scooped < 1) drawSmallSource(ctx, atlas, texture, surface, TOM_YUM_SCORCHED_PIECES);
        } else if (dry && residue && atlas.has(residue)) {
            atlas.draw(ctx, residue, surface.x, surface.y);
        } else if (profile.family === 'tom_yum' && atlas.has(texture)) {
            drawPotLiquid(ctx, surface, colors.body, () => {
                const { x, y, radiusX, radiusY } = surface;
                atlas.drawFrameBox(ctx, texture, { x: x - radiusX, y: y - radiusY, w: 2 * radiusX, h: 2 * radiusY });
            });
        } else if (glowcap && atlas.has(texture)) {
            drawPotLiquid(ctx, surface, colors.body, () => {
                ctx.save();
                ctx.translate(surface.x, surface.y);
                ctx.scale(1 / scale, 1 / scale);
                atlas.draw(ctx, texture, 0, 0);
                ctx.restore();
            });
        } else drawLiquidTexture(ctx, atlas, surface, texture, colors);
    }, opening, glowcap);
    ctx.restore();
}

function servingLiquidSurface(target, fill, well) {
    const level = Math.sqrt(fill);
    const spread = Math.sqrt(Math.min(1, fill / LADLE_SPREAD_FRACTION));
    const width = (.58 + .42 * level) * spread;
    return { x: target.x, y: target.y + well.bottom - well.rise * level,
        radiusX: well.radiusX * width, radiusY: well.radiusY * width };
}

const LADLE_WELL_BY_PORTION = {
    'moon_porridge.mixed': LADLE_WELLS.moon,
    'glowcap_soup.boiled': LADLE_WELLS.glowcap,
    'tom_yum.boiled': LADLE_WELLS.tomYum,
};

const BURNT_BROTH_COLORS = { edge: '#482a23', body: '#8b4526', light: '#b77545' };

function ladleServingProfile(portion) {
    const stage = heatOf(portion);
    const liquid = ladleLiquid(portion, stage);
    const glowcap = portion.id === 'glowcap_soup.boiled';
    const dry = (liquid.stage ?? stage) === 'burnt' && !glowcap;
    const normalWell = LADLE_WELL_BY_PORTION[portion.id] ?? LADLE_WELLS.bowl;
    const well = dry ? LADLE_WELLS.scorched : normalWell;
    return { ...liquid, family: ladleFamily(portion), glowcap, dry, well };
}

function clipServingLiquid(ctx, { x, y, radiusX, radiusY }) {
    ctx.beginPath();
    ctx.ellipse(x, y, radiusX, radiusY, 0, 0, Math.PI * 2);
    ctx.clip();
}

function drawServingLiquid(ctx, surface, full, colors, contents) {
    const { x, y, radiusX, radiusY } = surface;
    drawRecessedSurface(ctx, x, y, radiusX, radiusY, colors);
    ctx.save();
    clipServingLiquid(ctx, surface);
    ctx.translate(0, y - full.y);
    clipServingLiquid(ctx, full);
    contents();
    ctx.restore();
}

function porridgeSurfaceFrame(portion) {
    if (portion.id !== 'porridge.mixed') return null;
    return `serve.porridge.surface.${heatOf(portion)}`;
}

function porridgeSurface(fill, burnt) {
    const { floor, surface, floorWidth, width, depth } = PORRIDGE_WELL;
    if (burnt) return servingLiquidSurface(PLATE, fill, LADLE_WELLS.scorched);
    const spread = Math.sqrt(Math.min(1, fill / LADLE_SPREAD_FRACTION));
    return { x: PLATE.x, y: PLATE.y + floor + (surface - floor) * fill,
        radiusX: (floorWidth + (width - floorWidth) * fill) * spread,
        radiusY: depth * (.63 + .37 * fill) * spread };
}

function drawPorridgeSurface(ctx, atlas, frame, contact, colors, fill) {
    ctx.save();
    clipServingLiquid(ctx, PORRIDGE_OPENING);
    const frontReach = 3 * fill;
    const surface = { ...contact, y: contact.y + frontReach, radiusY: contact.radiusY + frontReach };
    clipServingLiquid(ctx, surface);
    drawBrothSurface(ctx, surface, colors, 1);
    ctx.globalAlpha *= .88;
    atlas.draw(ctx, frame, surface.x, surface.y);
    ctx.restore();
}

function drawLadleServing(ctx, atlas, state, inputs, recipe, controls, motion) {
    const { layout, placements } = state;
    const [main] = inputs;
    const [home] = PLATE_LAYOUTS[layout].homes;
    const target = PLATE_LAYOUTS[layout].zones[0];
    const release = motion?.release;
    const portioned = Boolean(placements[0]);
    const clamp = value => Math.max(0, Math.min(1, value));
    const age = portioned && release?.index === 0 ? clamp((motion.time - release.at) / SOUP_POUR_SEC) : 1;
    const fill = portioned ? clamp((age - SOUP_POUR_START) / (SOUP_POUR_END - SOUP_POUR_START)) : 0;
    const pour = portioned && age < 1;
    const surfaceFrame = porridgeSurfaceFrame(main);
    const profile = ladleServingProfile(main);
    const { well, colors, scoop } = profile;
    let contact = servingLiquidSurface(target, fill, well);
    if (surfaceFrame) contact = porridgeSurface(fill, well === LADLE_WELLS.scorched);
    const setting = tableSetting(layout);
    ctx.save();
    ctx.translate(PLATE.x + setting.x, PLATE.y + setting.y);
    ctx.scale(setting.scale, setting.scale);
    ctx.translate(-PLATE.x, -PLATE.y);
    const empty = { ...state, placements: placements.map((placement, index) => index ? placement : null) };
    drawPortionPlate(ctx, atlas, fill === 1 ? state : empty, inputs, recipe, { target: controls.targetPortion });
    if (fill > 0 && fill < 1) {
        if (surfaceFrame && profile.dry && atlas.has('pot.residue.porridge')) {
            const { x, y, radiusX, radiusY } = contact;
            ctx.save();
            clipServingLiquid(ctx, PORRIDGE_OPENING);
            atlas.drawFrameBox(ctx, 'pot.residue.porridge',
                { x: x - radiusX, y: y - radiusY, w: 2 * radiusX, h: 2 * radiusY });
            ctx.restore();
        } else if (surfaceFrame && atlas.has(surfaceFrame)) {
            drawPorridgeSurface(ctx, atlas, surfaceFrame, contact, colors, fill);
        } else if (!profile.dry || layout !== 'tom_yum') drawServingLiquid(ctx, contact, servingLiquidSurface(target, 1, well), colors,
            () => drawPortionPlate(ctx, atlas, state, inputs, recipe));
    }

    ctx.restore();
    contact.x = PLATE.x + setting.x + (contact.x - PLATE.x) * setting.scale;
    contact.y = PLATE.y + setting.y + (contact.y - PLATE.y) * setting.scale;
    const carry = controls.carry?.portion === main.id ? controls.carry : null;
    const sourceSurfaceY = LADLE_POT_FOOT.y + (STEEL_WELL.y + 1.5) * LADLE_POT_SCALE;
    const rest = { x: LADLE_POT_FOOT.x + 11, y: sourceSurfaceY + LADLE_DIP_PX };
    const moved = carry && (carry.x !== carry.origin?.x || carry.y !== carry.origin?.y);
    const pickup = pour ? clamp(age / SOUP_POUR_START) : Number(portioned || moved);
    drawLadlePot(ctx, atlas, profile, pickup);
    if (!moved && !pour) {
        drawDippedScoop(ctx, atlas, rest, sourceSurfaceY - 2);
        return;
    }
    const hand = (point, origin) => {
        const distance = Math.hypot(point.x - origin.x, point.y - origin.y);
        return { x: rest.x + point.x - origin.x, y: rest.y + point.y - origin.y - Math.min(distance, LADLE_PICKUP_RISE_PX) };
    };
    const returning = age >= SOUP_POUR_END;
    const approach = pour ? clamp(returning ? (1 - age) / (1 - SOUP_POUR_END) : age / SOUP_POUR_START) : 0;
    const eased = approach ** 2 * (3 - 2 * approach);
    const reach = 1 - .14 * eased;
    const tilt = -LADLE_POUR_TILT * eased;
    const tippedLip = scoopLip(-LADLE_POUR_TILT, reach);
    const tipped = { x: Math.min(W - 31, contact.x - tippedLip.x), y: contact.y - tippedLip.y - LADLE_POUR_HEIGHT_PX };
    let start = rest;
    if (carry) start = hand(carry, carry.origin ?? home);
    else if (pour && !returning && release.start) start = hand(release.point, release.start);
    const x = Math.min(W - 31, start.x + (tipped.x - start.x) * eased);
    const lift = LADLE_TRAVEL_RISE_PX * Math.sin(Math.PI * eased);
    const y = start.y + (tipped.y - start.y) * eased - lift;
    if (Math.abs(x - rest.x) < 12 && y > sourceSurfaceY - 6) {
        drawDippedScoop(ctx, atlas, { x, y }, sourceSurfaceY - 2);
        return;
    }
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    ctx.scale(reach, reach);
    if (layout === 'tom_yum' && profile.dry) {
        atlas.draw(ctx, 'serve.ladle', 0, 0);
        if (!fill) drawSmallSource(ctx, atlas, scoop, { x: -11, y: 0 }, TOM_YUM_SCORCHED_PIECES);
    } else drawScoop(ctx, atlas, colors, 1 - fill, scoop, tilt);
    ctx.restore();
    if (fill > 0 && age < SOUP_DRIP_END) {
        const edge = scoopLip(tilt, reach);
        const lip = { x: x + edge.x, y: y + edge.y, arc: true };
        if (layout === 'tom_yum' && profile.dry) {
            if (fill === 1) return;
            const scraps = { x: lip.x + (contact.x - lip.x) * fill, y: lip.y + (contact.y - lip.y) * fill ** 2 };
            drawSmallSource(ctx, atlas, 'tom_yum.burnt.scraps', scraps, TOM_YUM_SCORCHED_PIECES);
        } else if (fill < .86) {
            drawLiquidStream(ctx, lip, contact.y, contact.x - lip.x, 1, motion.time, colors);
        } else {
            const releaseStart = SOUP_POUR_START + .86 * (SOUP_POUR_END - SOUP_POUR_START);
            const remaining = (SOUP_DRIP_END - age) / (SOUP_DRIP_END - releaseStart);
            const released = { x: contact.x, y: contact.y - LADLE_POUR_HEIGHT_PX, bend: 0 };
            const source = { ...lip, bend: contact.x - lip.x, released };
            drawReleasingStream(ctx, source, contact.y, .85, motion.time, colors, remaining);
        }
    }
}

function drawSmallSource(ctx, atlas, frame, { x, y }, bounds) {
    const size = atlas.frameSize(frame);
    if (!size) return;
    const { width, height } = size;
    const scale = Math.min(bounds.width / width, bounds.height / height);
    const w = width * scale;
    const h = height * scale;
    atlas.drawFrameBox(ctx, frame, { x: x - w / 2, y: y + bounds.bottom - h, w, h });
}

function jugSpout(angle) {
    return {
        x: JUG_SPOUT.x * Math.cos(angle) - JUG_SPOUT.y * Math.sin(angle),
        y: JUG_SPOUT.x * Math.sin(angle) + JUG_SPOUT.y * Math.cos(angle),
    };
}

function drawStockJug(ctx, atlas, point, fill = 1, angle = 0) {
    ctx.save();
    ctx.translate(point.x, point.y);
    ctx.rotate(angle);
    const uprightFull = fill === 1 && angle === 0;
    const frame = uprightFull ? 'pour.tom_yum.jug.full' : 'pour.tom_yum.jug.empty';
    const available = atlas.has(frame);
    if (!available) ctx.scale(-1, 1);
    const fallback = fill === 1 ? 'tom_yum.base' : 'tom_yum.base.jug';
    drawSmallSource(ctx, atlas, available ? frame : fallback, { x: 0, y: 0 }, TOM_YUM_JUG);
    if (available && fill > 0 && !uprightFull) {
        const { x, y, radiusX, radiusY } = JUG_MOUTH;
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(x, y, radiusX, radiusY, 0, 0, Math.PI * 2);
        ctx.clip();
        ctx.translate(x, y);
        ctx.rotate(-angle);
        const level = Math.sqrt(fill);
        drawRecessedSurface(ctx, radiusX * (1 - level), (1 - level) * JUG_DRAIN_DEPTH_PX,
            radiusX * level, radiusY * level, SOUP_COLORS);
        ctx.restore();
    }
    ctx.restore();
}

function drawWorldTransfer(ctx, atlas, portion, point) {
    const { x, y } = point;
    if (portion.id === 'tom_yum.base') {
        drawStockJug(ctx, atlas, point);
    } else if (portion.id === 'shrimp') {
        drawSmallSource(ctx, atlas, 'tom_yum.shrimp.transfer', point, TOM_YUM_SHRIMP);
    } else if (portion.id === 'tom_yum.mushroom') {
        drawSmallSource(ctx, atlas, 'tom_yum.mushroom', point, TOM_YUM_MUSHROOMS);
    } else if (portion.id === 'steak.vegetables_fried') {
        atlas.draw(ctx, portionFrame(portion), x, y);
    } else if (portion.id === 'steak.fried') {
        const stage = popularOutcome(portion.id, portion.outcome, portion.tags, portion.critical);
        atlas.draw(ctx, `turn.steak.${stage}`, x, y);
    }
}

function drawTomYumLoad(ctx, atlas, state, portions, motion) {
    const { homes, zones } = PLATE_LAYOUTS[state.layout];
    const count = state.placements.filter(Boolean).length;
    const drop = motion?.release;
    const age = drop && state.placements[drop.index]
        ? (motion.time - drop.at) / servingAdditionDuration(state.layout, drop.index) : 1;
    const falling = age < 1;
    if (falling && drop.index === 0) {
        drawTomYumStock(ctx, atlas, homes[0], drop, age, motion.time);
        return;
    }
    drawTomYumPot(ctx, atlas, TOM_YUM_LOAD_STAGES[count - Number(falling)], PLATE.x, PLATE.y + 21);
    if (!falling) return;
    const zone = zones[drop.index];
    const home = drop.start ? { x: drop.point.x, y: drop.point.y - CARRY_LIFT_PX } : homes[drop.index];
    const approach = Math.min(1, age / TOM_YUM_LOAD_APPROACH);
    const fall = Math.max(0, (age - TOM_YUM_LOAD_APPROACH) / (1 - TOM_YUM_LOAD_APPROACH));
    const hoverY = zone.y - TOM_YUM_LOAD_HOVER_PX;
    drawWorldTransfer(ctx, atlas, portions[drop.index], {
        x: home.x + (zone.x - home.x) * approach,
        y: home.y + (hoverY - home.y) * approach - Math.sin(Math.PI * approach) * 8 + TOM_YUM_LOAD_HOVER_PX * fall ** 2,
    });
}

function drawTomYumStock(ctx, atlas, home, drop, age, time) {
    const { start, finish, lift, tilt } = STOCK_POUR;
    const fill = Math.max(0, Math.min(1, (age - start) / (finish - start)));
    const { x, y } = PLATE;
    const bottom = y + 21;
    drawTomYumPot(ctx, atlas, 'base', x, bottom, fill);
    const surface = bottom + STEEL_WELL.y + 1 + (1 - fill) * 4;
    const reach = age < start ? age / start : Math.min(1, (1 - age) / (1 - finish));
    const approach = reach ** 2 * (3 - 2 * reach);
    const tippedLip = jugSpout(tilt);
    const origin = drop.start ? { x: drop.point.x, y: drop.point.y - CARRY_LIFT_PX } : home;
    const rest = age < finish ? origin : home;
    const point = {
        x: rest.x + (x - tippedLip.x - rest.x) * approach,
        y: rest.y + (surface - lift - tippedLip.y - rest.y) * approach,
    };
    const angle = tilt * approach;
    drawStockJug(ctx, atlas, point, 1 - fill, angle);
    if (fill <= 0 || fill >= 1) return;
    const edge = jugSpout(angle);
    const lip = { x: point.x + edge.x, y: point.y + edge.y, arc: true };
    drawLiquidStream(ctx, lip, surface, x - lip.x, 1 - .5 * fill, time, SOUP_COLORS);
}

function drawEmptyWorldVessel(ctx, atlas, portion, home) {
    if (portion.id === 'steak.fried' || portion.id === 'steak.vegetables_fried') {
        drawPanSource(ctx, atlas, portion, home, true);
    } else if (portion.id === 'tom_yum.base') drawStockJug(ctx, atlas, home, 0);
    else if (portion.id === 'shrimp') drawSmallSource(ctx, atlas, 'tom_yum.shrimp.dish', home, WORLD_SERVING_SOURCE);
}

function drawSource(ctx, atlas, portion, point, tool, recipe) {
    const { x, y } = point;
    if (portion.id === 'pancakes.fried' || portion.id === 'pancakes.syrup') {
        const heat = popularOutcome(portion.id, portion.outcome, portion.tags, portion.critical);
        const syrup = portion.tags?.includes('maple_poured') ? '.maple_syrup' : '';
        const frame = `plated.pancakes.${heat}${syrup}`;
        if (drawPlatedPancake(ctx, atlas, frame, x, y - 10)) return;
    }
    if (portion.id === 'pizza.shaped') {
        atlas.draw(ctx, 'pizza.layer.pizza.shaped', x, y);
        return;
    }
    if (portion.id === 'tacos.filled') {
        const crust = tacoCrustSuffix(kitchenHeat(portion.tags, 'taco_shells_'));
        drawSmallSource(ctx, atlas, portionFrame(portion, recipe) + crust, point, WORLD_SERVING_SOURCE);
        return;
    }
    if (portion.id === 'steak.vegetables_fried') {
        drawPanSource(ctx, atlas, portion, point);
        return;
    }
    if (recipe.id === 'tom_yum') {
        if (portion.id === 'shrimp') {
            drawSmallSource(ctx, atlas, 'tom_yum.shrimp.dish', point, WORLD_SERVING_SOURCE);
            drawSmallSource(ctx, atlas, 'tom_yum.shrimp.transfer', point, TOM_YUM_SHRIMP);
            return;
        }
        if (portion.id === 'tom_yum.base') {
            drawStockJug(ctx, atlas, point);
            return;
        }
        if (portion.id === 'tom_yum.mushroom') {
            drawSmallSource(ctx, atlas, 'tom_yum.mushroom', point, TOM_YUM_MUSHROOMS);
            return;
        }
    }
    if (recipe.id === 'tacos') {
        const { id } = portion;
        const frame = portionFrame(portion, recipe);
        const source = id === 'tomato' ? 'shelf.tomato' : frame;
        drawSmallSource(ctx, atlas, source, point, TACO_PREP_SOURCE);
        return;
    }
    if (recipe.id === 'charlotte' && portion.id === 'apple.cut' && atlas.has('charlotte.apples.bowl')) {
        atlas.draw(ctx, 'charlotte.apples.bowl', x, y);
        return;
    }
    if (portion.id === 'sponge.batter' && atlas.has('pour.batter.0')) {
        drawCakeBatterSource(ctx, atlas, x, y);
        return;
    }
    if (portion.id === 'lemonade.mixed' && atlas.has('plated.lemonade.balanced')) {
        drawLemonadeSource(ctx, atlas, portion, x, y - LEMONADE_FOOT_OFFSET_PX);
        return;
    }
    if (portion.id === 'cookie_trifle.poured' && hasPlatedArt(atlas, portion.id)) {
        drawTrifleGlass(ctx, atlas, portion, x, y);
        return;
    }
    if (recipe.id === 'khachapuri') {
        drawBoatSource(ctx, atlas, portion.id, x, y);
        return;
    }
    if (tool === 'meat' || tool === 'omelette' || FRIED_EGGS.includes(portion.id)) {
        drawPanSource(ctx, atlas, portion, point);
        return;
    }
    if (tool === 'basket') {
        const basketY = y + SHADOW_Y;
        const nuggets = portion.id === 'nuggets.fried';
        const product = nuggets ? 'nuggets' : 'fries';
        const stage = nuggets ? popularOutcome(portion.id, portion.outcome, portion.tags, portion.critical)
            : portionFrame(portion, recipe).split('.').at(-1);
        drawBasketBack(ctx, atlas, x, basketY);
        drawBasketFood(ctx, atlas, stage, x, basketY, product);
        drawBasketFront(ctx, atlas, x, basketY);
        return;
    }
    if (portion.id === 'wok.dressed') {
        drawWokSource(ctx, atlas, portion, point);
        return;
    }
    if (portion.id === 'gnome_pockets.fried') {
        atlas.draw(ctx, portionFrame(portion, recipe), x, y);
        return;
    }
    if (portion.id === 'shawarma.wrapped') {
        atlas.draw(ctx, wrappedShawarmaFrame(portion.tags, portion.outcome), x, y);
        return;
    }
    if (portion.id === 'cocoa_powder' && recipe.id === 'tiramisu') {
        atlas.drawFrameBox(ctx, 'tiramisu.cocoa_sieve', { x: x - 19, y: y - 16, w: 38, h: 26 });
        return;
    }
    const garnish = TABLE_GARNISH[portion.id];
    const frame = `big.${portion.id}`;
    if (garnish && atlas.has(frame)) {
        const { w, h } = garnish;
        atlas.drawFrameBox(ctx, frame, { x: x - w / 2, y: y + 7 - h, w, h });
        return;
    }
    const tableFrame = `table.${portionFrame(portion, recipe)}`;
    if (atlas.has(tableFrame)) {
        atlas.draw(ctx, tableFrame, x, y + 7);
        return;
    }
    switch (tool) {
        case 'ladle':
            drawLadle(ctx, atlas, portion, point);
            return;
        case 'tomato':
            if (atlas.has?.('plated.omelette.tomato')) {
                const thick = portion.uneven?.includes('tomato');
                const slices = thick ? 'plated.omelette.tomato.thick' : 'plated.omelette.tomato';
                atlas.draw(ctx, slices, x, y - TOMATO_CENTER_Y);
                return;
            }
            break;
        case 'bread':
            if (hasPlatedArt(atlas, portion.id)) {
                drawBreadSource(ctx, atlas, portion, x, y + BREAD_SOURCE_Y_PX);
                return;
            }
            break;
        case 'salad':
            if (atlas.has('plated.salad.body') && atlas.has('serve.bowl.plated')) {
                drawSaladSource(ctx, atlas, portion, x, y);
                return;
            }
            atlas.draw(ctx, 'serve.bowl', x, y + 15);
            drawSourcePortion(ctx, atlas, portion, { x, y: y - 10 }, recipe);
            return;
    }
    drawSourcePortion(ctx, atlas, portion, point, recipe);
}

function drawTrifleAssembly(ctx, atlas, state, portions, filling) {
    const layers = state.layerOrder.map(index => {
        const portion = portions[index];
        if (portion.id !== 'cream.whipped') return 'biscuit';
        return portion.tags?.includes('lumpy') ? 'runny' : 'cream';
    });
    drawTrifleStack(ctx, atlas, layers, PLATE.x, PLATE.y, draw => drawFillingBlend(ctx, filling, null, draw));
}

function transferArt(atlas, layout) {
    return {
        ...atlas,
        draw(ctx, frame, ...position) {
            if (frame.startsWith('serve.')) {
                if (layout.startsWith('cookie_trifle') && frame.startsWith('serve.trifle_glass')) atlas.draw(ctx, frame, ...position);
                return;
            }
            const transfer = `transfer.${frame}`;
            if (atlas.has(transfer)) atlas.draw(ctx, transfer, ...position);
            else if (frame.startsWith('transfer.') || frame.startsWith('trifle.') || frame === WRAPPED_SHAWARMA_FRAME || frame === LOOSE_SHAWARMA_FRAME || frame.startsWith('burger.layer.') || layout === 'omelette' && /^plated\.omelette\.tomato(?:\.thick)?$/.test(frame)) {
                atlas.draw(ctx, frame, ...position);
            }
        },
    };
}

export function drawServingTransfer(ctx, atlas, state, inputs, recipe) {
    if (['pirozhki', 'caesar'].includes(state.layout)) {
        drawTablePlate(ctx, atlas, state, inputs, recipe, { foodOnly: true, pastryOpening: 0 });
        return;
    }
    drawTablePlate(ctx, transferArt(atlas, state.layout), state, inputs, recipe);
}

export function assemblyServingSprites(atlas, state, inputs, recipe, includePlaced = false) {
    // Пиксели порций снимаются только настоящим атласом, и в пробном проходе тоже.
    atlas = atlas.source ?? atlas;
    if (state.phase !== 'plating' && !includePlaced) return [];
    const { homes } = PLATE_LAYOUTS[state.layout];
    const placements = state.placements.map((placement, index) => homes[index] ? null : placement);
    const source = { ...state, phase: 'plating', placements };
    const sprites = sourceServingSprites(atlas, source, inputs, recipe);
    return includePlaced ? sprites : sprites.map((sprite, index) => state.placements[index] ? null : sprite);
}

function sourceServingSprites(atlas, state, inputs, recipe) {
    const { layout } = state;
    if (isThirteen(recipe) && layout !== NOODLE_SERVING_LAYOUT || layout === 'tom_yum' || SERVING_VESSEL_LAYOUTS.has(layout) && layout !== 'pasta' || potTransferDuration(layout) || ['compote', 'khachapuri'].includes(layout)) return [];
    const layers = servingLayers(atlas, state, inputs, recipe);
    let drawLayers;
    if (layout === NOODLE_SERVING_LAYOUT) {
        const frame = thirteenFrame('noodles.' + noodlesState(inputs[0].tags));
        drawLayers = () => surface => atlas.draw(surface, frame, PLATE.x, NOODLE_BOWL_CONTENTS_Y);
    } else if (layers) {
        drawLayers = index => surface => {
            const { x, y } = tableSetting(layout);
            surface.translate(x, y);
            const servingFood = layout === 'noodles_serve' && index === 0 ? layers.portions[0].slice(1) : null;
            for (const sprite of servingFood ?? layers.sourcePreviews?.[index] ?? layers.sourceDishes?.[index]?.carry ?? layers.portions[index] ?? []) {
                if (sprite && atlas.has(sprite.frame)) withTableScale(surface, layout, () => drawServingLayer(surface, atlas, sprite));
            }
        };
    } else if (layout === 'salad' && inputs[0]) {
        const [portion] = inputs;
        const { x, y } = tableSetting(layout);
        drawLayers = () => surface => {
            surface.translate(x, y);
            withTableScale(surface, layout, () => withServingSize(surface, layout,
                () => drawSaladInWell(surface, atlas, portion, portion.ingredients, portion.uneven)));
        };
    } else if (layout === 'wok' && inputs[0]) {
        drawLayers = () => surface => {
            const { x, y } = tableSetting(layout);
            surface.translate(x, y);
            withTableScale(surface, layout, () => drawWokPortion(surface, atlas, inputs[0], PLATE));
        };
    } else if (recipe.id === 'syrniki') {
        drawLayers = index => index === 0 ? surface => {
            const stage = ['pale', 'overdone', 'burnt'].find(outcome =>
                inputs[0].outcome === outcome || inputs[0].tags?.includes(outcome)) ?? 'golden';
            const frame = `table.syrniki.fried.${stage}`;
            if (atlas.has(frame)) withServingSize(surface, layout, () => atlas.draw(surface, frame, PLATE.x, SYRNIKI_TRANSFER_FOOT));
        } : null;
    } else if (SEPARATE_PLATE_FOOD.has(layout) || layout === 'pasta') {
        drawLayers = index => servingLayerDraw(state, index, (surface, plate) => {
            const placements = plate.placements.map((placement, slot) => slot === index ? placement : null);
            drawTablePlate(surface, atlas, { ...plate, placements }, inputs, recipe, { foodOnly: true });
        });
    } else if (TRANSFER_RECIPES.has(recipe.id) || TRANSFER_BAKERY.test(layout) || layout === 'omelette') {
        drawLayers = index => index === (layout === 'omelette' ? 1 : 0) ?
            servingLayerDraw(state, index, (surface, plate) => drawServingTransfer(surface, atlas, plate, inputs, recipe)) : null;
    }
    const sprites = servingSprites(atlas, state, inputs,
        (surface, plate) => drawTablePlate(surface, atlas, plate, inputs, recipe), drawLayers,
        index => layout === 'pasta' && index !== 0 || isServingCondiment(layout, index, state.portions[index]));
    if (!layers?.carryLift) return sprites;
    return sprites.map((sprite, index) => sprite && { ...sprite, carryLift: layers.carryLift[index] });
}

export function clearsSourceForDecoration(layout) {
    return layout === 'waffles' || layout === 'milkshake';
}

function shakeDecorationGuide(state, controls) {
    const topping = SHAKE_TOPPINGS.find(item => item.id === controls.topping);
    if (!topping || state.decorations[topping.id]) return null;
    const center = tableTarget(state.layout, 1);
    const occupied = state.decorations[topping.pair];
    const nearest = controls.carry ? (controls.carry.x < center.x ? -1 : 1) : topping.side;
    const side = occupied === nearest ? -nearest : nearest;
    return { ...center, ...SHAKE_DECORATION_RADIUS, x: center.x + side * SHAKE_DECORATION_SIDE_PX };
}

export function drawAssembly(ctx, atlas, state, inputs, recipe, controls, progress = 1, twelveMotion, serving = false) {
    const shown = heldInView(atlas, controls, twelveMotion?.viewTop ?? 0, (surface, sprites, held) =>
        drawAssemblyView(surface, sprites, state, inputs, recipe, { ...held, targetPortion: undefined },
            progress, twelveMotion, serving));
    updateDropArea(atlas, state, inputs, recipe, controls, serving);
    const display = { carry: shown.carry, grabbed: shown.grabbed, selected: shown.selected, onDish: shown.onDish };
    drawAssemblyView(ctx, atlas, state, inputs, recipe, display, progress, twelveMotion, serving);
    const active = controls.grabbed ?? controls.selected;
    if (state.phase === 'decorating') {
        const decoration = controls.decoration;
        if (state.toppings && controls.topping && !state.toppings.includes(controls.topping)) {
            drawNoodleSurfaceGuide(ctx, state.toppings);
        } else if (state.layout === 'milkshake') {
            paintServingTarget(ctx, shakeDecorationGuide(state, controls));
        } else if (!state.full && (decoration?.picked || decoration?.points.length)) {
            paintServingTarget(ctx, measureGuide(atlas, state, inputs, recipe, serving, 0));
        }
        return;
    }
    if (!active || state.phase !== 'plating') return;
    const index = state.portions.findIndex((portion, slot) => portion === active && acceptsPortion(state, slot));
    if (index < 0) return;
    const guide = controls.area && state.phase !== 'decorating' ? controls.area.guide(index) : measureGuide(atlas, state, inputs, recipe, serving, index);
    paintServingTarget(ctx, guide);
}

const dropAreas = new WeakMap();

function measureGuide(atlas, state, inputs, recipe, serving, index) {
    const boxes = dryRender(atlas, (ctx, sprites) =>
        drawAssemblyView(ctx, sprites, state, inputs, recipe, {}, 1, undefined, serving));
    return servingTargetGuide(atlas, state, index, boxes);
}

function updateDropArea(atlas, state, inputs, recipe, controls, serving) {
    if (!controls?.setArea || state.phase !== 'plating' && state.phase !== 'opening') return;
    const { layout } = state;
    const positions = state.placements.map(placement => placement && [placement.x, placement.y, placement.quality].join(','));
    const key = `${layout}:${state.phase}:${positions.join('|')}:${state.layerOrder?.join()}:${atlas.revision}`;
    let area = dropAreas.get(inputs);
    if (area?.key !== key || area.atlas !== atlas) {
        const { homes = [], zones, surface = PLATE } = PLATE_LAYOUTS[layout];
        // Цели заданы в местных координатах тарелки: сначала сдвиг и размер подачи, потом стол.
        const offset = servingPlateOffset(layout), size = servingScale(layout);
        const anchors = [...zones, surface].map(({ x, y }) => tableScenePoint(layout,
            { x: PLATE.x + offset.x + (x - PLATE.x) * size, y: PLATE.y + offset.y + (y - PLATE.y) * size }));
        const sources = homes.filter((home, index) => home && !state.placements[index]);
        const paint = (from, controls) => (ctx, sprites) =>
            drawAssemblyView(ctx, sprites, from, inputs, recipe, controls, 1, undefined, serving);
        // Стакан коктейля нарисован кодом, а не кадром: для приёма остаётся область раскладки.
        const drawnAccepts = layout === 'milkshake' ? null : drawnDropArea(atlas, paint(state, {}), anchors, sources);
        // Очередь касаний спрашивает раньше следующего кадра, поэтому кэш идёт по состоянию в момент касания.
        const drawn = new Map();
        const sourceAt = (index, point, now) => {
            if (now.phase !== 'plating') return false;
            const placed = now.placements.map(placement => Number(Boolean(placement))).join('');
            if (!drawn.has(placed)) {
                drawn.set(placed, drawnSources(atlas, (ctx, sprites, carry) => paint(now,
                    carry ? { carry, grabbed: carry.portion } : {})(ctx, sprites), homes, anchors));
            }
            return drawn.get(placed)(index, point, now.portions[index]);
        };
        const guides = new Map();
        const guide = index => {
            if (!guides.has(index)) guides.set(index, measureGuide(atlas, state, inputs, recipe, serving, index));
            return guides.get(index);
        };
        const accepts = point => {
            if (drawnAccepts?.(point)) return true;
            const target = state.phase === 'opening' ? 0 : nextServingPortion(state, controls.targetPortion);
            const surface = guide(target);
            if (surface && Math.hypot((point.x - surface.x) / surface.radiusX, (point.y - surface.y) / surface.radiusY) <= 1) {
                return true;
            }
            return !drawnAccepts && hitsPlate(tableInputPoint(layout, point), layout);
        };
        area = { key, atlas, layout, accepts, sourceAt, guide };
        dropAreas.set(inputs, area);
    }
    controls.setArea(area);
}

function scoopTargetOpening(layout) {
    const rim = SCOOP_TARGET_RIMS[layout];
    if (!rim) return null;
    const offset = layout === NOODLE_SERVING_LAYOUT ? { x: 0, y: 0 } : tableSetting(layout);
    return { x: PLATE.x + offset.x, y: PLATE.y + offset.y + rim.sides, w: rim.w, front: PLATE.y + offset.y + rim.front };
}

function scoopDragPoint(landing, source, carry, origin, dx, dy, target) {
    const travel = Math.hypot(dx, dy);
    const remaining = Math.hypot(carry.x - target.x, carry.y - target.y);
    const approach = travel / (travel + remaining);
    return {
        x: source.x + dx + (landing.x - source.x - target.x + origin.x) * approach,
        y: source.y + dy + (landing.y - source.y - target.y + origin.y) * approach -
            Math.sin(Math.PI * approach) * VESSEL_LIFTOFF_PX,
    };
}

function scoopPainters(atlas, state, inputs, recipe) {
    // Слои вырезаются по альфа-каналу даже при замере сцены без рисования.
    atlas = atlas.source ?? atlas;
    const { layout } = state;
    const slices = recipe.id === 'mashed_potatoes' && servingLayers(atlas, state, inputs, recipe)?.scoopLayers;
    if (layout === 'caesar') {
        const [portion] = inputs;
        const { x, y } = tableSetting(layout);
        return caesarPlateLayers(atlas, portion, portion.ingredients).map(({ layer, draw }) => ({
            layer,
            draw(ctx) {
                ctx.translate(x, y);
                withTableScale(ctx, layout, () => withServingSize(ctx, layout, () => {
                    ctx.translate(PLATE.x, PLATE.y);
                    ctx.scale(CAESAR_SERVING_SCALE, CAESAR_SERVING_SCALE);
                    draw(ctx, 0, 0);
                }));
            },
        }));
    }
    if (layout !== 'salad' && !slices) return undefined;
    const { x, y } = tableSetting(layout);
    const [salad] = inputs;
    const layers = slices ? slices.map((_, index) => index) : SALAD_LAYERS;
    return layers.map((layer, index) => ({
        layer,
        draw(ctx) {
            ctx.translate(x, y);
            withTableScale(ctx, layout, () => {
                if (slices) drawServingLayer(ctx, atlas, slices[index]);
                else withServingSize(ctx, layout, () => drawSaladInWell(ctx, atlas, salad,
                    salad.ingredients, salad.uneven, index));
            });
        },
    }));
}

export function scoopTransferArt(atlas, state, inputs, recipe, sprite, progress) {
    const { layout } = state;
    const support = scoopSupport(layout);
    const home = PLATE_LAYOUTS[layout].homes[scoopSlot(layout)];
    const center = { x: home.x, y: home.y + 12 };
    const position = servingSupportPlacement(atlas, support, center, sprite.width / SCENE_SCALE,
        undefined, sprite.height / SCENE_SCALE, true);
    const opening = scoopTargetOpening(layout);
    const scoops = servingScoops(sprite, progress, {
        count: scoopCount(layout), layout, sourceOpening: position.opening, plateOpening: opening,
        paintPieces: scoopPainters(atlas, state, inputs, recipe),
        broadSpoon: layout === 'salad' || layout === 'caesar',
        ladle: support === 'pilaf' || support === 'pasta_pot',
    });
    return { position, opening, scoops };
}

function drawScoopTransfer(ctx, atlas, state, inputs, recipe, controls, progress, motion) {
    const { layout } = state;
    const index = scoopSlot(layout);
    if (index < 0 || !inputs[index] || !PLATE_LAYOUTS[layout].homes[index]) return false;
    const release = motion?.release;
    const placed = Boolean(state.placements[index]);
    const elapsed = placed && release?.index === index && !release.garnish ?
        Math.max(0, (motion.time - release.at) / vesselTransferDuration(layout)) : Number(placed);
    if (placed && elapsed >= 1 && layout === NOODLE_SERVING_LAYOUT) {
        const garnish = release?.garnish ? motion : undefined;
        return drawThirteenPlate(ctx, atlas, state, inputs, recipe, controls, progress, garnish);
    }
    const sprite = assemblyServingSprites(atlas, state, inputs, recipe, true)[index];
    if (!sprite) return false;

    const home = PLATE_LAYOUTS[layout].homes[index];
    const carry = controls.carry?.portion === inputs[index].id ? controls.carry : null;
    const origin = carry?.origin ?? home;
    const dx = carry ? carry.x - origin.x : 0;
    const dy = carry ? carry.y - origin.y : 0;
    const dragDistance = Math.hypot(dx, dy);
    const dragged = dragDistance > SCOOP_DRAG_THRESHOLD_PX;
    const count = scoopCount(layout);
    const dropped = release?.index === index && release.start;
    const transfer = dropped ? (1 + elapsed * (count - 1)) / count : elapsed;
    const fixedScoop = layout === 'salad' || recipe.id === 'mashed_potatoes';
    const dragLift = fixedScoop ? 1 : Math.min(1, (dragDistance - SCOOP_DRAG_THRESHOLD_PX) / SCOOP_DRAG_LIFT_PX);
    const { position, opening, scoops } = scoopTransferArt(atlas, state, inputs, recipe, sprite,
        dragged ? .5 * dragLift / count : transfer);
    const source = position.seat;
    const moving = !scoops.settled || placed && elapsed < 1;
    const partial = moving ? {
        ...state, phase: 'plating',
        placements: state.placements.map((placement, slot) => slot === index ? null : placement),
    } : state;
    const otherMotion = release?.index === index ? undefined : motion;
    if (layout === NOODLE_SERVING_LAYOUT) {
        drawThirteenPlate(ctx, atlas, { ...partial, phase: 'plating' }, inputs, recipe);
    } else drawAssemblyView(ctx, atlas, partial, inputs, recipe, {
        ...controls, scoopIndex: index, carry: carry ? null : controls.carry,
    }, progress, otherMotion, true);
    if (layout === 'noodles_serve' && moving) {
        const layer = servingLayers(atlas, partial, inputs, recipe)?.portions[0][0];
        if (layer) drawServingLayer(ctx, atlas, layer);
    }

    if (moving) {
        if (opening) clipVesselFood(ctx, opening, () => scoops.drawPlate(ctx));
        else scoops.drawPlate(ctx);
        if (layout === NOODLE_SERVING_LAYOUT) {
            atlas.draw(ctx, thirteenFrame('noodles.bowl_front'), PLATE.x, NOODLE_BOWL_FOOT_Y);
        } else if (layout === 'salad') {
            const { x, y } = tableSetting(layout);
            ctx.save();
            ctx.translate(x, y);
            withTableScale(ctx, layout, () => withServingSize(ctx, layout, () => drawSaladServingBowl(ctx, atlas, true)));
            ctx.restore();
        }
    }
    ctx.save();
    atlas.drawFrameBox(ctx, position.frame, position.bounds);
    if (position.opening) clipVesselFood(ctx, position.opening, () => scoops.drawSource(ctx, source));
    else scoops.drawSource(ctx, source);
    if (position.front && atlas.has(position.front)) atlas.drawFrameBox(ctx, position.front, position.bounds);
    ctx.restore();
    const target = layout === NOODLE_SERVING_LAYOUT ? PLATE_LAYOUTS[layout].zones[index] : sprite.target;
    const drag = dragged && scoops.landing ? scoopDragPoint(scoops.landing, source, carry, origin, dx, dy, target) : null;
    if (!controls.hideCarry) scoops.drawFlight(ctx, atlas, source, drag);
    return true;
}

function punchMugPosition(state, carry, motion) {
    const [home] = PLATE_LAYOUTS.dragon_punch.homes;
    const [target] = PLATE_LAYOUTS.dragon_punch.zones;
    if (!state.placements[0]) {
        const lifted = carry && (carry.x !== carry.origin?.x || carry.y !== carry.origin?.y);
        const { x, y } = carry ?? home;
        return { x, y: y - (lifted ? CARRY_LIFT_PX : 0) };
    }
    const release = motion?.release;
    if (!release) return target;
    const progress = Math.min(1, Math.max(0, (motion.time - release.at) / PUNCH_MOVE_SEC));
    if (release.start) {
        const { x, y } = release.point;
        return { x: x + (target.x - x) * progress,
            y: y - CARRY_LIFT_PX + (target.y - y + CARRY_LIFT_PX) * progress };
    }
    return vesselTapMotion(home, target, progress, CARRY_LIFT_PX);
}

function drawPunchServing(ctx, atlas, state, portion, carry, motion) {
    const [home] = PLATE_LAYOUTS.dragon_punch.homes;
    const heat = punchHeat(portion);
    const amount = portion.punchAmount ?? 1;
    const foot = home.y + PUNCH_MUG_FOOT_OFFSET;
    atlas.draw(ctx, 'station.cauldron', EMPTY_PUNCH_POT_X, foot);
    drawPunchMug(ctx, atlas, SECOND_PUNCH_MUG_X, foot, heat, punchMugAmount(amount, 1));
    const { x, y } = punchMugPosition(state, carry, motion);
    if (!carry || state.placements[0]) atlas.draw(ctx, 'serve.shadow', x, y + PUNCH_MUG_FOOT_OFFSET);
    drawPunchMug(ctx, atlas, x, y + PUNCH_MUG_FOOT_OFFSET, heat, punchMugAmount(amount, 0));
}

function drawAssemblyView(ctx, atlas, state, inputs, recipe, controls, progress, twelveMotion, serving) {
    const { layout } = state;
    if (layout === 'dragon_punch' && inputs[0]) {
        drawPunchServing(ctx, atlas, state, inputs[0], controls.carry, twelveMotion);
        return;
    }
    const { scoopIndex } = controls;
    if (serving && scoopIndex == null &&
        drawScoopTransfer(ctx, atlas, state, inputs, recipe, controls, progress, twelveMotion)) return;
    if (layout === 'compote' && inputs[0]) {
        const { homes } = PLATE_LAYOUTS[layout];
        const carry = controls.carry?.portion === inputs[0].id ? controls.carry : null;
        drawCompoteServing(ctx, atlas, inputs[0], homes[0], state.placements[0], carry, twelveMotion?.release, progress);
        return;
    }
    if (serving && inputs[0] && ladleTransferDuration(layout, 0) && ladleFamily(inputs[0])) {
        const flow = condimentTransfer(state, twelveMotion);
        const soup = flow && flow.landed < 1 ? { ...state,
            placements: state.placements.map((placement, index) => index === flow.release.index ? null : placement),
        } : state;
        drawLadleServing(ctx, atlas, soup, inputs, recipe, controls, twelveMotion);
        drawServingCondiments(ctx, atlas, state, controls, flow, inputs[0], serving);
        return;
    }
    const vesselDuration = vesselTransferDuration(layout);
    const release = twelveMotion?.release;
    const transfer = serving && vesselDuration && release && !release.start ?
        (twelveMotion.time - release.at) / vesselDuration : 1;
    const lifting = transfer >= 0 && transfer < 1;
    if (lifting) {
        const placements = state.placements.map((placement, index) => index === release.index ? null : placement);
        state = { ...state, placements, phase: 'plating' };
    }
    if (serving && layout === 'pizza' && state.placements[0] && release && !release.start) {
        progress = Math.max(0, Math.min(1, (twelveMotion.time - release.at - vesselDuration) / PIZZA_SLICE_SEC));
    }
    const condimentFlow = condimentTransfer(state, twelveMotion);
    const pizzaTopping = layout.startsWith('pizza_build_') && condimentFlow;
    const plateState = condimentFlow && !pizzaTopping && condimentFlow.landed < 1 ? {
        ...state,
        placements: state.placements.map((placement, index) => index === condimentFlow.release.index ? null : placement),
        ...(state.layerOrder && { layerOrder: state.layerOrder.filter(index => index !== condimentFlow.release.index) }),
    } : state;
    const layers = serving && servingLayers(atlas, state, inputs, recipe, progress, twelveMotion);
    const { homes, zones, preplaced = 0 } = PLATE_LAYOUTS[layout];
    const resting = serving ? assemblyServingSprites(atlas, state, inputs, recipe, true) : [];
    const sprites = resting.map((sprite, index) => state.placements[index] || index === scoopIndex ? null : sprite);
    const hiddenSources = new Set(sprites.flatMap((sprite, index) => sprite ? [index] : []));
    if (scoopIndex != null) hiddenSources.add(scoopIndex);
    const { grabbed } = controls;
    let { carry } = controls;
    if (lifting && isOvenTransfer(layout) && sprites[release.index]) {
        const home = PLATE_LAYOUTS[layout].homes[release.index];
        const target = tableTarget(layout, release.index);
        carry = { ...vesselTapMotion(home, target, transfer, 0), origin: home, placedProgress: transfer, portion: state.portions[release.index] };
    }
    const held = state.portions.findIndex((id, index) => id === carry?.portion && acceptsPortion(state, index));
    const atOrigin = carry?.x === carry?.origin?.x && carry?.y === carry?.origin?.y;
    const carrying = layers?.sourceDishes && atOrigin ? -1 : held;
    const settlesOnPlate = SEPARATE_PLATE_FOOD.has(layout) || recipe.id === 'syrniki' && carrying === 0;
    const settledCarry = settlesOnPlate && sprites[carrying] &&
        servingSpriteOnPlate(sprites[carrying], carry);
    const needsSupport = index => layout === 'wok' || layout === 'steak' ||
        FRIED_EGGS.includes(inputs[index].id) ||
        index === 0 && TRANSFER_RECIPES.has(recipe.id) ||
        !layout.startsWith('sprat_serve_') && !PORTIONS_IN_VESSELS.has(inputs[index].id);
    const support = index => {
        if (layers?.placeSetting && index === 0 || layers?.sourceDishes?.[index] || isServingCondiment(layout, index, state.portions[index]) ||
            !needsSupport(index)) return null;
        return index && isOvenTransfer(layout) ? 'garnish' : layout;
    };
    const clearing = state.phase === 'decorating';
    const clearProgress = clearing && release ? Math.max(0, Math.min(1, (twelveMotion.time - release.at) / DECORATION_CLEAR_SEC)) : 1;
    const sourceExit = clearsSourceForDecoration(layout) && state.phase !== 'plating' ? clearProgress : 0;
    // Пустая посуда уже под блюдом при подлёте порции, поэтому при отпускании порядок слоёв сохраняется.
    if (serving && layout !== 'latte' && !SERVING_VESSEL_LAYOUTS.has(layout) && !isThirteen(recipe) && !potTransferDuration(layout)) {
        for (const [index, home] of homes.entries()) {
            const moving = index === carrying && !atOrigin && layout !== 'chebureki';
            if (index === scoopIndex || index < preplaced || !home || !(state.placements[index] || moving && resting[index])) continue;
            const vessel = support(index);
            if (!vessel || sourceExit === 1) continue;
            ctx.save();
            if (sourceExit > 0) {
                ctx.translate(0, sourceExit * DECORATION_CLEAR_SLIDE_PX);
                ctx.globalAlpha *= 1 - sourceExit ** 2;
            }
            if (resting[index]) drawEmptyServingSupport(ctx, atlas, resting[index], vessel);
            else if (!layers && usesGenericSupport(layout, inputs[index], atlas, recipe, index)) {
                drawGenericSupport(ctx, atlas, layout, inputs[index], recipe, home, inputs.length)();
            }
            ctx.restore();
        }
    }
    if (serving && SERVING_VESSEL_LAYOUTS.has(layout)) {
        for (const [index, portion] of inputs.entries()) {
            if (index !== scoopIndex && state.placements[index]) drawServingVessel(ctx, atlas, portion, homes[index], zones[index], true, null,
                layers?.portions[index]?.[0]);
        }
    }
    if (layers) {
        for (const [index, dish] of (layers.sourceDishes ?? []).entries()) {
            if (!dish || index === scoopIndex) continue;
            let empty = [];
            if (state.placements[index]) empty = dish.empty;
            else if (index === carrying && !dish.movesWithPortion) empty = dish.whileCarried ?? dish.empty;
            for (const sprite of empty) drawServingLayer(ctx, atlas, sprite);
        }
        const setting = tableSetting(layout);
        ctx.save();
        ctx.translate(PLATE.x + setting.x, PLATE.y + setting.y);
        ctx.scale(setting.scale, setting.scale);
        ctx.translate(-PLATE.x, -PLATE.y);
        drawServingLayers(ctx, atlas, layers, plateState.placements);
        for (const sprite of layers.waiting ?? []) drawServingLayer(ctx, atlas, sprite);
        ctx.restore();
        for (const [index, dish] of (layers.sourceDishes ?? []).entries()) {
            if (!dish || index === scoopIndex || state.placements[index] || index === carrying) continue;
            for (const sprite of dish.full) drawServingLayer(ctx, atlas, sprite);
        }
    } else {
        const sceneControls = hiddenSources.size ? {
            carry, grabbed, hiddenSources, hideCarry: hiddenSources.has(carrying),
        } : controls;
        const filling = fillingPour(state, twelveMotion);
        // На тарелке порядок слоёв тот же при любой очереди укладки.
        const shownPlate = settledCarry ?
            { ...plateState, placements: placeServingPreview(plateState, carrying).placements } : plateState;
        const deposit = pizzaTopping ? {
            index: pizzaTopping.release.index, landed: pizzaTopping.landed,
            area: state.portions[pizzaTopping.release.index] === 'cheese' ? PIZZA_CHEESE_DEPOSIT : PIZZA_DEPOSIT,
        } : filling;
        drawAssemblyScene(ctx, atlas, shownPlate, inputs, recipe, sceneControls, progress, twelveMotion, serving, deposit);
        drawFillingBowls(ctx, atlas, state, inputs, recipe, sceneControls, filling);
    }
    if (layout === 'salad' && scoopIndex == null && inputs[0] && !state.placements[0]) {
        drawSaladAssemblySource(ctx, atlas, inputs[0], homes[0], state.placements[0], carry);
    }
    if (serving && SERVING_VESSEL_LAYOUTS.has(layout)) {
        for (const [index, portion] of inputs.entries()) {
            if (index === scoopIndex || state.placements[index]) continue;
            const home = homes[index];
            const zone = zones[index];
            const liftPx = portion.id === 'pasta.boiled' ? PASTA_LIFTOFF_PX : VESSEL_LIFTOFF_PX;
            let motion = index === held ? vesselDragMotion(carry, zone, liftPx) : null;
            if (lifting && index === release.index) motion = vesselTapMotion(home, zone, transfer, liftPx);
            drawServingVessel(ctx, atlas, portion, home, zone, false, motion, layers?.portions[index]?.[0]);
        }
    }
    if (clearing && clearProgress === 1) {
        if (isDessert(layout)) drawDessertPalette(ctx, atlas, state, carry);
        if (layout === 'milkshake') drawToppingTray(ctx, atlas, state.decorations, carry);
    }
    for (const [index, sprite] of sprites.entries()) {
        if (!sprite || index === carrying || layers?.sourceDishes?.[index]) continue;
        drawServingSprite(ctx, atlas, sprite, null, support(index));
    }
    if (sprites[carrying]) {
        const vessel = support(carrying);
        if (vessel === 'chebureki' && !atOrigin) drawEmptyServingSupport(ctx, atlas, sprites[carrying], vessel);
        if (!settledCarry) drawServingSprite(ctx, atlas, sprites[carrying], carry, vessel);
    }
    drawServingCondiments(ctx, atlas, state, controls, condimentFlow, inputs[0], serving);
}

function vesselDragMotion(carry, zone, liftPx) {
    const dx = carry.x - carry.origin.x;
    const dy = carry.y - carry.origin.y;
    const travel = Math.hypot(dx, dy);
    const rise = Math.min(liftPx, travel);
    const remaining = Math.hypot(carry.x - zone.x, carry.y - zone.y);
    const follow = travel ? 1 - Math.min(rise, remaining) / travel : 0;
    return {
        x: carry.origin.x + dx * follow,
        y: carry.origin.y + dy * follow - Math.min(rise, remaining),
        approach: travel / (travel + remaining || 1),
        clear: rise === liftPx,
    };
}

function vesselTapMotion(home, zone, progress, liftPx) {
    const lift = Math.min(1, progress / VESSEL_LIFT_FRACTION);
    const flight = Math.max(0, (progress - VESSEL_LIFT_FRACTION) / (1 - VESSEL_LIFT_FRACTION));
    return {
        x: home.x + (zone.x - home.x) * flight,
        y: home.y + (zone.y - home.y) * flight - liftPx * lift * (1 - flight),
        approach: flight,
        clear: lift === 1,
    };
}

function drawVesselFill(back, food, front, motion, placed) {
    back();
    if (motion?.clear) front?.();
    if (!placed) food();
    if (!motion?.clear) front?.();
}

function vesselFoodPosition(source, destination, home, zone, motion) {
    if (!motion) return source;
    const progress = motion.approach;
    return {
        x: motion.x + (source.x - home.x) * (1 - progress) + (destination.x - zone.x) * progress,
        y: motion.y + (source.y - home.y) * (1 - progress) + (destination.y - zone.y) * progress,
    };
}

function drawPastaVessel(ctx, atlas, portion, home, zone, placed, motion) {
    const pasta = portion.id === 'pasta.boiled';
    const scale = pasta ? PASTA_POT_SCALE : { x: CHEESE_BOWL_SCALE, y: CHEESE_BOWL_SCALE };
    const vessel = pasta ? 'station.pot' : 'mix.bowl';
    const foot = home.y + SHADOW_Y;
    const drawVessel = frame => {
        ctx.save();
        ctx.translate(home.x, foot);
        ctx.scale(scale.x, scale.y);
        atlas.draw(ctx, depthFrame(atlas, frame), 0, 0);
        ctx.restore();
    };
    const source = { x: home.x, y: foot + (pasta ? PASTA_IN_POT_Y_PX : CHEESE_IN_BOWL_Y_PX) };
    const destination = { x: PLATE.x, y: PLATE.y - (pasta ? 0 : 5) };
    const point = vesselFoodPosition(source, destination, home, zone, motion);
    const drawFood = () => {
        const size = tableSetting('pasta').scale;
        ctx.save();
        if (pasta && !motion) {
            ctx.translate(home.x, foot);
            ctx.scale(scale.x, scale.y);
            clipPot(ctx, 0, 0);
            ctx.scale(1 / scale.x, 1 / scale.y);
            ctx.translate(-home.x, -foot);
        }
        ctx.translate(point.x, point.y);
        ctx.scale(size, size);
        if (pasta) atlas.draw(ctx, depthFrame(atlas, pastaServingFrame(portion)), 0, 0);
        else drawPastaCheese(ctx, atlas, 0, 0);
        ctx.restore();
    };
    // У кастрюли ободок маскирует макароны, пока их нижний край физически пересекает стенку.
    const front = pasta ? 'station.pot.front' : 'mix.bowl.front_with_rim';
    drawVesselFill(() => drawVessel(vessel), drawFood, () => drawVessel(front), pasta ? null : motion, placed);
}

function drawServingVessel(ctx, atlas, portion, home, zone, placed, motion, plated) {
    if (portion.id === 'pasta.boiled' || portion.id === 'cheese.cut') {
        drawPastaVessel(ctx, atlas, portion, home, zone, placed, motion);
        return;
    }
    const foot = home.y + SHADOW_Y;
    if (portion.id === 'plain_toast.fried') {
        const source = { x: home.x, y: foot + TOAST_IN_PAN_Y_PX };
        const destination = { x: PLATE.x, y: PLATE.y + TOAST_PLATE_FOOT_PX };
        const point = vesselFoodPosition(source, destination, home, zone, motion);
        drawVesselFill(() => drawToastServingPan(ctx, atlas, home.x, foot),
            () => drawServedToast(ctx, atlas, portion, point.x, point.y),
            () => drawToastServingPan(ctx, atlas, home.x, foot, true), null, placed);
        return;
    }
    const drawFood = (y, fallback) => {
        const sprite = plated ?? fallback;
        const point = vesselFoodPosition({ x: home.x, y }, sprite, home, zone, motion);
        drawServingLayer(ctx, atlas, { ...sprite, ...point });
    };
    if (portion.id === 'roast_chicken.baked') {
        const stage = popularOutcome(portion.id, portion.outcome, portion.tags, portion.critical);
        const roast = roastStage(stage, portion.tags?.includes('uneven_crust'));
        const fallback = { frame: roastTransferFrame(roast), x: PLATE.x, y: PLATE.y + 24, width: ROAST_FORM_WIDTH_PX };
        const form = { x: home.x, y: foot, width: ROAST_FORM_WIDTH_PX };
        drawVesselFill(() => drawServingLayer(ctx, atlas, { ...form, frame: 'roast_chicken.arrange.empty' }),
            () => drawFood(foot, fallback),
            () => drawServingLayer(ctx, atlas, { ...form, frame: 'roast_chicken.arrange.front' }), motion, placed);
    } else if (portion.id === 'wedges.baked') {
        const stage = popularOutcome(portion.id, portion.outcome, portion.tags, portion.critical);
        const fallback = { frame: `oven.wedges.${stage}`, x: PLATE.x, y: PLATE.y, width: WEDGES_TRAY_WIDTH_PX };
        const tray = { x: home.x, y: foot, width: WEDGES_TRAY_WIDTH_PX };
        drawVesselFill(() => drawServingLayer(ctx, atlas, { ...tray, frame: 'oven.tray' }),
            () => drawFood(foot - WEDGES_TRAY_INSET_PX, fallback),
            () => drawServingLayer(ctx, atlas, { ...tray, frame: 'oven.tray.front' }), motion, placed);
    } else if (plated) {
        const center = { x: home.x, y: foot - SKEWER_BOARD_CENTER_Y_PX };
        const { w, h } = SKEWER_BOARD_SIZE;
        ctx.save();
        ctx.translate(center.x, center.y);
        ctx.rotate(plated.rotation);
        atlas.drawFrameBox(ctx, 'serve.bread_board', { x: -w / 2, y: -h / 2, w, h });
        ctx.restore();
        if (!placed) drawFood(center.y, plated);
    }
}

function usesGenericSupport(layout, portion, atlas, recipe, index) {
    if (['compote', 'fondant', 'khachapuri', 'latte', 'salad'].includes(layout) || isDessert(layout)) return false;
    const tool = PLATE_LAYOUTS[layout].tools[index];
    const sidePlate = layout.startsWith('mashed_potatoes_') && MASH_SIDE_PLATES.has(portion.id) &&
        atlas.has(`serve.source.${portionFrame(portion, recipe)}`);
    return !sidePlate && !PORTIONS_IN_VESSELS.has(portion.id) && !SERVING_TOOLS_WITH_VESSEL.has(tool);
}

function drawGenericSupport(ctx, atlas, layout, portion, recipe, home, count) {
    const frame = portionFrame(portion, recipe);
    const size = atlas.frameSize?.(`table.${frame}`) ?? atlas.frameSize?.(frame);
    const foodWidth = Math.max(GENERIC_SOURCE_WIDTH_PX, size?.width ?? 0);
    return drawServingSupport(ctx, atlas, layout, { x: home.x, y: home.y + GENERIC_SOURCE_FOOT_PX },
        foodWidth, count > 1 ? 64 : 128);
}

function drawSaladAssemblySource(ctx, atlas, portion, home, placed, carry) {
    const moving = !placed && carry && (carry.x !== carry.origin?.x || carry.y !== carry.origin?.y);
    drawSaladSource(ctx, atlas, portion, home.x, home.y, Boolean(placed || moving));
    if (moving) drawSaladCarry(ctx, atlas, portion, carry, home);
}

function drawWedgesSeasoning(ctx, atlas, placed, progress) {
    const unseasoned = 'wedges_seasoning.plain';
    const seasoned = 'wedges_seasoning.coated';
    if (!placed || progress >= 1) {
        atlas.draw(ctx, placed ? seasoned : unseasoned, PLATE.x, PLATE.y);
        return;
    }
    const { liftAt, landAt, hoverX, hoverY, angle, lipX, lipY, landingY } = PAPRIKA_SPRINKLE;
    const reach = Math.min(1, progress / liftAt);
    const coverage = Math.max(0, Math.min(1, (progress - liftAt) / (landAt - liftAt)));
    drawFillingBlend(ctx, { landed: coverage }, () => atlas.draw(ctx, unseasoned, PLATE.x, PLATE.y),
        () => atlas.draw(ctx, seasoned, PLATE.x, PLATE.y));
    if (progress >= landAt) return;
    const home = PLATE_LAYOUTS.wedges_seasoning.homes[1];
    const x = home.x + (hoverX - home.x) * reach;
    const y = home.y + (hoverY - home.y) * reach;
    const tilt = angle * reach;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    atlas.draw(ctx, 'table.paprika.raw', 0, 0);
    ctx.restore();
    if (progress < liftAt) return;
    const mouth = {
        x: x + lipX * Math.cos(tilt) - lipY * Math.sin(tilt),
        y: y + lipX * Math.sin(tilt) + lipY * Math.cos(tilt),
    };
    drawDoseStream(ctx, mouth, landingY, PLATE.x - mouth.x, .60, progress,
        PAPRIKA_DUST, true, 1 - coverage);
}

function drawAssemblyScene(ctx, atlas, state, inputs, recipe, controls, progress, twelveMotion, serving, filling) {
    if (drawThirteenPlate(ctx, atlas, state, inputs, recipe, controls, progress, twelveMotion)) return;
    if (serving && state.layout === 'pasta' && state.phase === 'done') {
        drawTablePlate(ctx, atlas, state, inputs, recipe, { cheeseMelt: progress });
        return;
    }
    const animated = PLATE_LAYOUTS[state.layout].finishAction ||
        ['fondant', 'compote', 'khachapuri'].includes(state.layout) || twelveMotion?.release;
    if (serving && state.layout === 'pizza' && state.phase === 'done' && progress < PIZZA_SLICE_EXIT) {
        const slice = progress / PIZZA_SLICE_EXIT;
        drawTablePlate(ctx, atlas, state, inputs, recipe, { pizzaSlice: slice });
        const fit = servingTableFit(state.layout);
        const plate = servingPlateOffset(state.layout);
        ctx.save();
        ctx.translate(PLATE.x + plate.x, PLATE.y + plate.y);
        ctx.scale(fit, fit);
        ctx.translate(-PLATE.x, -PLATE.y);
        drawPizzaKnife(ctx, atlas, slice);
        ctx.restore();
        return;
    }
    if (serving && state.phase === 'done' && (progress >= 1 || !animated)) {
        if (state.layout === 'popcorn_serve') {
            drawTwelvePlate(ctx, atlas, state, inputs, recipe, controls);
            return;
        }
        drawTablePlate(ctx, atlas, state, inputs, recipe);
        return;
    }
    if (drawTwelvePlate(ctx, atlas, state, inputs, recipe, controls, progress, twelveMotion) ||
        drawElevenPlate(ctx, atlas, state, inputs, recipe, controls, progress, twelveMotion, filling) ||
        drawNewYearPlate(ctx, atlas, state, inputs, controls, progress, filling, twelveMotion)) return;
    const { carry, hideCarry } = controls;
    const { layout, placements } = state;
    if (layout === 'cake_tin' && placements[1] && atlas.has('pour.batter.0')) {
        const release = twelveMotion?.release;
        const from = release?.start ? release.point : undefined;
        drawCakePour(ctx, atlas, PLATE_LAYOUTS[layout].homes[1], progress, from);
        return;
    }
    if (layout === 'fondant' || layout === 'latte') {
        const home = hideCarry || controls.hiddenSources?.has(0) ? null : PLATE_LAYOUTS[layout].homes[0];
        drawFondantLattePlate(ctx, atlas, state, inputs[0], controls, home, progress);
        return;
    }
    if (layout === 'sundae_build' || isDessert(layout)) {
        drawDessertStation(ctx, atlas, state, inputs[0], controls);

        return;
    }
    const burger = layout.startsWith('burger_stack_');
    const { homes, tools, layers } = PLATE_LAYOUTS[layout];
    const portions = layers ? layers.map(index => inputs[index]) : inputs;
    if (layout === 'khachapuri' || layout === 'khachapuri_fill') {
        drawBoat(ctx, atlas, state, portions[0], null, progress, twelveMotion?.release);
    } else if (burger || ['pizza_build_', 'rolls_build_'].some(prefix => layout.startsWith(prefix))) {
        drawPopularAssembly(ctx, atlas, PLATE_LAYOUTS[layout], state, portions, null, filling);
    } else if (layout === 'tacos_fill') {
        const stage = state.tacoHeat;
        const crust = tacoCrustSuffix(state.shellHeat ?? 'golden');
        const frames = [null, `tacos.fill.shell${crust}`, `tacos.fill.meat.${stage}${crust}`,
            `tacos.fill.tomato.${stage}${crust}`, `tacos.filled.${stage}${crust}`];
        atlas.draw(ctx, 'world.tacos.board', PLATE.x, PLATE.y);
        const drawTacos = frame => {
            if (frame) atlas.draw(ctx, frame, PLATE.x, PLATE.y + TACO_BOARD_FOOD_BOTTOM);
        };
        const beforePour = filling ? placements.findLastIndex((placement, index) => placement && index !== filling.index) + 1 : 0;
        const topLayer = placements.findLastIndex(Boolean) + 1;
        if (topLayer) drawFillingLayer(ctx, filling, () => drawTacos(frames[beforePour]), () => drawTacos(frames[topLayer]));
    } else if (layout === 'tom_yum_load') {
        drawTomYumLoad(ctx, atlas, state, portions, twelveMotion);
    } else if (layout === 'roast_chicken_arrange') {
        drawRoastForm(ctx, atlas, PLATE.x, PLATE.y + ROAST_FORM_BOTTOM_PX, placements[0], placements[1], filling);
    } else if (layout === 'lasagna_layers') {
        const layer = state.layerOrder.length;
        const drawLayer = index => atlas.draw(ctx, `lasagna.layer.${index}`, PLATE.x, PLATE.y);
        drawFillingLayer(ctx, filling, () => drawLayer(layer - 1), () => drawLayer(layer));
    } else if (layout === 'wedges_seasoning') {
        drawWedgesSeasoning(ctx, atlas, placements[1], progress);
    } else if (layout === 'nuggets_breading') {
        atlas.draw(ctx, `${layout}.${placements[1] ? 'coated' : 'plain'}`, PLATE.x, PLATE.y);
    } else if (layout === 'tiramisu_build') {
        const layer = state.layerOrder.length;
        atlas.draw(ctx, `tiramisu.layer.${layer}`, PLATE.x, PLATE.y + TIRAMISU_HEIGHT / 2);
    } else if (layers) drawTrifleAssembly(ctx, atlas, state, portions, filling);
    else if (layout === 'cake_tin') {
        const contents = placements[1] ? 'batter' : placements[0] ? 'apples' : 'empty';
        atlas.draw(ctx, depthFrame(atlas, `cake_tin.${contents}`), PLATE.x, PLATE.y);
    } else drawTablePlate(ctx, atlas, state, portions, recipe, { preparing: !serving });
    if (state.phase === 'decorating') return;
    if (serving && SERVING_VESSEL_LAYOUTS.has(layout)) return;
    const sidePlates = layout.startsWith('mashed_potatoes_');
    const steak = layout === 'steak' ? 'steak.fried' : null;
    const loadingSoup = layout === 'tom_yum_load';
    if (layout === 'salad') return;
    for (const [index, portion] of portions.entries()) {
        const home = homes[index];
        if (isFillingBowl(layout, index, portion.id) || isServingCondiment(layout, index, portion.id)) continue;
        if (layers && portions.slice(0, index).some((item, slot) => item === portion &&
            homes[slot] === home && !placements[slot])) continue;
        if (loadingSoup && index === 0 && placements[index] && twelveMotion?.release?.index === 0 &&
            twelveMotion.time - twelveMotion.release.at < servingAdditionDuration(layout, index)) continue;
        const detached = placements[index] || carry?.portion === portion.id;
        const restsInVessel = portion.id === steak || portion.id === 'steak.vegetables_fried'
            || loadingSoup && (portion.id === 'shrimp' || portion.id === 'tom_yum.base' && placements[index]);
        const sidePlate = sidePlates && MASH_SIDE_PLATES.has(portion.id) && `serve.source.${portionFrame(portion, recipe)}`;
        const hasSidePlate = sidePlate && atlas.has(sidePlate);
        const needsSupport = serving && usesGenericSupport(layout, portion, atlas, recipe, index);
        const atHome = carry?.x === carry?.origin?.x && carry?.y === carry?.origin?.y;
        const heldAtHome = carry?.portion === portion.id && atHome;
        if (detached && restsInVessel) {
            atlas.draw(ctx, 'serve.shadow', home.x, home.y + SHADOW_Y);
            drawEmptyWorldVessel(ctx, atlas, portion, home);
        }
        let rim;
        if (needsSupport && !placements[index] && !controls.hiddenSources?.has(index)) {
            rim = drawGenericSupport(ctx, atlas, layout, portion, recipe, home, portions.length);
        }
        if (rim && detached && !heldAtHome) rim();
        // Пока палец не сдвинулся, порция в руке не рисуется, поэтому остаётся лежать на месте.
        const staysHome = heldAtHome && (rim || serving && !PORTIONS_IN_VESSELS.has(portion.id) &&
            !SERVING_TOOLS_WITH_VESSEL.has(tools[index]) && !sidePlates);
        if (detached && !staysHome || controls.hiddenSources?.has(index)) continue;
        ctx.save();
        if (burger) drawBurgerSource(ctx, atlas, portion, home, true);
        else if (hasSidePlate) {
            atlas.draw(ctx, sidePlate, home.x, home.y + SIDE_PLATE_BOTTOM_Y);
        } else {
            let shadowY = SHADOW_Y;
            if (portion.id === 'cookie_trifle.poured') shadowY = TRIFLE_GLASS_FOOT_PX;
            if (portion.id === 'pizza.shaped') shadowY = PIZZA_DOUGH_SHADOW_INSET_PX;
            atlas.draw(ctx, 'serve.shadow', home.x, home.y + shadowY);
            drawSource(ctx, atlas, portion, home, tools[index], recipe);
        }
        rim?.();
        ctx.restore();
    }
    if (!carry || hideCarry) return;
    const index = portions.findIndex((item, slot) => item.id === carry.portion && acceptsPortion(state, slot));
    if (isFillingBowl(layout, index, carry.portion) || isServingCondiment(layout, index, carry.portion)) return;
    if (serving && carry.x === carry.origin?.x && carry.y === carry.origin?.y &&
        !PORTIONS_IN_VESSELS.has(carry.portion) && !SERVING_TOOLS_WITH_VESSEL.has(tools[index]) &&
        !sidePlates) return;
    if (burger) {
        drawBurgerSource(ctx, atlas, portions[index], { x: carry.x, y: carry.y - CARRY_LIFT_PX }, false);
        return;
    }
    ctx.save();
    ctx.globalAlpha = controls.onDish?.(carry, layout) ? 0.67 : 0.42;
    const shadowY = carry.portion === 'cookie_trifle.poured' ? TRIFLE_GLASS_FOOT_PX : 5;
    atlas.draw(ctx, 'serve.shadow', carry.x, carry.y + shadowY);
    ctx.restore();
    const lifted = { x: carry.x, y: carry.y - CARRY_LIFT_PX };
    if (loadingSoup || carry.portion === steak || carry.portion === 'steak.vegetables_fried') drawWorldTransfer(ctx, atlas, portions[index], lifted);
    else drawSource(ctx, atlas, portions[index], lifted, tools[index], recipe);
}
