import { snapToScenePixel } from './scene-canvas.js?v=0.11.0';

const PIXEL = 0.5;

export function drawRecessedSurface(ctx, x, y, radiusX, radiusY, colors) {
    ctx.fillStyle = colors.body;
    for (let offset = -radiusY; offset < radiusY; offset += PIXEL) {
        const depth = (offset + PIXEL / 2) / radiusY;
        const halfWidth = snapToScenePixel(radiusX * Math.sqrt(1 - depth ** 2));
        ctx.fillRect(x - halfWidth, y + offset, 2 * halfWidth, PIXEL);
        if (depth > 0) continue;
        const contact = depth < -0.8 ? 2 * halfWidth : PIXEL;
        ctx.fillStyle = colors.edge;
        ctx.fillRect(x - halfWidth, y + offset, contact, PIXEL);
        ctx.fillRect(x + halfWidth - contact, y + offset, contact, PIXEL);
        ctx.fillStyle = colors.body;
    }
    ctx.fillStyle = colors.light;
    ctx.fillRect(snapToScenePixel(x - radiusX * 0.56), y - 1.5, snapToScenePixel(radiusX * 0.38), PIXEL);
    ctx.fillRect(snapToScenePixel(x + radiusX * 0.33), y - PIXEL, 1.5, PIXEL);
}

const MIN_STREAM_WIDTH_PX = 1;
const MAX_STREAM_WIDTH_PX = 5;
const EXIT_DEPTH_PX = 7;
const GRAIN_FALL_SEC = 0.48;
const GRAIN_SAMPLES = 65;
const RIPPLE_RATE_HZ = 4;
const LAST_DROP_COUNT = 3;
const DROP_SPACING = 0.22;
const RELEASE_COLUMN_FADE = { start: 0.82, end: 0.58 };
const RELEASE_DROPS = [
    { start: 0.28, end: 0.77, size: 2 },
    { start: 0.40, end: 0.88, size: 1.5 },
    { start: 0.52, end: 0.98, size: 1 },
];

function exitOffset(depth, bend) {
    const fall = Math.min(1, depth / EXIT_DEPTH_PX);
    return bend * (1 - (1 - fall) ** 2);
}

export function drawLiquidStream(ctx, from, surfaceY, bend, strength, time, colors, tail = 0) {
    const startY = snapToScenePixel(from.y);
    const endY = snapToScenePixel(surfaceY);
    const length = endY - startY;
    if (length <= 0) return;
    const thickness = MIN_STREAM_WIDTH_PX + (MAX_STREAM_WIDTH_PX - MIN_STREAM_WIDTH_PX) * strength;
    for (let depth = snapToScenePixel(length * tail); depth < length; depth += PIXEL) {
        const x = snapToScenePixel(from.x + exitOffset(depth, bend));
        const y = startY + depth;
        const thinning = 1 - 0.52 * depth / length;
        const pulse = 0.24 * Math.sin(time * 17 - depth * 0.26);
        const width = Math.max(MIN_STREAM_WIDTH_PX, snapToScenePixel(thickness * thinning + pulse));
        const left = snapToScenePixel(x - width / 2);
        ctx.fillStyle = colors.edge;
        ctx.fillRect(left, y, width, PIXEL);
        ctx.fillStyle = colors.body;
        ctx.fillRect(left, y, Math.max(PIXEL, width - PIXEL), PIXEL);
        ctx.fillStyle = colors.light;
        ctx.fillRect(left + (width >= 2 ? PIXEL : 0), y, PIXEL, PIXEL);
    }
}

function drawGrains(ctx, from, surfaceY, bend, strength, time, colors, tail) {
    const length = surfaceY - from.y;
    const grains = Math.round(GRAIN_SAMPLES * Math.sqrt(strength));
    const scatter = 0.75 + 2.2 * strength;
    const palette = [colors.light, colors.body, colors.edge];
    for (let index = 0; index < grains; index++) {
        const phase = (time / GRAIN_FALL_SEC + index * 0.618034) % 1;
        const depth = length * phase ** 1.45;
        if (depth < length * tail) continue;
        const spread = ((index * 19 % 23) / 22 - 0.5) * 2;
        const x = snapToScenePixel(from.x + exitOffset(depth, bend) + spread * scatter * Math.min(1, depth / EXIT_DEPTH_PX));
        const y = Math.min(surfaceY - PIXEL, snapToScenePixel(from.y + depth));
        ctx.fillStyle = palette[index % palette.length];
        const broad = index % 4 === 0;
        const height = broad && y <= surfaceY - 1 ? 1 : PIXEL;
        ctx.fillRect(x, y, broad ? 1 : PIXEL, height);
    }
}

