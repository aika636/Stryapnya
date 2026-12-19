import { drawWokSource } from './wok.js?v=0.11.0';
import { kitchenHeat, tacoCrustSuffix } from '../data/world-kitchen-art.js?v=0.11.0';
import { drawTomYumPot, drawTomYumSource } from './pot-scene.js?v=0.11.0';
import { drawPanSource } from './pan-scene.js?v=0.11.0';
import { drawBoat, drawBoatSource } from './khachapuri.js?v=0.11.0';
import { drawToppingTray } from './shake-art.js?v=0.11.0';
import { compoteLadlePoint, drawCompoteLadle, drawCompotePour } from './compote-scene.js?v=0.11.0';
import { drawCakeBatterSource, drawCakePour } from './cake-pour.js?v=0.11.0';
import { acceptsPortion, hitsPlate } from '../core/verbs/assemble.js?v=0.11.0';
import { TOPPED_PORTIONS } from '../data/portion-frames.js?v=0.11.0';
import { drawFondantLattePlate } from './fondant-latte-scene.js?v=0.11.0';
import { isDessert } from '../core/desserts.js?v=0.11.0';
import { drawDessert, drawDessertStation } from './dessert-art.js?v=0.11.0';
import { PLATE, PLATE_LAYOUTS } from '../data/plate-layouts.js?v=0.11.0';
import { isServingStep } from '../core/recipe.js?v=0.11.0';
import { drawBreadSource, drawDishLayers, drawLemonadeSource, drawSaladSource, hasPlatedArt } from './dish-art.js?v=0.11.0';
import { drawTrifleGlass, TRIFLE_GLASS_FOOT_PX } from './trifle-scene.js?v=0.11.0';
import { depthFrame, PAL } from './atlas.js?v=0.11.0';
import { drawPortion, portionFrame } from './portions.js?v=0.11.0';
import { drawBasketBack, drawBasketFood, drawBasketFront } from './fryer-basket.js?v=0.11.0';

import { popularDish, popularOutcome } from '../data/popular-frames.js?v=0.11.0';
import { drawBurgerCarry, drawClassicPlate, drawBurgerSource, drawPopularAssembly, drawPopularPlate } from './popular-art.js?v=0.11.0';

const TIRAMISU_HEIGHT = 56;
const TRIFLE_LAYER_BOTTOM = PLATE.y + 20;
const TRIFLE_LAYER_PX = 10;
const PLATE_BOTTOM = PLATE.y + 35;
const CARRY_LIFT_PX = 12;
const FRIED_EGGS = ['fried_egg.fried', 'dragon_egg.fried'];
const TOMATO_CENTER_Y = 7;
const SOURCE_SCALE = 1.5;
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
const WORLD_SERVING_VESSELS = { steak: 'steak.fried', tom_yum: 'tom_yum.boiled', roast_chicken: 'roast_chicken.baked' };
const TOM_YUM_JUG = { width: 43, height: 36, bottom: 11 };
const TOM_YUM_SHRIMP = { width: 15, height: 11, bottom: 4 };
const TOM_YUM_MUSHROOMS = { width: 37, height: 25, bottom: 11 };
const TOM_YUM_LADLE = { x: -12, y: 4, width: 17, height: 7 };
const ROAST_FORM_BOTTOM = 18;

const PUNCH_LADLE_COLORS = { pale: '#AC4149', golden: '#F57232', overdone: '#803921', burnt: '#54252C' };

function drawSourcePortion(ctx, atlas, portion, point, recipe, scale = SOURCE_SCALE) {
    ctx.save();
    ctx.translate(Math.round(point.x), Math.round(point.y));
    ctx.scale(scale, scale);
    drawPortion(ctx, atlas, portion, 0, 7, recipe);
    ctx.restore();
}

function plateFrame(atlas, frame) {
    return frame?.startsWith('serve.plate.') && !atlas.has?.(frame) ? 'serve.plate' : frame;
}

