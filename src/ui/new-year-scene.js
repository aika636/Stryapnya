import { drawWineScoop } from './serving-ladle.js?v=0.13.0';
import { drawVesselShadow } from './serving-support.js?v=0.13.0';
import { drawSpoonInBatter, drawWhiskInBatter, stirSpoonPoint } from './stir-spoon.js?v=0.13.0';
import { BALANCE } from '../core/balance.js?v=0.13.0';
import { GINGERBREAD_SURFACES, icingOverflow } from '../core/desserts.js?v=0.13.0';
import { POT } from '../core/gesture.js?v=0.13.0';
import { mixBowl, mixSurface, mixTool } from '../core/mix.js?v=0.13.0';
import { acceptsPortion } from '../core/verbs/assemble.js?v=0.13.0';
import { MULLED_SCOOP_SEC } from '../core/verbs/dose.js?v=0.13.0';
import { shapeInTarget, SHAPE_BOARD } from '../core/verbs/shape.js?v=0.13.0';
import { PLATE, PLATE_LAYOUTS } from '../data/plate-layouts.js?v=0.13.0';
import { GINGERBREAD_PUDDLES, gingerbreadServingFrame, gingerRollTorn, hasRawBeet, medovikBakeFrame, medovikBakeStage, medovikUnevenRoll, mulledMug,
    NEW_YEAR_DOSE, NEW_YEAR_MIX, NEW_YEAR_PLATES, NEW_YEAR_SHAPES, newYearHeatFrame, newYearOutcome } from '../data/new-year-art.js?v=0.13.0';
import { drawLiquidStream, drawPourImpact, drawReleasingStream } from './pour-effects.js?v=0.13.0';
import { drawPortionKnife } from './cut-knife.js?v=0.13.0';
import { drawFillingBlend, drawFillingLayer, isFillingBowl } from './filling-bowls.js?v=0.13.0';
import { paintServingTarget } from './serving-target.js?v=0.13.0';
import { drawMixStages, mixToolPoint } from './mix-art.js?v=0.13.0';

export const NEW_YEAR_SERVING_SEC = 0.65;
export const MULLED_ADDITION_SEC = 0.62;
const LADLE_RETURN_SEC = 0.28;

const PLATE_FOOT = 179;
const HOLIDAY_PLATE_WIDTH = 130;
const HOLIDAY_SOURCE = { w: 62, h: 48 };
const ASSEMBLY_SOURCE = { w: 43, h: 35 };
const GINGER_PLATTER = { x: 17, y: 105, w: 146, h: 87 };
const RING = { x: 90, y: 169, w: 86, h: 85, lift: 88, exitX: 225, liftedAt: 0.43, offscreenAt: 0.72, cutAt: 0.86 };
const ORANGE_HOME = { x: 139, y: 207 };
const ORANGE_RIM = { x: 102, y: 151 };
export const MEDOVIK_SLICE_REVEAL = 0.78;
const MEDOVIK_CUT = { axis: 'x', at: PLATE.x + 3, start: 132, end: 149, slope: .55, sideDepth: 22 };
const HERRING_BEET_LAYER = 7;
const BOARD_FOOT = 176;
const HERRING_GRATED_FOOD = ['beet', 'potato', 'carrot'];
const HERRING_PILE_X = [53, 77, 101];
const HERRING_GRATED_FOOT = BOARD_FOOT + 9;
const HERRING_COARSE_PIECE = { x: 4, w: 12, h: 9 };
const HERRING_COARSE_PILE = { x: .78, y: .76 };
const HERRING_PACKED_PILE = { x: 1.12, y: .72 };
const GINGER_CUTTERS = [
    { name: 'tree', x: 68, y: 156, revealToX: 79 },
    { name: 'star', x: 90, y: 153, revealToX: 102 },
    { name: 'person', x: 112, y: 156 },
];
const CUTTER_PRESS_PX = 8;
const CUTTER_SCALE = 0.79;
const ASSEMBLY_FOOT = 179;
const WINE_ASSEMBLY_ORANGE = 'mulled.pot.orange.fixed';
const WINE_ORANGE_INSERT = { left: -28, top: -57, width: 49, height: 33 };
const WINE_ADDITION_LIFT_PX = 36;
const WINE_ADDITION_REACH_PX = 46;
const WINE_APPROACH_END = .42;
const WINE_ADDITION_RETURN_AT = .8;
const WINE_ADDITION_HOVER = { x: PLATE.x, y: 112 };
const WINE_ORANGE_LANDINGS = [
    { x: 7, y: 145, width: 31, delay: 0, sway: 3 },
    { x: -13, y: 153, width: 28, delay: .16, sway: -3 },
];
const MEDOVIK_DISK_SCALE = 1.72;
const DISK_PLATE_WIDTH_PX = 94;
const DISK_FOOT_INSET_PX = 11;
const MEDOVIK_LAYER_RISE_PX = 5;
const ORANGE_SAUCER_WIDTH_PX = 46;
const MULLED_POT = { x: 42, y: 170, rimY: 150 };
const MULLED_MUG = { x: 118, y: 180, insideX: 111, markX: 167 };
const MUG_LEVELS = { empty: 169, low: 157, full: 143, cloudyLow: 156, cloudyFull: 140 };
const LADLE = {
    rest: { x: 58, y: 146 }, dip: { x: 54, y: 147 }, lift: { x: 58, y: 115 }, pour: { x: 108, y: 112 },
    dipAt: 0.26, liftAt: 0.57, tipRad: 0.56, releaseLift: 7, releaseReach: 10,
};
const POT_RECEIVER = { x: 119, y: 186 };
const BOTTLE_LIP = { x: 101, y: 126 };
const SOURCE_START = { x: 48, y: 186 };
const BOTTLE_TIP_RAD = -0.68;
const WINE_POT_LEVELS = { empty: 158, wine: 145 };
const WINE_POT_FRONT_Y = 169;
const MIX_RIBBONS_AT = 0.45;
const WINE = { edge: '#401024', body: '#75142d', light: '#ad3f58' };
const FOAM = { edge: '#722a3e', body: '#a65b65', light: '#e5969a' };
const ICING = { edge: '#b48054', body: '#fff1d2', light: '#fffae5' };
const ICING_WIDTH = 2.2;
const ICING_CONTOURS = [
    [[54, 128], [62, 137], [60, 139], [65, 145], [62, 147], [70, 154], [69, 158],
        [59, 158], [58, 161], [51, 161], [50, 158], [39, 158], [39, 154], [46, 147], [44, 145], [49, 139], [47, 137]],
    [[90, 133], [95, 142], [104, 144], [97, 150], [98, 159], [90, 155],
        [81, 159], [82, 150], [75, 144], [85, 142]],
    [[125, 127], [131, 130], [132, 135], [129, 139], [137, 140], [140, 143], [137, 147], [131, 148],
        [136, 155], [134, 161], [129, 161], [125, 155], [120, 161], [115, 160], [113, 156],
        [118, 148], [112, 147], [109, 144], [112, 140], [120, 139], [117, 135], [119, 130]],
];
const ICING_PUDDLE_REACH = 0.9;
const ICING_PUDDLE_OFFSET = 0.12;
const ASSEMBLY_SOURCES = {
    herring_layers: { 3: 'herring.mayonnaise', 5: 'herring.mayonnaise', 7: 'herring.mayonnaise' },
    medovik_stack: ['medovik.disk', null, 'medovik.disk', null, 'medovik.disk'],
    medovik_crumb: [],
    mulled_spice: [null, 'orange.rounds', 'mulled_spices.raw'],
    herring_coat: ['herring.layer.8'],
    medovik: ['medovik.coated'],
    mulled_drink: ['mulled.mug.full'],
};

