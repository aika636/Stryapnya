import { CUT_ART_TIMING, cutStock, pieceProgress, restingCutPiece } from './cut-art-geometry.js?v=0.11.0';
import { cutWidthClass } from './cut-geometry.js?v=0.11.0';

const POTATO_FACE_PX = 2.5;
const POTATO_SHADOW_OFFSET_PX = 2;
const POTATO_SHADOW_HEIGHT_PX = 4;
const POTATO_SHADOW_COLOR = 'rgba(80, 43, 26, 0.24)';
const TOMATO_EDGE_END = 0.36;
const TOMATO_EDGE_HEIGHT = 35;
const TOMATO_FLAT_WIDTH = 30;
const TOMATO_FLAT_HEIGHT = 19;
const TOMATO_OUTER_SCALE = 0.83;
const TOMATO_THICKNESS_SCALE = 0.38;
const SLIDE_ARC_PX = 8;
const CHEESE_SLICE_WIDTH = 28;
const CHEESE_SLICE_HEIGHT = 12;
const CHEESE_THICKNESS_SCALE = 0.35;
const STOCK_TIP_PX = 12;
const PARTY_X = 90;
const PARTY_Y = 192;
const FAN_START_X = 51;
const FAN_STEP_PX = 23;
const FAN_STAGGER_PX = [0, -5, 2, -3];
const FAN_TILT_RAD = -0.17;
const FAN_TURN_RAD = 0.11;
const FLAT_FAN = { x: 69, y: 185, stepX: 14, stepY: 3, angle: -0.40, turn: 0.23 };
const ROLL_ROWS = { columns: 4, x: 45, y: 170, gapX: 29, gapY: 22, tilt: 0.1 };
const ROW_TILT_RAD = 1.24;
const NATURAL_CUT_ARC_PX = 3;
const NATURAL_CUT_ROW = { x: 52, y: 189, gapX: 24, gapY: 10, columns: 4 };
const BEEF_CUT_PILE = [
    { x: 63, y: 174, angle: -0.10 },
    { x: 85, y: 171, angle: 0.15 },
    { x: 100, y: 178, angle: -0.22 },
    { x: 77, y: 185, angle: 0.12 },
    { x: 54, y: 186, angle: -0.17 },
    { x: 102, y: 188, angle: 0.20 },
];
const SLICE_THICKNESS_SCALE = 0.58;

function drawStockSpan(ctx, atlas, frame, board, start, width, x, targetWidth) {
    ctx.save();
    ctx.translate(x, board.y);
    ctx.scale(targetWidth / width, 1);
    atlas.drawRegion(ctx, frame, { x: start, y: 0, w: width, h: board.h }, 0, 0);
    ctx.restore();
}

function drawPreparedRest(ctx, atlas, art, board, rest) {
    const face = Math.min(art.faceWidth, rest.w);
    drawStockSpan(ctx, atlas, art.face ?? art.stock, board, 0, art.faceWidth, rest.x, face);
    const body = rest.w - face;
    if (body <= 0) return;
    const tip = Math.min(STOCK_TIP_PX, body / 2);
    const center = body - tip;
    drawStockSpan(ctx, atlas, art.stock, board, art.faceWidth, board.w - art.faceWidth - STOCK_TIP_PX,
        rest.x + face, center);
    drawStockSpan(ctx, atlas, art.stock, board, board.w - STOCK_TIP_PX, STOCK_TIP_PX,
        rest.x + face + center, tip);
}

function drawPotatoStockShadow(ctx, board, rest) {
    ctx.fillStyle = POTATO_SHADOW_COLOR;
    ctx.beginPath();
    ctx.ellipse(rest.x + rest.w / 2, board.y + board.h - POTATO_SHADOW_OFFSET_PX,
        rest.w * 0.43, POTATO_SHADOW_HEIGHT_PX, 0, 0, Math.PI * 2);
    ctx.fill();
}

