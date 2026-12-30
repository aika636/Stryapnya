import { drawSpoonInBatter, drawWhiskInBatter, stirSpoonPoint } from './stir-spoon.js?v=0.11.0';
import { BALANCE } from '../core/balance.js?v=0.11.0';
import { LATTE_SURFACE } from '../core/desserts.js?v=0.11.0';
import { POT } from '../core/gesture.js?v=0.11.0';
import { MIX_BOWL, mixSurface, mixTool } from '../core/mix.js?v=0.11.0';
import { doseSourceFill, vesselLevelFrame, drawDoseStream, drawLiquidStream, drawPourRipple, drawReleasingStream } from './pour-effects.js?v=0.11.0';
import { drawMixFold, drawMixStages, mixToolPoint } from './mix-art.js?v=0.11.0';

const MIX_FRAMES = {
    fondant_eggs: ['fondant.eggs.raw', 'fondant.eggs.ribbons', 'fondant.eggs.smooth'],
    fondant_batter: ['fondant.batter.raw', 'fondant.batter.ribbons', 'fondant.batter.smooth'],
    latte_foam: ['latte.pitcher.milk', 'latte.pitcher.coarse', 'latte.pitcher.foam'],
};
const MIX_STAGE_AT = { ribbons: 0.3, smooth: 0.86 };
const MIX_TOOL_ANGLE = -Math.PI * 0.39;
const FONDANT_SPOON = { depth: 6, radius: 14, rise: 3, angle: MIX_TOOL_ANGLE };
const FONDANT_WHISK = { depth: 7, radius: 12, rise: 3 };
const FONDANT_WHISK_REACH = .53;
const MIX_TOOL_HEAD_OFFSET = 5;
const DOSE_RECEIVER = { x: 122, y: 191 };
const DOSE_SOURCE = { x: 53, y: 143 };
const DOSE_SHADOW_OFFSET_PX = 1;
const BATTER_POUR_LIP = { x: 28, y: -10 };
const MILK_POUR_LIP = { x: 31.5, y: -34 };
const MILK_TILT_ANGLE = { low: -Math.PI / 20, high: Math.PI / 16 };
const MILK_LIP_TRAVEL = { x: 112, y: 109, across: 5, down: 7 };
const MILK_COLUMN_SEC = 0.19;
const CHOCOLATE = { body: '#6f301c', edge: '#452013', light: '#b4643a' };
const MILK = { body: '#f5e1bd', edge: '#c6a785', light: '#fff2d6' };
const COFFEE = { body: '#592b18', edge: '#35190f', light: '#a35b33' };
export const ESPRESSO_POUR_SEC = 1.3;
const COFFEE_CUP = { x: 94, y: 125, w: 72, h: 64 };
const COFFEE_SURFACE = { x: 126, bottomY: 156, fullY: 149, radiusX: 22, radiusY: 10 };
const MOKA_REST = { x: 52, y: 189 };
const MOKA_RAISED = { x: 95, y: 157 };
const MOKA_LIP = { x: 29, y: -37 };
const MOKA_UPRIGHT_ANGLE = -Math.PI / 7;
const COFFEE_POUR = { start: 0.19, end: 0.72, lastDrop: 0.91, rest: 0.94 };
const PLATE_BOTTOM = 194;
const PLATE_CENTER_X = 90;
const LATTE_FOAM_WIDTH = 2.8;
const LATTE_LIP_GAP = 12;
const LATTE_PITCHER_TO_LIP = { x: 32, y: -29 };
const FONDANT_HEATS = ['pale', 'golden', 'overdone', 'burnt'];
const OPEN_FONDANT_BOUNDS = { x: 40, y: 115, width: 100, height: 80 };
const GRATE_BOTTOM_Y = 193;
// Верхняя граница оставляет место шкале при максимальной обрезке фона.
const BATH_DRAG_BOUNDS = { left: 37, right: 143, top: 146, bottom: 217 };
const BATH_SEAM = { x: 25, y: -24 };
function drawFoamWhisk(ctx, atlas, { x, y }) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(MIX_TOOL_ANGLE);
    atlas.draw(ctx, 'mix.whisk.foam', -MIX_TOOL_HEAD_OFFSET, 0);
    ctx.restore();
}

