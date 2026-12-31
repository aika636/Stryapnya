import { depthFrame } from './atlas.js?v=0.12.1';

// Полупиксель сцены равен текселю атласа. Ступени маски не дают сглаживанию захватить металл.
export const STEEL_WELL = { y: -31, radiusX: 18.5, radiusY: 7 };
export const COPPER_WELL = { y: -33, radiusX: 21, radiusY: 6.5 };
const TEXEL = .5;

export function clipPot(ctx, x, bottom, { y, radiusX, radiusY } = STEEL_WELL) {
    ctx.beginPath();
    if (!ctx.rect) {
        ctx.ellipse?.(x, bottom + y, radiusX, radiusY, 0, 0, Math.PI * 2);
        ctx.clip?.();
        return;
    }
    for (let row = -radiusY; row < radiusY; row += TEXEL) {
        const height = Math.min(TEXEL, radiusY - row);
        const depth = (row + height / 2) / radiusY;
        const span = Math.floor(radiusX * Math.sqrt(1 - depth * depth) / TEXEL) * TEXEL;
        ctx.rect(x - span, bottom + y + row, 2 * span, height);
    }
    ctx.clip();
}

export function drawOpenPot(ctx, atlas, x, bottom, paint, well = STEEL_WELL) {
    const copper = well === COPPER_WELL;
    atlas.draw(ctx, copper ? 'station.cauldron' : depthFrame(atlas, 'station.pot'), x, bottom);
    ctx.save();
    clipPot(ctx, x, bottom, well);
    paint();
    ctx.restore();
    if (!copper && atlas.hasSources?.(['bowls-depth'])) atlas.draw(ctx, 'depth.station.pot.front', x, bottom);
}

export function drawPotSurface(ctx, atlas, frame, x, bottom, lower = 0) {
    if (!atlas.drawFrameBox) {
        atlas.draw(ctx, frame, x, bottom + STEEL_WELL.y + lower);
        return;
    }
    const { radiusX, radiusY, y } = STEEL_WELL;
    const w = 2 * radiusX + 1;
    const h = 2 * radiusY + 1;
    atlas.drawFrameBox(ctx, frame, { x: x - w / 2, y: bottom + y + lower - h / 2, w, h });
}

export function drawBoilBubble(ctx, x, y, age) {
    const cycle = age % 1;
    const radius = .6 + cycle * 1.4;
    ctx.save();
    ctx.globalAlpha *= 1 - cycle ** 4;
    ctx.beginPath();
    ctx.ellipse?.(x, y, radius, radius * .76, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#d9ffff3b';
    ctx.fill?.();
    ctx.strokeStyle = '#e6ffffa6';
    ctx.lineWidth = .4;
    ctx.stroke?.();
    ctx.fillStyle = '#fffefa';
    ctx.fillRect(x - radius / 2, y - radius / 2, .8, .5);
    ctx.restore();
}
