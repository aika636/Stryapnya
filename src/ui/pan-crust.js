import { SCENE_SCALE } from './scene-canvas.js?v=0.13.2';

const STEPS = 6;
const EDGE_STEPS = 3;
const CRUST_HEIGHT_SHARE = .29;
const CHAR_HEIGHT_SHARE = .12;
const SEAR_STEPS = 20;
const SEAR_START = .25;
const SEAR_THIRD_AT = .60;
const CHAR_FULL_AT = 1.30;
const SIDE_EDGE_FEATHER_PX = 2;
const CRUST_PATCH_PX = 12;
const CRUST_GRAIN_PX = 4;
const SIDE_PATCH_PX = 7;
const PATTY_SEAR_EXPONENT = 1.5;
const SEARED_FRAME = /^(?:depth\.)?turn\.([^.]+)\./;
const PALE_PATTY_FRAME = /^(?:depth\.)?turn\.patty\.pale$/;
const SIDE_PROFILE = {
    patty: { share: .42, maxHeight: 18, groundBeef: true },
    cutlet: { share: .42, maxHeight: 16, groundBeef: true },
    steak: { share: .55, maxHeight: 20 },
    caesar_chicken: { share: .50, maxHeight: 22 },
    shawarma_chicken: { share: .50, maxHeight: 22 },
};
const FOOD_FRAME = /^(?:depth\.)?(?:turn|meatballs|cut\.bread\.party|plated\.(?:toast|sandwich))\b/;
const FIXTURE_FRAME = /(?:^|\.)(?:pan|dinner_pan|jug|pour|shell|crack|edge)(?:\.|$)/;
const crusts = new WeakMap();

function patchValue(x, y) {
    const seed = Math.imul(x, 0x9e3779b1) ^ Math.imul(y, 0x85ebca77);
    const mixed = Math.imul(seed ^ (seed >>> 16), 0x7feb352d);
    return ((mixed ^ (mixed >>> 15)) >>> 0) / 0x100000000;
}

function patchNoise(x, y, size) {
    const left = Math.floor(x / size);
    const top = Math.floor(y / size);
    const dx = x / size - left;
    const dy = y / size - top;
    const across = dx * dx * (3 - 2 * dx);
    const down = dy * dy * (3 - 2 * dy);
    const upper = patchValue(left, top) * (1 - across) + patchValue(left + 1, top) * across;
    const lower = patchValue(left, top + 1) * (1 - across) + patchValue(left + 1, top + 1) * across;
    return upper * (1 - down) + lower * down;
}

function shadeCrust(pixels, width, height, heat) {
    const data = pixels.data;
    const browning = Math.min(1, heat);
    const char = Math.max(0, heat - 1);
    const crustHeight = 1 + height * (browning * CRUST_HEIGHT_SHARE + char * CHAR_HEIGHT_SHARE);
    for (let x = 0; x < width; x++) {
        let depth = 0;
        for (let y = height - 1; y >= 0; y--) {
            const offset = (y * width + x) * 4;
            if (data[offset + 3] < 128) {
                depth = 0;
                continue;
            }
            const patch = patchNoise(x, y, CRUST_PATCH_PX);
            const grain = patchNoise(x, y, CRUST_GRAIN_PX);
            const patchHeight = crustHeight * (.75 + patch * .5);
            const toast = Math.max(0, 1 - depth / patchHeight) * browning;
            const variation = .62 + patch * .36 + grain * .10;
            const darken = toast * (.51 + char * .45) * variation;
            data[offset] = data[offset] * (1 - darken) + toast * 23 * (1 - char);
            data[offset + 1] = data[offset + 1] * (1 - darken * 1.13) + toast * 3;
            data[offset + 2] *= 1 - darken * 1.21;
            depth++;
        }
    }
}

function browningHeight(progress) {
    if (progress <= SEAR_THIRD_AT) {
        return Math.max(0, progress - SEAR_START) / (SEAR_THIRD_AT - SEAR_START) / 3;
    }
    return (1 + (Math.min(progress, 1) - SEAR_THIRD_AT) / (1 - SEAR_THIRD_AT)) / 3;
}

