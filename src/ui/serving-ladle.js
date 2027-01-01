import { clipPot } from './pot-opening.js?v=0.13.2';

const STEEL = { x: -11, y: 0, radiusX: 12.5, radiusY: 8 };
const BRONZE = { x: -12.7, y: -3, radiusX: 11.6, radiusY: 6.3 };
const WINE_SCOOP_SCALE = .76;
const SPOON = { x: -.6, y: .4, radiusX: 2.55, radiusY: 1.22 };
const SURFACE_LIFT = { full: 1.5, last: .3 };

function fillWell(ctx, well, colors, amount) {
    if (amount <= 0 || !colors) return;
    const { x, y, radiusX, radiusY } = well;
    const lift = SURFACE_LIFT.last + amount * (SURFACE_LIFT.full - SURFACE_LIFT.last);
    const level = y - lift;
    const width = radiusX * Math.min(1, Math.sqrt(amount * 2));
    ctx.save();
    clipPot(ctx, x, 0, well);
    ctx.beginPath();
    ctx.ellipse(x, level + radiusY / 2, width, radiusY, 0, 0, 2 * Math.PI);
    ctx.clip?.();
    const shade = ctx.createLinearGradient?.(x, level, x, y + radiusY);
    shade?.addColorStop(0, colors.edge ?? colors.rim);
    shade?.addColorStop(.52, colors.body);
    shade?.addColorStop(1, colors.edge ?? colors.rim);
    ctx.fillStyle = shade ?? colors.body;
    ctx.fillRect(x - radiusX, y - radiusY, radiusX * 2, radiusY * 2);
    ctx.fillStyle = colors.light;
    ctx.globalAlpha *= .8;
    ctx.fillRect(x - width * .54, y, width * .44, .5);
    ctx.restore();
}

export const SCOOP_LIP = { x: -24, y: 0 };

export function scoopLip(angle, scale = 1) {
    return {
        x: (SCOOP_LIP.x * Math.cos(angle) - SCOOP_LIP.y * Math.sin(angle)) * scale,
        y: (SCOOP_LIP.x * Math.sin(angle) + SCOOP_LIP.y * Math.cos(angle)) * scale,
    };
}

export function drawScoop(ctx, atlas, colors, amount, texture, tilt = 0) {
    atlas.draw(ctx, 'serve.ladle', 0, 0);
    fillDeepWell(ctx, atlas, STEEL, colors, amount, texture, tilt);
}

function fillDeepWell(ctx, atlas, well, colors, amount, texture, tilt) {
    if (amount <= 0) return;
    ctx.save();
    ctx.translate(well.x, well.y);
    clipPot(ctx, 0, 0, { ...well, y: 0 });
    ctx.rotate(-tilt);
    const radiusX = (well.radiusX - 1) * Math.sqrt(amount);
    const radiusY = well.radiusY * (.28 + .42 * amount);
    const x = 8 * Math.sin(tilt);
    const y = 6 - 3.2 * amount + 2 * Math.abs(tilt);
    ctx.beginPath();
    ctx.ellipse(x, y, radiusX, radiusY, 0, 0, 2 * Math.PI);
    ctx.clip();
    const shade = ctx.createLinearGradient?.(x, y - radiusY, x, y + radiusY);
    shade?.addColorStop(0, colors.edge);
    shade?.addColorStop(.55, colors.body);
    shade?.addColorStop(1, colors.edge);
    ctx.fillStyle = shade ?? colors.body;
    const box = { x: x - radiusX, y: y - radiusY, w: 2 * radiusX, h: 2 * radiusY };
    ctx.fillRect(box.x, box.y, box.w, box.h);
    if (texture && atlas.has(texture)) {
        ctx.globalAlpha *= .75;
        atlas.draw(ctx, texture, x, y);
    }
    ctx.restore();
}

export function drawDippedScoop(ctx, atlas, point, surfaceY) {
    ctx.save();
    ctx.translate(point.x, point.y);
    ctx.beginPath();
    ctx.rect(-30, -40, 65, 40 + surfaceY - point.y);
    ctx.clip();
    atlas.draw(ctx, 'serve.ladle', 0, 0);
    ctx.restore();
}

export function drawWineScoop(ctx, atlas, colors, amount, tilt) {
    ctx.save();
    ctx.scale(WINE_SCOOP_SCALE, WINE_SCOOP_SCALE);
    atlas.draw(ctx, 'mulled.ladle.empty', 0, 0);
    fillDeepWell(ctx, atlas, BRONZE, colors, amount, null, tilt);
    ctx.restore();
}

export function drawSauceSpoon(ctx, atlas, bounds, colors, amount) {
    atlas.drawFrameBox(ctx, 'mix.spoon.level', bounds);
    fillWell(ctx, SPOON, colors, amount);
}
