const TABLE_CENTER_X = 90;
const TABLE_WIDTH = 162;
const MAX_SPACING = 42;
const SINGLE_ROW_LIMIT = 5;
const SINGLE_ROW_Y = 207;
const ROW_BOTTOMS = [189, 215];
const SINGLE_HEIGHT = 36;
const ROW_HEIGHT = 22;
const ITEM_GAP = 3;
const MAX_SCALE = 1.5;
const SHADOW_HEIGHT = 3;
const SHADOW_INSET = 0.62;
const DIAGONAL_PRODUCTS = new Set(['shelf.carrot', 'shelf.cucumber']);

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
    const free = tablePlaces(session.recipe.ingredients.length);
    const assigned = [];
    for (const id of session.used) {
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

function drawContactShadow(ctx, frame, x, y, width, height) {
    // У лежащих по диагонали овощей ближний конец слева.
    const diagonal = DIAGONAL_PRODUCTS.has(frame);
    ctx.save();
    ctx.translate(x, y - SHADOW_HEIGHT / 2);
    if (diagonal) {
        ctx.translate(-width * 0.1, -height * 0.16);
        ctx.rotate(-0.4);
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

export function drawTableProduct(ctx, atlas, frame, place) {
    const { x, y, width, height } = place;
    const size = atlas.frameSize?.(frame);
    if (!size) {
        atlas.draw(ctx, frame, x, y);
        return;
    }
    const scale = Math.min(width / size.width, height / size.height, MAX_SCALE);
    if (frame.startsWith('storage.')) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale);
        atlas.draw(ctx, frame, 0, 0);
        ctx.restore();
        return;
    }
    const w = size.width * scale;
    const h = size.height * scale;
    drawContactShadow(ctx, frame, x, y, w, h);
    atlas.drawFrameBox(ctx, frame, { x: x - w / 2, y: y - h, w, h });
}