export function drawNewYearShape(ctx, atlas, state, inputs) {
    const frames = NEW_YEAR_SHAPES[state.form];
    if (!frames) return false;
    const { x, y } = SHAPE_BOARD;
    const done = state.phase === 'done';
    const progress = Math.min(1, (state.pressure.length + state.depth) / state.presses);
    if (state.form === 'herring_grate') {
        const raw = inputs[0]?.outcome === 'pale';
        const vegetable = HERRING_GRATED_FOOD[Math.min(2, state.pressure.length)];
        if (done && state.result?.outcome === 'even') atlas.draw(ctx, 'herring.grated', x, BOARD_FOOT);
        else state.pressure.forEach((depth, index) => drawHerringGratingPile(ctx, atlas, depth, index));
        if (!done) {
            atlas.draw(ctx, 'herring.grater', x + 17, BOARD_FOOT + 4);
            atlas.draw(ctx, raw && vegetable === 'beet' ? 'herring.raw_beet' : `herring.peeled.${vegetable}`,
                x + 9 - state.depth * 5, y - 10 + state.depth * 15);
        }
        return true;
    }
    if (state.form === 'ginger_stamp') {
        const tornOnRoll = inputs[0] && gingerRollTorn(inputs[0].tags);
        const torn = tornOnRoll || state.pressure.some(depth => !shapeInTarget(depth));
        if (done) {
            const frame = torn ? frames[3] : frames[2];
            atlas.draw(ctx, frame, x, BOARD_FOOT);
            return true;
        }
        atlas.draw(ctx, frames[0], x, BOARD_FOOT);
        const index = state.pressure.length;
        if (index) {
            const { revealToX } = GINGER_CUTTERS[index - 1];
            ctx.save();
            ctx.beginPath();
            const from = torn ? GINGER_CUTTERS[0].revealToX : 0;
            ctx.rect(from, 0, revealToX - from, BOARD_FOOT);
            ctx.clip();
            atlas.draw(ctx, frames[1], x, BOARD_FOOT);
            ctx.restore();
            if (torn) atlas.draw(ctx, frames[4], GINGER_CUTTERS[0].x, BOARD_FOOT);
        }
        const cutter = GINGER_CUTTERS[index];
        ctx.save();
        ctx.translate(cutter.x, cutter.y + state.depth * CUTTER_PRESS_PX);
        ctx.scale(CUTTER_SCALE, CUTTER_SCALE);
        atlas.draw(ctx, `gingerbread.cutter.${cutter.name}`, 0, 0);
        ctx.restore();
        return true;
    }
    const uneven = state.form === 'medovik_roll' && state.pressure.some(depth => !shapeInTarget(depth));
    const dough = progress > 0.3 || done ? frames[uneven ? 3 : 2] : frames[0];
    atlas.draw(ctx, dough, x, BOARD_FOOT);
    if (!done) atlas.draw(ctx, 'new_year.rolling_pin', x, y - 11 + progress * 24);
    return true;
}

