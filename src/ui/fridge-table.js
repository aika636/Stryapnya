import { isThirteen } from '../data/party-thirteen-art.js?v=0.13.0';
import { PRODUCT_SIZES, SIZE_POWER, STOCK_SPRITES } from '../data/product-sizes.js?v=0.13.0';
import { STORAGE_PRODUCTS } from './atlas-sources.js?v=0.13.0';
import { drawStockFillingBowl, STOCK_BOWL_MAX_WIDTH_PX, stockBowlBounds, stockFillingFrame } from './filling-bowls.js?v=0.13.0';
import { portionFrame } from './portions.js?v=0.13.0';

/** Видимый наибольший габарит = SIZE_SCALE × см^SIZE_POWER, общий для всех продуктов. */
export const SIZE_SCALE = 4.4;
export { SIZE_POWER };
// Сильнее спрайт распадается на крупные пиксели.
const MAX_ZOOM = 1.5;
const DEFAULT_CM = [10, 10];
const TABLE = { center: 90, single: 207, front: 214, back: 192 };
// Увеличенное блюдо держится в пределах столешницы, не увеличенному можно больше.
const BOOSTED = { width: 146, top: 165 };
const PLAIN = { width: 172, top: 150 };
const MAX_DISH_SCALE = 1.45;
const ROW_GAP = 2;
const GAP = { min: 3, max: 10 };
const DISH_SCALE_STEP = 0.02;
const SLOT_SLACK = 1.5;
export const SHELF_BOX = { width: 36, height: 38 };
const SMOOTH_BELOW = 0.75;
const SHADOW_HEIGHT = 3;
const SHADOW_INSET = 0.62;
const BATON_SHADOW_RISE = 0.32;
const TABLE_CONTACTS = {
    'big.bread_packaged': { x: -.15, y: -.10, angle: -.35 },
};
const DIAGONAL_PRODUCTS = new Set(['shelf.carrot', 'shelf.cucumber']);
const BOWLED_STAPLES = new Set(['storage.pasta', 'storage.noodles', 'storage.egg_noodles']);
const ELEVEN_SHELF = ['baton', 'garlic', 'canned_fish', 'sprats', 'condensed_milk', 'ham_cheese'];
const SHELF_PRODUCTS = new Set([
    ...ELEVEN_SHELF,
    'tomato', 'cucumber', 'onion', 'carrot', 'potato', 'beet', 'cabbage', 'lettuce', 'cherry_tomato',
    'milk', 'peas', 'cocoa_powder', 'flour', 'sugar', 'spaghetti', 'cheese', 'egg',
]);
const TABLE_PRODUCTS = new Set(['honey', 'ginger_spice', 'red_wine', 'orange', 'mulled_spices', 'lavash', 'strawberry', 'ice_cream', 'whipped_cream', 'buckwheat', 'flour', 'butter', 'sugar', 'egg', 'icing',
    'sour_cream', 'jam', 'sushi_rice',
    'lemon', 'syrup', 'ice', 'mint', 'fireberries', 'moon_rice', 'star_sugar',
    'biscuit', 'cream', 'chocolate_syrup', 'berries', 'yeast', 'pepperoni', 'patty',
    'peas', 'mayonnaise', 'bologna', 'shrimp', 'baking_powder', 'maple_syrup', 'gravy', 'pickle', 'sour_cherry', 'fried_onion',
    'mince', 'mushroom', 'nori', 'spaghetti', 'bacon', 'parmesan', 'black_pepper',
    'cocoa_powder', 'marshmallow', 'savoiardi', 'coffee', 'ground_coffee', 'mascarpone', 'long_grain_rice',
    'bell_pepper', 'egg_noodles', 'chicken_strips', 'soy_sauce',
    'ramen_noodles', 'ramen_broth', 'chashu', 'ajitama',
    'donut_glaze', 'powdered_sugar', 'dark_chocolate', 'sprinkles', 'buttercream', 'raspberry']);
const STORAGE_VARIANTS = { tom_yum: { shrimp: 'shrimp.tom_yum' }, chicken_broth: { chicken: 'chicken.broth' }, carbonara: { bacon: 'bacon.carbonara' } };

