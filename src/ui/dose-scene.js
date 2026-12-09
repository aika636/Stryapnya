import { BALANCE } from '../core/balance.js?v=0.11.0';
import { depthFrame, PAL } from './atlas.js?v=0.11.0';
import { doseMaterial, drawDoseSource } from './dose-source.js?v=0.11.0';
import { drawDoseStream, drawPourImpact } from './pour-effects.js?v=0.11.0';
import { drawGlassLayer, drawGlassLiquid, drawGlassRim, drawGlassSlice } from './pour-glass.js?v=0.11.0';
import { snapToScenePixel } from './scene-canvas.js?v=0.11.0';

const rules = BALANCE.dose;
const POT = { frame: 'station.pot', x: 96, y: 187, centerX: 96, emptyY: 163, rise: 6, radiusX: 18, radiusY: 7 };
const PAN = { frame: 'turn.pan', x: 102, y: 192, centerX: 90, emptyY: 177, rise: 5, radiusX: 28, radiusY: 10 };
const GLASS = { frame: 'dose.glass', x: 113, y: 198, centerX: 113, emptyY: 187, rise: 28,
    radiusX: 15, radiusY: 3, markX: 142, scale: 0.69 };
const SYRUP_GLASS = { ...GLASS, emptyY: 159, rise: 6 };
const TRIFLE = { x: 118, y: 170, surfaceY: 165, overflowY: 148, markX: 147 };
const TRIFLE_MARK_PX = 12;
const SALAD_BOWL = { x: 111, y: 170, surfaceY: 163, markX: 154 };
const RICE_BOWL = { ...POT, frame: 'dose.rice_bowl', x: 108, y: 198, centerX: 108, emptyY: 178, rise: 6 };
const PANCAKE_PLATE = { x: 113, y: 176, surfaceY: 147, markX: 155 };
const TOPPING_MARK = 12;
const FIRST_MUG = { frame: 'dose.mug', x: 96, y: 195, centerX: 91, emptyY: 172, rise: 6, radiusX: 12, radiusY: 4 };
const SECOND_MUG = { ...FIRST_MUG, x: 146, centerX: 141 };
const MAX_VISIBLE_LEVEL = 1.22;
const SURFACE_PIXEL = 0.5;
const WATER_COLORS = { surface: '#B3DDD5', light: '#E7F5E4', body: 'rgba(125,194,197,.64)', shade: '#8AC0C1' };
const SYRUP_COLORS = { surface: '#F3DA8D', light: '#FFF5CB', body: 'rgba(213,175,84,.63)', shade: '#CAAA61' };
const PUNCH_COLORS = {
    pale: { body: '#A23A42', light: '#EC8E6C', edge: '#78323C' },
    golden: { body: '#B84934', light: '#F19B64', edge: '#8C342C' },
    overdone: { body: '#743238', light: '#AC6053', edge: '#502A33' },
    burnt: { body: '#52303B', light: '#905545', edge: '#38242E' },
};
const GRAIN_FLECKS = [[-4, 1], [-3, -1], [-1, 0], [1, -2], [3, 0], [5, 1], [1, 2]];
const MASH_BOWL = { x: 110, bottom: 192, impactY: 155, markX: 153 };
const PASTRY_DOSE = { x: 111, y: 170, markX: 166, cupOffsets: [-26, 0, 26], cakeTopY: 168,
    cupY: 178, ringY: 158, moldWidth: 24, moldHeight: 19, spiralWidth: 22, spiralHeight: 22 };
const CUP_FILL_RADIUS = { x: 8, y: 2.5 };
const cupFillY = (baseY, amount) => baseY - 8 - 4 * amount;

const MOON_POT = 'dose.moon_pot';
const MOON_MILK = 'depth.dose.moon_milk';