function drawHerringGratingPile(ctx, atlas, depth, index) {
    const vegetable = HERRING_GRATED_FOOD[index];
    const x = HERRING_PILE_X[index];
    const coarse = depth < BALANCE.shape.evenMin;
    ctx.save();
    ctx.translate(x, HERRING_GRATED_FOOT);
    if (coarse) ctx.scale(HERRING_COARSE_PILE.x, HERRING_COARSE_PILE.y);
    else if (!shapeInTarget(depth)) ctx.scale(HERRING_PACKED_PILE.x, HERRING_PACKED_PILE.y);
    atlas.draw(ctx, `herring.${vegetable}`, 0, 0);
    ctx.restore();
    if (coarse) {
        const { x: offset, w, h } = HERRING_COARSE_PIECE;
        atlas.drawFrameBox(ctx, `herring.peeled.${vegetable}`, { x: x + offset, y: HERRING_GRATED_FOOT - h, w, h });
    }
}

const GINGER_SPOON = { depth: 5, radius: 17, rise: 5 };
const GINGER_SPOON_REACH = .6;
const MEDOVIK_SPOON = { depth: 6, radius: 15, rise: 7, angle: -.94 };
const MEDOVIK_WHISK = { depth: 6, radius: 12, rise: 3, scale: .86 };
const MEDOVIK_TOOL_REACH = .46;

export function drawNewYearMix(ctx, atlas, state, tip) {
    const frames = NEW_YEAR_MIX[state.product];
    if (!frames) return false;
    const progress = Math.min(1, state.work / state.passes);
    const ginger = state.product === 'ginger_dough';
    const bowl = mixBowl(state.product);
    const vessel = { x: bowl.x, bottom: ginger ? bowl.bottom : 180 };
    const surface = mixSurface(state.product);
    const drawSurface = () => drawMixStages(ctx, atlas, frames, vessel, progress, MIX_RIBBONS_AT);
    drawSurface();
    if (state.phase === 'done') return true;
    const tool = tip ? mixToolPoint(tip, surface, bowl) : { x: surface.x + 14, y: surface.y + 6, pose: 'down' };
    const utensil = mixTool(state.product);
    if (ginger) {
        const contact = stirSpoonPoint(tool, surface, GINGER_SPOON_REACH);
        drawSpoonInBatter(ctx, atlas, contact, GINGER_SPOON, drawSurface);
    } else {
        const contact = stirSpoonPoint(tool, surface, MEDOVIK_TOOL_REACH);
        if (utensil === 'spoon') drawSpoonInBatter(ctx, atlas, contact, MEDOVIK_SPOON, drawSurface);
        else drawWhiskInBatter(ctx, contact, surface, MEDOVIK_WHISK, drawSurface);
    }
    return true;
}

export function drawNewYearHeat(ctx, atlas, output, state, position, time, reduce) {
    const frame = newYearHeatFrame(output, state.zone);
    if (!frame) return false;
    const { x, y } = position;
    if (state.phase === 'frying') atlas.draw(ctx, 'flame', POT.burner.x, 193, reduce ? 0 : time);
    atlas.draw(ctx, frame, x, y);
    if (state.phase === 'frying' && state.zone !== 'raw' && output !== 'herring_coat.boiled') {
        const steam = reduce ? 0 : time;
        atlas.draw(ctx, 'steam', x - 5, y - 39, steam);
    }
    return true;
}

function moveBetween(start, end, progress) {
    const fraction = Math.max(0, Math.min(1, progress));
    const eased = fraction ** 2 * (3 - 2 * fraction);
    return { x: start.x + (end.x - start.x) * eased, y: start.y + (end.y - start.y) * eased };
}

function ladlePosition(progress, release) {
    if (progress < LADLE.dipAt) return moveBetween(LADLE.rest, LADLE.dip, progress / LADLE.dipAt);
    if (progress < LADLE.liftAt) {
        return moveBetween(LADLE.dip, LADLE.lift, (progress - LADLE.dipAt) / (LADLE.liftAt - LADLE.dipAt));
    }
    const finishing = { x: LADLE.pour.x + LADLE.releaseReach, y: LADLE.pour.y - LADLE.releaseLift };
    if (release > 0) return moveBetween(LADLE.pour, finishing, release);
    return moveBetween(LADLE.lift, LADLE.pour, (progress - LADLE.liftAt) / (1 - LADLE.liftAt));
}

function drawMulledMug(ctx, atlas, amount, cloudy) {
    const { x, y } = MULLED_MUG;
    if (amount === 0) {
        atlas.draw(ctx, 'mulled.mug.empty', x, y);
        return MUG_LEVELS.empty;
    }
    const full = amount >= BALANCE.dose.lowBelow;
    if (cloudy) {
        atlas.draw(ctx, full ? 'mulled.mug.cloudy' : 'mulled.mug.cloudy.low', x, y);
        return full ? MUG_LEVELS.cloudyFull : MUG_LEVELS.cloudyLow;
    }
    atlas.draw(ctx, full ? 'mulled.mug.full' : 'mulled.mug.low', x, y);
    return full ? MUG_LEVELS.full : MUG_LEVELS.low;
}