function shelfFrame(atlas, id) {
    if (id === 'water' || id === 'meat' || id.endsWith('_ice')) {
        const big = `big.${id}`;
        if (atlas.has?.(big)) return big;
    }
    const frame = `shelf.${id}`;
    return SHELF_PRODUCTS.has(id) && atlas.has?.(frame) ? frame : null;
}

export function storageFrame(atlas, id, recipe) {
    if (!STORAGE_PRODUCTS.has(id)) return null;
    const product = STORAGE_VARIANTS[recipe?.id]?.[id] ?? id;
    const frame = `storage.${product}`;
    return atlas.has?.(frame) ? frame : null;
}

export function tableFrame(atlas, id, recipe) {
    if (isThirteen(recipe) && recipe.id === 'avocado_toast' && id === 'avocado') return 'thirteen.toast.avocado';
    if (recipe?.id === 'spicy_cream_noodles' && id === 'cooking_cream') return 'thirteen.raw.cream_open';
    if (id === 'bread' && atlas.has?.('big.bread_packaged')) return 'big.bread_packaged';
    if (recipe?.id === 'medovik' && id === 'powdered_sugar') {
        return `big.medovik.${id}`;
    }
    const stock = `stock.${id}`;
    if (STOCK_SPRITES.has(id) && atlas.has?.(stock)) return stock;
    const storage = storageFrame(atlas, id, recipe);
    if (storage) return storage;
    const shelf = shelfFrame(atlas, id);
    if (shelf && !ELEVEN_SHELF.includes(id)) return shelf;
    const big = `big.${id}`;
    if ((TABLE_PRODUCTS.has(id) || ELEVEN_SHELF.includes(id)) && atlas.has?.(big)) return big;
    if (shelf) return shelf;
    return portionFrame({ id });
}

export function productSize(id, frame, bowl = false) {
    return PRODUCT_SIZES[bowl ? `bowl.${id}` : frame] ?? PRODUCT_SIZES[id] ?? null;
}

function frameBox(atlas, frame) {
    const bounds = atlas.frameBounds?.(frame);
    if (bounds) return bounds;
    const size = atlas.frameSize?.(frame);
    if (!size) return null;
    const box = { x: -size.width / 2, y: -size.height, w: size.width, h: size.height };
    return { ...box, frame: box };
}

/** Кадр продукта, его непрозрачный габарит и размер на экране при масштабе блюда 1. */
export function measureProduct(atlas, id, recipe) {
    const bowl = Boolean(stockFillingFrame(atlas, id));
    const frame = tableFrame(atlas, id, recipe);
    const cm = productSize(id, frame, bowl) ?? DEFAULT_CM;
    const size = SIZE_SCALE * Math.max(...cm) ** SIZE_POWER;
    const box = bowl ? stockBowlBounds(atlas) : frameBox(atlas, frame);
    const [w, h] = box ? [box.w, box.h] : cm;
    const zoom = size / Math.max(w, h);
    return { id, frame, bowl, box, width: w * zoom, height: h * zoom, zoom };
}

// Высокие уходят в задний ряд, низкие остаются спереди.
function packRows(items, count, limits) {
    const sorted = [...items].sort((a, b) => b.height - a.height);
    const share = sorted.reduce((sum, item) => sum + item.width + GAP.min, 0) / count;
    const rows = [[]];
    let width = -GAP.min;
    for (const item of sorted) {
        const next = width + GAP.min + item.width;
        if (rows.at(-1).length && (next > limits.width || rows.length < count && next - item.width / 2 > share)) {
            rows.push([]);
            width = item.width;
        } else width = next;
        rows.at(-1).push(item);
    }
    if (rows.length > count || rows.some(row => row.reduce((sum, item) => sum + item.width + GAP.min, -GAP.min) > limits.width)) return null;
    const bottoms = [];
    for (let index = rows.length - 1; index >= 0; index--) {
        const below = rows[index + 1];
        bottoms[index] = !below ? (rows.length === 1 ? TABLE.single : TABLE.front) :
            Math.min(TABLE.back, bottoms[index + 1] - below[0].height - ROW_GAP);
        if (bottoms[index] < 172 || bottoms[index] - rows[index][0].height < limits.top) return null;
    }
    return rows.map((row, index) => ({ row, bottom: bottoms[index] }));
}

