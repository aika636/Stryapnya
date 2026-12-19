import { icon, portionFrame } from './portions.js?v=0.11.0';
import { assignTablePlaces, drawTableProduct } from './fridge-table.js?v=0.11.0';
import { PAL } from './atlas.js?v=0.11.0';
import { STORAGE_PRODUCTS } from './atlas-sources.js?v=0.11.0';
import { drawOpeningDoor, OPEN_SEC } from './fridge-door.js?v=0.11.0';

const ROCK_SEC = 0.38;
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
const SHELF_PRODUCTS = new Set([
    'tomato', 'cucumber', 'onion', 'carrot', 'potato', 'beet', 'cabbage', 'lettuce', 'cherry_tomato',
    'milk', 'peas', 'cocoa_powder', 'flour', 'sugar', 'spaghetti', 'cheese', 'egg',
]);
const SHELF_SCALE = 0.5;
const STORAGE_ICON_WIDTH = 30;
const STORAGE_VARIANTS = { tom_yum: { shrimp: 'shrimp.tom_yum' }, chicken_broth: { chicken: 'chicken.broth' }, carbonara: { bacon: 'bacon.carbonara' } };
const SHELF_LIGHT = { radiusX: 14, radiusY: 3 };
const DROP_HIGHLIGHT = { x: 3, y: 168, width: 174, height: 47 };
const TABLE_PRODUCTS = new Set(['lavash', 'strawberry', 'ice_cream', 'whipped_cream', 'buckwheat', 'flour', 'butter', 'sugar', 'egg', 'icing',
    'lemon', 'syrup', 'ice', 'mint', 'fireberries', 'moon_rice', 'star_sugar',
    'biscuit', 'cream', 'chocolate_syrup', 'berries', 'yeast', 'pepperoni', 'patty',
    'peas', 'mayonnaise', 'bologna', 'shrimp', 'baking_powder', 'maple_syrup', 'gravy', 'pickle', 'sour_cherry', 'fried_onion',
    'mince', 'mushroom', 'nori', 'spaghetti', 'bacon', 'parmesan', 'black_pepper',
    'cocoa_powder', 'marshmallow', 'savoiardi', 'coffee', 'ground_coffee', 'mascarpone', 'long_grain_rice',
    'bell_pepper', 'egg_noodles', 'chicken_strips', 'soy_sauce',
    'ramen_noodles', 'ramen_broth', 'chashu', 'ajitama',
    'donut_glaze', 'powdered_sugar', 'dark_chocolate', 'sprinkles', 'buttercream', 'raspberry']);
export const FRIDGE_SPRITE_HEIGHT = 16;

