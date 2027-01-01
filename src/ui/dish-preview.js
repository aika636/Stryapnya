import { ALBUM_THUMB_SOURCES, MENU_SOURCES, sourcesForRecipe } from './atlas.js?v=0.13.0';
import { el } from './dom.js?v=0.13.0';
import { drawIdealDish, FINAL_PLATE } from './finale.js?v=0.13.0';

const plateBox = { x: 0, y: 0, w: FINAL_PLATE.width, h: FINAL_PLATE.height };
const PREVIEW_FIT = {
    apple_compote: [195, 115],
    dragon_punch: [195, 119],
    mulled_drink: [195, 132],
    pancakes: [202, 132],
    toast_plain: [190, 132],
    waffles: [199, 132],
    roast_chicken: [218, 132],
    gnome_pockets: [206, 132],
    rolls: [220, 134],
    gingerbread: [230, 132],
    herring_coat: [230, 144],
};

function visibleBounds(ctx) {
    const { width, height } = ctx.canvas;
    const { data } = ctx.getImageData(0, 0, width, height);
    let left = width;
    let right = -1;
    let top = height;
    let bottom = -1;
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            if (data[(y * width + x) * 4 + 3] < 8) continue;
            left = Math.min(left, x);
            right = Math.max(right, x);
            top = Math.min(top, y);
            bottom = y;
        }
    }
    return right < left ? null : { x: left, y: top, w: right - left + 1, h: bottom - top + 1 };
}

function fitPreview(ctx, source, [maxWidth, maxHeight]) {
    const bounds = visibleBounds(source);
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    if (!bounds) return;
    const { x, y, w, h } = bounds;
    const scale = Math.min(maxWidth / w, maxHeight / h);
    const width = Math.round(w * scale);
    const height = Math.round(h * scale);
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(source.canvas, x, y, w, h, Math.round((ctx.canvas.width - width) / 2),
        Math.round((ctx.canvas.height - height) / 2), width, height);
    ctx.restore();
}

export function createDishPreview(picture, atlas) {
    const canvas = el('canvas', 'str-icon');
    canvas.width = FINAL_PLATE.width;
    canvas.height = FINAL_PLATE.height;
    const ctx = canvas.getContext('2d');
    const placeholder = el('span', 'str-dish-placeholder', '♨');
    let active;
    let scope;
    let source;

    function dispose() {
        active = null;
        scope?.controller.abort();
        scope = null;
    }

    function show(node) {
        if (picture.firstChild !== node) picture.replaceChildren(node);
    }

    function render(recipe, thumbnail, drawProducts) {
        const request = active = {};
        const current = () => active === request;
        const names = sourcesForRecipe(recipe).filter(name => !ALBUM_THUMB_SOURCES.includes(name));
        const key = names.join(',');
        if (scope?.key !== key) {
            scope?.controller.abort();
            const controller = new AbortController();
            const art = atlas.createScope(controller.signal);
            scope = { key, controller, art };
        }
        const { art } = scope;

        function draw() {
            const fit = PREVIEW_FIT[recipe.id];
            if (fit && !source) {
                const buffer = el('canvas');
                buffer.width = canvas.width;
                buffer.height = canvas.height;
                source = buffer.getContext('2d', { willReadFrequently: true });
            }
            const target = fit && source ? source : ctx;
            if (ctx && art.hasSources(names)) {
                drawIdealDish(target, art, recipe);
                ctx.imageSmoothingEnabled = false;
                if (fit && source) fitPreview(ctx, source, fit);
                show(canvas);
                return;
            }
            const frame = thumbnail();
            if (!ctx || !frame) {
                show(placeholder);
                return;
            }
            target.clearRect(0, 0, canvas.width, canvas.height);
            ctx.imageSmoothingEnabled = true;
            target.imageSmoothingEnabled = true;
            target.imageSmoothingQuality = 'high';
            atlas.drawFrameBox(target, frame, plateBox);
            if (fit && source) fitPreview(ctx, source, fit);
            show(canvas);
        }

        draw();
        drawProducts(art.ready ? art : atlas);
        // Сначала показываем экран, даже если исходники уже есть в кэше браузера.
        void Promise.resolve().then(() => {
            if (!current()) return;
            if (!art.hasSources(names)) {
                void art.load(names).then(() => {
                    if (!current()) return;
                    draw();
                    drawProducts(art.ready ? art : atlas);
                });
            }
            if (!thumbnail() && !atlas.hasSources(MENU_SOURCES)) {
                void atlas.load(MENU_SOURCES).then(() => { if (current()) draw(); });
            }
        });
    }

    return { render, dispose };
}