export function drawFondantLatteMix(ctx, atlas, state, tip, reduce) {
    const frames = MIX_FRAMES[state.product];
    if (!frames) return false;
    const progress = state.uniformity / state.targetUniformity;
    const overworked = state.product === 'latte_foam' && state.work > state.passes + BALANCE.latte.extraFoamPasses;
    const stage = progress >= MIX_STAGE_AT.smooth && !overworked ? 2 : Number(progress >= MIX_STAGE_AT.ribbons);
    const frame = frames[stage];
    const drawSurface = () => {
        if (overworked) atlas.draw(ctx, frame, MIX_BOWL.x, MIX_BOWL.bottom);
        else drawMixStages(ctx, atlas, frames, MIX_BOWL, Math.min(1, progress / MIX_STAGE_AT.smooth), MIX_STAGE_AT.ribbons);
    };
    drawSurface();
    if (state.phase === 'done') return true;
    const surface = mixSurface(state.product);
    const tool = mixToolPoint(tip ?? MIX_BOWL, surface);
    if (tip && !reduce) drawMixFold(ctx, atlas, frame, MIX_BOWL, surface, tool);
    if (mixTool(state.product) === 'spoon') {
        drawSpoonInBatter(ctx, atlas, stirSpoonPoint(tool, surface), FONDANT_SPOON, drawSurface);
    } else if (state.product === 'fondant_eggs') {
        const contact = stirSpoonPoint(tool, surface, FONDANT_WHISK_REACH);
        drawWhiskInBatter(ctx, contact, surface, FONDANT_WHISK, drawSurface);
    } else drawFoamWhisk(ctx, atlas, tool);
    return true;
}

function drawChocolateBath(ctx, atlas, state, x, y, time) {
    const { left, right, top, bottom } = BATH_DRAG_BOUNDS;
    const center = Math.max(left, Math.min(right, x));
    const base = Math.max(top, Math.min(bottom, y));
    const melted = Math.min(1, state.t / state.ws);
    if (melted < 1) atlas.draw(ctx, 'fondant.bath.raw', center, base);
    if (melted > 0) {
        ctx.save();
        ctx.globalAlpha *= melted;
        atlas.draw(ctx, 'fondant.bath.melted', center, base);
        ctx.restore();
    }
    if (state.phase === 'frying' && state.zone !== 'raw' && x === POT.burner.x && y === POT.burner.y) {
        atlas.draw(ctx, 'steam', center + BATH_SEAM.x, base + BATH_SEAM.y, time);
    }
}

function drawCoffeeInCup(ctx, atlas, fill) {
    if (fill === 1) {
        atlas.drawFrameBox(ctx, 'latte.cup.espresso', COFFEE_CUP);
        return;
    }
    atlas.drawFrameBox(ctx, 'latte.cup.empty', COFFEE_CUP);
    if (fill === 0) return;
    const { x, bottomY, fullY, radiusX, radiusY } = COFFEE_SURFACE;
    const y = bottomY + (fullY - bottomY) * fill;
    const scale = Math.sqrt(fill);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(x, y, radiusX * scale, radiusY * scale, 0, 0, 2 * Math.PI);
    ctx.clip();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.translate(-x, -fullY);
    atlas.drawFrameBox(ctx, 'latte.cup.espresso', COFFEE_CUP);
    ctx.restore();
}

function drawEspressoPour(ctx, atlas, time, transition, reduce) {
    const progress = reduce ? 1 : transition.age / transition.duration;
    const { start, end, lastDrop, rest } = COFFEE_POUR;
    const fill = Math.min(1, Math.max(0, (progress - start) / (end - start)));
    drawCoffeeInCup(ctx, atlas, fill);
    const lift = Math.min(1, progress / start, Math.max(0, (rest - progress) / (rest - end)));
    if (lift === 0) {
        atlas.draw(ctx, 'latte.moka', MOKA_REST.x, MOKA_REST.y);
        return;
    }
    const x = MOKA_REST.x + (MOKA_RAISED.x - MOKA_REST.x) * lift;
    const y = MOKA_REST.y + (MOKA_RAISED.y - MOKA_REST.y) * lift;
    if (fill > 0 && progress < lastDrop) {
        const { x: surfaceX, bottomY, fullY } = COFFEE_SURFACE;
        const surfaceY = bottomY + (fullY - bottomY) * fill;
        const from = { x: x + MOKA_LIP.x, y: y + MOKA_LIP.y };
        const bend = surfaceX - from.x;
        if (progress < end) drawLiquidStream(ctx, from, surfaceY, bend, 0.35, time, COFFEE);
        else {
            const nozzle = { x: MOKA_RAISED.x + MOKA_LIP.x, y: MOKA_RAISED.y + MOKA_LIP.y };
            const remaining = (lastDrop - progress) / (lastDrop - end);
            drawReleasingStream(ctx, { ...from, bend, released: { ...nozzle, bend: surfaceX - nozzle.x } },
                surfaceY, 0.35, time, COFFEE, remaining);
        }
    }
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(MOKA_UPRIGHT_ANGLE * (1 - lift));
    atlas.draw(ctx, 'latte.moka.tilt', 0, 0);
    ctx.restore();
}