function drawMulledLadle(ctx, atlas, state, time, reduce, resultAge) {
    const cloudy = ['overdone', 'burnt', 'monolith'].includes(state.mulledHeat);
    const colors = cloudy ? FOAM : WINE;
    const progress = state.phase === 'done' ? 0 : (state.scoop ?? 0) / MULLED_SCOOP_SEC;
    const tookLiquid = progress >= LADLE.liftAt || state.amount > 0;
    const pot = cloudy ? 'mulled.pot.foam' : 'mulled.pot.spiced';
    const potFrame = tookLiquid ? `${pot}.low` : `${pot}.small`;
    atlas.draw(ctx, potFrame, MULLED_POT.x, MULLED_POT.y);
    const surfaceY = drawMulledMug(ctx, atlas, state.amount, cloudy);
    const dripping = state.phase === 'dripping';
    const remaining = dripping ? state.drip / BALANCE.dose.dripSec : 1;
    const release = dripping ? Math.max(0, 1 - remaining / 0.6) : 0;
    const returning = !reduce && state.phase === 'done' && resultAge < LADLE_RETURN_SEC && state.amount > 0;
    const lip = returning
        ? moveBetween(ladlePosition(1, 1), LADLE.rest, resultAge / LADLE_RETURN_SEC)
        : ladlePosition(reduce && progress >= LADLE.dipAt ? 1 : progress, release);
    const bend = MULLED_MUG.insideX - LADLE.pour.x;
    const clock = reduce ? 0 : time;
    if (dripping) {
        const nozzle = { ...lip, bend, released: { ...LADLE.pour, bend } };
        drawReleasingStream(ctx, nozzle, surfaceY, state.flow, clock, colors, remaining);
    } else if (progress >= 1 && state.flow > 0) {
        drawPourImpact(ctx, MULLED_MUG.insideX, surfaceY, state.flow, clock, colors, 4);
        drawLiquidStream(ctx, lip, surfaceY, bend, state.flow, clock, colors);
    }

    ctx.save();
    ctx.translate(lip.x, lip.y);
    const tilt = LADLE.tipRad * state.tilt * (1 - release);
    ctx.rotate(tilt);
    const loaded = progress >= LADLE.dipAt && !returning;
    drawWineScoop(ctx, atlas, colors, loaded ? 1 - release : 0, tilt);
    ctx.restore();
    if (progress < LADLE.liftAt && !returning) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(MULLED_POT.x - 30, MULLED_POT.rimY, 60, MULLED_POT.y - MULLED_POT.rimY);
        ctx.clip();
        atlas.draw(ctx, potFrame, MULLED_POT.x, MULLED_POT.y);
        ctx.restore();
    }
    return { x: MULLED_MUG.markX, y: MUG_LEVELS.full };
}

export function drawNewYearDose(ctx, atlas, state, time, reduce, resultAge) {
    if (!NEW_YEAR_DOSE[state.source]) return null;
    if (state.source === 'mulled_ladle') return drawMulledLadle(ctx, atlas, state, time, reduce, resultAge);
    const active = state.tilt > 0 || state.phase === 'dripping';
    const receiver = POT_RECEIVER;
    const fill = Math.min(1, state.amount / BALANCE.dose.lowBelow);
    const surfaceY = WINE_POT_LEVELS.empty + (WINE_POT_LEVELS.wine - WINE_POT_LEVELS.empty) * fill;
    atlas.draw(ctx, fill === 1 ? 'mulled.pot.wine' : 'mulled.pot.empty', receiver.x, receiver.y);
    if (fill > 0 && fill < 1) {
        ctx.save();
        ctx.translate(receiver.x, surfaceY);
        ctx.scale(.80 + .20 * fill, .26 + .74 * fill);
        atlas.draw(ctx, 'mulled.wine.surface', 0, 0);
        ctx.restore();
        atlas.draw(ctx, 'mulled.wine.front', receiver.x, receiver.y);
    }
    if (active) drawWinePour(ctx, atlas, state, surfaceY, reduce ? 0 : time);
    else {
        atlas.draw(ctx, 'serve.shadow', SOURCE_START.x, SOURCE_START.y);
        atlas.draw(ctx, 'red_wine.raw', SOURCE_START.x, SOURCE_START.y);
    }
    return { x: 167, y: WINE_POT_LEVELS.wine };
}

function drawWinePour(ctx, atlas, state, surfaceY, clock) {
    const tilt = state.tilt;
    const lip = { x: BOTTLE_LIP.x - (1 - tilt) * 8, y: BOTTLE_LIP.y - (1 - tilt) * 8 };
    const bend = POT_RECEIVER.x - lip.x;
    const stream = { ...lip, bend, exitDepth: surfaceY - lip.y };
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, 180, WINE_POT_FRONT_Y);
    ctx.clip();
    if (state.phase === 'dripping') {
        const remaining = state.drip / BALANCE.dose.dripSec;
        drawReleasingStream(ctx, { ...stream, released: stream }, surfaceY, 0.55, clock, WINE, remaining);
    } else {
        drawLiquidStream(ctx, stream, surfaceY, bend, 0.35 + state.flow, clock, WINE);
        drawPourImpact(ctx, POT_RECEIVER.x, surfaceY, state.flow, clock, WINE, 7);
    }
    ctx.restore();
    ctx.save();
    ctx.translate(lip.x, lip.y);
    ctx.rotate(BOTTLE_TIP_RAD * (1 - tilt));
    atlas.draw(ctx, 'mulled.bottle.tilt', 0, 0);
    ctx.restore();
}

