import { drawLiquidStream, drawRecessedSurface } from './pour-effects.js?v=0.11.0';
import { condimentTransfer, drawServingCondiments, isServingCondiment } from './serving-additions.js?v=0.11.0';
import { drawRoastForm, ROAST_FORM_BOTTOM_PX, ROAST_FORM_WIDTH_PX, roastStage, roastTransferFrame } from './roast-form.js?v=0.11.0';
import { drawThirteenPlate } from './party-thirteen-scene.js?v=0.11.0';
import { isThirteen } from '../data/party-thirteen-art.js?v=0.11.0';
import { drawTwelvePlate, potTransferDuration } from './party-twelve-scene.js?v=0.11.0';
import { drawElevenPlate } from './party-eleven-scene.js?v=0.11.0';
import { drawNewYearPlate } from './new-year-scene.js?v=0.11.0';
import { drawWokPortion, drawWokSource } from './wok.js?v=0.11.0';
import { kitchenHeat, tacoCrustSuffix } from '../data/world-kitchen-art.js?v=0.11.0';
import { drawTomYumPot, drawTomYumSource } from './pot-scene.js?v=0.11.0';
import { drawPanSource, drawToastServingPan } from './pan-scene.js?v=0.11.0';
import { drawBoat, drawBoatSource } from './khachapuri.js?v=0.11.0';
import { drawFillingBlend, drawFillingBowls, drawFillingLayer, fillingPour, highlightAssemblySource, isFillingBowl } from './filling-bowls.js?v=0.11.0';
import { drawToppingTray } from './shake-art.js?v=0.11.0';
import { COMPOTE_POUR_SEC, drawCompoteServing } from './compote-scene.js?v=0.11.0';
import { drawCakeBatterSource, drawCakePour } from './cake-pour.js?v=0.11.0';
import { H, W } from './scene.js?v=0.11.0';
import { acceptsPortion, hitsPlate } from '../core/verbs/assemble.js?v=0.11.0';
import { TOPPED_PORTIONS } from '../data/portion-frames.js?v=0.11.0';
import { drawFondantLattePlate } from './fondant-latte-scene.js?v=0.11.0';
import { isDessert } from '../core/desserts.js?v=0.11.0';
import { drawDessert, drawDessertPalette, drawDessertStation } from './dessert-art.js?v=0.11.0';
import { PLATE, PLATE_LAYOUTS, servingPlateOffset, servingTableFit } from '../data/plate-layouts.js?v=0.11.0';
import { TRANSFER_RECIPES } from '../data/serving-art.js?v=0.11.0';
import { isServingStep } from '../core/recipe.js?v=0.11.0';
import { drawBreadSource, drawDishLayers, drawPastaCheese, drawLemonadeSource, drawSaladCarry, drawSaladSource, drawServedToast, hasPlatedArt, pastaServingFrame, TOAST_PLATE_FOOT_PX } from './dish-art.js?v=0.11.0';
import { drawTrifleGlass, TRIFLE_GLASS_FOOT_PX, TRIFLE_LAYER_BOTTOM, TRIFLE_LAYER_PX } from './trifle-scene.js?v=0.11.0';
import { depthFrame, PAL } from './atlas.js?v=0.11.0';
import { drawPortion, portionFrame } from './portions.js?v=0.11.0';
import { drawBasketBack, drawBasketFood, drawBasketFront } from './fryer-basket.js?v=0.11.0';
import { servingArtwork, withServingSize } from './serving-size.js?v=0.11.0';
import { drawEmptyServingSupport, drawServingSprite, placeServingPreview, servingLayerDraw,
    servingSpriteOnPlate, servingSprites, servingTarget } from './serving-carry.js?v=0.11.0';
import { drawServingSupport, drawVesselShadow } from './serving-support.js?v=0.11.0';

import { drawServingLayer, drawServingLayers, PASTRY_OPENING_SEC, servingAdditionDuration, servingLayers } from './serving-layers.js?v=0.11.0';

import { popularDish, popularOutcome } from '../data/popular-frames.js?v=0.11.0';
import { drawBurgerCarry, drawClassicPlate, drawBurgerSource, drawPopularAssembly, drawPopularPlate } from './popular-art.js?v=0.11.0';

const TIRAMISU_HEIGHT = 56;
import { drawPizzaKnife } from './pizza-slice.js?v=0.11.0';

const PIZZA_SLICE_EXIT = .94;
export const PIZZA_SLICE_SEC = 2.55;
const PLATE_BOTTOM = PLATE.y + 35;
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
const STEAK_GARNISH_TRANSFER = { width: 27, height: 18, bottom: 0 };
const TACO_PREP_SOURCE = { width: 34, height: 23, bottom: 11 };
const SERVING_VESSEL_LAYOUTS = new Set(['toast', 'pasta', 'roast_chicken', 'wedges', 'shashlik']);
const VESSEL_LIFTOFF_PX = 12;
const VESSEL_LIFT_FRACTION = .25;
const VESSEL_TRANSFER_SEC = .32;
export const isOvenTransfer = layout => layout === 'pizza' || layout === 'pirozhki' || layout?.startsWith('cupcakes_');
export const vesselTransferDuration = layout =>
    SERVING_VESSEL_LAYOUTS.has(layout) || isOvenTransfer(layout) ? VESSEL_TRANSFER_SEC : 0;