function drawSurface(ctx, centerX, levelY, radiusX, radiusY, body, light, edge) {
    for (let offset = -radiusY; offset <= radiusY; offset++) {
        const halfWidth = Math.round(radiusX * Math.sqrt(1 - (offset / (radiusY + 1)) ** 2));
        ctx.fillStyle = offset === radiusY ? edge : body;
        ctx.fillRect(centerX - halfWidth, levelY + offset, 2 * halfWidth, 1);
    }
    ctx.fillStyle = light;
    ctx.fillRect(snapToScenePixel(centerX - radiusX / 2), levelY - 2, Math.floor(radiusX / 2), 1);
}

function drawRecessedSurface(ctx, x, y, radiusX, radiusY, colors) {
    ctx.fillStyle = colors.body;
    for (let offset = -radiusY; offset < radiusY; offset += SURFACE_PIXEL) {
        const depth = (offset + SURFACE_PIXEL / 2) / radiusY;
        const halfWidth = snapToScenePixel(radiusX * Math.sqrt(1 - depth ** 2));
        ctx.fillRect(x - halfWidth, y + offset, 2 * halfWidth, SURFACE_PIXEL);
        if (depth > 0) continue;
        const contact = depth < -0.8 ? 2 * halfWidth : SURFACE_PIXEL;
        ctx.fillStyle = colors.edge;
        ctx.fillRect(x - halfWidth, y + offset, contact, SURFACE_PIXEL);
        ctx.fillRect(x + halfWidth - contact, y + offset, contact, SURFACE_PIXEL);
        ctx.fillStyle = colors.body;
    }
    ctx.fillStyle = colors.light;
    ctx.fillRect(snapToScenePixel(x - radiusX * 0.56), y - 1.5, snapToScenePixel(radiusX * 0.38), SURFACE_PIXEL);
    ctx.fillRect(snapToScenePixel(x + radiusX * 0.33), y - SURFACE_PIXEL, 1.5, SURFACE_PIXEL);
}

function drawGrainPile(ctx, x, y, amount, colors, active) {
    const width = Math.min(7, Math.floor(2 + amount * 4));
    const height = Math.min(4, Math.floor(1 + amount * 3));
    drawSurface(ctx, x, y, width, 2, colors.body, colors.light, colors.edge);
    for (let row = 1; row <= height; row++) {
        const half = Math.max(1, width - row * 1.5);
        ctx.fillStyle = row === height && active ? colors.edge : colors.body;
        ctx.fillRect(x - half, y - row, half * 2, 1);
    }
    ctx.fillStyle = colors.light;
    for (const [dx, dy] of GRAIN_FLECKS) {
        if (Math.abs(dx) <= width && dy > -height) ctx.fillRect(x + dx, y + dy, 0.5, 0.5);
    }
    return y - height;
}

function drawContents(ctx, atlas, state, vessel, colors) {
    const { centerX, emptyY, rise, radiusX, radiusY } = vessel;
    const targetY = emptyY - rise;
    const levelY = Math.round(emptyY - rise * Math.min(state.amount, MAX_VISIBLE_LEVEL));
    const glass = state.vessel === 'glass';
    const layeredGlass = glass && atlas.has('pour.glass.back');
    const recessed = vessel === PAN || vessel === RICE_BOWL || state.vessel === 'mug';
    const atRest = state.source === 'semolina' ? targetY + 1 : levelY;
    const impactX = centerX - 2;
    let impactY = atRest;
    if (!recessed && state.amount >= rules.overFrom) {
        drawSurface(ctx, centerX, vessel.y - 1, 29, 4, colors.body, colors.light, colors.edge);
    }
    if (layeredGlass) drawGlassLayer(ctx, atlas, vessel, 'back');
    else {
        const frame = state.rice && atlas.has(MOON_POT) ? MOON_POT : depthFrame(atlas, vessel.frame);
        atlas.draw(ctx, frame, vessel.x, vessel.y);
    }

    if (glass) {
        const syrup = state.source === 'syrup' && state.amount > 0;
        if (state.amount > 0 || state.source === 'syrup') {
            drawGlassLiquid(ctx, vessel, levelY, syrup ? SYRUP_COLORS : WATER_COLORS);
        }
        drawGlassSlice(ctx, atlas, vessel, levelY);
    } else {
        const spread = Math.min(1, 0.46 + state.amount / 1.6);
        const width = Math.round(radiusX * spread);
        const height = Math.max(2, Math.round(radiusY * spread));
        if (state.source === 'semolina') {
            drawSurface(ctx, centerX, atRest, radiusX, radiusY, '#F5E7CB', PAL.white, '#C7B79E');
        }
        if (state.amount > 0 && colors.grains) {
            impactY = drawGrainPile(ctx, impactX, atRest, state.amount, colors, state.flow > 0);
        } else if (state.amount > 0 && state.rice && atlas.has(MOON_MILK)) {
            atlas.drawFrameBox(ctx, MOON_MILK,
                { x: centerX - width, y: levelY - height, w: 2 * width, h: 2 * height });
        } else if (state.amount > 0) {
            if (recessed) drawRecessedSurface(ctx, centerX, levelY, width, height, colors);
            else drawSurface(ctx, centerX, levelY, width, height, colors.body, colors.light, colors.edge);
        }
        if (state.rice && (state.amount === 0 || !atlas.has(MOON_MILK))) {
            atlas.draw(ctx, depthFrame(atlas, 'dose.moon_rice'), centerX, levelY);
        }
    }
    return { x: impactX, y: impactY, vessel, targetY, levelY, layeredGlass,
        rippleRadius: Math.max(3, Math.min(9, radiusX * (state.amount + 0.35))) };
}