export function drawFondantLatteHeat(ctx, atlas, product, state, position, time, transition, reduce) {
    if (!['fondant_chocolate', 'latte_milk', 'latte_coffee'].includes(product)) return false;
    const { x, y } = position;
    if (state.phase === 'frying') {
        const flameX = product === 'fondant_chocolate' ? POT.burner.x : x;
        atlas.draw(ctx, 'flame', flameX, GRATE_BOTTOM_Y, time);
    }
    if (product === 'fondant_chocolate') {
        drawChocolateBath(ctx, atlas, state, x, y, time);
        return true;
    }
    if (product === 'latte_milk') {
        atlas.draw(ctx, 'latte.pitcher.milk', x, y);
        if (state.phase === 'frying' && state.zone !== 'raw') atlas.draw(ctx, 'steam', x, y - 51, time);
        return true;
    }
    if (transition) drawEspressoPour(ctx, atlas, time, transition, reduce);
    else atlas.draw(ctx, 'latte.moka', x, y);
    return true;
}

function milkStreamPoint(lip, surfaceY, distance, progress) {
    const fall = progress * (0.62 + 0.38 * progress);
    return { x: lip.x + distance * progress, y: lip.y + (surfaceY - lip.y) * fall };
}

function drawMilkStream(ctx, lip, surfaceY, tilt, flow, release, time) {
    const distance = 3 + 3 * tilt;
    const landingX = lip.x + distance;
    const tail = Math.min(1, release / MILK_COLUMN_SEC);
    if (tail < 1) {
        const start = milkStreamPoint(lip, surfaceY, distance, tail);
        const middle = milkStreamPoint(lip, surfaceY, distance, (1 + tail) / 2);
        const controlY = 2 * middle.y - (start.y + surfaceY) / 2;
        const width = (0.9 + 1.65 * flow) * (1 - 0.52 * tail);
        const endWidth = width * 0.7;
        const pulse = 0.32 * Math.sin(time * 17);
        ctx.fillStyle = MILK.body;
        ctx.beginPath();
        ctx.moveTo(start.x - width / 2, start.y);
        ctx.quadraticCurveTo(middle.x - width / 2 + pulse, controlY, landingX - endWidth / 2, surfaceY);
        ctx.lineTo(landingX + endWidth / 2, surfaceY);
        ctx.quadraticCurveTo(middle.x + width / 2 + pulse, controlY, start.x + width / 2, start.y);
        ctx.fill();
    }
    const dripStart = 0.12;
    if (release > dripStart) {
        const progress = (release - dripStart) / (BALANCE.dose.dripSec - dripStart);
        const drop = milkStreamPoint(lip, surfaceY, distance, progress);
        const radius = (0.45 + 0.28 * flow) * Math.sin(Math.PI * progress);
        ctx.fillStyle = MILK.light;
        ctx.beginPath();
        ctx.ellipse(drop.x, drop.y, radius, radius * (1 + progress), 0, 0, 2 * Math.PI);
        ctx.fill();
    }
    ctx.save();
    ctx.globalAlpha *= 0.42 * (1 - release / BALANCE.dose.dripSec);
    const rippleAge = release ? Math.min(1, release / MILK_COLUMN_SEC) : time * 5 % 1;
    drawPourRipple(ctx, landingX, surfaceY, rippleAge, 3.6, MILK);
    ctx.restore();
}

function doseReturn(state) {
    if (state.phase !== 'dripping') return 0;
    const tail = state.drip / BALANCE.dose.dripSec;
    return 1 - Math.min(1, tail / 0.6);
}