function drawLastDrops(ctx, from, surfaceY, bend, remaining, colors) {
    const length = surfaceY - from.y;
    const fallProgress = (1 - remaining) * (1 + (LAST_DROP_COUNT - 1) * DROP_SPACING);
    for (let index = 0; index < LAST_DROP_COUNT; index++) {
        const fall = fallProgress - index * DROP_SPACING;
        if (fall < 0 || fall >= 1) continue;
        const depth = length * fall ** 1.6;
        const size = 1.5 - index * PIXEL;
        const x = snapToScenePixel(from.x + exitOffset(depth, bend));
        const y = Math.min(surfaceY - size, snapToScenePixel(from.y + depth));
        ctx.fillStyle = colors.body;
        ctx.fillRect(x, y, size, size);
        ctx.fillStyle = colors.light;
        ctx.fillRect(x, y, PIXEL, Math.max(PIXEL, size - PIXEL));
    }
}

export function drawDoseStream(ctx, from, surfaceY, bend, strength, time, colors, grains, remaining) {
    if (surfaceY <= from.y || strength <= 0) return;
    const tail = (1 - remaining) ** 1.45;
    if (grains) drawGrains(ctx, from, surfaceY, bend, strength, time, colors, tail);
    else if (remaining < 0.64) drawLastDrops(ctx, from, surfaceY, bend, remaining, colors);
    else drawLiquidStream(ctx, from, surfaceY, bend, strength, time, colors, tail);
}

export function drawReleasingStream(ctx, from, surfaceY, strength, time, colors, remaining) {
    const { start, end } = RELEASE_COLUMN_FADE;
    if (remaining > end) {
        ctx.save();
        ctx.globalAlpha *= Math.min(1, (remaining - end) / (start - end));
        drawLiquidStream(ctx, from, surfaceY, from.bend, strength, time, colors);
        ctx.restore();
    }

    const origin = from.released;
    const length = surfaceY - origin.y;
    if (length <= 0) return;
    const elapsed = 1 - remaining;
    for (const drop of RELEASE_DROPS) {
        const progress = (elapsed - drop.start) / (drop.end - drop.start);
        if (progress < 0 || progress >= 1) continue;
        const depth = length * progress ** 1.8;
        const x = snapToScenePixel(origin.x + exitOffset(depth, origin.bend) - drop.size / 2);
        const y = Math.min(surfaceY - drop.size, snapToScenePixel(origin.y + depth));
        ctx.save();
        ctx.globalAlpha *= Math.min(1, progress * 10, (1 - progress) * 10);
        ctx.fillStyle = colors.body;
        ctx.fillRect(x, y, drop.size, drop.size);
        ctx.fillStyle = colors.light;
        ctx.fillRect(x, y, PIXEL, drop.size - PIXEL);
        ctx.restore();
    }
}

export function drawPourRipple(ctx, x, y, progress, radius, colors) {
    const width = radius * (0.25 + 0.75 * progress);
    const height = width * 0.28;
    ctx.save();
    ctx.globalAlpha *= (1 - progress) * 0.9;
    for (let index = -10; index <= 10; index++) {
        const along = index / 10;
        const edge = Math.sqrt(1 - along ** 2) * height;
        const left = snapToScenePixel(x + along * width);
        const pixelWidth = Math.max(PIXEL, snapToScenePixel(width / 9));
        ctx.fillStyle = colors.edge;
        ctx.fillRect(left, snapToScenePixel(y - edge), pixelWidth, PIXEL);
        ctx.fillStyle = colors.light;
        ctx.fillRect(left, snapToScenePixel(y + edge), pixelWidth, PIXEL);
    }
    ctx.restore();
}

export function drawPourImpact(ctx, x, y, strength, time, colors, radius) {
    const age = time * RIPPLE_RATE_HZ % 1;
    drawPourRipple(ctx, x, y, age, radius, colors);
    drawPourRipple(ctx, x, y, (age + 0.5) % 1, radius, colors);
    ctx.fillStyle = colors.light;
    ctx.fillRect(x - 1, y - 1, 2.5, 1);
    for (const side of [-1, 1]) {
        const reach = 1.5 + age * 3 * strength;
        const height = 1 + 3 * strength * Math.sin(age * Math.PI);
        ctx.fillRect(snapToScenePixel(x + side * reach), snapToScenePixel(y - height), PIXEL, 1);
    }
}