function finishContents(ctx, atlas, state, target) {
    const { vessel, targetY, levelY, layeredGlass } = target;
    if (layeredGlass) drawGlassLayer(ctx, atlas, vessel, 'front');
    if (state.vessel === 'glass' && atlas.has('dose.lemon.rim')) {
        drawGlassRim(ctx, atlas, vessel);
    }
    if (state.vessel === 'mug' && atlas.has('dose.mug.front')) {
        atlas.draw(ctx, 'dose.mug.front', vessel.x, vessel.y);
    }
    if (vessel === RICE_BOWL) atlas.draw(ctx, 'dose.rice_bowl.front', vessel.x, vessel.y);
    if (vessel === POT && depthFrame(atlas, 'station.pot.front') !== 'station.pot.front') {
        const moonFront = 'pot.moon_rice.front';
        const frame = state.rice && atlas.has(moonFront) ? moonFront : 'depth.station.pot.front';
        atlas.draw(ctx, frame, vessel.x, vessel.y);
    }
    drawDoseMark(ctx, state, vessel.markX ?? vessel.centerX + vessel.radiusX, targetY - vessel.radiusY,
        vessel.emptyY + vessel.radiusY, targetY, levelY);
}

function drawDoseMark(ctx, state, markX, top, bottom, targetY, levelY) {
    ctx.fillStyle = PAL.ink;
    ctx.fillRect(markX - 2, top - 1, 7, bottom - top + 2);
    ctx.fillStyle = PAL.slate;
    ctx.fillRect(markX, top, 3, bottom - top);
    ctx.fillStyle = state.amount > rules.exactThrough ? PAL.orange : PAL.sky;
    if (state.amount > 0) ctx.fillRect(markX, levelY, 3, bottom - levelY);
    ctx.fillStyle = PAL.yellow;
    ctx.fillRect(markX - 3, targetY - 1, 9, 2);
}

function drawTrifleDose(ctx, atlas, state) {
    const { x, y, surfaceY, overflowY, markX } = TRIFLE;
    const excess = state.amount > rules.exactThrough;
    atlas.draw(ctx, `trifle.stack.${excess ? 'drowned' : state.stack}`, x, y);
    const levelY = Math.round(y + TRIFLE_MARK_PX * (1 - state.amount));
    drawDoseMark(ctx, state, markX, y - TRIFLE_MARK_PX, y + TRIFLE_MARK_PX, y, levelY);
    if (state.amount > 0 && !excess) {
        const length = Math.max(1, Math.round(14 * state.amount));
        const ribbon = 'trifle.syrup.ribbon';
        if (atlas.has(ribbon)) {
            atlas.drawFrameBox(ctx, ribbon, { x: x - length, y: surfaceY - 2.5, w: length * 2, h: 5 });
        } else {
            ctx.fillStyle = '#51251E';
            ctx.fillRect(x - length, surfaceY, length * 2, 2);
            ctx.fillStyle = '#A66442';
            ctx.fillRect(x - length + 1, surfaceY, length, 1);
        }
    }
    return { x, y: excess ? overflowY : surfaceY, rippleRadius: 6 };
}

