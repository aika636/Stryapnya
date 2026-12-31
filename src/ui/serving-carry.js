import { assemble, acceptsPortion } from '../core/verbs/assemble.js?v=0.12.1';
import { PLATE, PLATE_LAYOUTS, servingPlateOffset, servingScale, tableSetting } from '../data/plate-layouts.js?v=0.12.1';
import { H, W } from './scene.js?v=0.12.1';
import { resetScene, SCENE_SCALE, sizeSceneCanvas, snapToScenePixel } from './scene-canvas.js?v=0.12.1';
import { drawSeatedFood } from './dish-fit.js?v=0.12.1';
import { drawServingSupport, servingSupportPlacement } from './serving-support.js?v=0.12.1';

const CARRY_LIFT_PX = 12;
export const MIN_SERVING_CARRY_WIDTH_PX = W * .2;
const PLATE_APPROACH_MARGIN = 0.6;
const PREVIEW_STEP_SEC = 1 / 60;
const TABLE_FOOT_LIMIT_Y = 230;
const MAX_PLATE_WIDTH_SHARE = 0.96;
const PLATE_REPLACEMENT_SHARE = 0.6;
const previews = new WeakMap();

function readPixels(ctx) {
    try {
        return ctx.getImageData(0, 0, ctx.canvas.width, ctx.canvas.height);
    } catch {
        // Без доступа к пикселям остаётся обычный спрайт порции.
        return null;
    }
}

function surface() {
    const canvas = document.createElement('canvas');
    sizeSceneCanvas(canvas, W, H);
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (ctx) resetScene(ctx);
    return ctx;
}

function visibleBounds(ctx, pixels) {
    const { width, height } = ctx.canvas;
    let left = width;
    let top = height;
    let right = -1;
    let bottom = -1;
    for (let index = 0; index < pixels.length; index++) {
        if (!(pixels[index] >>> 24)) continue;
        const x = index % width;
        const y = Math.floor(index / width);
        left = Math.min(left, x);
        top = Math.min(top, y);
        right = Math.max(right, x);
        bottom = Math.max(bottom, y);
    }
    if (right < 0) return null;
    return { canvas: ctx.canvas, left, top, width: right - left + 1, height: bottom - top + 1 };
}

function capturePortion(drawAfter, before) {
    const ctx = surface();
    if (!ctx) return null;
    drawAfter(ctx);
    const image = readPixels(ctx);
    if (!image) return null;
    const pixels = new Uint32Array(image.data.buffer);
    if (!before) return visibleBounds(ctx, pixels);

    let occupied = 0;
    let replaced = 0;
    let removed = 0;
    for (let index = 0; index < pixels.length; index++) {
        if (before[index] >>> 24) {
            occupied++;
            if (!(pixels[index] >>> 24)) removed++;
        }
        if (pixels[index] === before[index]) pixels[index] = 0;
        else if (before[index] >>> 24) replaced++;
    }
    const bounds = visibleBounds(ctx, pixels);
    if (!bounds) return null;
    // Цельные рисунки с другой посудой требуют отдельного слоя еды.
    const deltaCoversPlate = occupied && bounds.width >= visibleBounds(ctx, before).width * MAX_PLATE_WIDTH_SHARE;
    if (removed || deltaCoversPlate || occupied && replaced >= occupied * PLATE_REPLACEMENT_SHARE) return null;
    ctx.putImageData(image, 0, 0);
    return bounds;
}

function projectedTarget(layout, index, setting) {
    const zone = PLATE_LAYOUTS[layout].zones[index];
    const factor = servingScale(layout) * setting.scale;
    return { x: PLATE.x + setting.x + (zone.x - PLATE.x) * factor,
        y: PLATE.y + setting.y + (zone.y - PLATE.y) * factor };
}

export function servingTarget(layout, index) {
    return projectedTarget(layout, index, { ...servingPlateOffset(layout), scale: tableSetting(layout).scale });
}

export function tableTarget(layout, index) {
    return projectedTarget(layout, index, tableSetting(layout));
}

export function placeServingPreview(state, index) {
    return assemble.step(state, PREVIEW_STEP_SEC, {
        place: { ...servingTarget(state.layout, index), portion: state.portions[index] },
    });
}

function previewPlacement(state, index) {
    while (!acceptsPortion(state, index)) {
        const next = state.portions.findIndex((_, slot) => acceptsPortion(state, slot));
        if (next < 0) return null;
        const placed = placeServingPreview(state, next);
        if (placed === state) return null;
        state = placed;
    }
    return state;
}

function capturePlacement(state, index, drawPlate) {
    const previous = previewPlacement(state, index);
    if (!previous) return null;
    const placed = placeServingPreview(previous, index);
    if (placed === previous) return null;
    const ctx = surface();
    if (!ctx) return null;
    drawPlate(ctx, previous);
    const image = readPixels(ctx);
    if (!image) return null;
    return capturePortion(target => drawPlate(target, placed), new Uint32Array(image.data.buffer));
}

export function servingSprites(atlas, state, inputs, drawPlate, drawLayer, skip) {
    if (state.phase !== 'plating' || typeof document === 'undefined') return [];
    const key = state.placements.map(placement => Number(Boolean(placement))).join('');
    const cached = previews.get(inputs);
    if (cached?.layout === state.layout && cached.key === key && cached.atlas === (atlas.source ?? atlas) &&
        cached.revision === atlas.revision) return cached.sprites;
    const { homes } = PLATE_LAYOUTS[state.layout];
    const sprites = state.portions.map((_, index) => {
        if (!homes[index] || state.placements[index] || skip?.(index)) return null;
        const layer = drawLayer?.(index);
        const sprite = layer && capturePortion(layer);
        const portion = sprite || capturePlacement(state, index, drawPlate);
        return portion && { ...portion, home: homes[index], layout: state.layout, target: tableTarget(state.layout, index) };
    });
    previews.set(inputs, { layout: state.layout, key, atlas: atlas.source ?? atlas, revision: atlas.revision, sprites });
    return sprites;
}