function drawMilkDose(ctx, atlas, state, surfaceY, time) {
    const { tilt, flow, drip } = state;
    const amount = doseSourceFill(state);
    const upright = vesselLevelFrame('dose.latte_milk', amount);
    if (tilt === 0) {
        atlas.draw(ctx, 'serve.shadow', DOSE_SOURCE.x, DOSE_SOURCE.y + DOSE_SHADOW_OFFSET_PX);
        atlas.draw(ctx, upright, DOSE_SOURCE.x, DOSE_SOURCE.y);
        return;
    }
    const travel = MILK_LIP_TRAVEL;
    const lip = { x: travel.x + travel.across * tilt, y: travel.y + travel.down * tilt };
    const release = drip ? BALANCE.dose.dripSec - drip : 0;
    const { low, high } = MILK_TILT_ANGLE;
    const angle = low + (high - low) * tilt;
    const retreat = doseReturn(state);
    if (flow > 0) drawMilkStream(ctx, lip, surfaceY, tilt, Math.min(1, flow / state.perSec), release, time);

    // Точка отрыва остаётся над чашкой, пока сам молочник опускается на стол.
    ctx.save();
    if (retreat < .5) {
        const returnX = DOSE_SOURCE.x + MILK_POUR_LIP.x;
        const returnY = DOSE_SOURCE.y + MILK_POUR_LIP.y;
        ctx.translate(lip.x + (returnX - lip.x) * retreat, lip.y + (returnY - lip.y) * retreat);
        ctx.rotate(angle - retreat);
        atlas.draw(ctx, vesselLevelFrame('dose.latte_milk.tilt', amount), -MILK_POUR_LIP.x, -MILK_POUR_LIP.y);
    } else {
        const landing = 2 * retreat - 1;
        const raisedX = (lip.x + DOSE_SOURCE.x - MILK_POUR_LIP.x) / 2;
        const raisedY = (lip.y + DOSE_SOURCE.y - MILK_POUR_LIP.y) / 2;
        ctx.translate(raisedX + (DOSE_SOURCE.x - raisedX) * landing, raisedY + (DOSE_SOURCE.y - raisedY) * landing);
        ctx.rotate((angle + .5) * (1 - retreat));
        atlas.draw(ctx, upright, 0, 0);
    }
    ctx.restore();
}

export function drawFondantLatteDose(ctx, atlas, state, time) {
    const fondant = state.source === 'fondant_batter';
    const target = fondant
        ? (state.amount === 0 ? 'fondant.form.empty' : state.amount < BALANCE.dose.slowAt ? 'fondant.form.low' : 'oven.fondant.raw')
        : (state.amount < 0.2 ? 'latte.cup.espresso' : state.amount < BALANCE.dose.lowBelow ? 'latte.cup.blended' : 'latte.cup.full');
    const servingX = fondant ? DOSE_RECEIVER.x : DOSE_RECEIVER.x + 5;
    atlas.draw(ctx, target, servingX, DOSE_RECEIVER.y);
    const surfaceDrop = {
        'fondant.form.empty': 25, 'fondant.form.low': 33, 'oven.fondant.raw': 38,
        'latte.cup.espresso': 45, 'latte.cup.blended': 49, 'latte.cup.full': 54,
    };
    const surfaceY = DOSE_RECEIVER.y - surfaceDrop[target];
    if (!fondant) {
        drawMilkDose(ctx, atlas, state, surfaceY, time);
        return { x: servingX + 43, y: surfaceY };
    }
    const pouring = state.tilt > 0;
    const retreat = doseReturn(state);
    const travel = state.tilt * (1 - retreat);
    const x = DOSE_SOURCE.x + 22 * travel;
    const y = DOSE_SOURCE.y - 7 * travel;
    const lip = { x: x + BATTER_POUR_LIP.x, y: y + BATTER_POUR_LIP.y };
    if (state.flow > 0) {
        const remaining = state.drip > 0 ? state.drip / BALANCE.dose.dripSec : 1;
        const landingX = servingX - 12;
        drawDoseStream(ctx, lip, surfaceY, landingX - lip.x, Math.min(1, state.flow), time,
            CHOCOLATE, false, remaining);
    }
    const tipped = pouring && retreat < .5;
    const source = vesselLevelFrame(tipped ? 'dose.fondant_batter.tilt' : 'dose.fondant_batter', doseSourceFill(state));
    if (!pouring) atlas.draw(ctx, 'serve.shadow', x, y + DOSE_SHADOW_OFFSET_PX);
    ctx.save();
    ctx.translate(x, y);
    if (pouring && !tipped) ctx.rotate((1 - retreat) * .8);
    atlas.draw(ctx, source, 0, 0);
    ctx.restore();
    return { x: servingX + 34, y: surfaceY };
}

