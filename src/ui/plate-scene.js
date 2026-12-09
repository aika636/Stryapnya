import { acceptsPortion, hitsPlate } from '../core/verbs/assemble.js?v=0.11.0';
import { TOPPED_PORTIONS } from '../data/portion-frames.js?v=0.11.0';
import { PLATE, PLATE_LAYOUTS } from '../data/plate-layouts.js?v=0.11.0';
import { isServingStep } from '../core/recipe.js?v=0.11.0';
import { drawBreadFilling, drawDishLayers, hasBreadFilling, hasPlatedArt } from './dish-art.js?v=0.11.0';
import { depthFrame, PAL } from './atlas.js?v=0.11.0';
import { drawPortion, portionFrame } from './portions.js?v=0.11.0';
import { drawBasketBack, drawBasketFood, drawBasketFront } from './fryer-basket.js?v=0.11.0';

import { popularDish } from '../data/popular-frames.js?v=0.11.0';
import { drawPopularAssembly, drawPopularPlate } from './popular-art.js?v=0.11.0';

const TRIFLE_LAYER_BOTTOM = PLATE.y + 20;
const TRIFLE_LAYER_PX = 10;
const PLATE_BOTTOM = PLATE.y + 35;
const CARRY_LIFT_PX = 12;
const SOURCE_SCALE = 1.5;
const SHADOW_Y = 11;
const TABLE_GARNISH = {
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
    const colors = { 'soup.boiled': PAL.gold, 'beet_soup.boiled': PAL.wine, 'compote.boiled': PAL.tan, 'moon_porridge.mixed': '#B7BCDF', 'porridge.mixed': PAL.cream };
    const glowcapColors = { pale: '#92BCC3', golden: '#79E2D9', overdone: '#649FA3', burnt: '#5D6976' };
    atlas.draw(ctx, 'serve.ladle', x, y + 11);
    const heat = Object.keys(glowcapColors).find(outcome => portion.tags?.includes(outcome)) ?? 'golden';
    const drink = portion.id === 'dragon_punch.poured' ? PUNCH_LADLE_COLORS : glowcapColors;
    ctx.fillStyle = colors[portion.id] ?? drink[heat];
    ctx.fillRect(x - 18, y + 3, 15, 2);
    ctx.fillRect(x - 16, y + 5, 11, 2);
}

function drawSource(ctx, atlas, portion, point, tool, recipe) {
    const { x, y } = point;
    if (tool === 'basket') {
        const basketY = y + 19;
        const [, state] = portionFrame(portion, recipe).split('.');
        drawBasketBack(ctx, atlas, x, basketY);
        drawBasketFood(ctx, atlas, state, x, basketY);
        drawBasketFront(ctx, atlas, x, basketY);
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
            if (atlas.has?.('cut.tomato.fan')) {
                atlas.draw(ctx, 'cut.tomato.fan', x, y);
                return;
            }
            break;
        case 'bread':
            if (hasBreadFilling(portion) && hasPlatedArt(atlas)) {
                drawBreadFilling(ctx, atlas, portion, x, y);
                return;
            }
            break;
        case 'salad':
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

export function drawAssembly(ctx, atlas, state, inputs, recipe, controls) {
    const { carry, targetPortion } = controls;
    const { layout, placements } = state;
    const { homes, tools, layers } = PLATE_LAYOUTS[layout];
    const portions = layers ? layers.map(index => inputs[index]) : inputs;
    if (['pizza_build_', 'burger_stack_', 'rolls_build_'].some(prefix => layout.startsWith(prefix))) {
        drawPopularAssembly(ctx, atlas, PLATE_LAYOUTS[layout], state, portions, targetPortion);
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
    for (const [index, portion] of portions.entries()) {
        if (placements[index] || carry?.portion === portion.id || layers && !acceptsPortion(state, index)) continue;
        const home = homes[index];
        ctx.save();
        if (!acceptsPortion(state, index)) ctx.globalAlpha *= 0.5;
        atlas.draw(ctx, 'serve.shadow', home.x, home.y + SHADOW_Y);
        drawSource(ctx, atlas, portion, home, tools[index], recipe);
        ctx.restore();
    }
    if (!carry) return;
    const index = portions.findIndex((item, slot) => item.id === carry.portion && acceptsPortion(state, slot));
    ctx.save();
    ctx.globalAlpha = hitsPlate(carry) ? 0.67 : 0.42;
    atlas.draw(ctx, 'serve.shadow', carry.x, carry.y + 5);
    ctx.restore();
    drawSource(ctx, atlas, portions[index], { x: carry.x, y: carry.y - CARRY_LIFT_PX }, tools[index], recipe);
}