function drawPour(ctx, atlas, state, landing, time, reduce, colors) {
    const from = drawDoseSource(ctx, atlas, state, landing.x);
    const dripping = state.phase === 'dripping';
    const remaining = dripping ? state.drip / rules.dripSec : 1;
    const strength = state.flow / state.perSec * remaining;
    if (!strength || dripping && reduce) return;
    const frameTime = reduce ? 0 : time;
    if (!colors.grains && (!dripping || remaining > 0.64)) {
        drawPourImpact(ctx, snapToScenePixel(from.x + from.bend), landing.y, strength, frameTime, colors, landing.rippleRadius);
    }
    drawDoseStream(ctx, from, landing.y, from.bend, strength, frameTime, colors, colors.grains, remaining);
}

function drawToppingDose(ctx, atlas, state, colors) {
    const pancakes = state.vessel === 'pancakes';
    const vessel = pancakes ? PANCAKE_PLATE : SALAD_BOWL;
    const { x, y, surfaceY, markX } = vessel;
    const heat = state.heat ?? 'golden';
    const mayonnaise = state.source === 'mayonnaise';
    const caesar = state.vessel === 'caesar';
    let frame = mayonnaise ? 'dose.olivier.peas' : 'dose.olivier.diced';
    if (pancakes) frame = `plated.pancakes.${heat}`;
    if (caesar) frame = state.cherry ? 'dose.caesar.greens.cherry_tomato' : 'dose.caesar.greens';
    atlas.draw(ctx, frame, x, y);
    const levelY = Math.round(y + TOPPING_MARK * (1 - state.amount));
    drawDoseMark(ctx, state, markX, y - TOPPING_MARK, y + TOPPING_MARK, y, levelY);
    if (state.amount > 0) {
        if (pancakes) atlas.draw(ctx, 'dose.maple.ribbon', x, y);
        else if (mayonnaise || caesar) drawRecessedSurface(ctx, x, surfaceY, 8 + Math.round(8 * state.amount), 3, colors);
        else drawGrainPile(ctx, x, surfaceY, state.amount, colors, state.flow > 0);
    }
    return { x, y: surfaceY, rippleRadius: 5 };
}

function drawPastryMark(ctx, state, x, y) {
    const levelY = Math.round(y + TOPPING_MARK * (1 - state.amount));
    drawDoseMark(ctx, state, x, y - TOPPING_MARK, y + TOPPING_MARK, y, levelY);
}

function drawMashMilk(ctx, atlas, state, colors) {
    const { x, bottom, impactY, markX } = MASH_BOWL;
    atlas.draw(ctx, depthFrame(atlas, 'mix.bowl'), x, bottom);
    if (state.amount > 0) drawRecessedSurface(ctx, x, bottom - 19, 20 + 6 * state.amount, 7, colors);
    atlas.draw(ctx, 'dose.mash.potato', x, bottom);
    atlas.draw(ctx, 'depth.mix.bowl.front', x, bottom);
    drawPastryMark(ctx, state, markX, impactY);
    return { x, y: impactY, rippleRadius: 5 };
}