function drawIcing(ctx, marks) {
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    for (const { points } of marks) {
        if (!points.length) continue;
        ctx.beginPath();
        ctx.moveTo(points[0], points[1]);
        if (points.length === 2) ctx.lineTo(points[0] + 0.1, points[1]);
        for (let index = 2; index < points.length; index += 2) ctx.lineTo(points[index], points[index + 1]);
        ctx.strokeStyle = ICING.edge;
        ctx.lineWidth = ICING_WIDTH + 0.7;
        ctx.stroke();
        ctx.strokeStyle = ICING.body;
        ctx.lineWidth = ICING_WIDTH;
        ctx.stroke();
    }
    ctx.restore();
}

function drawCookieIcing(ctx, atlas, marks, surface, puddle, contour) {
    const { x, y, radiusX, radiusY } = surface;
    const samples = [];
    let offsetX = 0;
    let offsetY = 0;
    for (const { points } of marks) {
        for (let index = 0; index < points.length; index += 2) {
            const dx = points[index] - x;
            const dy = points[index + 1] - y;
            if ((dx / radiusX) ** 2 + (dy / radiusY) ** 2 > 1) continue;
            samples.push(points[index], points[index + 1]);
            offsetX += dx;
            offsetY += dy;
        }
    }
    if (!samples.length) return;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(...contour[0]);
    for (const point of contour.slice(1)) ctx.lineTo(...point);
    ctx.closePath();
    ctx.clip();
    if (icingOverflow([{ points: samples }]) && atlas.has(puddle)) {
        const halfWidth = radiusX * ICING_PUDDLE_REACH;
        const halfHeight = radiusY * ICING_PUDDLE_REACH;
        const shift = ICING_PUDDLE_OFFSET / (samples.length / 2);
        atlas.drawFrameBox(ctx, puddle, {
            x: x + offsetX * shift - halfWidth, y: y + offsetY * shift - halfHeight,
            w: 2 * halfWidth, h: 2 * halfHeight,
        });
    } else drawIcing(ctx, marks);
    ctx.restore();
}

function drawGingerbread(ctx, atlas, state, portion, carry) {
    drawVesselShadow(ctx, atlas, 'serve.plate', PLATE.x, PLATE.y, GINGER_PLATTER);
    atlas.drawFrameBox(ctx, 'serve.plate', GINGER_PLATTER);
    if (!portion || !state.placements[0]) return;
    atlas.draw(ctx, gingerbreadServingFrame(portion.tags), PLATE.x, 166);
    const marks = state.artwork ?? [];
    const live = carry?.stroke?.points.length ? [carry.stroke] : [];
    const icing = [...marks, ...live];
    for (const [index, surface] of GINGERBREAD_SURFACES.entries()) {
        drawCookieIcing(ctx, atlas, icing, surface, GINGERBREAD_PUDDLES[index], ICING_CONTOURS[index]);
    }
    if (state.phase !== 'decorating') return;
    if (!live.length) {
        if (!marks.length) {
            for (const contour of ICING_CONTOURS) paintServingTarget(ctx, { points: contour });
        }
        atlas.draw(ctx, 'gingerbread.bag', 141, 211);
    }
    else {
        const { points } = live[0];
        const from = { x: points.at(-2), y: points.at(-1) - 6 };
        drawLiquidStream(ctx, from, points.at(-1), 0, 0.1, 0, ICING);
        atlas.draw(ctx, 'gingerbread.bag', from.x + 7, from.y);
    }
}

function drawHerringInRing(ctx, atlas, whole, ring) {
    const box = { x: ring.x - RING.w / 2, y: ring.y - RING.h, w: RING.w, h: RING.h };
    atlas.drawFrameBox(ctx, 'herring.ring', box);
    atlas.draw(ctx, whole, PLATE.x, PLATE_FOOT);

    // Передняя стенка закрывает салат, задняя видна через кольцо с дальней стороны.
    const rimY = box.y + RING.h * 0.36;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(ring.x, rimY, RING.w / 2, RING.h * 0.34, 0, 0, Math.PI);
    ctx.lineTo(box.x, ring.y);
    ctx.lineTo(box.x + box.w, ring.y);
    ctx.closePath();
    ctx.clip();
    atlas.drawFrameBox(ctx, 'herring.ring', box);
    ctx.restore();
}

function drawHolidayServingFrame(ctx, atlas, frame) {
    const size = atlas.frameSize(frame);
    if (!size) return;
    const scale = HOLIDAY_PLATE_WIDTH / size.width;
    ctx.save();
    ctx.translate(PLATE.x, PLATE_FOOT);
    ctx.scale(scale, scale);
    atlas.draw(ctx, frame, 0, 0);
    ctx.restore();
}

