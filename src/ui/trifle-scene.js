import { BALANCE } from '../core/balance.js?v=0.13.0';
import { trifleStackOutcome } from '../core/verbs/dose.js?v=0.13.0';
import { PLATE } from '../data/plate-layouts.js?v=0.13.0';
import { drawRecessedSurface } from './pour-effects.js?v=0.13.0';
import { snapToScenePixel } from './scene-canvas.js?v=0.13.0';

export const TRIFLE_GLASS_FOOT_PX = 25.5;
const TRIFLE_LAYER_BASE_PX = 20;
export const TRIFLE_LAYER_BOTTOM = PLATE.y + TRIFLE_LAYER_BASE_PX;
export const TRIFLE_LAYER_PX = 10;
const TRIFLE_LAYER_HEIGHT_PX = 13;
const TRIFLE_BERRY_BOX = { x: -9, y: -14, w: 18, h: 10 };
const TRIFLE_BISCUIT_TOP_Y = -10;
const TRIFLE_FULL_TOP_Y = -17;
const TRIFLE_LAYER_WIDTH_PX = 38;
const TRIFLE_LAYER_FLARE_PX = 3;
// Сечение стекла между передним ободком и основанием в координатах спрайта.
const TRIFLE_INTERIOR = [[-22, -24], [22, -24], [18, 12], [15, 20], [8, 22], [-8, 22], [-15, 20], [-18, 12]];
const TRIFLE_SYRUP = { body: '#76402D', light: '#C48762', edge: '#4C2924' };

function clipTrifleInterior(ctx, x, y) {
    ctx.beginPath();
    for (const [dx, dy] of TRIFLE_INTERIOR) ctx.lineTo(x + dx, y + dy);
    ctx.closePath();
    ctx.clip();
}

function drawTrifleFlood(ctx, atlas, x, y, level, heightRatio) {
    const radius = 17 + 3 * heightRatio;
    ctx.save();
    clipTrifleInterior(ctx, x, y);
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

export function drawTrifleStack(ctx, atlas, layers, x, y, blendLast = draw => draw()) {
    atlas.draw(ctx, 'serve.trifle_glass', x, y);
    ctx.save();
    clipTrifleInterior(ctx, x, y);
    for (const [index, texture] of layers.entries()) {
        const bottom = y + TRIFLE_LAYER_BASE_PX - index * TRIFLE_LAYER_PX;
        const width = TRIFLE_LAYER_WIDTH_PX + index * TRIFLE_LAYER_FLARE_PX;
        const draw = () => atlas.drawFrameBox(ctx, `trifle.layer.${texture}`,
            { x: x - width / 2, y: bottom - TRIFLE_LAYER_HEIGHT_PX, w: width, h: TRIFLE_LAYER_HEIGHT_PX });
        if (index === layers.length - 1) blendLast(draw);
        else draw();
    }
    ctx.restore();
    atlas.draw(ctx, 'serve.trifle_glass.front', x, y);
}

function defaultTrifleLayers(stack) {
    if (stack === 'scrambled') return ['cream', 'biscuit', 'biscuit'];
    return ['biscuit', stack === 'runny' ? 'runny' : 'cream', 'biscuit'];
}

export function drawTrifleContents(ctx, atlas, layers, amount, x, y) {
    const { exactThrough, capacity } = BALANCE.dose;
    const surfaceY = y + TRIFLE_BISCUIT_TOP_Y;
    const fullY = y + TRIFLE_FULL_TOP_Y;
    const flood = Math.max(0, Math.min(1, (amount - exactThrough) / (capacity - exactThrough)));
    const surface = snapToScenePixel(surfaceY + (fullY - surfaceY) * flood);
    drawTrifleStack(ctx, atlas, layers, x, y);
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
    const tags = portion.tags ?? [];
    const amount = portion.syrupAmount ?? (tags.includes('drowned') ? BALANCE.dose.capacity : 1);
    const layers = portion.trifleLayers ?? defaultTrifleLayers(trifleStackOutcome(tags));
    drawTrifleContents(ctx, atlas, layers, amount, x, y);
    if (berries) atlas.drawFrameBox(ctx, 'big.berries', { ...TRIFLE_BERRY_BOX,
        x: x + TRIFLE_BERRY_BOX.x, y: y + TRIFLE_BERRY_BOX.y });
}

export function drawTrifleDoseResult(ctx, atlas, state, x, y) {
    return drawTrifleContents(ctx, atlas, state.trifleLayers ?? defaultTrifleLayers(state.stack), state.amount, x, y);
}
