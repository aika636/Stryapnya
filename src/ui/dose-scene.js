import { drawThirteenDose } from './party-thirteen-scene.js?v=0.12.0';
import { drawNewYearDose } from './new-year-scene.js?v=0.12.0';
import { drawSoyDose } from './wok.js?v=0.12.0';
import { RAMEN_FULL_LEVEL, ramenLevel } from '../core/verbs/dose.js?v=0.12.0';
import { drawFilledIron } from './waffles.js?v=0.12.0';
import { drawShawarma } from './shawarma.js?v=0.12.0';
import { drawFondantLatteDose } from './fondant-latte-scene.js?v=0.12.0';
import { BALANCE } from '../core/balance.js?v=0.12.0';
import { depthFrame, PAL } from './atlas.js?v=0.12.0';
import { doseMaterial, drawDoseSource } from './dose-source.js?v=0.12.0';
import { drawDoseStream, drawPourImpact, drawRecessedSurface, drawReleasingStream } from './pour-effects.js?v=0.12.0';
import { drawGlassLayer, drawGlassLiquid, drawGlassRim, drawGlassSlice } from './pour-glass.js?v=0.12.0';
import { snapToScenePixel } from './scene-canvas.js?v=0.12.0';
import { drawTrifleContents, drawTrifleDoseResult } from './trifle-scene.js?v=0.12.0';
import { drawContactShade, drawScorchedPotato, MIX_BOWL_FRONT_WITH_RIM } from './mix-art.js?v=0.12.0';

const rules = BALANCE.dose;
const POT = { frame: 'station.pot', x: 96, y: 187, centerX: 96, emptyY: 163, rise: 6, radiusX: 18, radiusY: 7 };
const PAN = { frame: 'turn.pan', x: 102, y: 192, centerX: 90, emptyY: 177, rise: 5, radiusX: 28, radiusY: 10 };
const GLASS = { frame: 'dose.glass', x: 113, y: 198, centerX: 113, emptyY: 187, rise: 28,
    radiusX: 15, radiusY: 3, markX: 142, scale: 0.69 };
const SYRUP_GLASS = { ...GLASS, emptyY: 159, rise: 6 };
const TRIFLE = { x: 118, y: 170, markX: 147 };
const TRIFLE_MARK_PX = 12;
const SALAD_BOWL = { x: 111, y: 170, surfaceY: 163, markX: 154 };
const OLIVIER_BOWL = { ...SALAD_BOWL, surfaceY: 162 };
const OLIVIER_PEA = 'dose.olivier.pea';
const PEA_PILE = [[0, 0], [-8, -2], [7, 2], [-14, -3], [14, -4], [3, -6],
    [9, 6], [-8, 6], [-19, 1], [18, 3], [-4, -10], [11, -9], [-14, 5], [1, 8]];
