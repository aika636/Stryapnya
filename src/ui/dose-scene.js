import { BALANCE } from '../core/balance.js?v=0.10.0';
import { PAL } from './atlas.js?v=0.10.0';
import { DOSE_GRIP } from './dose-controls.js?v=0.10.0';
import { snapToScenePixel } from './scene-canvas.js?v=0.10.0';

const rules = BALANCE.dose;
const POT = { frame: 'station.pot', x: 96, y: 187, centerX: 97, emptyY: 159, rise: 6, radiusX: 18, radiusY: 5 };
const PAN = { frame: 'turn.pan', x: 102, y: 192, centerX: 90, emptyY: 178, rise: 7, radiusX: 27, radiusY: 8 };
const MAX_VISIBLE_LEVEL = 1.22;
const RIM_INSET_PX = 1;
const NOZZLES = {
    milk: { x: 19, y: -13, color: '#FFF5DB' },
    semolina: { x: 13, y: -17, color: '#F6D99A' },
    batter: { x: 26, y: 5, color: '#F9DDA9' },
    sugar: { x: 13, y: -17, color: '#FFF1D2' },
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
    atlas.draw(ctx, vessel.frame, vessel.x, vessel.y);

    if (state.source === 'semolina') atlas.draw(ctx, 'pot.milk.golden', centerX, targetY + 6);
    if (state.amount > 0) {
        const shortRadius = Math.max(2, Math.floor(radiusY * spread));
        const surfaceY = Math.min(levelY, emptyY - shortRadius + RIM_INSET_PX);
        drawSurface(ctx, centerX, surfaceY, Math.round(radiusX * spread), shortRadius, color);
    }
    // Риска и индекс фактического уровня закреплены на стенке посуды.
    const bottom = emptyY + radiusY;
    const top = targetY - radiusY;
    const markX = centerX + radiusX;
    ctx.fillStyle = PAL.ink;
    ctx.fillRect(markX - 2, top - 1, 7, bottom - top + 2);
    ctx.fillStyle = PAL.slate;
    ctx.fillRect(markX, top, 3, bottom - top);
    ctx.fillStyle = state.amount > rules.exactThrough ? PAL.orange : PAL.sky;
    if (state.amount > 0) ctx.fillRect(markX, levelY, 3, bottom - levelY);
    ctx.fillStyle = PAL.yellow;
    ctx.fillRect(markX - 3, targetY - 1, 9, 2);
    return { x: centerX - 4, y: levelY - 1 };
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
            ctx.fillStyle = PAL.white;
            ctx.fillRect(x - thickness / 2, y, 1, STREAM_STEP_PX);
            ctx.fillStyle = NOZZLES[state.source].color;
        }
    }
}

export function drawDose(ctx, atlas, state, time, reduce) {
    const vessel = state.vessel === 'pan' ? PAN : POT;
    const target = drawContents(ctx, atlas, state, vessel);
    const nozzle = drawSource(ctx, atlas, state);
    drawStream(ctx, state, nozzle, target, time, reduce);
}
