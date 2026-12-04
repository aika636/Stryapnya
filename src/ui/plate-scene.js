import { hitsPlate } from '../core/verbs/assemble.js?v=0.10.0';
import { PLATE, PLATE_LAYOUTS } from '../data/plate-layouts.js?v=0.10.0';
import { drawBreadFilling, drawDishLayers, hasBreadFilling, hasPlatedArt } from './dish-art.js?v=0.10.0';
import { PAL } from './atlas.js?v=0.10.0';
import { drawPortion } from './portions.js?v=0.10.0';

const PLATE_BOTTOM = PLATE.y + 35;
const CARRY_LIFT_PX = 12;
const SOURCE_SCALE = 1.5;
const SHADOW_Y = 11;

function drawSourcePortion(ctx, atlas, portion, point, recipe, scale = SOURCE_SCALE) {
    ctx.save();
    ctx.translate(Math.round(point.x), Math.round(point.y));
    ctx.scale(scale, scale);
    drawPortion(ctx, atlas, portion, 0, 7, recipe);
    ctx.restore();
}

function drawFallback(ctx, atlas, state, portions, recipe, target) {
    const { frame, zones } = PLATE_LAYOUTS[state.layout];
    const plate = frame === PLATE_LAYOUTS.dragon_egg.frame && !atlas.has?.(frame) ? 'serve.plate' : frame;
    atlas.draw(ctx, plate ?? 'serve.bowl', PLATE.x, PLATE_BOTTOM);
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

export function drawPlate(ctx, atlas, state, portions, recipe, { target, preparing = false, ingredients, uneven } = {}) {
    const step = recipe.steps.find(step => step.verb === 'assemble');
    const { layout, placements } = state;
    if (!hasPlatedArt(atlas, step.inputs[0])) {
        drawFallback(ctx, atlas, state, portions, recipe, target);
        return;
    }
    const { frame } = PLATE_LAYOUTS[layout];
    if (frame?.startsWith('serve.plate') || frame === 'serve.bread_board') atlas.draw(ctx, frame, PLATE.x, PLATE_BOTTOM);
    const served = portions.filter((portion, index) => portion && placements[index]);
    drawDishLayers(ctx, atlas, {
        layout, portions, placements, target, preparing, mainId: step.inputs[0],
        ingredients: ingredients ?? served.flatMap(portion => portion.ingredients ?? []),
        uneven: uneven ?? served.flatMap(portion => portion.uneven ?? []),
    });
}

function drawLadle(ctx, atlas, portion, { x, y }) {
    const colors = { 'soup.boiled': PAL.gold, 'beet_soup.boiled': PAL.wine, 'compote.boiled': PAL.tan };
    atlas.draw(ctx, 'serve.ladle', x, y + 11);
    ctx.fillStyle = colors[portion.id];
    ctx.fillRect(x - 18, y + 3, 15, 2);
    ctx.fillRect(x - 16, y + 5, 11, 2);
}

function drawSource(ctx, atlas, portion, point, tool, recipe) {
    const { x, y } = point;
    switch (tool) {
        case 'basket':
            atlas.draw(ctx, 'basket.up', x, y + 19);
            drawSourcePortion(ctx, atlas, portion, { x, y: y + 3 }, recipe, 1);
            return;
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

export function drawAssembly(ctx, atlas, state, portions, recipe, controls) {
    const { carry, targetPortion } = controls;
    const { layout, placements } = state;
    const { homes, tools } = PLATE_LAYOUTS[layout];
    drawPlate(ctx, atlas, state, portions, recipe, { target: targetPortion, preparing: true });
    for (const [index, portion] of portions.entries()) {
        if (placements[index] || carry?.portion === portion.id) continue;
        const home = homes[index];
        atlas.draw(ctx, 'serve.shadow', home.x, home.y + SHADOW_Y);
        drawSource(ctx, atlas, portion, home, tools[index], recipe);
    }
    if (!carry) return;
    const index = portions.findIndex(item => item.id === carry.portion);
    ctx.save();
    ctx.globalAlpha = hitsPlate(carry) ? 0.67 : 0.42;
    atlas.draw(ctx, 'serve.shadow', carry.x, carry.y + 5);
    ctx.restore();
    drawSource(ctx, atlas, portions[index], { x: carry.x, y: carry.y - CARRY_LIFT_PX }, tools[index], recipe);
}
