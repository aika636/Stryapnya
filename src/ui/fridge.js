import { icon } from './portions.js?v=0.13.1';
import { assignTablePlaces, drawProduct, drawTableProduct, SHELF_BOX, shelfZoom, storageFrame, tableFrame, tableLayout } from './fridge-table.js?v=0.13.1';
import { PAL } from './atlas.js?v=0.13.1';
import { drawOpeningDoor, OPEN_SEC } from './fridge-door.js?v=0.13.1';

const ROCK_SEC = 0.38;
const FLIGHT_SEC = 0.15;
const ROCK_RADIANS = 0.105;
const PACKAGES = new Set([
    'soy_sauce', 'milk', 'water', 'cream', 'sour_cream', 'jam', 'mayonnaise', 'peas', 'tomato_sauce',
    'ground_coffee', 'cocoa_powder', 'baking_powder', 'flour', 'sugar', 'icing', 'powdered_sugar', 'semolina', 'buckwheat',
    'sushi_rice', 'long_grain_rice', 'black_pepper', 'maple_syrup', 'syrup', 'chocolate_syrup',
    'caesar_dressing', 'mascarpone', 'coffee', 'sprinkles', 'pasta', 'spaghetti', 'yeast',
]);

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// Первая пара остаётся доступной при обрезке верхней полки.
const SHELVES = [
    { y: 85, left: 58, right: 95 },
    { y: 130, left: 38, right: 76 },
    { y: 40, left: 33, right: 70 },
];
const GROUP_OFFSETS = [-2, 0, 2];
const FRIDGE_WALL_X = 18;
const FRIDGE_CEILING_Y = 14;
const SHELF_SCALE = 0.5;
const STORAGE_ICON_WIDTH = 30;
const WINE_SHELF_HEIGHT = 28;
const BATON_SHELF_HEIGHT = 19;
const BATON_ICON_WIDTH = 30;
const SHELF_LIGHT = { radiusX: 14, radiusY: 3 };
const DROP_HIGHLIGHT = { x: 3, y: 168, width: 174, height: 47 };
export const FRIDGE_SPRITE_HEIGHT = 16;

export function fridgeSlots(recipe, used, viewTop) {
    const visible = [];
    for (const [index, shelf] of SHELVES.entries()) {
        if (shelf.y - FRIDGE_SPRITE_HEIGHT < viewTop) continue;
        const offset = GROUP_OFFSETS[(recipe.ingredients.length + index) % GROUP_OFFSETS.length];
        for (const x of [shelf.left + offset, shelf.right - offset]) {
            if (visible.length === recipe.ingredients.length) break;
            visible.push({ id: recipe.ingredients[visible.length], x, y: shelf.y, viewTop });
        }
    }
    const reserve = recipe.ingredients.slice(visible.length);
    // Воспроизводим порядок выбора, чтобы пополнение не сдвигало соседние продукты.
    for (const id of used) {
        const slot = visible.find(item => item.id === id);
        if (slot) slot.id = reserve.shift();
        else {
            const index = reserve.indexOf(id);
            if (index >= 0) reserve.splice(index, 1);
        }
    }
    return visible.filter(slot => slot.id);
}

const inDrop = p => p.x >= -10 && p.x <= 190 && p.y >= 155 && p.y <= 252;

function drawDropHighlight(ctx, hovering) {
    const { x, y, width, height } = DROP_HIGHLIGHT;
    ctx.save();
    ctx.globalAlpha = hovering ? 0.3 : 0.12;
    ctx.fillStyle = PAL.gold;
    ctx.fillRect(x, y, width, height);
    ctx.globalAlpha = 0.8;
    ctx.strokeStyle = PAL.gold;
    ctx.strokeRect(x, y, width, height);
    ctx.restore();
}