const layouts = new WeakMap();

/** Общий множитель блюда: крупнее, пока хватает стола и разрешения спрайтов, мельче, если блюдо не помещается. */
export function tableLayout(atlas, recipe) {
    let cache = layouts.get(atlas);
    if (!cache) layouts.set(atlas, cache = new WeakMap());
    const cached = cache.get(recipe);
    if (cached && cached.revision === atlas.revision) return cached;
    const measured = recipe.ingredients.map(id => measureProduct(atlas, id, recipe));
    let scale = Math.min(MAX_DISH_SCALE, ...measured.filter(item => item.box).map(item => MAX_ZOOM / item.zoom));
    let rows, items, limits;
    for (;;) {
        limits = scale > 1 ? BOOSTED : PLAIN;
        items = measured.map(item => ({ ...item, width: item.width * scale, height: item.height * scale, zoom: item.zoom * scale }));
        rows = packRows(items, 1, limits) ?? packRows(items, 2, limits) ?? packRows(items, 3, limits);
        if (rows) break;
        scale = scale > 1 ? Math.max(1, scale - DISH_SCALE_STEP) : scale - DISH_SCALE_STEP;
    }
    const slots = new Map();
    for (const { row, bottom } of rows) {
        row.sort((a, b) => recipe.ingredients.indexOf(a.id) - recipe.ingredients.indexOf(b.id));
        const total = row.reduce((sum, item) => sum + item.width, 0);
        const gap = Math.max(GAP.min, Math.min(GAP.max, (limits.width - total) / row.length));
        let left = TABLE.center - (total + gap * (row.length - 1)) / 2;
        for (const item of row) {
            slots.set(item.id, { x: left + item.width / 2, y: bottom, width: item.width, height: item.height });
            left += item.width + gap;
        }
    }
    const layout = { revision: atlas.revision, scale, slots, items: new Map(items.map(item => [item.id, item])) };
    cache.set(recipe, layout);
    return layout;
}

// Допуск меньше просвета между местами: почти равные продукты меняются местами.
const fits = (slot, item) => slot.width >= item.width - SLOT_SLACK && slot.height >= item.height - SLOT_SLACK;

// Паросочетание: каждому из оставшихся продуктов должно хватить своего места.
function allFit(items, slots) {
    const owner = new Map();
    function seat(item, seen) {
        for (const slot of slots) {
            if (seen.has(slot) || !fits(slot, item)) continue;
            seen.add(slot);
            if (!owner.has(slot) || seat(owner.get(slot), seen)) {
                owner.set(slot, item);
                return true;
            }
        }
        return false;
    }
    return items.every(item => seat(item, new Set()));
}

function distance(slot, point) {
    return Math.hypot(slot.x - point.x, slot.y - slot.height / 2 - point.y);
}

export function assignTablePlaces(atlas, session, drops) {
    const layout = tableLayout(atlas, session.recipe);
    const free = new Set(layout.slots.values());
    const waiting = new Set(session.recipe.ingredients);
    const assigned = [];
    for (const id of session.used) {
        const item = layout.items.get(id);
        if (!item || !waiting.delete(id)) continue;
        const own = layout.slots.get(id);
        const point = drops.get(id);
        const candidates = [...free].filter(slot => fits(slot, item));
        candidates.sort(point ? (a, b) => distance(a, point) - distance(b, point) : (a, b) => (b === own) - (a === own));
        const rest = [...waiting].map(other => layout.items.get(other));
        const slot = candidates.find(candidate => allFit(rest, [...free].filter(other => other !== candidate))) ?? own;
        // Место остаётся закреплённым, даже если этот продукт уже пошёл в готовку.
        free.delete(slot);
        if (!session.tray || session.tray.some(entry => entry.id === id)) {
            assigned.push({ id, item, place: { x: slot.x, y: slot.y, width: item.width, height: item.height } });
        }
    }
    return assigned;
}