function drawFallback(ctx, atlas, state, portions, recipe, target) {
    const { frame, zones } = PLATE_LAYOUTS[state.layout];
    atlas.draw(ctx, plateFrame(atlas, frame) ?? 'serve.bowl', PLATE.x, PLATE_BOTTOM);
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

export function drawPlate(ctx, atlas, state, portions, recipe, { target, preparing = false, ingredients, uneven, glowTime, animateSurface } = {}) {
    const { layout, placements } = state;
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
        drawClassicPlate(ctx, atlas, state, portions[0], preparing, target);
        return;
    }
    if (popularDish(mainId)) {
        drawPopularPlate(ctx, atlas, mainId, PLATE_LAYOUTS[layout], portions, placements, target, ingredients);
        return;
    }
    if (!hasPlatedArt(atlas, mainId)) {
        drawFallback(ctx, atlas, state, portions, recipe, target);
        return;
    }
    const { frame } = PLATE_LAYOUTS[layout];
    const wholePlate = (mainId === 'charlotte.baked' || TOPPED_PORTIONS[mainId]) && placements[0] && portions[0];
    if (!wholePlate && (frame?.startsWith('serve.plate') || frame === 'serve.bread_board')) {
        atlas.draw(ctx, plateFrame(atlas, frame), PLATE.x, PLATE_BOTTOM);
    }
    const served = portions.filter((portion, index) => portion && placements[index]);
    drawDishLayers(ctx, atlas, {
        layout, portions, placements, target, preparing, mainId, glowTime, animateSurface,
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
        else if (portion.id === 'roast_chicken.baked') atlas.draw(ctx, `roast_chicken.transfer.${stage}`, x, y);
        else drawTomYumLadle(ctx, atlas, stage, point);
    }
}

function drawEmptyWorldVessel(ctx, atlas, portion, home) {
    if (portion.id === 'steak.fried' || portion.id === 'steak.vegetables_fried') {
        drawPanSource(ctx, atlas, portion, home, true);
    } else if (portion.id === 'tom_yum.boiled') drawTomYumSource(ctx, atlas, null, home);
    else if (portion.id === 'tom_yum.base') drawSmallSource(ctx, atlas, 'tom_yum.base.jug', home, TOM_YUM_JUG);
    else if (portion.id === 'shrimp') drawSmallSource(ctx, atlas, 'tom_yum.shrimp.dish', home, WORLD_SERVING_SOURCE);
    else drawSmallSource(ctx, atlas, 'roast_chicken.arrange.empty', home, WORLD_SERVING_SOURCE);
}

function drawSource(ctx, atlas, portion, point, tool, recipe) {
    const { x, y } = point;
    if (portion.id === 'tom_yum.boiled') {
        drawTomYumSource(ctx, atlas, popularOutcome(portion.id, portion.outcome, portion.tags, portion.critical), point);
        return;
    }
    if (portion.id === 'tacos.filled' || portion.id === 'roast_chicken.baked') {
        const crust = portion.id === 'tacos.filled' ? tacoCrustSuffix(kitchenHeat(portion.tags, 'taco_shells_')) : '';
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
        const frame = portionFrame(portion, recipe);
        let source = frame;
        if (portion.id === 'tacos.fried') source = frame.replace('turn.tacos.', 'tacos.bowl.');
        else if (portion.id === 'tomato' || portion.id === 'lettuce') source = `shelf.${portion.id}`;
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
    if (portion.id === 'compote.boiled') {
        drawCompoteLadle(ctx, atlas, portion, compoteLadlePoint(point));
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

function drawTrifleAssembly(ctx, atlas, state, portions, target) {
    const { frame, zones } = PLATE_LAYOUTS[state.layout];
    atlas.draw(ctx, frame, PLATE.x, PLATE.y);
    for (const [layer, index] of state.layerOrder.entries()) {
        const portion = portions[index];
        let texture = 'biscuit';
        if (portion.id === 'cream.whipped') texture = portion.tags?.includes('lumpy') ? 'runny' : 'cream';
        atlas.draw(ctx, `trifle.layer.${texture}`, PLATE.x, TRIFLE_LAYER_BOTTOM - layer * TRIFLE_LAYER_PX);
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

export function drawAssembly(ctx, atlas, state, inputs, recipe, controls, progress = 1) {
    const { carry, targetPortion } = controls;
    const { layout, placements } = state;
    if (layout === 'compote' && progress < 1 && placements[0] && !inputs[0].critical) {
        drawCompotePour(ctx, atlas, inputs[0], placements[0], progress);
        return;
    }
    if (layout === 'cake_tin' && progress < 1 && placements[1] && atlas.has('pour.batter.0')) {
        drawCakePour(ctx, atlas, placements[1], progress);
        return;
    }
    if (layout === 'fondant' || layout === 'latte') {
        drawFondantLattePlate(ctx, atlas, state, inputs[0], controls, PLATE_LAYOUTS[layout].homes[0], progress);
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
        drawBoat(ctx, atlas, state, portions[0], targetPortion, progress);
    } else if (burger || ['pizza_build_', 'rolls_build_'].some(prefix => layout.startsWith(prefix))) {
        drawPopularAssembly(ctx, atlas, PLATE_LAYOUTS[layout], state, portions, targetPortion);
    } else if (layout === 'tacos_fill') {
        const stage = state.tacoHeat;
        const crust = tacoCrustSuffix(state.shellHeat ?? 'golden');
        let frame = null;
        if (placements[3]) frame = `tacos.filled.${stage}${crust}`;
        else if (placements[2]) frame = `tacos.fill.tomato.${stage}${crust}`;
        else if (placements[1]) frame = `tacos.fill.meat.${stage}${crust}`;
        else if (placements[0]) frame = `tacos.fill.shell${crust}`;
        atlas.draw(ctx, 'world.tacos.board', PLATE.x, PLATE.y);
        if (frame) atlas.draw(ctx, frame, PLATE.x, PLATE.y + TACO_BOARD_FOOD_BOTTOM);
    } else if (layout === 'tom_yum_load') {
        const stages = [null, 'base', 'mushroom', 'raw'];
        const stage = stages[placements.filter(Boolean).length];
        drawTomYumPot(ctx, atlas, stage, PLATE.x, PLATE.y + 21);
    } else if (layout === 'roast_chicken_arrange') {
        let frame = 'roast_chicken.arrange.empty';
        if (placements[1]) frame = 'oven.roast_chicken.raw';
        else if (placements[0]) frame = 'roast_chicken.arrange.chicken';
        atlas.draw(ctx, frame, PLATE.x, PLATE.y + ROAST_FORM_BOTTOM);
    } else if (layout === 'lasagna_layers') {
        atlas.draw(ctx, `lasagna.layer.${state.layerOrder.length}`, PLATE.x, PLATE.y);
    } else if (layout === 'wedges_seasoning' || layout === 'nuggets_breading') {
        atlas.draw(ctx, `${layout}.${placements[1] ? 'coated' : 'plain'}`, PLATE.x, PLATE.y);
    } else if (layout === 'tiramisu_build') {
        const layer = state.layerOrder.length;
        atlas.draw(ctx, `tiramisu.layer.${layer}`, PLATE.x, PLATE.y + TIRAMISU_HEIGHT / 2);
    } else if (layers) drawTrifleAssembly(ctx, atlas, state, portions, targetPortion);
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
    } else drawPlate(ctx, atlas, state, portions, recipe, { target: targetPortion, preparing: true });
    if (state.phase === 'decorating') {
        drawToppingTray(ctx, atlas, state.decorations, carry);
        return;
    }
    const sidePlates = layout.startsWith('mashed_potatoes_');
    const worldVessel = WORLD_SERVING_VESSELS[layout];
    const loadingSoup = layout === 'tom_yum_load';
    for (const [index, portion] of portions.entries()) {
        const home = homes[index];
        const detached = placements[index] || carry?.portion === portion.id;
        const restsInVessel = portion.id === worldVessel || portion.id === 'steak.vegetables_fried'
            || loadingSoup && (portion.id === 'tom_yum.base' || portion.id === 'shrimp');
        if (detached && restsInVessel) {
            atlas.draw(ctx, 'serve.shadow', home.x, home.y + SHADOW_Y);
            drawEmptyWorldVessel(ctx, atlas, portion, home);
        }
        if (detached || layers && !acceptsPortion(state, index)) continue;
        ctx.save();
        if (!acceptsPortion(state, index)) ctx.globalAlpha *= 0.5;
        const sidePlate = sidePlates && MASH_SIDE_PLATES.has(portion.id) && `serve.source.${portionFrame(portion, recipe)}`;
        if (burger) drawBurgerSource(ctx, atlas, portion, home, true);
        else if (sidePlate && atlas.has(sidePlate)) {
            atlas.draw(ctx, sidePlate, home.x, home.y + SIDE_PLATE_BOTTOM_Y);
        } else {
            const shadowY = portion.id === 'cookie_trifle.poured' ? TRIFLE_GLASS_FOOT_PX : SHADOW_Y;
            atlas.draw(ctx, 'serve.shadow', home.x, home.y + shadowY);
            drawSource(ctx, atlas, portion, home, tools[index], recipe);
        }
        ctx.restore();
    }
    if (!carry) return;
    const index = portions.findIndex((item, slot) => item.id === carry.portion && acceptsPortion(state, slot));
    if (burger) {
        drawBurgerCarry(ctx, atlas, state, portions, index, carry, homes[index], CARRY_LIFT_PX);
        return;
    }
    ctx.save();
    ctx.globalAlpha = hitsPlate(carry) ? 0.67 : 0.42;
    const shadowY = carry.portion === 'cookie_trifle.poured' ? TRIFLE_GLASS_FOOT_PX : 5;
    atlas.draw(ctx, 'serve.shadow', carry.x, carry.y + shadowY);
    ctx.restore();
    const lifted = { x: carry.x, y: carry.y - CARRY_LIFT_PX };
    if (loadingSoup || carry.portion === worldVessel || carry.portion === 'steak.vegetables_fried') drawWorldTransfer(ctx, atlas, portions[index], lifted);
    else drawSource(ctx, atlas, portions[index], lifted, tools[index], recipe);
}
