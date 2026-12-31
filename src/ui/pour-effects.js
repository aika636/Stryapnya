import { BALANCE } from '../core/balance.js?v=0.12.1';
import { snapToScenePixel } from './scene-canvas.js?v=0.12.1';

const PIXEL = 0.5;

const DOSE = BALANCE.dose;
const VESSEL_LEVELS = 8;
const MIN_FLOWING_FILL = 1 / VESSEL_LEVELS;

export function doseSourceFill(state) {
    if (state.phase === 'done' || state.phase === 'dry' && state.used && state.amount >= DOSE.lowBelow) return 0;
    const available = amount => Math.max(0, 1 - amount / DOSE.exactThrough);
    if (state.phase === 'pouring') return Math.max(MIN_FLOWING_FILL, available(state.amount));
    if (state.phase !== 'dripping') return available(state.amount);
    const fillAtRelease = Math.max(MIN_FLOWING_FILL, available(state.releasedAmount ?? state.amount));
    const finishing = state.used >= state.doses || state.amount >= DOSE.lowBelow;
    if (finishing) return fillAtRelease * (state.drip / DOSE.dripSec);
    return available(state.amount);
}

export function vesselLevelFrame(frame, amount) {
    if (amount === 1) return frame;
    const level = Math.min(VESSEL_LEVELS - 1, Math.ceil(amount * VESSEL_LEVELS));
    return `${frame}.level${level}`;
}