const PEA_FALL_SEC = 0.63;
const PEA_MAX_IN_AIR = 9;
const PEA_SPREAD_PX = 7;
const MAYO_LANDING_RISE = { small: 2, medium: 5, large: 8 };
const CAESAR_DRESSING_RADIUS_PX = 19;
const RICE_BOWL = { ...POT, frame: 'dose.rice_bowl', x: 108, y: 198, centerX: 108, emptyY: 178, rise: 6 };
const RICE_HEAP = { frame: 'dose.rice_heap', width: 52, height: 23, footY: 187, impactDepth: .24 };
const SEMOLINA_SURFACE = { width: 14.5, depth: 4.5, grains: 64 };
const PANCAKE_PLATE = { x: 113, y: 176, surfaceY: 154, markX: 155 };
const PANCAKE_SHORT_STACK_SURFACE_Y = 157;
const MAPLE_SPREAD = { width: 42, back: 20, front: 57 };
const TOPPING_MARK = 12;
const FIRST_MUG = { frame: 'dose.mug', x: 96, y: 195, centerX: 91, emptyY: 172, rise: 6, radiusX: 12, radiusY: 4 };
const SECOND_MUG = { ...FIRST_MUG, x: 146, centerX: 141 };
const MUG_SWITCH = { start: 0.49, end: 0.55 };
const MAX_VISIBLE_LEVEL = 1.22;
const WATER_COLORS = { surface: '#B3DDD5', light: '#E7F5E4', body: 'rgba(125,194,197,.64)', shade: '#8AC0C1' };
const SHAKE_GLASS = { x: 113, y: 160, footY: 198, bottomY: 182, rimY: 136, targetY: 141, markX: 142 };
const SHAKE_SPILL = { rimOffsetX: 12, footOffsetX: 10, puddleRadiusX: 18, puddleRadiusY: 3 };
const SYRUP_COLORS = { surface: '#F3DA8D', light: '#FFF5CB', body: 'rgba(213,175,84,.63)', shade: '#CAAA61' };
const PUNCH_COLORS = {
    pale: { body: '#A23A42', light: '#EC8E6C', edge: '#78323C' },
    golden: { body: '#B84934', light: '#F19B64', edge: '#8C342C' },
    overdone: { body: '#743238', light: '#AC6053', edge: '#502A33' },
    burnt: { body: '#52303B', light: '#905545', edge: '#38242E' },
};
const GRAIN_FLECKS = [[-4, 1], [-3, -1], [-1, 0], [1, -2], [3, 0], [5, 1], [1, 2]];
const MASH_BOWL = { x: 110, bottom: 192, impactY: 151, markX: 163, labelY: 131 };
const SCORCHED_POTATO_IMPACT_Y = 158;
const PASTRY_DOSE = { x: 111, y: 170, markX: 166, cakeOffsets: [-26, 0, 26], ringY: 158, spiralWidth: 21, spiralHeight: 19 };
const CUPCAKE_TIN = { offsets: [-24, 0, 24], bottom: 175, width: 23, height: 19, fillRadiusX: 8.5, fillRadiusY: 2.5,
    emptyFillY: 168, fillRise: 5, excessRise: 3, excessRadiusX: 9.5 };
const CAKE_DOME_Y = 166;
const CAKE_CONTACT_Y = 175;
function cupFillY(amount, excess) {
    return CUPCAKE_TIN.emptyFillY - CUPCAKE_TIN.fillRise * amount - CUPCAKE_TIN.excessRise * excess;
}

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

function drawRiceHeap(ctx, atlas, x, amount) {
    const fill = Math.min(MAX_VISIBLE_LEVEL, amount);
    const width = RICE_HEAP.width * Math.sqrt(fill);
    const height = RICE_HEAP.height * fill ** .68;
    const top = RICE_HEAP.footY - height;
    drawContactShade(ctx, x, RICE_HEAP.footY - 5, width / 2, height / 3, .18);
    atlas.drawFrameBox(ctx, RICE_HEAP.frame, { x: x - width / 2, y: top, w: width, h: height });
    return top + height * RICE_HEAP.impactDepth;
}

function drawSemolinaInMilk(ctx, x, y, state, time) {
    if (!state.flow) return;
    const remaining = state.phase === 'dripping' ? state.drip / rules.dripSec : 1;
    const spread = Math.min(1, state.amount * 2);
    const { width, depth, grains } = SEMOLINA_SURFACE;
    ctx.save();
    for (let index = 0; index < grains; index++) {
        const age = (time * .94 + index / grains) % 1;
        const angle = index * 2.4;
        const distance = Math.sqrt(age) * spread;
        const grainX = x + Math.cos(angle) * width * distance;
        const grainY = y + Math.sin(angle) * depth * distance;
        ctx.globalAlpha = remaining * (1 - age) * .68;
        ctx.fillStyle = index % 3 ? '#e5cc99' : '#fff5db';
        ctx.fillRect(snapToScenePixel(grainX), snapToScenePixel(grainY), .5, .5);
    }
    ctx.restore();
}