function drawHerringRelease(ctx, atlas, outcome, progress) {
    const whole = outcome === 'golden' ? 'herring.intact' : `herring.intact.${outcome}`;
    if (progress >= RING.offscreenAt) {
        drawHolidayServingFrame(ctx, atlas, progress < RING.cutAt ? whole : `herring.serve.${outcome}`);
        return;
    }
    const rise = moveBetween(RING, { x: RING.x, y: RING.y - RING.lift }, progress / RING.liftedAt);
    const ring = moveBetween(rise, { x: RING.exitX, y: rise.y }, (progress - RING.liftedAt) / (RING.offscreenAt - RING.liftedAt));
    const size = atlas.frameSize(whole);
    if (!size) return;
    const scale = HOLIDAY_PLATE_WIDTH / size.width;
    ctx.save();
    ctx.translate(PLATE.x, PLATE_FOOT);
    ctx.scale(scale, scale);
    ctx.translate(-PLATE.x, -PLATE_FOOT);
    drawHerringInRing(ctx, atlas, whole, ring);
    ctx.restore();
}

export function drawRawHerringPortion(ctx, atlas, x, y, maxWidth, maxHeight) {
    return drawHerringInRingPortion(ctx, atlas, 'herring.intact.raw', x, y, maxWidth, maxHeight);
}

function drawHerringInRingPortion(ctx, atlas, whole, x, y, maxWidth, maxHeight) {
    const size = atlas.frameSize?.(whole);
    if (!size) return false;
    const scale = Math.min(maxWidth / size.width, maxHeight / size.height);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.translate(-PLATE.x, -PLATE_FOOT);
    drawHerringInRing(ctx, atlas, whole, RING);
    ctx.restore();
    return true;
}

export function drawMedovikKnife(ctx, atlas, progress, drawFood) {
    if (progress >= MEDOVIK_SLICE_REVEAL) return;
    drawPortionKnife(ctx, atlas, MEDOVIK_CUT, progress / MEDOVIK_SLICE_REVEAL, drawFood);
}

function drawServingGesture(ctx, atlas, layout, outcome, bake, uneven, progress) {
    if (layout === 'herring_coat') {
        drawHerringRelease(ctx, atlas, outcome, progress);
        return true;
    }
    if (layout === 'medovik') {
        let cake = medovikBakeFrame('medovik.coated', bake, uneven);
        if (progress >= MEDOVIK_SLICE_REVEAL) {
            cake = bake === 'golden' && outcome !== 'golden' ? `medovik.serve.${outcome}` : medovikBakeFrame('medovik.open', bake, uneven);
        }
        drawHolidayServingFrame(ctx, atlas, cake);
        drawMedovikKnife(ctx, atlas, progress, target => atlas.draw(target, cake, PLATE.x, PLATE_FOOT));
        return true;
    }
    if (layout === 'mulled_drink') {
        atlas.draw(ctx, mulledMug(outcome), PLATE.x, PLATE_FOOT);
        const x = ORANGE_HOME.x + (ORANGE_RIM.x - ORANGE_HOME.x) * progress;
        const y = ORANGE_HOME.y + (ORANGE_RIM.y - ORANGE_HOME.y) * progress - Math.sin(Math.PI * progress) * 18;
        atlas.draw(ctx, 'orange.wheel', x, y);
        return true;
    }
    return false;
}

function mulledSourceFoot(point) {
    const opening = PLATE_LAYOUTS.mulled_spice.zones[1];
    const distance = Math.hypot(point.x - opening.x, point.y - opening.y);
    const lift = WINE_ADDITION_LIFT_PX * (1 - Math.min(1, distance / WINE_ADDITION_REACH_PX));
    return { x: point.x, y: point.y + 11 - lift };
}

function drawMulledSource(ctx, atlas, frame, point) {
    const size = atlas.frameSize(frame);
    if (!size) return;
    const { width, height } = size;
    const scale = Math.min(1, ASSEMBLY_SOURCE.w / width, ASSEMBLY_SOURCE.h / height);
    ctx.save();
    ctx.translate(point.x, point.y);
    ctx.scale(scale, scale);
    atlas.draw(ctx, frame, 0, 0);
    ctx.restore();
}

function mulledApproach(origin, age) {
    return moveBetween(origin, WINE_ADDITION_HOVER, age / WINE_APPROACH_END);
}

function drawSourceSaucer(ctx, atlas, { x, y }, width) {
    const frame = 'serve.plate.ivory';
    const size = atlas.frameSize(frame);
    if (!size) return;
    const height = width * size.height / size.width;
    atlas.drawFrameBox(ctx, frame, { x: x - width / 2, y: y - height, w: width, h: height });
}

