import { uniformFrameBox } from './cut-board-fit.js?v=0.13.2';

const ROUND_RADIUS = 0.21;
const SIDE_RADIUS = 0.075;
const MAX_SIDE_PX = 2.5;
const SEAM_PX = 0.55;

const ROUND_PRODUCTS = {
    apple: 'apple', bologna: 'sausage', carrot: 'carrot', cherry_tomato: 'tomato',
    cucumber: 'cucumber', lemon: 'lemon', okroshka_cucumber: 'cucumber', okroshka_sausage: 'sausage',
    orange: 'orange', pepperoni: 'pepperoni', radish: 'radish', sushi_roll: 'roll', tomato: 'tomato',
    avocado: 'avocado', toast_avocado: 'avocado', bread: 'bread', baton: 'bread',
};
const FLAT_PRODUCTS = {
    beet: 'beet', bell_pepper: 'pepper', boiled_egg: 'egg', cabbage: 'cabbage', caesar_chicken: 'chicken',
    cheese: 'cheese', chicken: 'chicken', herring: 'herring', meat: 'beef', mushroom: 'mushroom',
    okroshka_egg: 'egg', okroshka_potato: 'potato', onion: 'onion', potato: 'potato',
    romaine: 'cabbage', rolls_cucumber: 'cucumber', salmon: 'salmon', taco_beef: 'beef',
};

export function describeCutStock(atlas, stock, board, product, axis = 'x') {
    const size = atlas.frameSize?.(stock);
    const frame = uniformFrameBox(atlas, stock, board);
    const box = size ? { x: frame.x, y: frame.y, w: size.width * frame.scale, h: size.height * frame.scale } : board;
    const outline = atlas.frameOutline?.(stock);
    const round = product === 'sushi_roll' && stock === 'cut.sushi_roll.stock' ? 'roll.cucumber' : ROUND_PRODUCTS[product];
    const material = round ?? FLAT_PRODUCTS[product];
    const surface = material && `cut.section.${material}`;
    return { stock, board, box, outline, axis, round: Boolean(round) && axis === 'x', surface: surface && atlas.has?.(surface) ? surface : null };
}

// Отдельные просветы, например между стеблями, не входят в торец.
export function cutSilhouette(stock, at) {
    const { outline, box, axis } = stock;
    if (!outline?.rows) return [];
    const vertical = axis === 'x';
    const acrossStart = vertical ? box.x : box.y;
    const acrossSize = vertical ? box.w : box.h;
    const alongStart = vertical ? box.y : box.x;
    const alongSize = vertical ? box.h : box.w;
    const crossPixels = vertical ? outline.width : outline.height;
    const alongPixels = vertical ? outline.height : outline.width;
    const cross = Math.min(crossPixels - 1, Math.max(0, Math.floor((at - acrossStart) / acrossSize * crossPixels)));
    const fromPixels = (start, end) => ({
        top: alongStart + start * alongSize / alongPixels,
        bottom: alongStart + end * alongSize / alongPixels,
    });
    if (!vertical) {
        const row = outline.rows.find(row => row.y === cross);
        return (row?.solid ?? []).map(([start, end]) => fromPixels(start, end));
    }
    const spans = [];
    let last = -Infinity;
    for (const row of outline.rows) {
        const hit = (row.solid ?? [[row.left, row.right]]).some(([start, end]) => cross >= start && cross < end);
        if (!hit) continue;
        if (row.y === last + 1) spans.at(-1).bottom = fromPixels(row.y, row.y + 1).bottom;
        else spans.push(fromPixels(row.y, row.y + 1));
        last = row.y;
    }
    return spans;
}

export function cutSliceBox(atlas, frame, stock, piece) {
    const bounds = atlas.frameBounds?.(frame);
    if (!bounds?.w) return null;
    const axisLength = stock.axis === 'x' ? stock.board.w : stock.board.h;
    const end = piece.x + piece.w;
    // У последнего куска открытый торец обращён к предыдущему резу.
    const at = end >= stock.board[stock.axis] + axisLength ? piece.x : end;
    const sections = cutSilhouette(stock, at);
    const diameter = Math.max(0, ...sections.map(({ top, bottom }) => bottom - top));
    if (!diameter) return null;
    const scale = diameter / bounds.w;
    const dx = bounds.frame.x - bounds.x - bounds.w / 2;
    const dy = bounds.frame.y - bounds.y - bounds.h / 2;
    return { x: dx * scale, y: dy * scale, w: bounds.frame.w * scale, h: bounds.frame.h * scale };
}

function clipCutSpan(ctx, stock, start, end) {
    const { box, axis } = stock;
    ctx.beginPath();
    if (axis === 'x') ctx.rect(start, box.y, end - start, box.h);
    else ctx.rect(box.x, start, box.w, end - start);
    ctx.clip();
}

function drawStockBox(ctx, atlas, { stock, box }) {
    const size = atlas.frameSize?.(stock);
    if (!size) {
        atlas.drawFrameBox(ctx, stock, box);
        return;
    }
    ctx.translate(box.x, box.y);
    ctx.scale(box.w / size.width, box.h / size.height);
    atlas.drawFrameBox(ctx, stock, { x: 0, y: 0, w: size.width, h: size.height });
}

export function drawCutFragment(ctx, atlas, stock, start, end) {
    if (end <= start) return;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    clipCutSpan(ctx, stock, start, end);
    drawStockBox(ctx, atlas, stock);
    ctx.restore();
}

export function drawWholeCutStock(ctx, atlas, stock) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    drawStockBox(ctx, atlas, stock);
    ctx.restore();
}

export function drawCrossSection(ctx, atlas, stock, at, direction, opening = 1) {
    if (!stock.surface || opening <= 0) return;
    const spans = cutSilhouette(stock, at);
    if (!spans.length) return;
    ctx.save();
    if (stock.axis === 'y') ctx.transform(0, 1, 1, 0, 0, 0);
    ctx.translate(at, 0);
    ctx.scale(direction, 1);
    ctx.imageSmoothingEnabled = false;
    for (const { top, bottom } of spans) {
        const height = bottom - top;
        const radius = stock.round ? height * ROUND_RADIUS : Math.min(MAX_SIDE_PX, height * SIDE_RADIUS);
        const width = radius * opening;
        const center = (top + bottom) / 2;
        ctx.save();
        ctx.beginPath();
        ctx.rect(-SEAM_PX, top, width + SEAM_PX, height);
        ctx.clip();
        ctx.beginPath();
        if (stock.round) {
            // Половина эллипса выходит из плоскости реза, вторая заходит под кромку.
            ctx.ellipse(-SEAM_PX, center, width + SEAM_PX, height / 2, 0, 0, Math.PI * 2);
        } else {
            const bevel = Math.min(width, height / 4);
            ctx.moveTo(-SEAM_PX, top);
            ctx.lineTo(width, top + bevel);
            ctx.lineTo(width, bottom - bevel);
            ctx.lineTo(-SEAM_PX, bottom);
            ctx.closePath();
        }
        ctx.clip();
        // По краю эллипса нужен цвет мякоти, поэтому здесь берём внутренность текстуры.
        atlas.drawFrameBox(ctx, stock.surface, {
            x: -SEAM_PX - width * 0.35, y: top - height * 0.14,
            w: width * 1.7 + SEAM_PX, h: height * 1.28,
        });
        ctx.restore();
    }
    ctx.restore();
}
