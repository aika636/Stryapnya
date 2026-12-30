const TABLE_CENTER_X = 90;
const TABLE_WIDTH = 162;
const MAX_SPACING = 42;
const SINGLE_ROW_LIMIT = 5;
const SINGLE_ROW_Y = 207;
const ROW_BOTTOMS = [189, 215];
const SINGLE_HEIGHT = 36;
const ROW_HEIGHT = 22;
const WINE_TABLE_HEIGHT = 47;
const ITEM_GAP = 3;
const BATON_TABLE_PLACE = { x: 52, y: 215, width: 61, height: 29 };
const TOAST_TABLE_FIRST_X = 30;
const TOAST_TABLE_SPACING = 40;
const TOAST_TABLE_BACK_Y = 186;
const TOAST_TABLE_BACK_HEIGHT = 21;
const MAX_SCALE = 1.5;
const MAYONNAISE_HEIGHT_FACTOR = 1.25;
const SHADOW_HEIGHT = 3;
const SHADOW_INSET = 0.62;
const BATON_SHADOW_RISE = 0.32;
const TABLE_CONTACTS = {
    'big.bread_packaged': { x: -.15, y: -.10, angle: -.35 },
    'shelf.potato': { x: -.12, y: -.08, angle: -.24 },
};
const DIAGONAL_PRODUCTS = new Set(['shelf.carrot', 'shelf.cucumber']);
const BOWLED_STAPLES = new Set(['storage.pasta', 'storage.noodles', 'storage.egg_noodles']);
const THIRTEEN_STOCK_HEIGHTS = {
    'thirteen.raw.instant_noodle_brick': 22,
    'thirteen.raw.base_biscuits': 18,
    'thirteen.raw.radish': 20,
    'thirteen.raw.green_onion': 20,
    'thirteen.raw.sourdough': 27,
    'thirteen.raw.kvass': 32,
    'thirteen.raw.cream_open': 24,
};

export function thirteenStockScale(atlas, frame, width, maxHeight = Infinity) {
    const size = atlas.frameSize?.(frame);
    if (!size) return 1;
    const height = THIRTEEN_STOCK_HEIGHTS[frame] ?? (frame.startsWith('shelf.') ? 19 : 23);
    return Math.min(width / size.width, Math.min(height, maxHeight) / size.height, MAX_SCALE);
}

export function tablePlaces(count) {
    const rows = count <= SINGLE_ROW_LIMIT ? [count] : [Math.ceil(count / 2), Math.floor(count / 2)];
    const spacing = Math.min(MAX_SPACING, TABLE_WIDTH / rows[0]);
    const height = rows.length === 1 ? SINGLE_HEIGHT : ROW_HEIGHT;
    const places = [];
    for (const [row, length] of rows.entries()) {
        const y = rows.length === 1 ? SINGLE_ROW_Y : ROW_BOTTOMS[row];
        for (let index = 0; index < length; index++) {
            const x = TABLE_CENTER_X + (index - (length - 1) / 2) * spacing;
            places.push({ x, y, width: spacing - ITEM_GAP, height });
        }
    }
    return places;
}

function distance(place, point) {
    return Math.hypot(place.x - point.x, place.y - place.height / 2 - point.y);
}

export function assignTablePlaces(session, drops) {
    const sprats = session.recipe.id === 'sprat_toasts';
    const count = session.recipe.ingredients.length;
    const free = sprats ? Array.from({ length: count - 1 }, (_, index) => ({
        x: TOAST_TABLE_FIRST_X + index * TOAST_TABLE_SPACING,
        y: TOAST_TABLE_BACK_Y,
        width: TOAST_TABLE_SPACING - ITEM_GAP,
        height: TOAST_TABLE_BACK_HEIGHT,
    })) : tablePlaces(count);
    const assigned = [];
    for (const id of session.used) {
        if (sprats && id === 'baton') {
            if (!session.tray || session.tray.some(item => item.id === id)) assigned.push({ id, place: BATON_TABLE_PLACE });
            continue;
        }
        const point = drops.get(id);
        let nearest = 0;
        if (point) {
            for (let index = 1; index < free.length; index++) {
                if (distance(free[index], point) < distance(free[nearest], point)) nearest = index;
            }
        }
        // Место остаётся закреплённым, даже если этот продукт уже пошёл в готовку.
        const [place] = free.splice(nearest, 1);
        if (!session.tray || session.tray.some(item => item.id === id)) assigned.push({ id, place });
    }
    return assigned;
}

function drawContactShadow(ctx, frame, x, y, width, height, contact) {
    // У лежащих по диагонали овощей ближний конец слева.
    const diagonal = DIAGONAL_PRODUCTS.has(frame);
    ctx.save();
    ctx.translate(x, y - SHADOW_HEIGHT / 2);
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
    ctx.ellipse(radius * 0.24, 0.5, radius * 1.28, SHADOW_HEIGHT * 0.86, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#53302080';
    ctx.beginPath();
    ctx.ellipse(0, -0.5, radius, SHADOW_HEIGHT * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}

export function drawTableProduct(ctx, atlas, frame, place, thirteen = false) {
    const { x, y, width, height } = place;
    const size = atlas.frameSize?.(frame);
    if (!size) {
        atlas.draw(ctx, frame, x, y);
        return;
    }
    if (thirteen && frame !== 'big.water') {
        const scale = thirteenStockScale(atlas, frame, width);
        drawContactShadow(ctx, frame, x, y, size.width * scale, size.height * scale);
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale);
        atlas.draw(ctx, frame, 0, 0);
        ctx.restore();
        return;
    }
    const heightLimit = frame === 'big.red_wine' ? WINE_TABLE_HEIGHT :
        frame === 'big.mayonnaise' ? height * MAYONNAISE_HEIGHT_FACTOR : height;
    const scale = frame === 'twelve.raw.lemon_wedge' ? 1 :
        Math.min(width / size.width, heightLimit / size.height, MAX_SCALE);
    if (frame.startsWith('storage.')) {
        if (BOWLED_STAPLES.has(frame)) drawContactShadow(ctx, frame, x, y, size.width * scale, size.height * scale);
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale);
        atlas.draw(ctx, frame, 0, 0);
        ctx.restore();
        return;
    }
    const w = size.width * scale;
    const h = size.height * scale;
    const contact = frame === 'big.mulled_spices' || frame === 'big.red_wine' ? null : atlas.frameContact?.(frame);
    drawContactShadow(ctx, frame, x, y, w, h, contact);
    if (frame === 'big.mulled_spices' || frame === 'big.red_wine') {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale);
        atlas.draw(ctx, frame, 0, 0);
        ctx.restore();
        return;
    }
    atlas.drawFrameBox(ctx, frame, { x: x - w / 2, y: y - h, w, h });
}