function drawMulledAddition(ctx, atlas, count, motion) {
    const drop = motion?.release;
    const age = drop ? Math.min(1, (motion.time - drop.at) / MULLED_ADDITION_SEC) : 1;
    const moving = age < 1;
    const oranges = count === 2;
    const home = mulledSourceFoot(PLATE_LAYOUTS.mulled_spice.homes[oranges ? 1 : 2]);
    const origin = moving && (drop.start ? mulledSourceFoot(drop.point) : home);
    if (!oranges) {
        atlas.draw(ctx, WINE_ASSEMBLY_ORANGE, PLATE.x, ASSEMBLY_FOOT);
        if (moving && age < WINE_APPROACH_END) {
            drawMulledSource(ctx, atlas, 'mulled_spices.raw', mulledApproach(origin, age));
            return;
        }
        const fall = Math.max(0, Math.min(1, (age - WINE_APPROACH_END) / (WINE_ADDITION_RETURN_AT - WINE_APPROACH_END)));
        const bowl = moveBetween(WINE_ADDITION_HOVER, home, (age - WINE_ADDITION_RETURN_AT) / (1 - WINE_ADDITION_RETURN_AT));
        drawMulledSource(ctx, atlas, 'mulled.spices.bowl', bowl);
        atlas.draw(ctx, 'mulled.spices.landed', PLATE.x, ASSEMBLY_FOOT -
            (PLATE.y - WINE_ADDITION_HOVER.y) * (1 - fall ** 2));
        return;
    }
    const settled = Math.max(0, Math.min(1, (age - .72) / .28));
    atlas.draw(ctx, moving ? 'mulled.pot.wine' : WINE_ASSEMBLY_ORANGE, PLATE.x, ASSEMBLY_FOOT);
    if (!moving) return;
    if (age < WINE_APPROACH_END) {
        drawMulledSource(ctx, atlas, 'orange.rounds', mulledApproach(origin, age));
        return;
    }
    ctx.save();
    const { left, top, width, height } = WINE_ORANGE_INSERT;
    ctx.beginPath();
    ctx.rect(PLATE.x + left, ASSEMBLY_FOOT + top, width, height);
    ctx.clip();
    ctx.globalAlpha *= settled;
    atlas.draw(ctx, WINE_ASSEMBLY_ORANGE, PLATE.x, ASSEMBLY_FOOT);
    ctx.restore();
    for (const { x, y, width, delay, sway } of WINE_ORANGE_LANDINGS) {
        const start = WINE_APPROACH_END + delay;
        const fall = Math.max(0, Math.min(1, (age - start) / (.84 - start)));
        const spot = moveBetween(WINE_ADDITION_HOVER, { x: PLATE.x + x, y }, fall);
        const height = width * .66;
        ctx.save();
        ctx.globalAlpha *= 1 - settled;
        atlas.drawFrameBox(ctx, 'orange.wheel', { x: spot.x - width / 2 + sway * (1 - fall),
            y: spot.y - height, w: width, h: height });
        ctx.restore();
    }
}