function drawStock(ctx, atlas, art, product, board, rest, cutCount) {
    if (!rest) return;
    if (product === 'potato') drawPotatoStockShadow(ctx, board, rest);
    if (rest.x === board.x) {
        atlas.drawFrameBox(ctx, art.stock, board);
        return;
    }
    if (art.natural) {
        atlas.drawRegion(ctx, art.stock, { x: rest.x - board.x, y: 0, w: rest.w, h: board.h }, rest.x, board.y);
        return;
    }
    if (art.party) {
        drawPreparedRest(ctx, atlas, art, board, rest);
        return;
    }
    if (art.remainders) {
        atlas.drawFrameBox(ctx, art.remainders[cutCount - 1], board);
        return;
    }
    if (product === 'cheese') {
        atlas.drawFrameBox(ctx, art.face, { ...board, ...rest });
        return;
    }
    atlas.drawRegion(ctx, art.stock, { x: rest.x - board.x, y: 0, w: rest.w, h: board.h }, rest.x, board.y);
    atlas.drawRegion(ctx, art.face, {
        x: rest.x - board.x, y: 0, w: Math.min(POTATO_FACE_PX, rest.w), h: board.h,
    }, rest.x, board.y);
}

function preparedTarget(art, product, index) {
    if (product === 'taco_beef') return BEEF_CUT_PILE[index];
    if (art.natural) {
        const { x, y, gapX, gapY, columns } = NATURAL_CUT_ROW;
        return { x: x + index % columns * gapX,
            y: y + Math.floor(index / columns) * gapY + FAN_STAGGER_PX[index % columns] * 0.45,
            angle: index % 2 ? FAN_TURN_RAD : -FAN_TURN_RAD };
    }
    if (art.kind === 'roll') {
        return { x: ROLL_ROWS.x + index % ROLL_ROWS.columns * ROLL_ROWS.gapX,
            y: ROLL_ROWS.y + Math.floor(index / ROLL_ROWS.columns) * ROLL_ROWS.gapY,
            angle: index % 2 ? ROLL_ROWS.tilt : -ROLL_ROWS.tilt };
    }
    const angle = art.kind === 'row' ? ROW_TILT_RAD : FAN_TILT_RAD + index * FAN_TURN_RAD;
    return { x: FAN_START_X + index * FAN_STEP_PX, y: PARTY_Y + FAN_STAGGER_PX[index], angle };
}

function cutPiecePose(art, product, board, piece, index, progress) {
    const target = art.party ? preparedTarget(art, product, index) : restingCutPiece(product, board, piece, index);
    const eased = progress * progress * (3 - 2 * progress);
    const sourceX = piece.x + piece.w / 2;
    const sourceY = board.y + board.h / 2;
    const arcHeight = art.natural ? NATURAL_CUT_ARC_PX : SLIDE_ARC_PX;
    const arc = product === 'potato' ? 0 : arcHeight * 4 * eased * (1 - eased);
    return {
        x: sourceX + (target.x - sourceX) * eased,
        y: sourceY + (target.y - sourceY) * eased - arc,
        angle: art.kind === 'row' ? Math.PI / 2 + (target.angle - Math.PI / 2) * eased : target.angle * eased,
    };
}

function tomatoPiece(art, piece, first, last, progress) {
    const slice = art.slices[first ? 0 : last ? 2 : 1];
    const size = first || last ? TOMATO_OUTER_SCALE : 1;
    const turn = Math.max(0, (progress - TOMATO_EDGE_END) / (1 - TOMATO_EDGE_END));
    if (!turn) return { frame: slice.edge, w: piece.w, h: TOMATO_EDGE_HEIGHT * size };
    const flatHeight = TOMATO_FLAT_HEIGHT * size + piece.w * TOMATO_THICKNESS_SCALE;
    return {
        frame: slice.flat,
        w: piece.w + (TOMATO_FLAT_WIDTH * size - piece.w) * turn,
        h: TOMATO_EDGE_HEIGHT * size * (1 - turn) + flatHeight * turn,
    };
}