function drawShakePuddle(ctx, colors) {
    const { x, footY } = SHAKE_GLASS;
    const { footOffsetX, puddleRadiusX, puddleRadiusY } = SHAKE_SPILL;
    ctx.save();
    ctx.translate(x + footOffsetX, footY);
    drawContactShade(ctx, 0, 1, puddleRadiusX + 1, puddleRadiusY + 1, .34);
    ctx.beginPath();
    ctx.moveTo(-puddleRadiusX, 0);
    ctx.bezierCurveTo(-16, -3, -6, -2, -2, -3);
    ctx.bezierCurveTo(3, -4, 17, -3, puddleRadiusX, 0);
    ctx.bezierCurveTo(17, 3, -16, 4, -puddleRadiusX, 0);
    ctx.fillStyle = colors.body;
    ctx.fill();
    ctx.strokeStyle = colors.edge;
    ctx.lineWidth = .5;
    ctx.stroke();
    ctx.restore();
}

function drawShakeOverflow(ctx, surfaceY, colors) {
    const { x, footY } = SHAKE_GLASS;
    const { rimOffsetX, footOffsetX } = SHAKE_SPILL;
    ctx.save();
    ctx.translate(x + rimOffsetX, surfaceY);
    const dropX = footOffsetX - rimOffsetX;
    const dropY = footY - surfaceY;
    const shading = ctx.createLinearGradient(-3, 0, 4, 0);
    shading?.addColorStop(0, colors.edge);
    shading?.addColorStop(.52, colors.body);
    shading?.addColorStop(.77, colors.light);
    shading?.addColorStop(1, colors.edge);
    ctx.fillStyle = shading ?? colors.body;
    ctx.beginPath();
    ctx.moveTo(-4, 1);
    ctx.bezierCurveTo(1, -1.5, 5, 0, 4.5, 3.5);
    ctx.bezierCurveTo(3.5, 11, 0, 17, dropX + 1, dropY - 5);
    ctx.quadraticCurveTo(dropX + 1, dropY - 1, dropX + 3, dropY);
    ctx.quadraticCurveTo(dropX - 1, dropY + 1.5, dropX - 3, dropY);
    ctx.quadraticCurveTo(dropX - 1, dropY - 1, dropX - 1, dropY - 6);
    ctx.bezierCurveTo(dropX - 2, 24, 1, 10, .5, 5);
    ctx.quadraticCurveTo(.5, 2, -4, 1);
    ctx.fill();
    ctx.restore();
}

function drawShakeGlass(ctx, atlas, state, time, reduce, colors) {
    const { x, y, footY, bottomY, rimY, targetY, markX } = SHAKE_GLASS;
    const spill = state.amount >= rules.overFrom;
    const level = Math.max(rimY, Math.round(bottomY - state.amount * (bottomY - targetY)));
    if (spill) drawShakePuddle(ctx, colors);
    atlas.draw(ctx, 'milkshake.empty', x, y);
    if (state.amount > 0) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(x - 20, level, 40, footY - level);
        ctx.clip();
        atlas.draw(ctx, 'milkshake.plain', x, y);
        ctx.restore();
        const rise = (bottomY - level) / (bottomY - rimY);
        drawSurface(ctx, x, level, 8 + 8 * rise, 2 + rise, colors.body, colors.light, colors.edge);
    }
    if (spill) drawShakeOverflow(ctx, level, colors);
    drawPour(ctx, atlas, state, { x, y: level, rippleRadius: 5 }, time, reduce, colors);
    drawDoseMark(ctx, state, markX, rimY, bottomY, targetY, level);
}