const PASTA_LIFTOFF_PX = 24;
const PASTA_POT_SCALE = { x: 1.65, y: 1.05 };
const PASTA_IN_POT_Y_PX = -22;
const CHEESE_BOWL_SCALE = .53;
const CHEESE_IN_BOWL_Y_PX = -20;
const TOAST_IN_PAN_Y_PX = -11;
const WEDGES_TRAY_WIDTH_PX = 102;
const WEDGES_TRAY_INSET_PX = 17;
const SKEWER_BOARD_SIZE = { w: 118, h: 31 };
const SKEWER_BOARD_CENTER_Y_PX = 18;
const TOM_YUM_JUG = { width: 43, height: 36, bottom: 11 };
const TOM_YUM_SHRIMP = { width: 15, height: 11, bottom: 4 };
const TOM_YUM_MUSHROOMS = { width: 37, height: 25, bottom: 11 };
const TOM_YUM_LADLE = { x: -12, y: 4, width: 17, height: 7 };
export const SOUP_POUR_SEC = 1.15;
export const DECORATION_CLEAR_SEC = .26;
const DECORATION_CLEAR_SLIDE_PX = 36;
const SOUP_TIP = .66;
const SOUP_LIP = { x: 36, y: -48 };
const SOUP_POUR_START = .28;
const SOUP_POUR_END = .72;
const SOUP_COLORS = { edge: '#ab491d', body: '#d56a24', light: '#ffc16a' };
const LADLE_LIP = { x: -18, y: 1 };
const LADLE_POUR_TILT = .64;
const LADLE_POUR_HEIGHT_PX = 21;
const LADLE_POT_SCALE = .86;
const LADLE_POT_OFFSET = { x: -15, y: 17 };
const LADLE_POT_AFTER_SCOOP = .64;
const GLOW_LADLE_POT_FOOT_Y = { full: -31, scooped: -29 };
const LADLE_REST_OFFSET = { x: -3, y: -11 };
const PIZZA_DEPOSIT = { x: PLATE.x, y: PLATE.y - 5, radiusX: 49, radiusY: 26 };
const PIZZA_CHEESE_DEPOSIT = { ...PIZZA_DEPOSIT, y: PLATE.y - 9, radiusX: 26, radiusY: 19, grain: 1.65 };
const LADLE_WELLS = {
    bowl: { bottom: 1, rise: 13, radiusX: 49, radiusY: 19 },
    moon: { bottom: 1, rise: 21, radiusX: 46, radiusY: 23 },
    glowcap: { bottom: 3, rise: 16, radiusX: 46, radiusY: 18 },
    punch: { bottom: 6, rise: 7, radiusX: 18, radiusY: 7 },
    tomYum: { bottom: 9, rise: 10, radiusX: 34, radiusY: 16 },
    scorched: { bottom: 4, rise: 2, radiusX: 28, radiusY: 10 },
};
const LADLE_SPREAD_FRACTION = .2;
const PORRIDGE_WELL = { floor: -5, surface: -13, floorWidth: 36, width: 52, depth: 20 };
const PORRIDGE_OPENING = { x: PLATE.x, y: PLATE.y - 17, radiusX: 52.4, radiusY: 24.9 };
const PUNCH_MUG_WELL = { x: PLATE.x - 6, floor: PLATE.y + 1, surface: PLATE.y - 9, width: 20, depth: 9 };
const PUNCH_POT_WELL = { x: 0, floor: -30, surface: -36, width: 22.4, depth: 7.6 };
const PUNCH_ART_INSET = .88;
const PUNCH_SERVING_COLORS = {
    pale: { edge: '#78323c', body: '#a23a42', light: '#ec8e6c' },
    golden: { edge: '#88311e', body: '#c34b25', light: '#f99148' },
    overdone: { edge: '#502a33', body: '#803921', light: '#ac6053' },
    burnt: { edge: '#482a23', body: '#8b4526', light: '#b77545' },
};
const LADLE_BROTH = {
    'soup.boiled': ['#b17330', '#da9c48', '#ffe1a0'],
    'beet_soup.boiled': ['#791e26', '#a33637', '#e37a60'],
    'porridge.mixed': ['#d6c6a9', '#eee4cf', '#fff7e6'],
    'moon_porridge.mixed': ['#8d8eb7', '#b7bcdf', '#f0efff'],
    'glowcap_soup.boiled': ['#317d85', '#58c0bf', '#b2fff3'],
};
const TOM_YUM_POT_DIP = { x: -35, y: 17 };
const TOM_YUM_LOAD_STAGES = [null, 'base', 'mushroom', 'raw'];
const TOM_YUM_LOAD_HOVER_PX = 22;
const TOM_YUM_LOAD_APPROACH = .54;

const PUNCH_LADLE_COLORS = { pale: '#AC4149', golden: '#F57232', overdone: '#803921', burnt: '#54252C' };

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


export function drawPlate(ctx, atlas, state, portions, recipe, options) {
    if (drawThirteenPlate(ctx, atlas, state, portions, recipe)) return;
    const layers = servingLayers(atlas, state, portions, recipe);
    if (layers) {
        drawServingLayers(ctx, atlas, layers, state.placements);
        return;
    }
    if (drawTwelvePlate(ctx, atlas, state, portions, recipe)) return;
    const artwork = state.layout === 'salad' ? atlas : servingArtwork(atlas, recipe.id, state.layout);
    const draw = () => drawPlatedPortions(ctx, artwork, state, portions, recipe, options);
    if (artwork.servingLayout) draw();
    else withServingSize(ctx, state.layout, draw);
}