export function fridgeIcon(atlas, portion, recipe, stocks = true) {
    if (recipe?.id === 'fondant' && portion.id === 'butter' && atlas.has('big.butter')) {
        return icon(atlas, 'big.butter', recipe, productShelfScale(atlas, 'big.butter'));
    }
    const frame = stocks ? tableFrame(atlas, portion.id, recipe) : storageFrame(atlas, portion.id, recipe);
    if (portion.id === 'baton' && atlas.has('big.baton')) {
        return icon(atlas, 'big.baton', recipe, BATON_ICON_WIDTH / atlas.frameSize('big.baton').width);
    }
    if (!frame || !/^(storage|shelf|big)\./.test(frame)) return icon(atlas, portion, recipe);
    return icon(atlas, frame, recipe, productShelfScale(atlas, frame));
}

function productShelfScale(atlas, frame) {
    if (frame.startsWith('shelf.')) return SHELF_SCALE;
    if (frame.startsWith('storage.') || frame.startsWith('twelve.raw.')) {
        const size = atlas.frameSize(frame);
        return size ? Math.min(1, FRIDGE_SPRITE_HEIGHT / size.height, STORAGE_ICON_WIDTH / size.width) : 1;
    }
    const size = frame.startsWith('big.') ? atlas.frameSize?.(frame) : null;
    const height = { 'big.red_wine': WINE_SHELF_HEIGHT, 'big.baton': BATON_SHELF_HEIGHT }[frame] ?? FRIDGE_SPRITE_HEIGHT;
    return size ? Math.min(1, height / size.height) : 1;
}

// Крупное на полке поджимается под стенки и потолок камеры, а по пути к столу растёт без скачка.
function shelfFit(atlas, id, recipe, slot) {
    return shelfZoom(atlas, id, recipe, Math.min(SHELF_BOX.width, 2 * (slot.x - FRIDGE_WALL_X)),
        Math.min(SHELF_BOX.height, slot.y - Math.max(FRIDGE_CEILING_Y, slot.viewTop)));
}

function drawShelfProduct(ctx, atlas, id, recipe, slot, { x = slot.x, y = slot.y, rockAge = ROCK_SEC } = {}) {
    const { item, zoom } = shelfFit(atlas, id, recipe, slot);
    if (rockAge >= ROCK_SEC) {
        const carried = clamp((y - slot.y) / (DROP_HIGHLIGHT.y - slot.y), 0, 1);
        drawProduct(ctx, atlas, item, x, y, zoom + (item.zoom - zoom) * carried);
        return;
    }
    const progress = rockAge / ROCK_SEC;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ROCK_RADIANS * Math.sin(progress * Math.PI * 2) * (1 - progress));
    drawProduct(ctx, atlas, item, 0, 0, zoom);
    ctx.restore();
}