function drawContents(ctx, atlas, state, vessel, colors, time = 0, reduce = false) {
    const { centerX, emptyY, rise, radiusX, radiusY } = vessel;
    const targetY = emptyY - rise;
    const levelY = Math.round(emptyY - rise * Math.min(state.amount, MAX_VISIBLE_LEVEL));
    const glass = state.vessel === 'glass';
    const layeredGlass = glass && atlas.has('pour.glass.back');
    const recessed = vessel === PAN || vessel === RICE_BOWL || state.vessel === 'mug';
    const atRest = state.source === 'semolina' ? targetY + 1 : levelY;
    const impactX = centerX - 2;
    let impactY = atRest;
    if (!recessed && state.source !== 'semolina' && state.amount >= rules.overFrom) {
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
            if (!reduce) drawSemolinaInMilk(ctx, impactX, atRest, state, time);
        } else if (state.amount > 0 && vessel === RICE_BOWL && atlas.has(RICE_HEAP.frame)) {
            impactY = drawRiceHeap(ctx, atlas, impactX, state.amount);
        } else if (state.amount > 0 && colors.grains) {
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
    const { x, y, markX } = TRIFLE;
    const surface = drawTrifleContents(ctx, atlas, state.stack, state.amount, x, y);
    const levelY = Math.round(y + TRIFLE_MARK_PX * (1 - state.amount));
    drawDoseMark(ctx, state, markX, y - TRIFLE_MARK_PX, y + TRIFLE_MARK_PX, y, levelY);
    return { x, y: surface, rippleRadius: 6 };
}

function drawPour(ctx, atlas, state, landing, time, reduce, colors) {
    const dripping = state.phase === 'dripping';
    const remaining = dripping ? state.drip / rules.dripSec : 1;
    const from = drawDoseSource(ctx, atlas, state, landing.x, remaining);
    const strength = state.flow / state.perSec * remaining * (landing.flowScale ?? 1);
    if (!strength || dripping && reduce) return;
    const frameTime = reduce ? 0 : time;
    if (!colors.grains && (!dripping || remaining > 0.64)) {
        drawPourImpact(ctx, snapToScenePixel(from.x + from.bend), landing.y, strength, frameTime, colors, landing.rippleRadius);
    }
    if (from.released) drawReleasingStream(ctx, from, landing.y, strength, frameTime, colors, remaining);
    else drawDoseStream(ctx, from, landing.y, from.bend, strength, frameTime, colors, colors.grains, remaining);
}

function punchLanding(first, second, state, reduce) {
    const amount = state.phase === 'dripping' ? state.releasedAmount ?? state.amount : state.amount;
    if (reduce) return amount < 0.5 ? first : second;
    if (amount <= MUG_SWITCH.start) return first;
    if (amount >= MUG_SWITCH.end) return second;
    const progress = (amount - MUG_SWITCH.start) / (MUG_SWITCH.end - MUG_SWITCH.start);
    const travel = progress ** 2 * (3 - 2 * progress);
    return { ...first, x: first.x + (second.x - first.x) * travel,
        y: first.y + (second.y - first.y) * travel, flowScale: 0 };
}

function drawMaplePool(ctx, atlas, frame, x, y, surfaceY, amount) {
    const progress = Math.min(1, amount / rules.exactThrough);
    if (progress === 1) {
        atlas.draw(ctx, frame, x, y);
        return;
    }
    // Передняя часть маски растёт до тарелки, сохраняя рисунок потёков на корочке.
    const spread = Math.sqrt(progress);
    const back = MAPLE_SPREAD.back * spread;
    const front = 2 * spread + (MAPLE_SPREAD.front - 2) * progress ** 1.6;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(x, surfaceY + (front - back) / 2, MAPLE_SPREAD.width * spread, (front + back) / 2, 0, 0, Math.PI * 2);
    ctx.clip();
    atlas.draw(ctx, frame, x, y);
    ctx.restore();
}

function drawToppingDose(ctx, atlas, state) {
    const pancakes = state.vessel === 'pancakes';
    const vessel = pancakes ? PANCAKE_PLATE : SALAD_BOWL;
    const { x, y, markX } = vessel;
    const heat = state.heat ?? 'golden';
    const surfaceY = pancakes && heat === 'overdone' ? PANCAKE_SHORT_STACK_SURFACE_Y : vessel.surfaceY;
    const greens = state.cherry ? 'dose.caesar.greens.cherry_tomato' : 'dose.caesar.greens';
    const frame = pancakes ? `plated.pancakes.${heat}` : greens;
    atlas.draw(ctx, frame, x, y);
    const levelY = Math.round(y + TOPPING_MARK * (1 - state.amount));
    drawDoseMark(ctx, state, markX, y - TOPPING_MARK, y + TOPPING_MARK, y, levelY);
    if (state.amount > 0) {
        if (pancakes) drawMaplePool(ctx, atlas, frame + '.maple_syrup', x, y, surfaceY, state.amount);
        else drawCaesarDressing(ctx, atlas, x, y, state.amount);
    }
    return { x, y: surfaceY, rippleRadius: pancakes ? 5 : 2 };
}

function drawFallingPeas(ctx, atlas, from, landingY, strength, time, remaining) {
    const count = Math.ceil(PEA_MAX_IN_AIR * Math.sqrt(strength));
    const length = landingY - from.y;
    for (let index = 0; index < count; index++) {
        const phase = (time / PEA_FALL_SEC + index / count) % 1;
        if (phase < 1 - remaining) continue;
        const depth = phase ** 1.65;
        const spread = ((index * 5 % PEA_MAX_IN_AIR) / (PEA_MAX_IN_AIR - 1) - 0.5) * PEA_SPREAD_PX;
        const x = from.x + depth * (from.bend + spread);
        atlas.draw(ctx, OLIVIER_PEA, x, from.y + depth * length);
    }
}

function drawOlivierDose(ctx, atlas, state, time, reduce, colors) {
    const { x, y, surfaceY, markX } = OLIVIER_BOWL;
    const mayonnaise = state.source === 'mayonnaise';
    atlas.draw(ctx, mayonnaise ? 'dose.olivier.peas' : 'dose.olivier.diced', x, y);
    drawPortionMark(ctx, state, markX, y);
    let landingY = surfaceY;
    if (mayonnaise && state.amount > 0) {
        let dollop = 'small';
        if (state.amount >= rules.slowAt) dollop = 'medium';
        if (state.amount > rules.exactThrough) dollop = 'large';
        atlas.draw(ctx, `dose.olivier.mayo.${dollop}`, x, surfaceY + 2);
        landingY -= MAYO_LANDING_RISE[dollop];
    }
    if (!mayonnaise) {
        const count = Math.min(PEA_PILE.length, Math.ceil(state.amount * PEA_PILE.length));
        for (const [dx, dy] of PEA_PILE.slice(0, count)) atlas.draw(ctx, OLIVIER_PEA, x + dx, surfaceY + dy);
    }
    const remaining = state.phase === 'dripping' ? state.drip / rules.dripSec : 1;
    const from = drawDoseSource(ctx, atlas, state, x, remaining);
    const strength = state.flow / state.perSec * remaining;
    if (strength <= 0 || reduce && remaining < 1) return;
    const frameTime = reduce ? 0 : time;
    if (mayonnaise) drawDoseStream(ctx, from, landingY, from.bend, strength, frameTime, colors, false, remaining);
    else drawFallingPeas(ctx, atlas, remaining < 1 ? from.released ?? from : from,
        landingY, strength, frameTime, remaining);
}

function drawCaesarDressing(ctx, atlas, x, y, amount) {
    const radius = Math.max(1, Math.round(CAESAR_DRESSING_RADIUS_PX * Math.min(1, amount)));
    ctx.save();
    ctx.beginPath();
    ctx.rect(x - radius, y - CAESAR_DRESSING_RADIUS_PX, radius * 2, CAESAR_DRESSING_RADIUS_PX * 2);
    ctx.clip();
    atlas.draw(ctx, 'dose.caesar.dressing_on_leaves', x, y);
    ctx.restore();
}

function drawPortionMark(ctx, state, x, y) {
    const levelY = Math.round(y + TOPPING_MARK * (1 - state.amount));
    drawDoseMark(ctx, state, x, y - TOPPING_MARK, y + TOPPING_MARK, y, levelY);
}

function drawMashMilk(ctx, atlas, state) {
    const { x, bottom, impactY, markX, labelY } = MASH_BOWL;
    atlas.draw(ctx, depthFrame(atlas, 'mix.bowl'), x, bottom);
    if (state.scorchedPotato) {
        drawScorchedPotato(ctx, atlas, x, bottom, state.amount);
    } else {
        atlas.draw(ctx, 'dose.mash.potato', x, bottom);
        if (state.amount > 0) {
            ctx.save();
            ctx.globalAlpha *= Math.min(1, state.amount / rules.lowBelow);
            atlas.draw(ctx, 'dose.mash.potato.milk', x, bottom);
            ctx.restore();
        }
    }
    atlas.draw(ctx, MIX_BOWL_FRONT_WITH_RIM, x, bottom);
    drawPortionMark(ctx, state, markX, impactY);
    ctx.save();
    ctx.font = 'bold 7px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = PAL.ink;
    ctx.fillRect(markX - 14, labelY - 7, 30, 10);
    ctx.fillStyle = PAL.cream;
    ctx.fillText('Молоко', markX + 1, labelY);
    ctx.restore();
    return { x, y: state.scorchedPotato ? SCORCHED_POTATO_IMPACT_Y : impactY, rippleRadius: 5 };
}

function drawCupcakeLiner(ctx, atlas, x, amount, excess, colors) {
    const { bottom, width, height, fillRadiusX, fillRadiusY, excessRadiusX } = CUPCAKE_TIN;
    const box = { x: x - width / 2, y: bottom - height, w: width, h: height };
    atlas.drawFrameBox(ctx, 'dose.cupcake_cup', box);
    if (amount > 0) {
        const radius = fillRadiusX * (0.55 + 0.45 * amount) + (excessRadiusX - fillRadiusX) * excess;
        drawRecessedSurface(ctx, x, cupFillY(amount, excess), radius, fillRadiusY, colors);
    }
    atlas.drawFrameBox(ctx, 'dose.cupcake_cup.front', box);
}

function drawPastryDose(ctx, atlas, state, colors) {
    const { x, y, markX, cakeOffsets, ringY, spiralWidth, spiralHeight } = PASTRY_DOSE;
    const heat = state.heat ?? 'golden';
    const tin = state.vessel === 'cupcake_tin';
    const offsets = tin ? CUPCAKE_TIN.offsets : cakeOffsets;
    const target = Math.min(offsets.length - 1, Math.floor(state.amount * offsets.length));
    const landingX = x + offsets[target];
    drawPortionMark(ctx, state, markX, y);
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
    atlas.draw(ctx, tin ? 'dose.cupcake_tin' : `dose.cupcakes.${heat}`, x, y);
    // После заполнения трёх формочек лишнее тесто поднимает поверхность у ободков.
    const excess = state.amount > rules.exactThrough ?
        Math.min(1, (state.amount - 1) / (rules.overFrom - 1)) : 0;
    for (const [index, offset] of offsets.entries()) {
        const amount = Math.max(0, Math.min(1, state.amount * offsets.length - index));
        if (tin) {
            drawCupcakeLiner(ctx, atlas, x + offset, amount, excess, colors);
        } else if (amount > 0) {
            const height = Math.max(2, Math.round(spiralHeight * amount));
            atlas.drawFrameBox(ctx, 'dose.cream_spiral', { x: x + offset - spiralWidth / 2,
                y: CAKE_CONTACT_Y - height, w: spiralWidth, h: height });
        }
    }
    if (tin) atlas.draw(ctx, 'dose.cupcake_tin.front', x, y);
    const currentAmount = Math.min(1, state.amount * offsets.length - target);
    const landingY = tin ? cupFillY(currentAmount, excess) : Math.min(CAKE_DOME_Y, CAKE_CONTACT_Y - spiralHeight * currentAmount);
    return { x: landingX, y: landingY, rippleRadius: 4 };
}

const COFFEE_DISH = { x: 104, bottom: 192, surfaceY: 162, markX: 163, radius: 5, radiusX: 61, radiusY: 40 };

function drawCoffeeSoak(ctx, atlas, state) {
    const { x, bottom, surfaceY, markX, radius } = COFFEE_DISH;
    atlas.draw(ctx, 'tiramisu.dip.dry', x, bottom);
    // Кофе сначала смачивает середину, затем впитывается соседними савоярди.
    const spread = Math.sqrt(Math.min(1, state.amount / rules.lowBelow));
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(x, surfaceY, COFFEE_DISH.radiusX * spread, COFFEE_DISH.radiusY * spread, 0, 0, Math.PI * 2);
    ctx.clip();
    atlas.draw(ctx, 'tiramisu.dip.soaked', x, bottom);
    ctx.restore();
    if (state.amount > rules.exactThrough) atlas.draw(ctx, 'tiramisu.dip.soggy', x, bottom);
    drawPortionMark(ctx, state, markX, surfaceY);
    return { x, y: surfaceY, rippleRadius: radius };
}

const RAMEN_BOWL = { x: 104, y: 170, markX: 163, dryY: 165, rise: 1.5, rippleRadius: 5 };
const RAMEN_FOREGROUND = { radius: 36, depth: 14, dryEdge: 6, fullEdge: -4, opacity: .76 };

function drawRamenSubmersion(ctx, atlas, frame, x, y, level) {
    if (!level) return;
    const fill = Math.min(1, level / RAMEN_FULL_LEVEL);
    const { radius, depth, dryEdge, fullEdge, opacity } = RAMEN_FOREGROUND;
    const edge = dryEdge + (fullEdge - dryEdge) * fill;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x - radius, y + edge - depth);
    ctx.quadraticCurveTo(x, y + edge + depth, x + radius, y + edge - depth);
    ctx.lineTo(x + radius, y + depth);
    ctx.lineTo(x - radius, y + depth);
    ctx.closePath();
    ctx.clip();
    ctx.globalAlpha *= fill * opacity;
    atlas.draw(ctx, frame, x, y);
    ctx.restore();
}