function drawTablePlate(ctx, atlas, state, portions, recipe, options) {
    const { x, y } = servingPlateOffset(state.layout);
    if (!x && !y) return drawPlate(ctx, atlas, state, portions, recipe, options);
    ctx.save();
    ctx.translate(x, y);
    drawPlate(ctx, atlas, state, portions, recipe, options);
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
        drawPopularPlate(ctx, atlas, mainId, PLATE_LAYOUTS[layout], portions, placements, target, ingredients, pizzaSlice);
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
        else if (layout === 'home_bread') {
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
    const colors = { 'soup.boiled': PAL.gold, 'beet_soup.boiled': PAL.wine, 'moon_porridge.mixed': '#B7BCDF', 'porridge.mixed': PAL.cream };
    const glowcapColors = { pale: '#92BCC3', golden: '#79E2D9', overdone: '#649FA3', burnt: '#5D6976' };
    atlas.draw(ctx, 'serve.ladle', x, y + 11);
    const heat = Object.keys(glowcapColors).find(outcome => portion.tags?.includes(outcome)) ?? 'golden';
    const drink = portion.id === 'dragon_punch.poured' ? PUNCH_LADLE_COLORS : glowcapColors;
    ctx.fillStyle = colors[portion.id] ?? drink[heat];
    ctx.fillRect(x - 18, y + 3, 15, 2);
    ctx.fillRect(x - 16, y + 5, 11, 2);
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

function punchHeat(portion) {
    return ['pale', 'overdone', 'burnt'].find(stage =>
        portion.outcome === stage || portion.tags?.includes(stage)) ?? 'golden';
}

function punchSurface(well, amount) {
    const width = .68 + .32 * amount;
    return { x: well.x, y: well.floor + (well.surface - well.floor) * amount,
        radiusX: well.width * width, radiusY: well.depth * (.48 + .52 * amount) };
}

function drawPunchSurface(ctx, well, amount, colors, draw) {
    const surface = punchSurface(well, amount);
    const spread = Math.min(1, amount * 12);
    surface.radiusX *= Math.sqrt(spread);
    surface.radiusY *= Math.sqrt(spread);
    const full = punchSurface(well, 1);
    ctx.save();
    clipServingLiquid(ctx, full);
    drawBrothSurface(ctx, surface, colors, 1);
    clipServingLiquid(ctx, surface);
    ctx.translate(surface.x, surface.y);
    ctx.scale(surface.radiusX / (full.radiusX * PUNCH_ART_INSET), surface.radiusY / (full.radiusY * PUNCH_ART_INSET));
    ctx.translate(-full.x, -full.y);
    // Утопленные добавки постепенно выходят на поверхность вместе с напитком.
    ctx.globalAlpha *= Math.max(0, Math.min(1, (amount - .24) / .56));
    draw();
    ctx.restore();
}

function drawLadlePot(ctx, atlas, home, colors, portioned, portion, fill) {
    ctx.save();
    ctx.translate(home.x + LADLE_POT_OFFSET.x, home.y + LADLE_POT_OFFSET.y);
    ctx.scale(LADLE_POT_SCALE, LADLE_POT_SCALE);
    if (portion.id === 'dragon_punch.poured') {
        const frame = `station.cauldron.${punchHeat(portion)}`;
        if (fill === 0) atlas.draw(ctx, frame, 0, 0);
        else {
            atlas.draw(ctx, 'station.cauldron', 0, 0);
            if (fill < 1) drawPunchSurface(ctx, PUNCH_POT_WELL, 1 - fill, colors,
                () => atlas.draw(ctx, frame, 0, 0));
        }
        ctx.restore();
        return;
    }
    atlas.draw(ctx, depthFrame(atlas, 'station.pot'), 0, 0);
    const remaining = portioned ? LADLE_POT_AFTER_SCOOP : 1;
    const glowStage = ['pale', 'overdone', 'burnt'].find(stage =>
        portion.outcome === stage || portion.tags?.includes(stage)) ?? 'golden';
    const glowFrame = `pot.glowcap_soup.${glowStage}`;
    if (portion.id === 'glowcap_soup.boiled' && atlas.has(glowFrame)) {
        ctx.save();
        ctx.translate(0, portioned ? GLOW_LADLE_POT_FOOT_Y.scooped : GLOW_LADLE_POT_FOOT_Y.full);
        const scale = Math.sqrt(remaining);
        ctx.scale(scale, scale);
        atlas.draw(ctx, glowFrame, 0, 0);
        ctx.restore();
    } else {
        drawBrothSurface(ctx, { x: 0, y: portioned ? -32 : -34, radiusX: 19, radiusY: 7 }, colors, remaining);
    }
    if (atlas.has('depth.station.pot.front')) atlas.draw(ctx, 'depth.station.pot.front', 0, 0);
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
};

const BURNT_PORRIDGE_COLORS = { edge: '#674932', body: '#ac8759', light: '#e1c18d' };
const BURNT_BROTH_COLORS = { edge: '#482a23', body: '#8b4526', light: '#b77545' };
const BURNT_MOON_COLORS = { edge: '#2d2330', body: '#534148', light: '#806468' };
const BURNT_GLOW_COLORS = { edge: '#293544', body: '#364e5d', light: '#61828e' };

function ladleServingProfile(portion) {
    if (portion.id === 'dragon_punch.poured') {
        return { well: LADLE_WELLS.punch, colors: PUNCH_SERVING_COLORS[punchHeat(portion)] };
    }
    const [edge, body, light] = LADLE_BROTH[portion.id];
    const normalWell = LADLE_WELL_BY_PORTION[portion.id] ?? LADLE_WELLS.bowl;
    if (portion.outcome !== 'burnt' && !portion.critical && !portion.tags?.includes('burnt')) {
        return { well: normalWell, colors: { edge, body, light } };
    }
    if (portion.id === 'porridge.mixed') return { well: LADLE_WELLS.scorched, colors: BURNT_PORRIDGE_COLORS };
    if (portion.id === 'moon_porridge.mixed') return { well: normalWell, colors: BURNT_MOON_COLORS };
    if (portion.id === 'glowcap_soup.boiled') return { well: LADLE_WELLS.scorched, colors: BURNT_GLOW_COLORS };
    return { well: LADLE_WELLS.scorched, colors: BURNT_BROTH_COLORS };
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
    const outcome = ['pale', 'overdone', 'burnt'].find(stage =>
        portion.outcome === stage || portion.tags?.includes(`porridge_${stage}`));
    return `serve.porridge.surface.${outcome ?? 'golden'}`;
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
    const textureOverscan = 1.28;
    const width = 2 * surface.radiusX * textureOverscan;
    const height = 2 * surface.radiusY * textureOverscan;
    ctx.globalAlpha *= .88;
    atlas.drawFrameBox(ctx, frame, { x: surface.x - width / 2, y: surface.y - height / 2, w: width, h: height });
    ctx.restore();
}

function drawLadleServing(ctx, atlas, state, inputs, recipe, controls, motion) {
    const { layout, placements } = state;
    const [main] = inputs;
    const [home] = PLATE_LAYOUTS[layout].homes;
    const target = servingTarget(layout, 0);
    const release = motion?.release;
    const portioned = Boolean(placements[0]);
    const clamp = value => Math.max(0, Math.min(1, value));
    const age = portioned && release?.index === 0 ? clamp((motion.time - release.at) / SOUP_POUR_SEC) : 1;
    const fill = portioned ? clamp((age - SOUP_POUR_START) / (SOUP_POUR_END - SOUP_POUR_START)) : 0;
    const pour = portioned && age < 1;
    const surfaceFrame = porridgeSurfaceFrame(main);
    const punch = layout === 'dragon_punch';
    const { well, colors } = ladleServingProfile(main);
    let contact = servingLiquidSurface(target, fill, well);
    if (surfaceFrame) contact = porridgeSurface(fill, well === LADLE_WELLS.scorched);
    if (punch) contact = punchSurface(PUNCH_MUG_WELL, fill);
    const empty = { ...state, placements: placements.map((placement, index) => index ? placement : null) };
    drawTablePlate(ctx, atlas, fill === 1 ? state : empty, inputs, recipe, { target: controls.targetPortion });
    if (fill > 0 && fill < 1) {
        if (surfaceFrame && atlas.has(surfaceFrame)) {
            drawPorridgeSurface(ctx, atlas, surfaceFrame, contact, colors, fill);
        } else if (punch) {
            drawPunchSurface(ctx, PUNCH_MUG_WELL, fill, colors,
                () => drawTablePlate(ctx, atlas, state, inputs, recipe));
        } else drawServingLiquid(ctx, contact, servingLiquidSurface(target, 1, well), colors,
            () => drawTablePlate(ctx, atlas, state, inputs, recipe));
    }

    const carry = controls.carry?.portion === main.id ? controls.carry : null;
    const rest = { x: home.x + LADLE_REST_OFFSET.x, y: home.y + LADLE_REST_OFFSET.y };
    const moved = carry && (carry.x !== carry.origin?.x || carry.y !== carry.origin?.y);
    drawLadlePot(ctx, atlas, home, colors, portioned || moved, main, fill);
    const hand = (point, origin) => ({ x: rest.x + point.x - origin.x, y: rest.y + point.y - origin.y });
    const returning = age >= SOUP_POUR_END;
    const approach = pour ? clamp(returning ? (1 - age) / (1 - SOUP_POUR_END) : age / SOUP_POUR_START) : 0;
    const eased = approach ** 2 * (3 - 2 * approach);
    const tippedLip = {
        x: LADLE_LIP.x * Math.cos(LADLE_POUR_TILT) + LADLE_LIP.y * Math.sin(LADLE_POUR_TILT),
        y: -LADLE_LIP.x * Math.sin(LADLE_POUR_TILT) + LADLE_LIP.y * Math.cos(LADLE_POUR_TILT),
    };
    const tipped = { x: contact.x - tippedLip.x, y: contact.y - tippedLip.y - LADLE_POUR_HEIGHT_PX };
    let start = rest;
    if (carry) start = hand(carry, carry.origin ?? home);
    else if (pour && !returning && release.start) start = hand(release.point, release.start);
    const x = start.x + (tipped.x - start.x) * eased;
    const lift = returning ? 9 * Math.sin(Math.PI * eased) : 0;
    const y = start.y + (tipped.y - start.y) * eased - lift;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-LADLE_POUR_TILT * eased);
    atlas.draw(ctx, 'serve.ladle', 0, 11);
    drawBrothSurface(ctx, { x: -12, y: 2, radiusX: 8, radiusY: 3.8 }, colors, 1 - fill);
    ctx.restore();
    if (fill > 0 && fill < 1) {
        const lip = { x: x + tippedLip.x, y: y + tippedLip.y, arc: true };
        drawLiquidStream(ctx, lip, contact.y, contact.x - lip.x, 1, motion.time, colors, clamp((fill - .78) / .22));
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

function drawTomYumLadle(ctx, atlas, stage, { x, y }) {
    const bowl = TOM_YUM_LADLE;
    atlas.draw(ctx, 'serve.ladle', x, y + SHADOW_Y);
    const height = stage === 'burnt' ? bowl.height * 0.65 : bowl.height;
    atlas.drawFrameBox(ctx, `pot.tom_yum.${stage}`, {
        x: x + bowl.x - bowl.width / 2, y: y + bowl.y - height / 2, w: bowl.width, h: height,
    });
}

function drawWorldTransfer(ctx, atlas, portion, point) {
    const { x, y } = point;
    if (portion.id === 'tom_yum.base') {
        drawTomYumLadle(ctx, atlas, 'base', point);
    } else if (portion.id === 'shrimp') {
        drawSmallSource(ctx, atlas, 'tom_yum.shrimp.transfer', point, TOM_YUM_SHRIMP);
    } else if (portion.id === 'tom_yum.mushroom') {
        drawSmallSource(ctx, atlas, 'tom_yum.mushroom', point, TOM_YUM_MUSHROOMS);
    } else if (portion.id === 'steak.vegetables_fried') {
        drawSmallSource(ctx, atlas, portionFrame(portion), point, STEAK_GARNISH_TRANSFER);
    } else {
        const stage = popularOutcome(portion.id, portion.outcome, portion.tags, portion.critical);
        if (portion.id === 'steak.fried') atlas.draw(ctx, `turn.steak.${stage}`, x, y);
        else drawTomYumSource(ctx, atlas, stage, point);
    }
}

function drawTomYumLoad(ctx, atlas, state, portions, target, motion) {
    const { homes, zones } = PLATE_LAYOUTS[state.layout];
    const count = state.placements.filter(Boolean).length;
    const drop = motion?.release;
    const age = drop?.index > 0 ? (motion.time - drop.at) / servingAdditionDuration(state.layout, drop.index) : 1;
    const falling = age < 1;
    drawTomYumPot(ctx, atlas, TOM_YUM_LOAD_STAGES[count - Number(falling)], PLATE.x, PLATE.y + 21);
    if (target) {
        const index = state.portions.findIndex((id, slot) => id === target && acceptsPortion(state, slot));
        if (zones[index]) drawServingTarget(ctx, state.layout, zones[index]);
    }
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

function tomYumCarryPoint(carry, home, target) {
    const approach = Math.min(1, Math.hypot(carry.x - home.x, carry.y - home.y) /
        Math.hypot(target.x - home.x, target.y - home.y));
    const origin = carry.origin ?? home;
    return {
        x: carry.x + (home.x - origin.x) * (1 - approach) + TOM_YUM_POT_DIP.x * approach,
        y: carry.y + (home.y - origin.y) * (1 - approach) + TOM_YUM_POT_DIP.y * approach,
    };
}

function drawTomYumServing(ctx, atlas, state, inputs, recipe, controls, motion) {
    const { layout, placements } = state;
    const [portion] = inputs;
    const [home] = PLATE_LAYOUTS[layout].homes;
    const target = servingTarget(layout, 0);
    const stage = popularOutcome(portion.id, portion.outcome, portion.tags, portion.critical);
    const release = motion?.release;
    const age = release ? Math.max(0, Math.min(1, (motion.time - release.at) / SOUP_POUR_SEC)) : 1;
    const settled = placements[0] && age >= SOUP_POUR_END;
    const empty = { ...state, placements: [null] };
    const drawBowl = () => drawTablePlate(ctx, atlas, settled ? state : empty, inputs, recipe, { target: controls.targetPortion });
    if (!settled) drawBowl();
    if (!placements[0]) {
        const { carry } = controls;
        const moving = carry && (carry.x !== carry.origin?.x || carry.y !== carry.origin?.y);
        drawTomYumSource(ctx, atlas, stage, moving ? tomYumCarryPoint(carry, home, target) : home, 1, !moving);
        return;
    }
    const returning = age >= SOUP_POUR_END;
    const approach = returning ? (1 - age) / (1 - SOUP_POUR_END) : Math.min(1, age / SOUP_POUR_START);
    const ease = approach * approach * (3 - 2 * approach);
    const fill = Math.max(0, Math.min(1, (age - SOUP_POUR_START) / (SOUP_POUR_END - SOUP_POUR_START)));
    const burnt = stage === 'burnt';
    const well = burnt ? LADLE_WELLS.scorched : LADLE_WELLS.tomYum;
    const colors = burnt ? BURNT_BROTH_COLORS : SOUP_COLORS;
    const contact = servingLiquidSurface(target, fill, well);
    const rim = {
        x: SOUP_LIP.x * Math.cos(SOUP_TIP) - SOUP_LIP.y * Math.sin(SOUP_TIP),
        y: SOUP_LIP.x * Math.sin(SOUP_TIP) + SOUP_LIP.y * Math.cos(SOUP_TIP),
    };
    const tipped = { x: contact.x - rim.x - 6, y: contact.y - rim.y - 17 };
    const start = !returning && release?.start
        ? tomYumCarryPoint({ ...release.point, origin: release.start }, home, target) : home;
    const point = { x: start.x + (tipped.x - start.x) * ease, y: start.y + (tipped.y - start.y) * ease };
    if (fill > 0 && !settled) drawServingLiquid(ctx, contact, servingLiquidSurface(target, 1, well), colors,
        () => drawTablePlate(ctx, atlas, state, inputs, recipe));
    ctx.save();
    ctx.translate(point.x, point.y);
    ctx.rotate(SOUP_TIP * ease);
    drawTomYumSource(ctx, atlas, stage, { x: 0, y: 0 }, 1 - fill, age === 1);
    ctx.restore();
    if (settled) drawBowl();
    if (fill > 0 && fill < 1) {
        const mouth = { x: tipped.x + rim.x, y: tipped.y + rim.y, arc: true };
        drawLiquidStream(ctx, mouth, contact.y, contact.x - mouth.x, 1, motion.time, colors,
            Math.max(0, (fill - .78) / .22));
    }
}

function drawEmptyWorldVessel(ctx, atlas, portion, home) {
    if (portion.id === 'steak.fried' || portion.id === 'steak.vegetables_fried') {
        drawPanSource(ctx, atlas, portion, home, true);
    } else if (portion.id === 'tom_yum.base') drawSmallSource(ctx, atlas, 'tom_yum.base.jug', home, TOM_YUM_JUG);
    else if (portion.id === 'shrimp') drawSmallSource(ctx, atlas, 'tom_yum.shrimp.dish', home, WORLD_SERVING_SOURCE);
}

function drawSource(ctx, atlas, portion, point, tool, recipe) {
    const { x, y } = point;
    if (portion.id === 'tom_yum.boiled') {
        drawTomYumSource(ctx, atlas, popularOutcome(portion.id, portion.outcome, portion.tags, portion.critical), point);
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
            drawSmallSource(ctx, atlas, 'tom_yum.base', point, TOM_YUM_JUG);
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
        atlas.drawFrameBox(ctx, 'shape.shawarma.3', { x: x - 30, y: y - 16, w: 60, h: 32 });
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

function drawTrifleAssembly(ctx, atlas, state, portions, target, filling) {
    const { frame, zones } = PLATE_LAYOUTS[state.layout];
    atlas.draw(ctx, frame, PLATE.x, PLATE.y);
    const lastLayer = state.layerOrder.length - 1;
    for (const [layer, index] of state.layerOrder.entries()) {
        const portion = portions[index];
        let texture = 'biscuit';
        if (portion.id === 'cream.whipped') texture = portion.tags?.includes('lumpy') ? 'runny' : 'cream';
        const drawLayer = () => atlas.draw(ctx, `trifle.layer.${texture}`, PLATE.x, TRIFLE_LAYER_BOTTOM - layer * TRIFLE_LAYER_PX);
        if (layer === lastLayer) drawFillingBlend(ctx, filling, null, drawLayer);
        else drawLayer();
    }
    const front = `${frame}.front`;
    if (atlas.has(front)) atlas.draw(ctx, front, PLATE.x, PLATE.y);
    if (target) {
        const { x, y, radiusX, radiusY } = zones[0];
        ctx.beginPath();
        ctx.ellipse(x, y, radiusX, radiusY, 0, 0, Math.PI * 2);
        ctx.strokeStyle = PAL.cream;
        ctx.stroke();
    }
}

function transferArt(atlas, layout) {
    return {
        ...atlas,
        draw(ctx, frame, ...position) {
            if (frame.startsWith('serve.')) return;
            const transfer = `transfer.${frame}`;
            if (atlas.has(transfer)) atlas.draw(ctx, transfer, ...position);
            else if (frame.startsWith('transfer.') || frame.startsWith('burger.layer.') || layout === 'omelette' && /^plated\.omelette\.tomato(?:\.thick)?$/.test(frame)) {
                atlas.draw(ctx, frame, ...position);
            }
        },
    };
}

export function drawServingTransfer(ctx, atlas, state, inputs, recipe) {
    if (state.layout === 'pirozhki') {
        drawTablePlate(ctx, atlas, state, inputs, recipe, { foodOnly: true, pastryOpening: 0 });
        return;
    }
    drawTablePlate(ctx, transferArt(atlas, state.layout), state, inputs, recipe);
}

export function assemblyServingSprites(atlas, state, inputs, recipe, includePlaced = false) {
    if (state.phase !== 'plating' && !includePlaced) return [];
    const { homes } = PLATE_LAYOUTS[state.layout];
    const placements = state.placements.map((placement, index) => homes[index] ? null : placement);
    const source = { ...state, phase: 'plating', placements };
    const sprites = sourceServingSprites(atlas, source, inputs, recipe);
    return includePlaced ? sprites : sprites.map((sprite, index) => state.placements[index] ? null : sprite);
}

function sourceServingSprites(atlas, state, inputs, recipe) {
    const { layout } = state;
    if (isThirteen(recipe) || layout === 'tom_yum' || SERVING_VESSEL_LAYOUTS.has(layout) || potTransferDuration(layout) || ['compote', 'khachapuri', 'salad'].includes(layout)) return [];
    const layers = servingLayers(atlas, state, inputs, recipe);
    let drawLayers;
    if (layers) {
        drawLayers = index => surface => {
            for (const sprite of layers.sourcePreviews?.[index] ?? layers.sourceDishes?.[index]?.carry ?? layers.portions[index] ?? []) {
                if (sprite && atlas.has(sprite.frame)) drawServingLayer(surface, atlas, sprite);
            }
        };
    } else if (layout === 'wok' && inputs[0]) {
        drawLayers = () => surface => drawWokPortion(surface, atlas, inputs[0], PLATE);
    } else if (recipe.id === 'syrniki') {
        drawLayers = index => index === 0 ? surface => {
            const stage = ['pale', 'overdone', 'burnt'].find(outcome =>
                inputs[0].outcome === outcome || inputs[0].tags?.includes(outcome)) ?? 'golden';
            const frame = `table.syrniki.fried.${stage}`;
            if (atlas.has(frame)) withServingSize(surface, layout, () => atlas.draw(surface, frame, PLATE.x, SYRNIKI_TRANSFER_FOOT));
        } : null;
    } else if (SEPARATE_PLATE_FOOD.has(layout)) {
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
        index => isServingCondiment(layout, index, state.portions[index]));
    if (!layers?.carryLift) return sprites;
    return sprites.map((sprite, index) => sprite && { ...sprite, carryLift: layers.carryLift[index] });
}

function drawServingTarget(ctx, layout, zone) {
    ctx.beginPath();
    withServingSize(ctx, layout, () => ctx.ellipse(zone.x, zone.y, zone.radiusX, zone.radiusY, 0, 0, 2 * Math.PI));
    ctx.strokeStyle = PAL.cream;
    ctx.stroke();
}

export function clearsSourceForDecoration(layout) {
    return layout === 'waffles' || layout === 'milkshake';
}

export function drawAssembly(ctx, atlas, state, inputs, recipe, controls, progress = 1, twelveMotion, serving = false) {
    const { layout } = state;
    if (layout === 'compote' && inputs[0]) {
        const { homes, zones } = PLATE_LAYOUTS[layout];
        const carry = controls.carry?.portion === inputs[0].id ? controls.carry : null;
        if (controls.targetPortion && !state.placements[0]) drawServingTarget(ctx, layout, zones[0]);
        drawCompoteServing(ctx, atlas, inputs[0], homes[0], state.placements[0], carry, twelveMotion?.release, progress);
        return;
    }
    if (serving && layout === 'tom_yum') {
        drawTomYumServing(ctx, atlas, state, inputs, recipe, controls, twelveMotion);
        return;
    }
    const ladlePortion = inputs[0]?.id;
    if (serving && ladleTransferDuration(layout, 0) && (ladlePortion === 'dragon_punch.poured' || LADLE_BROTH[ladlePortion])) {
        const flow = condimentTransfer(state, twelveMotion);
        const soup = flow && flow.landed < 1 ? { ...state,
            placements: state.placements.map((placement, index) => index === flow.release.index ? null : placement),
        } : state;
        drawLadleServing(ctx, atlas, soup, inputs, recipe, controls, twelveMotion);
        drawServingCondiments(ctx, atlas, state, controls, flow, inputs[0]);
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
    const sprites = resting.map((sprite, index) => state.placements[index] ? null : sprite);
    const hiddenSources = new Set(sprites.flatMap((sprite, index) => sprite ? [index] : []));
    const { targetPortion, grabbed } = controls;
    let { carry } = controls;
    if (lifting && isOvenTransfer(layout) && sprites[release.index]) {
        const home = PLATE_LAYOUTS[layout].homes[release.index];
        const target = servingTarget(layout, release.index);
        carry = { ...vesselTapMotion(home, target, transfer, 0), origin: home, portion: state.portions[release.index] };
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
        if (layers?.sourceDishes?.[index] || isServingCondiment(layout, index, state.portions[index]) ||
            !needsSupport(index)) return null;
        return index && isOvenTransfer(layout) ? 'garnish' : layout;
    };
    const clearing = state.phase === 'decorating';
    const clearProgress = clearing && release ? Math.max(0, Math.min(1, (twelveMotion.time - release.at) / DECORATION_CLEAR_SEC)) : 1;
    const sourceExit = clearsSourceForDecoration(layout) && state.phase !== 'plating' ? clearProgress : 0;
    // Пустая посуда уже под блюдом при подлёте порции, поэтому при отпускании порядок слоёв сохраняется.
    if (serving && !SERVING_VESSEL_LAYOUTS.has(layout) && !isThirteen(recipe) && !potTransferDuration(layout)) {
        for (const [index, home] of homes.entries()) {
            const moving = index === carrying && !atOrigin && layout !== 'chebureki';
            if (index < preplaced || !home || !(state.placements[index] || moving && resting[index])) continue;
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
            if (state.placements[index]) drawServingVessel(ctx, atlas, portion, homes[index], zones[index], true, null,
                layers?.portions[index]?.[0]);
        }
    }
    if (layers) {
        for (const [index, dish] of (layers.sourceDishes ?? []).entries()) {
            if (!dish) continue;
            let empty = [];
            if (state.placements[index]) empty = dish.empty;
            else if (index === carrying && !dish.movesWithPortion) empty = dish.whileCarried ?? dish.empty;
            for (const sprite of empty) drawServingLayer(ctx, atlas, sprite);
        }
        drawServingLayers(ctx, atlas, layers, plateState.placements);
        for (const sprite of layers.waiting ?? []) drawServingLayer(ctx, atlas, sprite);
        if (layers.placeSetting && !state.placements[0]) {
            drawServingTarget(ctx, layout, PLATE_LAYOUTS[layout].zones[0]);
        } else if (targetPortion) {
            const index = state.portions.findIndex((id, slot) => id === targetPortion && acceptsPortion(state, slot));
            const zone = PLATE_LAYOUTS[layout].zones[index];
            if (zone && !(layout === 'noodles_serve' && index === 1)) drawServingTarget(ctx, layout, zone);
        }
        for (const [index, dish] of (layers.sourceDishes ?? []).entries()) {
            if (!dish || state.placements[index] || index === carrying) continue;
            for (const sprite of dish.full) drawServingLayer(ctx, atlas, sprite);
        }
    } else {
        const sceneControls = hiddenSources.size ? {
            carry, targetPortion: settledCarry ? null : targetPortion, grabbed, hiddenSources, hideCarry: hiddenSources.has(carrying),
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
    if (layout === 'salad' && inputs[0]) {
        drawSaladAssemblySource(ctx, atlas, inputs[0], homes[0], state.placements[0], carry);
    }
    if (serving && SERVING_VESSEL_LAYOUTS.has(layout)) {
        for (const [index, portion] of inputs.entries()) {
            if (state.placements[index]) continue;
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
    drawServingCondiments(ctx, atlas, state, controls, condimentFlow, inputs[0]);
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
        if (pasta) atlas.draw(ctx, depthFrame(atlas, pastaServingFrame(portion)), point.x, point.y);
        else drawPastaCheese(ctx, atlas, point.x, point.y);
    };
    // У кастрюли ободок маскирует макароны, пока их нижний край физически пересекает стенку.
    drawVesselFill(() => drawVessel(vessel), drawFood, () => drawVessel(vessel + '.front'), pasta ? null : motion, placed);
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

function drawAssemblyScene(ctx, atlas, state, inputs, recipe, controls, progress, twelveMotion, serving, filling) {
    if (drawThirteenPlate(ctx, atlas, state, inputs, recipe, controls, progress, twelveMotion)) return;
    if (serving && state.layout === 'pasta' && state.phase === 'done') {
        drawPlate(ctx, atlas, state, inputs, recipe, { cheeseMelt: progress });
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
    if (serving && state.layout === 'pirozhki' && state.phase === 'done' && twelveMotion?.release) {
        const { release, time } = twelveMotion;
        const transfer = release.start ? 0 : vesselTransferDuration(state.layout);
        const opening = Math.max(0, (time - release.at - transfer) / PASTRY_OPENING_SEC);
        drawTablePlate(ctx, atlas, state, inputs, recipe, { pastryOpening: opening });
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
    const { carry, targetPortion, hideCarry } = controls;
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
        drawBoat(ctx, atlas, state, portions[0], targetPortion, progress, twelveMotion?.release);
    } else if (burger || ['pizza_build_', 'rolls_build_'].some(prefix => layout.startsWith(prefix))) {
        drawPopularAssembly(ctx, atlas, PLATE_LAYOUTS[layout], state, portions, targetPortion, filling);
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
        drawTomYumLoad(ctx, atlas, state, portions, targetPortion, twelveMotion);
    } else if (layout === 'roast_chicken_arrange') {
        drawRoastForm(ctx, atlas, PLATE.x, PLATE.y + ROAST_FORM_BOTTOM_PX, placements[0], placements[1], filling);
    } else if (layout === 'lasagna_layers') {
        const layer = state.layerOrder.length;
        const drawLayer = index => atlas.draw(ctx, `lasagna.layer.${index}`, PLATE.x, PLATE.y);
        drawFillingLayer(ctx, filling, () => drawLayer(layer - 1), () => drawLayer(layer));
    } else if (layout === 'wedges_seasoning' || layout === 'nuggets_breading') {
        atlas.draw(ctx, `${layout}.${placements[1] ? 'coated' : 'plain'}`, PLATE.x, PLATE.y);
    } else if (layout === 'tiramisu_build') {
        const layer = state.layerOrder.length;
        atlas.draw(ctx, `tiramisu.layer.${layer}`, PLATE.x, PLATE.y + TIRAMISU_HEIGHT / 2);
    } else if (layers) drawTrifleAssembly(ctx, atlas, state, portions, targetPortion, filling);
    else if (layout === 'cake_tin') {
        const contents = placements[1] ? 'batter' : placements[0] ? 'apples' : 'empty';
        atlas.draw(ctx, depthFrame(atlas, `cake_tin.${contents}`), PLATE.x, PLATE.y);
        if (targetPortion) {
            const { x, y, radiusX, radiusY } = PLATE_LAYOUTS[layout].zones[placements.indexOf(null)];
            ctx.beginPath();
            ctx.ellipse(x, y, radiusX, radiusY, 0, 0, Math.PI * 2);
            ctx.strokeStyle = PAL.cream;
            ctx.stroke();
        }
    } else drawTablePlate(ctx, atlas, state, portions, recipe, { target: targetPortion, preparing: !serving });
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
        const detached = placements[index] || carry?.portion === portion.id;
        const restsInVessel = portion.id === steak || portion.id === 'steak.vegetables_fried'
            || loadingSoup && (portion.id === 'tom_yum.base' || portion.id === 'shrimp');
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
        if (detached && !(heldAtHome && rim) || controls.hiddenSources?.has(index)) continue;
        ctx.save();
        if (burger) drawBurgerSource(ctx, atlas, portion, home, true);
        else if (hasSidePlate) {
            atlas.draw(ctx, sidePlate, home.x, home.y + SIDE_PLATE_BOTTOM_Y);
        } else {
            const shadowY = portion.id === 'cookie_trifle.poured' ? TRIFLE_GLASS_FOOT_PX : SHADOW_Y;
            atlas.draw(ctx, 'serve.shadow', home.x, home.y + shadowY);
            if (layout === 'tacos_fill' && acceptsPortion(state, index)) highlightAssemblySource(ctx, home, TACO_PREP_SOURCE.width);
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
        drawBurgerCarry(ctx, atlas, state, portions, index, carry, homes[index], CARRY_LIFT_PX);
        return;
    }
    ctx.save();
    ctx.globalAlpha = hitsPlate(carry, layout) ? 0.67 : 0.42;
    const shadowY = carry.portion === 'cookie_trifle.poured' ? TRIFLE_GLASS_FOOT_PX : 5;
    atlas.draw(ctx, 'serve.shadow', carry.x, carry.y + shadowY);
    ctx.restore();
    const lifted = { x: carry.x, y: carry.y - CARRY_LIFT_PX };
    if (loadingSoup || carry.portion === steak || carry.portion === 'steak.vegetables_fried') drawWorldTransfer(ctx, atlas, portions[index], lifted);
    else drawSource(ctx, atlas, portions[index], lifted, tools[index], recipe);
}