function drawPastryDose(ctx, atlas, state, colors) {
    const { x, y, markX, cupOffsets, cakeTopY, cupY, ringY, moldWidth, moldHeight, spiralWidth, spiralHeight } = PASTRY_DOSE;
    const heat = state.heat ?? 'golden';
    const target = Math.min(cupOffsets.length - 1, Math.floor(state.amount * cupOffsets.length));
    const landingX = x + cupOffsets[target];
    drawPastryMark(ctx, state, markX, y);
    if (state.vessel === 'doughnuts') {
        atlas.draw(ctx, `dose.doughnuts.${heat}`, x, y);
        if (state.amount > 0) {
            ctx.save();
            ctx.beginPath();
            ctx.rect(x - 49, y - 33, 98 * Math.min(1, state.amount), 63);
            ctx.clip();
            atlas.draw(ctx, `plated.doughnuts.${heat}`, x, y);
            ctx.restore();
        }
        return { x: landingX, y: ringY, rippleRadius: 5 };
    }
    const tin = state.vessel === 'cupcake_tin';
    atlas.draw(ctx, tin ? 'dose.cupcake_tin' : `dose.cupcakes.${heat}`, x, y);
    for (const [index, offset] of cupOffsets.entries()) {
        const amount = Math.max(0, Math.min(1, state.amount * cupOffsets.length - index));
        if (tin) {
            const box = { x: x + offset - moldWidth / 2, y: cupY - moldHeight, w: moldWidth, h: moldHeight };
            atlas.drawFrameBox(ctx, 'dose.cupcake_cup', box);
            if (amount > 0) {
                const width = CUP_FILL_RADIUS.x * (0.55 + 0.45 * amount);
                drawRecessedSurface(ctx, x + offset, cupFillY(cupY, amount), width, CUP_FILL_RADIUS.y, colors);
            }
            atlas.drawFrameBox(ctx, 'dose.cupcake_cup.front', box);
        } else if (amount > 0) {
            const height = Math.max(2, Math.round(spiralHeight * amount));
            atlas.drawFrameBox(ctx, 'dose.cream_spiral', { x: x + offset - spiralWidth / 2,
                y: cakeTopY - height, w: spiralWidth, h: height });
        }
    }
    const currentAmount = Math.min(1, state.amount * cupOffsets.length - target);
    const landingY = tin ? cupFillY(cupY, currentAmount) : cakeTopY - spiralHeight * currentAmount;
    return { x: landingX, y: landingY, rippleRadius: 4 };
}

export function drawDose(ctx, atlas, state, time, reduce) {
    const colors = doseMaterial(state.source);
    if (state.vessel === 'mash') {
        drawPour(ctx, atlas, state, drawMashMilk(ctx, atlas, state, colors), time, reduce, colors);
        return;
    }
    if (['doughnuts', 'cupcakes', 'cupcake_tin'].includes(state.vessel)) {
        drawPour(ctx, atlas, state, drawPastryDose(ctx, atlas, state, colors), time, reduce, colors);
        return;
    }
    if (['olivier', 'pancakes', 'caesar'].includes(state.vessel)) {
        drawPour(ctx, atlas, state, drawToppingDose(ctx, atlas, state, colors), time, reduce, colors);
        return;
    }
    if (state.vessel === 'trifle') {
        drawPour(ctx, atlas, state, drawTrifleDose(ctx, atlas, state), time, reduce, colors);
        return;
    }
    if (state.vessel === 'mug') {
        const liquid = PUNCH_COLORS[state.heat] ?? PUNCH_COLORS.golden;
        const volume = state.amount * 2;
        const first = { ...state, amount: Math.min(1, volume) };
        const second = { ...state, amount: Math.max(0, volume - 1) };
        const firstTarget = drawContents(ctx, atlas, first, FIRST_MUG, liquid);
        const secondTarget = drawContents(ctx, atlas, second, SECOND_MUG, liquid);
        drawPour(ctx, atlas, state, volume < 1 ? firstTarget : secondTarget, time, reduce, liquid);
        finishContents(ctx, atlas, first, firstTarget);
        finishContents(ctx, atlas, second, secondTarget);
        return;
    }
    const vessel = { pan: PAN, glass: state.source === 'syrup' ? SYRUP_GLASS : GLASS, pot: POT, rice_bowl: RICE_BOWL }[state.vessel];
    const landing = drawContents(ctx, atlas, state, vessel, colors);
    drawPour(ctx, atlas, state, landing, time, reduce, colors);
    finishContents(ctx, atlas, state, landing);
}