export function drawRecessedSurface(ctx, x, y, radiusX, radiusY, colors) {
    ctx.fillStyle = colors.body;
    for (let offset = -radiusY; offset < radiusY; offset += PIXEL) {
        const height = Math.min(PIXEL, radiusY - offset);
        const depth = (offset + height / 2) / radiusY;
        const halfWidth = snapToScenePixel(radiusX * Math.sqrt(1 - depth ** 2));
        ctx.fillRect(x - halfWidth, y + offset, 2 * halfWidth, height);
        if (depth > 0) continue;
        const contact = depth < -0.8 ? 2 * halfWidth : PIXEL;
        ctx.fillStyle = colors.edge;
        ctx.fillRect(x - halfWidth, y + offset, contact, height);
        ctx.fillRect(x + halfWidth - contact, y + offset, contact, height);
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

function exitOffset(depth, bend, exitDepth = EXIT_DEPTH_PX) {
    const fall = Math.min(1, depth / exitDepth);
    return bend * (1 - (1 - fall) ** 2);
}

function streamOffset(from, depth, length, bend) {
    if (!from.arc) return exitOffset(depth, bend, from.exitDepth);
    // У жидкости есть начальная скорость вниз, затем её ускоряет падение.
    const fall = Math.max(0, Math.min(1, depth / length));
    return bend * (Math.sqrt(1 + 8 * fall) - 1) / 2;
}

export function drawLiquidStream(ctx, from, surfaceY, bend, strength, time, colors, tail = 0) {
    const startY = snapToScenePixel(from.y);
    const endY = snapToScenePixel(surfaceY);
    const length = endY - startY;
    if (length <= 0) return;
    const thickness = MIN_STREAM_WIDTH_PX + (MAX_STREAM_WIDTH_PX - MIN_STREAM_WIDTH_PX) *
        strength * (from.widthScale ?? 1);
    const ripple = from.ripple ?? 0;
    const loose = from.looseFlow;
    for (let depth = snapToScenePixel(length * tail); depth < length; depth += PIXEL) {
        const fraction = depth / length;
        const phase = time * 17 - depth * 0.26;
        const sway = ripple * Math.sin(Math.PI * fraction) * Math.sin(phase * .73);
        const x = snapToScenePixel(from.x + streamOffset(from, depth, length, bend) + sway);
        const y = startY + depth;
        const splash = Math.max(0, fraction - .92) * 2.7;
        const thinning = loose ? .23 + .87 * (1 - fraction) ** 2.6 + splash : 1 - .52 * fraction;
        const pulse = (0.24 + ripple * (loose ? .88 : .44)) * Math.sin(phase);
        const width = Math.max(loose ? PIXEL : MIN_STREAM_WIDTH_PX,
            snapToScenePixel(thickness * thinning + pulse));
        const left = snapToScenePixel(x - width / 2);
        if (loose) {
            ctx.fillStyle = colors.body;
            ctx.fillRect(left, y, width, PIXEL);
        } else {
            ctx.fillStyle = colors.edge;
            ctx.fillRect(left, y, width, PIXEL);
            ctx.fillStyle = colors.body;
            ctx.fillRect(left, y, Math.max(PIXEL, width - PIXEL), PIXEL);
        }
        ctx.fillStyle = colors.light;
        if (!ripple) {
            ctx.fillRect(left + (width >= 2 ? PIXEL : 0), y, PIXEL, PIXEL);
            continue;
        }
        ctx.save();
        ctx.globalAlpha *= .48 + .34 * Math.sin(phase + .75);
        const highlightX = snapToScenePixel(left + width * .27 + sway * .18);
        if (!loose || Math.sin(phase * .61) > -.24) {
            const highlightWidth = width * (loose ? .48 : .32);
            ctx.fillRect(highlightX, y, Math.max(PIXEL, snapToScenePixel(highlightWidth)), PIXEL);
        }
        ctx.restore();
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
        const x = snapToScenePixel(from.x + streamOffset(from, depth, length, bend) +
            spread * scatter * Math.min(1, depth / EXIT_DEPTH_PX));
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
        const x = snapToScenePixel(from.x + streamOffset(from, depth, length, bend));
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
        const x = snapToScenePixel(origin.x + streamOffset(origin, depth, length, origin.bend) - drop.size / 2);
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
const DEPOSIT_EDGE = [1, .96, .98, 1.03, 1.01, .95, .96, .98, 1.02, 1.01, .97, .95,
    .99, 1.03, 1, .98, .96, 1.01, 1.02, .99, .96, .98, 1.02, 1.01];

const GRAIN_EDGE_RADII = [1, .78, 1.13, .86, 1.29, .72, 1.06];

function grainDepositPath(ctx, x, y, width, depth, grain) {
    const radius = Math.min(grain, depth / 2);
    ctx.ellipse(x, y, width, depth, 0, 0, Math.PI * 2);
    const count = Math.ceil(Math.PI * (width + depth) / radius);
    for (let index = 0; index < count; index++) {
        const angle = index * Math.PI * 2 / count;
        const size = radius * GRAIN_EDGE_RADII[index % GRAIN_EDGE_RADII.length];
        const grainX = x + (width - radius * .25) * Math.cos(angle);
        const grainY = y + (depth - radius * .25) * Math.sin(angle);
        ctx.moveTo(grainX + size, grainY);
        ctx.ellipse(grainX, grainY, size, size * .62, 0, 0, Math.PI * 2);
    }
}

export function drawDeposit(ctx, coverage, { x, y, radiusX, radiusY, grain }, draw) {
    if (coverage <= 0) return;
    if (coverage >= 1) {
        draw();
        return;
    }
    const spread = Math.sqrt(coverage);
    ctx.save();
    ctx.beginPath();
    if (grain) {
        grainDepositPath(ctx, x, y, radiusX * spread, radiusY * spread, grain);
    } else {
        for (const [index, edge] of DEPOSIT_EDGE.entries()) {
            const angle = index * Math.PI * 2 / DEPOSIT_EDGE.length;
            ctx.lineTo(snapToScenePixel(x + radiusX * spread * edge * Math.cos(angle)),
                snapToScenePixel(y + radiusY * spread * edge * Math.sin(angle)));
        }
        ctx.closePath();
    }
    ctx.clip();
    draw();
    ctx.restore();
}