function shadeSide(pixels, width, height, progress, profile) {
    const data = pixels.data;
    const brown = browningHeight(progress);
    const char = Math.min(1, Math.max(0, progress - 1) / (CHAR_FULL_AT - 1));
    for (let x = 0; x < width; x++) {
        let bottom = height - 1;
        while (bottom >= 0 && data[(bottom * width + x) * 4 + 3] < 128) bottom--;
        if (bottom < 0) continue;
        let top = bottom;
        while (top > 0 && data[((top - 1) * width + x) * 4 + 3] >= 128) top--;
        const side = Math.min(profile.maxHeight, (bottom - top + 1) * profile.share);
        const unevenEdge = (patchNoise(x, bottom, SIDE_PATCH_PX) - .5) * 3;
        const band = side * brown + unevenEdge * Math.min(1, brown * 3);
        for (let depth = 0; depth < band && bottom - depth >= top; depth++) {
            const offset = ((bottom - depth) * width + x) * 4;
            const coverage = Math.min(1, (band - depth) / SIDE_EDGE_FEATHER_PX);
            const texture = (data[offset] * .30 + data[offset + 1] * .59 + data[offset + 2] * .11 - 125) * .46;
            const patch = patchNoise(x, bottom - depth, SIDE_PATCH_PX);
            const charDepth = side * (.12 + .24 * patch);
            const scorch = char * Math.max(0, 1 - depth / charDepth);
            const toasted = Math.min(1, brown * 1.5);
            const red = profile.groundBeef ? 143 - 13 * toasted : 177 - 47 * toasted;
            const green = profile.groundBeef ? 126 - 15 * toasted : 124 - 39 * toasted;
            const blue = profile.groundBeef ? 112 - 17 * toasted : 79 - 25 * toasted;
            data[offset] += (red + texture - 74 * scorch - data[offset]) * coverage;
            data[offset + 1] += (green + texture - 52 * scorch - data[offset + 1]) * coverage;
            data[offset + 2] += (blue + texture - 35 * scorch - data[offset + 2]) * coverage;
        }
    }
}

function crustSprite(atlas, frame, heat, profile) {
    let entry = crusts.get(atlas);
    if (!entry || entry.revision !== atlas.revision) {
        entry = { revision: atlas.revision, sprites: new Map() };
        crusts.set(atlas, entry);
    }
    const key = frame + ':' + heat;
    if (entry.sprites.has(key)) return entry.sprites.get(key);
    const bounds = atlas.frameBounds?.(frame)?.frame;
    if (!bounds) return null;
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(bounds.w * SCENE_SCALE);
    canvas.height = Math.ceil(bounds.h * SCENE_SCALE);
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.scale(SCENE_SCALE, SCENE_SCALE);
    atlas.draw(ctx, frame, -bounds.x, -bounds.y);
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
    if (profile) shadeSide(pixels, canvas.width, canvas.height, heat, profile);
    else shadeCrust(pixels, canvas.width, canvas.height, heat);
    ctx.putImageData(pixels, 0, 0);
    const sprite = { bounds, canvas };
    entry.sprites.set(key, sprite);
    return sprite;
}

export function hasSearedSide(product) {
    return Object.hasOwn(SIDE_PROFILE, product);
}

function drawEarlyPatty(ctx, atlas, frame, x, y, time, first, window) {
    const raw = frame.replace(/\.pale$/, '.raw');
    const progress = (first.elapsed / window.start) ** PATTY_SEAR_EXPONENT;
    atlas.draw(ctx, raw, x, y, time);
    ctx.save();
    ctx.globalAlpha *= progress;
    atlas.draw(ctx, frame, x, y, time);
    ctx.restore();
}

export function fryingAtlas(atlas, state) {
    if (state.windows.length < 2 || state.phase === 'done' || typeof document === 'undefined') return atlas;
    const first = state.sides[0];
    const earlyPatty = state.product === 'patty' && first?.outcome === 'pale';
    const progress = state.elapsed / state.windows[state.side].center;
    const brown = Math.min(STEPS, Math.round(progress * STEPS));
    const char = Math.min(EDGE_STEPS, Math.ceil(Math.max(0, progress - 1) * STEPS));
    const heat = brown / STEPS + char / EDGE_STEPS;
    const sear = Math.round(Math.min(CHAR_FULL_AT, progress) * SEAR_STEPS) / SEAR_STEPS;
    if (!heat && !earlyPatty) return atlas;
    return {
        ...atlas,
        draw(ctx, frame, x, y, time) {
            if (earlyPatty && PALE_PATTY_FRAME.test(frame)) {
                drawEarlyPatty(ctx, atlas, frame, x, y, time, first, state.windows[0]);
                return;
            }
            if (heat && FOOD_FRAME.test(frame) && !FIXTURE_FRAME.test(frame)) {
                const profile = SIDE_PROFILE[SEARED_FRAME.exec(frame)?.[1]];
                if (profile && sear <= SEAR_START) {
                    atlas.draw(ctx, frame, x, y, time);
                    return;
                }
                const sprite = crustSprite(atlas, frame, profile ? sear : heat, profile);
                if (sprite) {
                    const { bounds, canvas } = sprite;
                    ctx.drawImage(canvas, x + bounds.x, y + bounds.y, bounds.w, bounds.h);
                    return;
                }
            }
            atlas.draw(ctx, frame, x, y, time);
        },
    };
}

export function panEdgeSmoking(state) {
    return state.windows.length > 1 && state.phase === 'frying' &&
        state.elapsed > state.windows[state.side].center;
}
