import { BALANCE } from '../core/balance.js?v=0.11.0';
import { TRIFLE_OUTCOMES, trifleOutcome } from '../data/portion-frames.js?v=0.11.0';
import { depthFrame } from './atlas.js?v=0.11.0';
import { drawRecessedSurface } from './pour-effects.js?v=0.11.0';
import { snapToScenePixel } from './scene-canvas.js?v=0.11.0';

const TRIFLE_DOSING_GLASS_FOOT_PX = 25.5;
export const TRIFLE_GLASS_FOOT_PX = 24;
export const TRIFLE_LAYER_BOTTOM = 176;
export const TRIFLE_LAYER_PX = 10;
const TRIFLE_BISCUIT_TOP_Y = -5;
const TRIFLE_FULL_TOP_Y = -17;
// Сечение стекла между передним ободком и основанием в координатах спрайта.
const TRIFLE_INTERIOR = [[-22, -24], [22, -24], [18, 12], [15, 20], [8, 22], [-8, 22], [-15, 20], [-18, 12]];
const TRIFLE_SYRUP = { body: '#76402D', light: '#C48762', edge: '#4C2924' };

function drawTrifleFlood(ctx, atlas, x, y, level, heightRatio) {
    const radius = 17 + 3 * heightRatio;
    ctx.save();
    ctx.beginPath();
    for (const [dx, dy] of TRIFLE_INTERIOR) ctx.lineTo(x + dx, y + dy);
    ctx.closePath();
    ctx.clip();
    // Слои остаются видны через сироп и темнеют по мере заполнения стакана.
    ctx.globalAlpha *= heightRatio * 0.86;
    ctx.fillStyle = '#532717';
    ctx.fillRect(x - 22, level, 44, y + 22 - level);
    ctx.restore();
    ctx.save();
    ctx.globalAlpha *= Math.min(1, heightRatio * 3);
    const surfaceRadiusY = snapToScenePixel(4 + 2 * heightRatio);
    drawRecessedSurface(ctx, x, level, radius, surfaceRadiusY, TRIFLE_SYRUP);
    atlas.draw(ctx, 'serve.trifle_glass.front', x, y);
    ctx.restore();
}

export function drawTrifleContents(ctx, atlas, stack, amount, x, y) {
    const { exactThrough, capacity } = BALANCE.dose;
    const surfaceY = y + TRIFLE_BISCUIT_TOP_Y;
    const fullY = y + TRIFLE_FULL_TOP_Y;
    const flood = Math.max(0, Math.min(1, (amount - exactThrough) / (capacity - exactThrough)));
    const surface = snapToScenePixel(surfaceY + (fullY - surfaceY) * flood);
    atlas.draw(ctx, `trifle.stack.${stack}`, x, y);
    if (amount > 0 && flood < 1) {
        const length = Math.max(1, Math.round(14 * amount));
        const ribbon = 'trifle.syrup.ribbon';
        ctx.save();
        ctx.globalAlpha *= 1 - flood;
        if (atlas.has(ribbon)) {
            atlas.drawFrameBox(ctx, ribbon, { x: x - length, y: surfaceY - 2.5, w: length * 2, h: 5 });
        } else {
            ctx.fillStyle = '#51251E';
            ctx.fillRect(x - length, surfaceY, length * 2, 2);
            ctx.fillStyle = '#A66442';
            ctx.fillRect(x - length + 1, surfaceY, length, 1);
        }
        ctx.restore();
    }
    if (flood) drawTrifleFlood(ctx, atlas, x, y, surface, flood);
    return surface;
}

export function drawTrifleGlass(ctx, atlas, portion, x, y, berries = false) {
    const outcome = trifleOutcome(portion);
    const finish = TRIFLE_OUTCOMES.includes(outcome) ? outcome : 'layered';
    const frame = `plated.cookie_trifle.${finish}${berries ? '.berries' : ''}`;
    atlas.draw(ctx, depthFrame(atlas, frame), x, y);
}

export function drawTrifleDoseResult(ctx, atlas, state, x, y) {
    const resultY = y + TRIFLE_DOSING_GLASS_FOOT_PX - TRIFLE_GLASS_FOOT_PX;
    drawTrifleGlass(ctx, atlas, state.result, x, resultY);
}