/** Множитель кадра на полке: как на столе, кроме не входящих в отведённое место. */
export function shelfZoom(atlas, id, recipe, maxWidth = SHELF_BOX.width, maxHeight = SHELF_BOX.height) {
    const item = tableLayout(atlas, recipe).items.get(id) ?? measureProduct(atlas, id, recipe);
    return { item, zoom: item.zoom * Math.min(1, maxWidth / item.width, maxHeight / item.height) };
}

function drawContactShadow(ctx, frame, x, y, width, height, contact, grow) {
    // У лежащих по диагонали овощей ближний конец слева.
    const diagonal = DIAGONAL_PRODUCTS.has(frame);
    ctx.save();
    const depth = SHADOW_HEIGHT * grow;
    ctx.translate(x, y - depth / 2);
    if (frame === 'big.baton') {
        ctx.translate(0, -height * BATON_SHADOW_RISE);
        ctx.rotate(-0.4);
    } else if (TABLE_CONTACTS[frame]) {
        const contact = TABLE_CONTACTS[frame];
        ctx.translate(width * contact.x, height * contact.y);
        ctx.rotate(contact.angle);
    } else if (diagonal) {
        ctx.translate(-width * 0.1, -height * 0.16);
        ctx.rotate(-0.4);
    } else if (contact) {
        ctx.translate(width * contact.x, height * contact.y);
    }
    const radius = width * SHADOW_INSET / 2;
    ctx.fillStyle = '#53302049';
    ctx.beginPath();
    ctx.ellipse(radius * 0.24, 0.5, radius * 1.28, depth * 0.86, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#53302080';
    ctx.beginPath();
    ctx.ellipse(0, -0.5, radius, depth * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}

// Точка касания кадра, пересчитанная в доли непрозрачного габарита.
function boxContact(atlas, frame, box) {
    const contact = atlas.frameContact?.(frame);
    if (!contact) return null;
    const { x, y, w, h } = box.frame;
    return {
        x: (x + (contact.x + 0.5) * w - box.x - box.w / 2) / box.w,
        y: (y + h + contact.y * h - box.y - box.h) / box.h,
    };
}

/** Рисует продукт так, что низ его непрозрачной части по центру стоит в точке (x, y). */
export function drawProduct(ctx, atlas, item, x, y, zoom = item.zoom) {
    const { id, frame, box, bowl } = item;
    if (!box) {
        if (!drawStockFillingBowl(ctx, atlas, id, x, y, item.width)) atlas.draw(ctx, frame, x, y);
        return;
    }
    const anchorX = x - (box.x + box.w / 2) * zoom;
    const anchorY = y - (box.y + box.h) * zoom;
    ctx.save();
    if (zoom < SMOOTH_BELOW) {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
    }
    if (bowl) drawStockFillingBowl(ctx, atlas, id, anchorX, anchorY, STOCK_BOWL_MAX_WIDTH_PX * zoom);
    else if (atlas.drawFrameBox && atlas.frameSize?.(frame)) {
        const full = box.frame;
        atlas.drawFrameBox(ctx, frame, { x: anchorX + full.x * zoom, y: anchorY + full.y * zoom, w: full.w * zoom, h: full.h * zoom });
    } else {
        ctx.translate(anchorX, anchorY);
        ctx.scale(zoom, zoom);
        atlas.draw(ctx, frame, 0, 0);
    }
    ctx.restore();
}

export function drawTableProduct(ctx, atlas, item, { x, y, width, height }, grow = 1) {
    const { frame, box, bowl } = item;
    const storage = frame.startsWith('storage.');
    if (box && !bowl && (!storage || BOWLED_STAPLES.has(frame))) {
        const contact = storage || frame === 'big.mulled_spices' || frame === 'big.red_wine' ? null : boxContact(atlas, frame, box);
        drawContactShadow(ctx, frame, x, y, width, height, contact, Math.max(1, grow));
    }
    drawProduct(ctx, atlas, item, x, y);
}