function restingOffset({ home, left, top, width, height }) {
    const centerX = (left + width / 2) / SCENE_SCALE;
    const foodBottom = (top + height) / SCENE_SCALE;
    const foot = home.y + Math.max(10, height / (2 * SCENE_SCALE));
    return {
        x: home.x - centerX,
        y: Math.min(TABLE_FOOT_LIMIT_Y, foot) - foodBottom,
    };
}

export function servingHomeBounds(sprite) {
    return positionedBounds(sprite, restingOffset(sprite));
}

function positionedBounds({ left, top, width, height }, offset) {
    const w = width / SCENE_SCALE;
    const h = height / SCENE_SCALE;
    const x = Math.max(0, Math.min(left / SCENE_SCALE + offset.x, W - w));
    const y = Math.max(0, Math.min(top / SCENE_SCALE + offset.y, H - h));
    return { x: snapToScenePixel(x), y: snapToScenePixel(y), w, h };
}

function distanceFromPlate({ layout }, carry) {
    const plate = tableSetting(layout);
    const scale = servingScale(layout) * plate.scale;
    return Math.hypot((carry.x - PLATE.x - plate.x) / (PLATE.radiusX * scale),
        (carry.y - PLATE.y - plate.y) / (PLATE.radiusY * scale));
}

export function servingSpriteOnPlate(sprite, carry) {
    const start = carry.origin ?? sprite.home;
    return (carry.x !== start.x || carry.y !== start.y) && distanceFromPlate(sprite, carry) <= 1;
}

function carryOffset(sprite, carry, rest) {
    const start = carry.origin ?? sprite.home;
    const target = sprite.target;
    const travel = Math.hypot(carry.x - start.x, carry.y - start.y);
    const remaining = Math.hypot(carry.x - target.x, carry.y - target.y);
    const settle = remaining / (travel + remaining || 1);
    const lift = Math.min(CARRY_LIFT_PX, travel, remaining);
    const approach = Math.max(0, Math.min(1, (distanceFromPlate(sprite, carry) - 1) / PLATE_APPROACH_MARGIN));
    const follow = travel ? approach ** 2 * (3 - 2 * approach) : 1;
    return {
        x: (carry.x - target.x + (rest.x - start.x + target.x) * settle) * follow,
        y: (carry.y - target.y + (rest.y - start.y + target.y) * settle - lift) * follow -
            (sprite.carryLift ?? 0) * (1 - follow),
    };
}

export function drawServingSprite(ctx, atlas, sprite, carry, support) {
    const { canvas, left, top, width, height } = sprite;
    const rest = restingOffset(sprite);
    const offset = carry ? carryOffset(sprite, carry, rest) : rest;
    const { x, y, w, h } = positionedBounds(sprite, offset);
    const resting = !carry || carry.x === carry.origin?.x && carry.y === carry.origin?.y;
    const handScale = MIN_SERVING_CARRY_WIDTH_PX / w;
    const origin = { x: x + w / 2, y: y + h };
    const drawFood = () => {
        if (resting && support !== 'pirozhki') {
            const shadowWidth = Math.min(42, w * 0.8);
            atlas.drawFrameBox(ctx, 'serve.shadow', { x: x + (w - shadowWidth) / 2, y: y + h - 5, w: shadowWidth, h: 8 });
        }
        ctx.drawImage(canvas, left, top, width, height, x, y, w, h);
    };
    if (resting && support) {
        const rim = drawServingSupport(ctx, atlas, support, { x: x + w / 2, y: y + h }, w, undefined, drawFood, h);
        rim();
        return;
    }
    if (carry && support) {
        const home = servingHomeBounds(sprite);
        const center = { x: home.x + home.w / 2, y: home.y + home.h };
        const position = servingSupportPlacement(atlas, support, center, home.w, undefined, home.h);
        if (position.adjusted) {
            const start = carry.origin ?? sprite.home;
            const travel = Math.hypot(carry.x - start.x, carry.y - start.y);
            const remaining = Math.hypot(carry.x - sprite.target.x, carry.y - sprite.target.y);
            const atSource = remaining / (travel + remaining || 1);
            const seat = { x: origin.x + (position.seat.x - center.x) * atSource,
                y: origin.y + (position.seat.y - center.y) * atSource };
            const scale = 1 + (position.scale - 1) * atSource;
            drawSeatedFood(ctx, origin, seat, resting ? scale : Math.max(scale, handScale), drawFood);
            return;
        }
    }
    if (resting || handScale <= 1) drawFood();
    else drawSeatedFood(ctx, origin, origin, handScale, drawFood);
}

export function drawEmptyServingSupport(ctx, atlas, sprite, support) {
    const home = servingHomeBounds(sprite);
    const rim = drawServingSupport(ctx, atlas, support, { x: home.x + home.w / 2, y: home.y + home.h },
        home.w, undefined, undefined, home.h);
    rim();
}

export function servingLayerDraw(state, index, drawPlate) {
    const previous = previewPlacement(state, index);
    if (!previous) return null;
    const placed = placeServingPreview(previous, index);
    return placed === previous ? null : ctx => drawPlate(ctx, placed);
}