function preparedPiece(art, board, piece, index, progress, equalWidth) {
    const thick = cutWidthClass(piece.w, equalWidth) === 'thick';
    const frame = art.pieces[thick ? 2 : index % 2];
    if (art.kind === 'row') {
        const height = art.height * piece.w / equalWidth;
        return { frame, w: board.h + (art.width - board.h) * progress, h: piece.w + (height - piece.w) * progress };
    }
    if (art.kind === 'chunk') {
        const width = art.width * piece.w / equalWidth;
        return { frame, w: piece.w + (width - piece.w) * progress, h: board.h + (art.height - board.h) * progress };
    }
    const height = art.height + (piece.w - equalWidth) * SLICE_THICKNESS_SCALE;
    return { frame, w: piece.w + (art.width - piece.w) * progress, h: board.h + (height - board.h) * progress };
}

function pieceFrame(art, product, board, piece, index, progress, equalWidth) {
    if (art.party) return preparedPiece(art, board, piece, index, progress, equalWidth);
    const first = index === 0;
    const last = piece.x + piece.w === board.x + board.w;
    if (product === 'potato') {
        return { frame: art.pieces[first || last ? 0 : 1], w: piece.w, h: board.h, mirror: last };
    }
    if (product === 'tomato') return tomatoPiece(art, piece, first, last, progress);
    const flatHeight = CHEESE_SLICE_HEIGHT + piece.w * CHEESE_THICKNESS_SCALE;
    return { frame: art.slice, w: piece.w + (CHEESE_SLICE_WIDTH - piece.w) * progress,
        h: board.h * (1 - progress) + flatHeight * progress };
}

export function drawCutArt(ctx, atlas, art, state, age, reduce) {
    const { product, mode, stages } = state.p.products[state.productIndex];
    const { board, pieces, rest } = cutStock(state);
    const equalWidth = board.w / (stages[0].positions.length + 1);
    const allEven = pieces.every(piece => cutWidthClass(piece.w, equalWidth) === 'mid');
    if (art.party && product !== 'taco_beef' && !rest && allEven && age >= CUT_ART_TIMING.partySec) {
        atlas.draw(ctx, art.party, PARTY_X, PARTY_Y);
        return;
    }
    drawStock(ctx, atlas, art, product, board, rest, state.cuts.length);
    const settled = !rest && (reduce || age >= CUT_ART_TIMING.settleSec);
    const settledSlice = settled && art.settledSlice && atlas.has(art.settledSlice.frame)
        ? art.settledSlice : null;
    for (const [index, piece] of pieces.entries()) {
        const progress = pieceProgress(state, piece, age, reduce);
        const { x, y, angle } = settledSlice ? {
            x: FLAT_FAN.x + index * FLAT_FAN.stepX, y: FLAT_FAN.y + index * FLAT_FAN.stepY,
            angle: FLAT_FAN.angle + index * FLAT_FAN.turn,
        } : cutPiecePose(art, product, board, piece, index, progress);
        if (art.natural) {
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(angle);
            if (product === 'taco_beef') {
                const scale = Math.sqrt(piece.w / equalWidth);
                ctx.scale(scale, scale);
            }
            atlas.draw(ctx, art.pieces[index], 0, 0);
            ctx.restore();
            continue;
        }
        const sprite = settledSlice
            ? { ...settledSlice, h: settledSlice.h + (piece.w - equalWidth) * SLICE_THICKNESS_SCALE }
            : pieceFrame(art, product, board, piece, index, progress, equalWidth);
        const { frame, w, h, mirror } = sprite;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        if (mirror) ctx.scale(-1, 1);
        atlas.drawFrameBox(ctx, frame, { x: -w / 2, y: -h / 2, w, h });
        ctx.restore();
    }
}