function drawRamenBroth(ctx, atlas, state) {
    const { x, y, markX, dryY, rise, rippleRadius } = RAMEN_BOWL;
    const level = ramenLevel(state.amount);
    const broth = `ramen.level.${level}`;
    atlas.draw(ctx, broth, x, y);
    atlas.draw(ctx, `ramen.strands.${state.noodleStage ?? 'golden'}`, x, y);
    drawRamenSubmersion(ctx, atlas, broth, x, y, level);
    drawPortionMark(ctx, state, markX, dryY - rise * RAMEN_FULL_LEVEL);
    return { x, y: dryY - rise * level, rippleRadius };
}
export function drawDose(ctx, atlas, state, time, reduce, resultAge) {
    const holidayMark = drawThirteenDose(ctx, atlas, state, time, reduce) ?? drawNewYearDose(ctx, atlas, state, time, reduce, resultAge);
    if (holidayMark) {
        drawPortionMark(ctx, state, holidayMark.x, holidayMark.y);
        return;
    }
    if (state.vessel === 'fondant_form' || state.vessel === 'latte_cup') {
        const mark = drawFondantLatteDose(ctx, atlas, state, reduce ? 0 : time);
        drawPortionMark(ctx, state, mark.x, mark.y);
        return;
    }
    if (state.vessel === 'waffle_iron') {
        const landing = drawFilledIron(ctx, atlas, state.amount);
        drawPortionMark(ctx, state, 166, landing.y);
        const jug = { ...state, source: 'cupcake_batter' };
        drawPour(ctx, atlas, jug, landing, time, reduce, doseMaterial(jug.source));
        return;
    }
    const colors = doseMaterial(state.source);
    if (state.vessel === 'wok') {
        const landing = drawSoyDose(ctx, atlas, state);
        drawPortionMark(ctx, state, landing.markX, landing.y);
        drawPour(ctx, atlas, state, landing, time, reduce, colors);
        return;
    }
    if (state.vessel === 'ramen') {
        drawPour(ctx, atlas, state, drawRamenBroth(ctx, atlas, state), time, reduce, colors);
        return;
    }
    if (state.vessel === 'tiramisu') {
        drawPour(ctx, atlas, state, drawCoffeeSoak(ctx, atlas, state), time, reduce, colors);
        return;
    }
    if (state.vessel === 'mash') {
        drawPour(ctx, atlas, state, drawMashMilk(ctx, atlas, state), time, reduce, colors);
        return;
    }
    if (['doughnuts', 'cupcakes', 'cupcake_tin'].includes(state.vessel)) {
        drawPour(ctx, atlas, state, drawPastryDose(ctx, atlas, state, colors), time, reduce, colors);
        return;
    }
    if (state.fillingTags) {
        atlas.draw(ctx, 'cut.board.wide', 24, 121);
        const landing = drawShawarma(ctx, atlas, state.fillingTags, state.amount);
        drawPortionMark(ctx, state, OLIVIER_BOWL.markX, OLIVIER_BOWL.surfaceY);
        drawPour(ctx, atlas, state, landing, time, reduce, colors);
        return;
    }
    if (state.vessel === 'olivier') {
        drawOlivierDose(ctx, atlas, state, time, reduce, colors);
        return;
    }
    if (['pancakes', 'caesar'].includes(state.vessel)) {
        drawPour(ctx, atlas, state, drawToppingDose(ctx, atlas, state), time, reduce, colors);
        return;
    }
    if (state.source === 'milkshake') {
        drawShakeGlass(ctx, atlas, state, time, reduce, colors);
        return;
    }
    if (state.vessel === 'trifle') {
        if (state.phase === 'done') {
            drawTrifleDoseResult(ctx, atlas, state, TRIFLE.x, TRIFLE.y);
            drawDoseSource(ctx, atlas, state, TRIFLE.x);
        } else drawPour(ctx, atlas, state, drawTrifleDose(ctx, atlas, state), time, reduce, colors);
        return;
    }
    if (state.vessel === 'mug') {
        const liquid = PUNCH_COLORS[state.heat] ?? PUNCH_COLORS.golden;
        const volume = state.amount * 2;
        const first = { ...state, amount: Math.min(1, volume) };
        const second = { ...state, amount: Math.max(0, volume - 1) };
        const firstTarget = drawContents(ctx, atlas, first, FIRST_MUG, liquid);
        const secondTarget = drawContents(ctx, atlas, second, SECOND_MUG, liquid);
        drawPour(ctx, atlas, state, punchLanding(firstTarget, secondTarget, state, reduce), time, reduce, liquid);
        finishContents(ctx, atlas, first, firstTarget);
        finishContents(ctx, atlas, second, secondTarget);
        return;
    }
    const vessel = { pan: PAN, glass: state.source === 'syrup' ? SYRUP_GLASS : GLASS, pot: POT, rice_bowl: RICE_BOWL }[state.vessel];
    const landing = drawContents(ctx, atlas, state, vessel, colors, time, reduce);
    drawPour(ctx, atlas, state, landing, time, reduce, colors);
    finishContents(ctx, atlas, state, landing);
}
