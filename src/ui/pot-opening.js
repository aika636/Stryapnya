import { POT } from '../core/gesture.js?v=0.13.1';
import { depthFrame } from './atlas.js?v=0.13.1';

// Полупиксель сцены равен текселю атласа. Ступени маски не дают сглаживанию захватить металл.
export const STEEL_WELL = { y: -31, radiusX: 18.5, radiusY: 7 };
export const COPPER_WELL = { y: -33, radiusX: 21, radiusY: 6.5 };
const MOON_PORRIDGE_MILK = '#d7cbd4';
const TEXEL = .5;
const SMALL_POT_FLAME_INSET_PX = 1;

export function drawSmallPotFlame(ctx, atlas, time) {
    const { x, y } = POT.burner;
    atlas.draw(ctx, 'flame', x, y + SMALL_POT_FLAME_INSET_PX, time);
}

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

export function drawOpenPot(ctx, atlas, x, bottom, paint, well = STEEL_WELL, servingSteel = false) {
    const copper = well === COPPER_WELL;
    const layeredSteel = atlas.hasSources?.(['bowls-depth']);
    const steelFromServing = servingSteel && atlas.has?.('serve.steel_pot');
    let frame = depthFrame(atlas, 'station.pot');
    if (copper) frame = 'station.cauldron';
    else if (steelFromServing) frame = 'serve.steel_pot';
    atlas.draw(ctx, frame, x, bottom);
    ctx.save();
    clipPot(ctx, x, bottom, well);
    paint();
    ctx.restore();
    if (!copper && layeredSteel) atlas.draw(ctx, 'depth.station.pot.front', x, bottom);
    else if (steelFromServing) atlas.draw(ctx, 'serve.steel_pot.front', x, bottom);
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

export function drawCookedMoonRice(ctx, atlas, x, bottom, progress = 0) {
    const surface = { ...STEEL_WELL, x, y: bottom + STEEL_WELL.y + 1 };
    drawPotLiquid(ctx, surface, MOON_PORRIDGE_MILK, () => {
        const frame = progress >= .5 ? 'serve.liquid.moon.golden' : 'pot.moon_rice.cooked';
        drawPotSurface(ctx, atlas, frame, x, bottom, 1);
    });
}

export function drawPotLiquid(ctx, { x, y, radiusX, radiusY }, color, paint) {
    ctx.save();
    clipPot(ctx, x, 0, { y, radiusX, radiusY });
    const left = x - radiusX;
    const top = y - radiusY;
    const width = 2 * radiusX;
    const height = 2 * radiusY;
    ctx.fillStyle = color;
    ctx.fillRect(left, top, width, height);
    paint();
    const reflection = ctx.createLinearGradient?.(x, top, x, top + height);
    if (reflection) {
        reflection.addColorStop(0, '#26182180');
        reflection.addColorStop(.24, '#26182115');
        reflection.addColorStop(.50, '#fff3cf1f');
        reflection.addColorStop(.68, '#fff3cf00');
        reflection.addColorStop(1, '#26182162');
        ctx.fillStyle = reflection;
        ctx.fillRect(left, top, width, height);
    }
    ctx.restore();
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