function foamStroke(ctx, points) {
    if (!points.length) return;
    ctx.lineWidth = LATTE_FOAM_WIDTH;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = ctx.fillStyle = MILK.light;
    ctx.beginPath();
    if (points.length === 2) {
        ctx.arc(points[0], points[1], LATTE_FOAM_WIDTH / 2, 0, 2 * Math.PI);
        ctx.fill();
        return;
    }
    ctx.moveTo(points[0], points[1]);
    for (let index = 2; index < points.length; index += 2) ctx.lineTo(points[index], points[index + 1]);
    ctx.stroke();
}

function drawFoam(ctx, artwork) {
    ctx.save();
    const { x, y, radiusX, radiusY } = LATTE_SURFACE;
    ctx.beginPath();
    ctx.ellipse(x, y, radiusX, radiusY, 0, 0, 2 * Math.PI);
    ctx.clip();
    for (const { points } of artwork) foamStroke(ctx, points);
    ctx.restore();
}

function fondantStage(portion) {
    if (FONDANT_HEATS.includes(portion?.outcome)) return portion.outcome;
    return FONDANT_HEATS.find(stage => portion?.tags?.includes(stage)) ?? 'golden';
}

export function latteCup(portion) {
    const low = portion?.outcome === 'low' || portion?.tags?.includes('dose_latte_milk_low');
    return low ? 'latte.cup.blended' : 'latte.cup.full';
}

function drawOpenFondant(ctx, atlas, progress) {
    const { x, y, width, height } = OPEN_FONDANT_BOUNDS;
    atlas.draw(ctx, 'fondant.intact', PLATE_CENTER_X, PLATE_BOTTOM);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, width, height * progress);
    ctx.clip();
    atlas.draw(ctx, 'bg.serve', 0, 0);
    atlas.draw(ctx, 'fondant.open.golden', PLATE_CENTER_X, PLATE_BOTTOM);
    ctx.restore();
}

export function drawFondantLattePlate(ctx, atlas, state, portion, controls, home, progress = 1) {
    const { layout, placements, phase } = state;
    const carry = controls?.carry;
    if (layout === 'fondant') {
        if (placements[0] && portion) {
            const stage = fondantStage(portion);
            if (stage === 'golden' && phase === 'done' && progress < 1) {
                drawOpenFondant(ctx, atlas, progress);
                return;
            }
            const frame = phase === 'opening' ? 'fondant.intact' : `fondant.open.${stage}`;
            atlas.draw(ctx, frame, PLATE_CENTER_X, PLATE_BOTTOM);
        } else {
            atlas.draw(ctx, 'serve.plate', PLATE_CENTER_X, PLATE_BOTTOM);
            if (home && portion) {
                const { x, y } = carry ?? home;
                atlas.draw(ctx, `oven.fondant.${fondantStage(portion)}`, x, y + 13);
            }
        }
        return;
    }
    if (!placements[0] || !portion) {
        if (home && portion) {
            const { x, y } = carry ?? home;
            atlas.draw(ctx, latteCup(portion), x, y + 13);
        }
        return;
    }
    atlas.draw(ctx, latteCup(portion), PLATE_CENTER_X, PLATE_BOTTOM);
    const activeStroke = carry?.stroke;
    drawFoam(ctx, activeStroke ? [...state.artwork, activeStroke] : state.artwork ?? []);
    if (phase !== 'decorating') return;
    const point = activeStroke && !activeStroke.ended && activeStroke.points.length
        ? { x: activeStroke.points.at(-2), y: activeStroke.points.at(-1) }
        : null;
    if (point) {
        const from = { x: point.x, y: point.y - LATTE_LIP_GAP };
        drawLiquidStream(ctx, from, point.y, 0, 0.32, 0, MILK);
        atlas.draw(ctx, 'latte.pitcher.draw', from.x - LATTE_PITCHER_TO_LIP.x, from.y - LATTE_PITCHER_TO_LIP.y);
    }
}