function drawShelfLight(ctx, x, y) {
    ctx.save();
    ctx.fillStyle = PAL.yellow;
    ctx.beginPath();
    ctx.ellipse(x, y, SHELF_LIGHT.radiusX, SHELF_LIGHT.radiusY, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}

function drawTable(ctx, atlas, session, drops, flights) {
    const products = assignTablePlaces(atlas, session, drops);
    products.sort((first, second) => first.place.y - second.place.y);
    const { scale } = tableLayout(atlas, session.recipe);
    for (const { id, item, place } of products) {
        if (!flights.has(id)) drawTableProduct(ctx, atlas, item, place, scale);
    }
    // Взятое касанием долетает от полки, вырастая по пути.
    for (const { id, item, place } of products) {
        const flight = flights.get(id);
        if (!flight) continue;
        const { zoom } = shelfFit(atlas, id, session.recipe, flight.slot);
        const k = 1 - (1 - flight.age / FLIGHT_SEC) ** 2;
        const mix = (from, to) => from + (to - from) * k;
        drawProduct(ctx, atlas, item, mix(flight.slot.x, place.x), mix(flight.slot.y, place.y), mix(zoom, item.zoom));
    }
}

export function createFridge(atlas, take, { reduce = false } = {}) {
    let doorAge = reduce ? OPEN_SEC : 0;
    let rockAge = ROCK_SEC;
    const drops = new Map();
    const flights = new Map();
    let selected = null, selectedSlot = null, drag = null, returning = null;
    return {
        get selected() { return selected; },
        get animating() {
            return doorAge < OPEN_SEC || rockAge < ROCK_SEC || Boolean(returning) || flights.size > 0;
        },
        reset() {
            drops.clear();
            flights.clear();
            selected = drag = returning = null;
            doorAge = reduce ? OPEN_SEC : 0;
            rockAge = ROCK_SEC;
        },
        down(p, session, scale, viewTop = 0) {
            doorAge = OPEN_SEC;
            const hit = Math.max(12, 24 / scale);
            // Зона касания не меньше прежней и накрывает весь нарисованный продукт.
            const slot = fridgeSlots(session.recipe, session.used, viewTop).find(slot => {
                const { item, zoom } = shelfFit(atlas, slot.id, session.recipe, slot);
                const grow = zoom / item.zoom;
                return Math.abs(p.x - slot.x) <= Math.max(hit, item.width * grow / 2) &&
                    p.y >= slot.y - Math.max(FRIDGE_SPRITE_HEIGHT / 2 + hit, item.height * grow) &&
                    p.y <= slot.y - FRIDGE_SPRITE_HEIGHT / 2 + hit;
            });
            if (!slot) return false;
            selected = slot.id;
            selectedSlot = slot;
            rockAge = !reduce && PACKAGES.has(selected) ? 0 : ROCK_SEC;
            returning = null;
            drag = { id: slot.id, home: slot, start: p, x: p.x, y: p.y, moved: false };
            return true;
        },
        move(p) {
            if (!drag) return;
            drag.moved ||= Math.hypot(p.x - drag.start.x, p.y - drag.start.y) >= 5;
            drag.x = clamp(p.x, 8, 172); drag.y = p.y;
        },
        up(p, cancelled = false) {
            if (!drag) {
                if (!cancelled && selected && inDrop(p)) this.takeSelected(p);
                return;
            }
            const d = drag; drag = null;
            if (!cancelled && d.moved && inDrop(p)) this.takeSelected(p, true);
            else if (d.moved || cancelled) returning = { ...d, age: 0 };
        },
        cancel() { if (drag) this.up({ x: drag.x, y: drag.y }, true); },
        takeSelected(point, carried = false) {
            if (!selected) return;
            const id = selected;
            if (point) drops.set(id, { x: point.x, y: point.y });
            if (!carried && !reduce) flights.set(id, { slot: selectedSlot, age: 0 });
            selected = drag = returning = null;
            rockAge = ROCK_SEC;
            take(id);
        },
        update(dt) {
            doorAge = Math.min(OPEN_SEC, doorAge + dt);
            rockAge = Math.min(ROCK_SEC, rockAge + dt);
            if (returning && (returning.age += dt) >= 0.25) returning = null;
            for (const [id, flight] of flights) if ((flight.age += dt) >= FLIGHT_SEC) flights.delete(id);
        },
        draw(ctx, session, time, viewTop = 0, background = true) {
            if (background) atlas.draw(ctx, 'bg.fridge', 0, 0);
            if (selected) drawDropHighlight(ctx, drag && inDrop(drag));
            for (const slot of fridgeSlots(session.recipe, session.used, viewTop)) {
                const { id, x, y } = slot;
                if ((drag?.moved && drag.id === id) || returning?.id === id) continue;
                if (selected === id) drawShelfLight(ctx, x, y);
                atlas.draw(ctx, 'shelf.slot', x, y + 1);
                drawShelfProduct(ctx, atlas, id, session.recipe, slot, { rockAge: selected === id ? rockAge : ROCK_SEC });
            }
            drawOpeningDoor(ctx, atlas, doorAge);
            drawTable(ctx, atlas, session, drops, flights);
            if (drag?.moved) {
                const y = inDrop(drag) ? Math.max(DROP_HIGHLIGHT.y, drag.y - 18) : drag.y - 18;
                drawShelfProduct(ctx, atlas, drag.id, session.recipe, drag.home, { x: drag.x, y });
            }
            if (returning) {
                const d = returning, k = reduce ? 1 : 1 - (1 - d.age / 0.25) ** 3;
                drawShelfProduct(ctx, atlas, d.id, session.recipe, d.home,
                    { x: d.x + (d.home.x - d.x) * k, y: d.y - 18 + (d.home.y - d.y + 18) * k });
            }
        },
    };
}