export function drawNewYearPlate(ctx, atlas, state, portions, controls, progress = 1, filling, motion) {
    const { layout, placements } = state;
    if (!NEW_YEAR_PLATES[layout]) return false;
    const { carry, targetPortion } = controls ?? {};
    if (layout === 'gingerbread') {
        drawGingerbread(ctx, atlas, state, portions[0], carry);
        return true;
    }
    const { frame, homes, zones } = PLATE_LAYOUTS[layout];
    const count = placements.filter(Boolean).length;
    const main = portions[0];
    const tags = main?.tags ?? state.foodTags;
    const outcome = newYearOutcome(layout, tags);
    const bake = medovikBakeStage(tags);
    const uneven = medovikUnevenRoll(tags) || outcome === 'crooked';
    const layersOutcome = layout === 'herring_layers' && newYearOutcome('herring_coat',
        [...portions.flatMap(portion => portion?.tags ?? []),
            ...(state.result?.outcome === 'messy' ? ['herring_coat_layer_messy'] : [])]);
    const rawBeet = layout === 'herring_layers' && portions.some(portion => hasRawBeet(portion?.tags));
    const holidayServing = layout === 'herring_coat' || layout === 'medovik';
    if (layout === 'herring_coat' && state.phase === 'opening') {
        drawHerringRelease(ctx, atlas, outcome, 0);
        return true;
    }
    if (count && (progress < 1 || layout === 'medovik' && state.phase === 'opening') &&
        drawServingGesture(ctx, atlas, layout, outcome, bake, uneven, state.phase === 'opening' ? 0 : progress)) return true;
    let drawn = frame;
    if (layout === 'medovik_stack' && count) drawn = medovikBakeFrame(`medovik.stack.${count}`, bake, uneven);
    else if (layout === 'medovik_crumb') drawn = medovikBakeFrame(count ? 'medovik.coated' : frame, bake, uneven);
    else if (count && main) {
        if (layout === 'herring_coat') drawn = `herring.serve.${outcome}`;
        if (layout === 'medovik') {
            if (state.phase === 'opening') drawn = medovikBakeFrame('medovik.coated', bake, uneven);
            else drawn = bake === 'golden' ? `medovik.serve.${outcome}` : medovikBakeFrame('medovik.serve.golden', bake);
        }
        if (layout === 'mulled_drink') {
            drawn = state.phase === 'opening' ? mulledMug(outcome) : `mulled.serve.${outcome}`;
        }
    }
    if (layout === 'herring_layers') {
        const drawLayer = layer => {
            if (rawBeet && layer >= HERRING_BEET_LAYER) {
                const whole = layer === HERRING_BEET_LAYER ? 'herring.intact.raw.unfinished' : 'herring.intact.raw';
                drawHerringInRing(ctx, atlas, whole, RING);
            } else {
                const frame = layer === HERRING_BEET_LAYER + 1 && layersOutcome === 'smeared'
                    ? 'herring.layer.8.smeared' : `herring.layer.${layer}`;
                atlas.draw(ctx, frame, PLATE.x, ASSEMBLY_FOOT);
            }
        };
        drawFillingLayer(ctx, filling, () => drawLayer(count - 1), () => drawLayer(count));
    } else if (holidayServing) {
        drawHolidayServingFrame(ctx, atlas, count ? drawn : 'serve.plate.ivory');
    } else if (layout === 'mulled_spice' && count >= 2) {
        drawMulledAddition(ctx, atlas, count, motion);
    } else if (layout === 'medovik_stack' || layout === 'medovik_crumb') {
        const previous = layout === 'medovik_stack' ? `medovik.stack.${count - 1}` : frame;
        const before = count < 2 && layout === 'medovik_stack' ? 'medovik.stack.0' : medovikBakeFrame(previous, bake, uneven);
        const drawLayer = layout === 'medovik_stack' ? drawFillingBlend : drawFillingLayer;
        drawLayer(ctx, filling, () => atlas.draw(ctx, before, PLATE.x, ASSEMBLY_FOOT),
            () => atlas.draw(ctx, drawn, PLATE.x, ASSEMBLY_FOOT));
    } else atlas.draw(ctx, drawn, PLATE.x, ASSEMBLY_FOOT);
    if (controls && layout === 'medovik_stack') {
        const home = homes[0];
        drawSourceSaucer(ctx, atlas, { x: home.x, y: home.y + 16 }, DISK_PLATE_WIDTH_PX);
    }
    if (controls && layout === 'mulled_spice') {
        const home = homes[1];
        drawSourceSaucer(ctx, atlas, { x: home.x, y: home.y + 18 }, ORANGE_SAUCER_WIDTH_PX);
    }
    if (controls && state.phase === 'opening' && layout === 'mulled_drink') {
        drawSourceSaucer(ctx, atlas, { x: ORANGE_HOME.x, y: ORANGE_HOME.y + 7 }, ORANGE_SAUCER_WIDTH_PX);
        atlas.draw(ctx, 'orange.wheel', ORANGE_HOME.x, ORANGE_HOME.y);
    }
    if (targetPortion) {
        const index = state.portions.findIndex((portion, slot) => portion === targetPortion && acceptsPortion(state, slot));
        const zone = zones[index];
        if (zone) {
            ctx.beginPath();
            ctx.ellipse(zone.x, zone.y, zone.radiusX, zone.radiusY, 0, 0, Math.PI * 2);
            ctx.strokeStyle = '#fff0bd';
            ctx.stroke();
        }
    }
    if (!controls || state.phase !== 'plating') return true;
    for (const [index, id] of state.portions.entries()) {
        if (!acceptsPortion(state, index) || isFillingBowl(layout, index, id)) continue;
        if (controls.hiddenSources?.has(index) || controls.hideCarry && carry?.portion === id) continue;
        const point = carry?.portion === id ? carry : homes[index];
        const sourceBox = holidayServing ? HOLIDAY_SOURCE : ASSEMBLY_SOURCE;
        if (layout === 'herring_coat' && outcome !== 'golden' &&
            drawHerringInRingPortion(ctx, atlas, `herring.intact.${outcome}`, point.x, point.y + 11, sourceBox.w, sourceBox.h)) continue;
        let source = ASSEMBLY_SOURCES[layout][index];
        if (!source) continue;
        if (source === 'medovik.disk' || source === 'medovik.crumbs' || source === 'medovik.coated') {
            source = medovikBakeFrame(source, bake, uneven && source !== 'medovik.crumbs');
        }
        if (layout === 'mulled_drink' && outcome === 'boiled') source = mulledMug(outcome);
        const { width, height } = atlas.frameSize(source) ?? {};
        if (!width) continue;
        const disk = source.startsWith('medovik.disk');
        const stackDisk = disk && medovikBakeFrame('serve.medovik.disk', bake, uneven);
        const aligned = stackDisk && atlas.has(stackDisk);
        const scale = aligned ? 1 : disk ? MEDOVIK_DISK_SCALE : Math.min(1, sourceBox.w / width, sourceBox.h / height);
        ctx.save();
        let foot = { x: point.x, y: point.y + 11 };
        if (layout === 'mulled_spice' && carry?.portion === id) foot = mulledSourceFoot(point);
        if (disk && carry?.portion === id) {
            const zone = zones[index];
            const approach = Math.max(0, 1 - Math.hypot(point.x - zone.x, point.y - zone.y) / DISK_PLATE_WIDTH_PX);
            const stackFoot = ASSEMBLY_FOOT - DISK_FOOT_INSET_PX - Math.floor(index / 2) * MEDOVIK_LAYER_RISE_PX;
            foot = moveBetween(foot, { x: PLATE.x, y: stackFoot }, approach);
        }
        ctx.translate(foot.x, foot.y);
        ctx.scale(scale, scale);
        atlas.draw(ctx, aligned ? stackDisk : source, 0, 0);
        ctx.restore();
    }
    return true;
}
