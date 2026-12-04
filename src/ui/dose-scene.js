import { BALANCE } from '../core/balance.js?v=0.10.0';
import { depthFrame, PAL } from './atlas.js?v=0.10.0';
import { DOSE_GRIP } from './dose-controls.js?v=0.10.0';
import { snapToScenePixel } from './scene-canvas.js?v=0.10.0';

const rules = BALANCE.dose;
const POT = { frame: 'station.pot', x: 96, y: 187, centerX: 96, emptyY: 163, rise: 6, radiusX: 16, radiusY: 8 };
const PAN = { frame: 'turn.pan', x: 102, y: 192, centerX: 90, emptyY: 181, rise: 5, radiusX: 24, radiusY: 12 };
const DOSE_GLASS = { frame: 'dose.glass', x: 113, y: 198, centerX: 113, emptyY: 182, rise: 24, radiusX: 13, radiusY: 4 };
const TRIFLE = { x: 118, y: 170, rimY: 145, markX: 147 };
const TRIFLE_MARK_PX = 12;
const FIRST_MUG = { frame: 'dose.mug', x: 96, y: 195, centerX: 91, emptyY: 169, rise: 6, radiusX: 13, radiusY: 4 };
const SECOND_MUG = { ...FIRST_MUG, x: 146, centerX: 141 };
const MAX_VISIBLE_LEVEL = 1.22;
const RIM_INSET_PX = 1;
const OPEN_SURFACE_RATIO = 0.51;
const NOZZLES = {
    milk: { x: 19, y: -13, color: '#FFF5DB' },
    semolina: { x: 13, y: -17, color: '#F6D99A' },
    batter: { x: 26, y: 5, color: '#F9DDA9' },
    sugar: { x: 13, y: -17, color: '#FFF1D2' },
    water: { x: 8, y: -20, color: '#ACDFEF' },
    syrup: { x: 12, y: -16, color: '#E8B75A' },
    chocolate: { x: 17, y: -14, color: '#79402D' },
    punch: { x: 17, y: -13, color: '#E7783C' },
};
const MAX_ANGLE = 0.94;
const LIFT_PX = 12;
const DROP_SPACING_PX = 7;
const DROP_SPEED_PX_SEC = 58;
const STREAM_STEP_PX = 2;

function drawSource(ctx, atlas, state) {
    const angle = state.tilt * MAX_ANGLE;
    const x = DOSE_GRIP.x + state.tilt * LIFT_PX;
    const { y } = DOSE_GRIP;
    const nozzle = NOZZLES[state.source];
    ctx.save();
    ctx.translate(snapToScenePixel(x), y);
    ctx.rotate(angle);
    atlas.draw(ctx, `dose.${state.source}`, 0, 0);
    ctx.restore();
    return {
        x: x + nozzle.x * Math.cos(angle) - nozzle.y * Math.sin(angle),
        y: y + nozzle.x * Math.sin(angle) + nozzle.y * Math.cos(angle),
    };
}

function drawSurface(ctx, centerX, levelY, radiusX, radiusY, color) {
    for (let offset = -radiusY; offset <= radiusY; offset++) {
        const halfWidth = Math.round(radiusX * Math.sqrt(1 - (offset / (radiusY + 1)) ** 2));
        ctx.fillStyle = offset > radiusY - 2 ? PAL.sand : color;
        ctx.fillRect(centerX - halfWidth, levelY + offset, 2 * halfWidth, 1);
    }
    ctx.fillStyle = PAL.cream;
    ctx.fillRect(centerX - radiusX / 3, levelY - 2, radiusX / 2, 1);
}