export function fridgeSlots(recipe, used, viewTop) {
    const visible = [];
    for (const [index, shelf] of SHELVES.entries()) {
        if (shelf.y - FRIDGE_SPRITE_HEIGHT < viewTop) continue;
        const offset = GROUP_OFFSETS[(recipe.ingredients.length + index) % GROUP_OFFSETS.length];
        for (const x of [shelf.left + offset, shelf.right - offset]) {
            if (visible.length === recipe.ingredients.length) break;
            visible.push({ id: recipe.ingredients[visible.length], x, y: shelf.y });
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

function shelfFrame(atlas, id) {
    if (id === 'water' || id === 'meat' || id.endsWith('_ice')) {
        const big = `big.${id}`;
        if (atlas.has?.(big)) return big;
    }
    const frame = `shelf.${id}`;
    return SHELF_PRODUCTS.has(id) && atlas.has?.(frame) ? frame : null;
}

export function fridgeIcon(atlas, portion, recipe, stocks = true) {
    if (recipe?.id === 'fondant' && portion.id === 'butter' && atlas.has('big.butter')) {
        return icon(atlas, 'big.butter', recipe, productShelfScale(atlas, 'big.butter'));
    }
    const frame = stocks ? tableFrame(atlas, portion.id, recipe) : storageFrame(atlas, portion.id, recipe);
    if (!frame || !/^(storage|shelf|big)\./.test(frame)) return icon(atlas, portion, recipe);
    return icon(atlas, frame, recipe, productShelfScale(atlas, frame));
}

function productShelfScale(atlas, frame) {
    if (frame.startsWith('shelf.')) return SHELF_SCALE;
    if (frame.startsWith('storage.')) {
        const { width, height } = atlas.frameSize(frame);
        return Math.min(1, FRIDGE_SPRITE_HEIGHT / height, STORAGE_ICON_WIDTH / width);
    }
    const size = frame.startsWith('big.') ? atlas.frameSize?.(frame) : null;
    return size ? Math.min(1, FRIDGE_SPRITE_HEIGHT / size.height) : 1;
}

function drawShelfProduct(ctx, atlas, id, recipe, x, y, rockAge = ROCK_SEC) {
    const frame = tableFrame(atlas, id, recipe);
    const scale = productShelfScale(atlas, frame);
    if (scale === 1 && rockAge >= ROCK_SEC) {
        atlas.draw(ctx, frame, x, y);
        return;
    }
    ctx.save();
    ctx.translate(x, y);
    if (rockAge < ROCK_SEC) {
        const progress = rockAge / ROCK_SEC;
        const tilt = ROCK_RADIANS * Math.sin(progress * Math.PI * 2) * (1 - progress);
        ctx.rotate(tilt);
    }
    if (scale !== 1) ctx.scale(scale, scale);
    atlas.draw(ctx, frame, 0, 0);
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

function storageFrame(atlas, id, recipe) {
    if (!STORAGE_PRODUCTS.has(id)) return null;
    const product = STORAGE_VARIANTS[recipe?.id]?.[id] ?? id;
    const frame = `storage.${product}`;
    return atlas.has?.(frame) ? frame : null;
}

function tableFrame(atlas, id, recipe) {
    const storage = storageFrame(atlas, id, recipe);
    if (storage) return storage;
    const shelf = shelfFrame(atlas, id);
    if (shelf) return shelf;
    const big = `big.${id}`;
    if (TABLE_PRODUCTS.has(id) && atlas.has?.(big)) return big;
    return portionFrame({ id });
}

function drawTable(ctx, atlas, session, drops) {
    const products = assignTablePlaces(session, drops);
    products.sort((first, second) => first.place.y - second.place.y);
    for (const { id, place } of products) {
        drawTableProduct(ctx, atlas, tableFrame(atlas, id, session.recipe), place);
    }
}

export function createFridge(atlas, take, { reduce = false } = {}) {
    let doorAge = reduce ? OPEN_SEC : 0;
    let rockAge = ROCK_SEC;
    const drops = new Map();
    let selected = null, drag = null, returning = null;
    return {
        get selected() { return selected; },
        get animating() {
            return doorAge < OPEN_SEC || rockAge < ROCK_SEC || Boolean(returning);
        },
        reset() {
            drops.clear();
            selected = drag = returning = null;
            doorAge = reduce ? OPEN_SEC : 0;
            rockAge = ROCK_SEC;
        },
        down(p, session, scale, viewTop = 0) {
            doorAge = OPEN_SEC;
            const hit = Math.max(12, 24 / scale);
            const slot = fridgeSlots(session.recipe, session.used, viewTop).find(slot =>
                Math.abs(p.x - slot.x) <= hit && Math.abs(p.y - (slot.y - FRIDGE_SPRITE_HEIGHT / 2)) <= hit);
            if (!slot) return false;
            selected = slot.id;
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
            if (!cancelled && d.moved && inDrop(p)) this.takeSelected(p);
            else if (d.moved || cancelled) returning = { ...d, age: 0 };
        },
        cancel() { if (drag) this.up({ x: drag.x, y: drag.y }, true); },
        takeSelected(point) {
            if (!selected) return;
            const id = selected;
            if (point) drops.set(id, { x: point.x, y: point.y });
            selected = drag = returning = null;
            rockAge = ROCK_SEC;
            take(id);
        },
        update(dt) {
            doorAge = Math.min(OPEN_SEC, doorAge + dt);
            rockAge = Math.min(ROCK_SEC, rockAge + dt);
            if (returning && (returning.age += dt) >= 0.25) returning = null;
        },
        draw(ctx, session, time, viewTop = 0, background = true) {
            if (background) atlas.draw(ctx, 'bg.fridge', 0, 0);
            if (selected) drawDropHighlight(ctx, drag && inDrop(drag));
            for (const { id, x, y } of fridgeSlots(session.recipe, session.used, viewTop)) {
                if ((drag?.moved && drag.id === id) || returning?.id === id) continue;
                if (selected === id) drawShelfLight(ctx, x, y);
                atlas.draw(ctx, 'shelf.slot', x, y + 1);
                drawShelfProduct(ctx, atlas, id, session.recipe, x, y, selected === id ? rockAge : ROCK_SEC);
            }
            drawOpeningDoor(ctx, atlas, doorAge);
            drawTable(ctx, atlas, session, drops);
            if (drag?.moved) {
                const y = inDrop(drag) ? Math.max(165, drag.y - 18) : drag.y - 18;
                drawShelfProduct(ctx, atlas, drag.id, session.recipe, drag.x, y);
            }
            if (returning) {
                const d = returning, k = reduce ? 1 : 1 - (1 - d.age / 0.25) ** 3;
                drawShelfProduct(ctx, atlas, d.id, session.recipe,
                    d.x + (d.home.x - d.x) * k, d.y - 18 + (d.home.y - d.y + 18) * k);
            }
        },
    };
}