function drawContents(ctx, atlas, state, vessel) {
    const { centerX, emptyY, rise, radiusX, radiusY } = vessel;
    const targetY = emptyY - rise;
    const levelY = Math.round(emptyY - rise * Math.min(state.amount, MAX_VISIBLE_LEVEL));
    const spread = Math.min(1, 0.46 + state.amount / 1.6);
    const color = NOZZLES[state.source].color;
    if (state.amount >= rules.overFrom) {
        ctx.fillStyle = color;
        ctx.fillRect(centerX - 30, vessel.y - 3, 60, 6);
        ctx.fillRect(centerX - 22, vessel.y + 3, 44, 4);
    }
    const contained = vessel === POT || vessel === PAN;
    atlas.draw(ctx, depthFrame(atlas, vessel.frame), vessel.x, vessel.y);

    if (state.vessel === 'glass') {
        const baseY = state.source === 'syrup' ? emptyY - 6 : emptyY;
        ctx.fillStyle = state.source === 'syrup' ? '#D0DB97' : color;
        ctx.globalAlpha *= 0.62;
        const topY = Math.min(baseY, levelY);
        ctx.fillRect(centerX - radiusX + 1, topY, radiusX * 2 - 2, emptyY - topY + 8);
        ctx.globalAlpha /= 0.62;
        atlas.draw(ctx, 'mix.lemonade.lemon', centerX, emptyY + 3);
    }
    if (state.rice && state.amount === 0) atlas.draw(ctx, 'dose.moon_rice', centerX, emptyY);
    if (state.amount > 0 || state.source === 'semolina') {
        const width = Math.round(radiusX * spread);
        const shortRadius = Math.max(2, Math.floor(radiusY * spread));
        const surfaceY = contained ? levelY : Math.min(levelY, emptyY - shortRadius + RIM_INSET_PX);
        if (state.source === 'semolina') drawSurface(ctx, centerX, targetY, radiusX, radiusY, PAL.cream);
        if (state.amount > 0) drawSurface(ctx, centerX, surfaceY, width,
            contained ? Math.round(width * OPEN_SURFACE_RATIO) : shortRadius, color);
        if (state.rice && depthFrame(atlas, 'dose.moon_rice') !== 'dose.moon_rice') {
            atlas.draw(ctx, 'depth.dose.moon_rice', centerX, surfaceY);
        }
    }
    if (vessel === POT && depthFrame(atlas, 'station.pot.front') !== 'station.pot.front') {
        atlas.draw(ctx, 'depth.station.pot.front', vessel.x, vessel.y);
    }
    drawDoseMark(ctx, state, centerX + radiusX, targetY - radiusY, emptyY + radiusY, targetY, levelY);
    return { x: centerX - 4, y: levelY - 1 };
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
    const { x, y, rimY, markX } = TRIFLE;
    const excess = state.amount > rules.exactThrough;
    atlas.draw(ctx, `trifle.stack.${excess ? 'drowned' : state.stack}`, x, y);
    const levelY = Math.round(y + TRIFLE_MARK_PX * (1 - state.amount));
    drawDoseMark(ctx, state, markX, y - TRIFLE_MARK_PX, y + TRIFLE_MARK_PX, y, levelY);
    if (state.amount > 0 && !excess) {
        const length = Math.round(14 * state.amount);
        ctx.fillStyle = '#51251E';
        ctx.fillRect(x - length, rimY, length * 2, 2);
        ctx.fillStyle = '#A66442';
        ctx.fillRect(x - length + 1, rimY, length, 1);
    }
    return { x, y: rimY };
}

function drawStream(ctx, state, from, to, time, reduce) {
    const dripping = state.phase === 'dripping';
    const fraction = dripping ? state.drip / rules.dripSec : 1;
    if (!state.flow || !fraction || dripping && reduce) return;
    const length = Math.max(1, to.y - from.y);
    const grains = state.source === 'semolina' || state.source === 'sugar';
    const thickness = Math.max(1, Math.round((state.flow / state.perSec) * (grains ? 5 : 6)));
    const phase = Math.floor(time * DROP_SPEED_PX_SEC);
    const height = dripping ? length * (1 - fraction) : 0;
    ctx.fillStyle = NOZZLES[state.source].color;
    for (let offset = 0; offset < length; offset += STREAM_STEP_PX) {
        const unit = offset / length;
        if (!reduce && (dripping || grains) && (offset < height || (offset + phase) % DROP_SPACING_PX > 2)) continue;
        const x = Math.round(from.x + (to.x - from.x) * unit ** 2);
        const y = Math.round(from.y + offset);
        ctx.fillRect(x - thickness / 2, y, dripping ? 1.5 : thickness, STREAM_STEP_PX);
        if (!reduce && !dripping && !grains && (offset + phase) % DROP_SPACING_PX <= 1) {
            ctx.fillStyle = state.source === 'chocolate' ? '#BD856B' : PAL.white;
            ctx.fillRect(x - thickness / 2, y, 1, STREAM_STEP_PX);
            ctx.fillStyle = NOZZLES[state.source].color;
        }
    }
}

export function drawDose(ctx, atlas, state, time, reduce) {
    let target;
    if (state.vessel === 'trifle') target = drawTrifleDose(ctx, atlas, state);
    else if (state.vessel === 'mug') {
        const half = state.amount * 2;
        const first = drawContents(ctx, atlas, { ...state, amount: Math.min(1, half) }, FIRST_MUG);
        const second = drawContents(ctx, atlas, { ...state, amount: Math.max(0, half - 1) }, SECOND_MUG);
        target = half < 1 ? first : second;
    } else {
        const vessel = { pan: PAN, glass: DOSE_GLASS, pot: POT }[state.vessel];
        target = drawContents(ctx, atlas, state, vessel);
    }
    const nozzle = drawSource(ctx, atlas, state);
    drawStream(ctx, state, nozzle, target, time, reduce);
}
