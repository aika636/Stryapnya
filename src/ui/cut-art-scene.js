import { cutStock, fixedCutPieceFrame, pieceProgress, potatoStickFrame, restingCutPiece } from './cut-art-geometry.js?v=0.12.0';
import { cutWidthClass } from './cut-geometry.js?v=0.12.0';
import { drawBoardPiece, drawCutStockShadow } from './cut-board-fit.js?v=0.12.0';
import { BALANCE } from '../core/balance.js?v=0.12.0';

const POTATO_FACE_PX = 2.5;
const STOCK_SHADOW = { rx: 15, ry: 2.5, opacity: 0.28 };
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
const PARTY_Y = 192;
const FAN_START_X = 51;
const FAN_STEP_PX = 23;
const FAN_STAGGER_PX = [0, -5, 2, -3];
const FAN_TILT_RAD = -0.17;
const FAN_TURN_RAD = 0.11;
const FLAT_FAN = { x: 69, y: 185, stepX: 14, stepY: 3, angle: -0.40, turn: 0.23 };
const ROLL_ROWS = { columns: 4, x: 45, y: 170, gapX: 29, gapY: 22, tilt: 0.1 };
const ROW_TILT_RAD = 1.24;
const CAESAR_SLICE_ORDER = [0, 0, 2, 1];
const NATURAL_CUT_ARC_PX = 3;
const NATURAL_CUT_ROW = { x: 52, y: 189, gapX: 24, gapY: 10, columns: 4 };
const ORANGE_ROW = { x: 53, y: 172, gapX: 24, gapY: 15, columns: 4 };
const BEEF_CUT_PILE = [
    { x: 63, y: 174, angle: -0.10 },
    { x: 85, y: 171, angle: 0.15 },
    { x: 100, y: 178, angle: -0.22 },
    { x: 77, y: 185, angle: 0.12 },
    { x: 54, y: 186, angle: -0.17 },
    { x: 102, y: 188, angle: 0.20 },
];
const SLICE_THICKNESS_SCALE = 0.58;
const MIN_CUT_EDGE_PX = 4;
const MIN_POTATO_STICK_PX = 3;
const MIN_RESTING_SLICE_RATIO = 0.64;
const STICK_PILE = [
    { x: 82, y: 160, angle: -0.34 }, { x: 109, y: 161, angle: 0.25 },
    { x: 97, y: 169, angle: -0.14 }, { x: 108, y: 178, angle: 0.07 },
    { x: 79, y: 179, angle: 0.14 },
];
const DICE_PILE = [
    { x: 72, y: 174, angle: -0.12 }, { x: 91, y: 173, angle: 0.13 },
    { x: 77, y: 184, angle: 0.08 }, { x: 95, y: 186, angle: -0.16 },
];
const STICK_SHADOW = { rx: 11, ry: 2.5, opacity: 0.32 };
const BATON_SLICES = { x: 57, y: 188, stepX: 20, stepY: 3, angle: -0.26, turn: 0.14 };
const BATON_SLICE_PX = 7;
const BATON_REST = {
    pose: { x: 126, y: 163 },
    box: { x: -25, y: -17, w: 50, h: 34 },
    shadow: { rx: 13, ry: 3, opacity: 0.28 },
};
const LAYERED_PILE_SHADOW = { rx: 9, ry: 2, opacity: 0.24 };
const CONTACT_SHADOWS = {
    apple: { opacity: 0.27, width: 0.43, height: 0.17 },
    beet: { opacity: 0.32, width: 0.47, height: 0.24 },
};
const BEET_LAY_FLAT = 0.72;
const BEET_GROUP_SIZE = { w: 34, h: 21, thicknessScale: 0.4 };
const LOOSE_SPOTS = [
    { x: 54, y: 179 }, { x: 81, y: 190 }, { x: 112, y: 181 }, { x: 140, y: 191 },
];
const SHRED_PILE = [
    { x: 79, y: 178 }, { x: 103, y: 176 }, { x: 88, y: 187 }, { x: 110, y: 187 },
];
const FLAT_PILE = [
    { x: 62, y: 173, angle: -0.15 }, { x: 83, y: 176, angle: 0.13 },
    { x: 68, y: 184, angle: 0.06 }, { x: 91, y: 187, angle: -0.10 },
];
const LOOSE_STAGGER_PX = [-5, 4, -4, 3];
const PILE_REVEAL = { start: 0.14, end: 0.68 };

function roughIncision(cut) {
    if (!cut) return false;
    return cut.quality < BALANCE.cut.even || Math.abs(cut.at - cut.target) >= BALANCE.cut.visibleOffsetPx;
}

function loosePieceStyle(state, index) {
    const before = state.cuts[index - 1]?.quality ?? 1;
    const after = state.cuts[index]?.quality ?? 1;
    const quality = Math.min(before, after);
    if (quality < BALANCE.cut.rustic) return 'wild';
    if (quality < BALANCE.cut.even) return 'rough';
    return 'even';
}

function drawSettlingPile(ctx, atlas, art, board, piece, index, progress, frame, target, { spread = 0, scale = 1, shadow } = {}) {
    const eased = progress * progress * (3 - 2 * progress);
    const x = piece.x + piece.w / 2;
    const y = board.y + board.h / 2;
    const pileX = x + (target.x - x) * eased;
    const pileY = y + (target.y + LOOSE_STAGGER_PX[index % LOOSE_STAGGER_PX.length] * spread - y) * eased;
    const pose = { x: pileX, y: pileY, angle: (target.angle ?? 0) * eased };
    const reveal = pileReveal(progress);
    if (reveal < 1) {
        ctx.save();
        ctx.globalAlpha *= 1 - reveal;
        drawStockFragment(ctx, atlas, art, board, piece, pileX - piece.w / 2, pileY - board.h / 2);
        ctx.restore();
    }
    if (reveal === 1) {
        drawBoardPiece(ctx, atlas, frame, pose, { scale, shadow });
    } else if (reveal > 0) {
        ctx.save();
        ctx.globalAlpha *= reveal;
        drawBoardPiece(ctx, atlas, frame, pose, { scale, shadow });
        ctx.restore();
    }
}

function pileReveal(progress) {
    return Math.min(1, Math.max(0, (progress - PILE_REVEAL.start) / (PILE_REVEAL.end - PILE_REVEAL.start)));
}

function drawLoosePiece(ctx, atlas, art, board, piece, index, progress, width, style) {
    const frame = art.stock.replace('.stock', '') + `.loose.${style}.${width}`;
    if (!atlas.has(frame)) return false;
    const spots = art.loosePile ?? art.boardPile ?? (art.dicePile ? DICE_PILE : art.shreds ? SHRED_PILE : LOOSE_SPOTS);
    const spread = style === 'wild' ? 1 : 0.35;
    const { x, y, angle } = spots[index];
    const target = { x, y, angle: art.dicePile && !art.boardPile ? angle : 0 };
    drawSettlingPile(ctx, atlas, art, board, piece, index, progress, frame, target, { spread });
    return true;
}

function cutShadow(product, w, h, progress) {
    const style = CONTACT_SHADOWS[product];
    if (!style || !progress) return null;
    return {
        rx: w * style.width, ry: h * style.height,
        opacity: style.opacity * progress ** 2,
    };
}

function drawStockSpan(ctx, atlas, frame, board, start, width, x, targetWidth) {
    ctx.save();
    ctx.translate(x, board.y);
    ctx.scale(targetWidth / width, 1);
    atlas.drawRegion(ctx, frame, { x: start, y: 0, w: width, h: board.h }, 0, 0);
    ctx.restore();
}

function drawPreparedRest(ctx, atlas, art, board, rest, piece = rest) {
    const drawSpan = (frame, sourceX, sourceWidth, start, width) => {
        const left = Math.max(start, piece.x);
        const right = Math.min(start + width, piece.x + piece.w);
        if (right <= left) return;
        const sourceScale = sourceWidth / width;
        drawStockSpan(ctx, atlas, frame, board, sourceX + (left - start) * sourceScale,
            (right - left) * sourceScale, left, right - left);
    };
    const face = Math.min(art.faceWidth, rest.w);
    drawSpan(art.face ?? art.stock, 0, art.faceWidth, rest.x, face);
    const body = rest.w - face;
    if (body <= 0) return;
    const tip = Math.min(STOCK_TIP_PX, body / 2);
    const center = body - tip;
    drawSpan(art.stock, art.faceWidth, board.w - art.faceWidth - STOCK_TIP_PX,
        rest.x + face, center);
    drawSpan(art.stock, board.w - STOCK_TIP_PX, STOCK_TIP_PX,
        rest.x + face + center, tip);
}

function drawStockFragment(ctx, atlas, art, board, piece, x, y) {
    if (art.party && !art.natural && !art.stockInsetX && piece.stockX > board.x) {
        // Оба куска выходят из той заготовки, которая лежала на доске перед резом.
        const rest = { x: piece.stockX, w: board.x + board.w - piece.stockX };
        ctx.save();
        ctx.translate(x - piece.x, y - board.y);
        drawPreparedRest(ctx, atlas, art, board, rest, piece);
        ctx.restore();
        return;
    }
    const sourceX = (art.stockInsetX ?? 0) + piece.x - board.x;
    if (art.sticks) drawCutStockShadow(ctx, atlas, art.stock, { ...board, x, y, w: piece.w }, sourceX, STOCK_SHADOW);
    atlas.drawRegion(ctx, art.stock, { x: sourceX, y: 0, w: piece.w, h: board.h }, x, y);
}

function drawStock(ctx, atlas, art, product, board, rest, cutCount) {
    if (!rest) return;
    if (product === 'potato' || product === 'pepperoni') {
        const sourceX = (art.stockInsetX ?? 0) + rest.x - board.x;
        if (!art.party || art.stockInsetX || rest.x === board.x) {
            drawCutStockShadow(ctx, atlas, art.stock, { ...board, ...rest }, sourceX, STOCK_SHADOW);
        }
    }
    if (art.stockInsetX) {
        const x = art.stockInsetX + rest.x - board.x;
        atlas.drawRegion(ctx, art.stock, { x, y: 0, w: rest.w, h: board.h }, rest.x, board.y);
        return;
    }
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
    if (art.restingPile) return art.restingPile[index];
    if (art.boardPile) return art.boardPile[index];
    if (product === 'taco_beef') return BEEF_CUT_PILE[index];
    if (product === 'baton') {
        return { x: BATON_SLICES.x + index * BATON_SLICES.stepX, y: BATON_SLICES.y + index * BATON_SLICES.stepY,
            angle: BATON_SLICES.angle + index * BATON_SLICES.turn };
    }
    if (art.natural) {
        const { x, y, gapX, gapY, columns } = product === 'orange' ? ORANGE_ROW : NATURAL_CUT_ROW;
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

function cutPiecePose(art, product, board, piece, index, progress, flatSlice) {
    let target = art.party ? preparedTarget(art, product, index) : restingCutPiece(product, index);
    if (flatSlice) {
        target = {
            x: FLAT_FAN.x + index * FLAT_FAN.stepX, y: FLAT_FAN.y + index * FLAT_FAN.stepY,
            angle: FLAT_FAN.angle + index * FLAT_FAN.turn,
        };
    }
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

function preparedPiece(atlas, art, board, piece, index, progress, equalWidth) {
    const widthClass = cutWidthClass(piece.w, equalWidth);
    const variant = art.tip ? CAESAR_SLICE_ORDER[index] : index % 2;
    const frame = index === 0 && art.tip ? art.tip : art.pieces[widthClass === 'thick' ? 2 : variant];
    const edgeWidth = Math.max(MIN_CUT_EDGE_PX, piece.w);
    const sparse = widthClass === 'thin' && art.sparse;
    const sparseSize = sparse && atlas.frameSize?.(sparse);
    if (sparseSize && art.kind === 'row') {
        return {
            frame: sparse, w: board.h + (sparseSize.width - board.h) * progress,
            h: edgeWidth + (sparseSize.height - edgeWidth) * progress,
        };
    }
    const displayRatio = Math.max(MIN_RESTING_SLICE_RATIO, piece.w / equalWidth);
    if (art.kind === 'row') {
        const height = art.height * displayRatio;
        return { frame, w: board.h + (art.width - board.h) * progress, h: edgeWidth + (height - edgeWidth) * progress };
    }
    if (art.kind === 'chunk') {
        const width = art.width * displayRatio;
        return { frame, w: edgeWidth + (width - edgeWidth) * progress, h: board.h + (art.height - board.h) * progress };
    }
    const height = art.height + (piece.w - equalWidth) * SLICE_THICKNESS_SCALE;
    return { frame, w: edgeWidth + (art.width - edgeWidth) * progress, h: board.h + (height - board.h) * progress };
}

function restingBeetGroup(atlas, art, index, piece, equalWidth, progress) {
    if (progress < BEET_LAY_FLAT) return null;
    const widthClass = cutWidthClass(piece.w, equalWidth);
    const frame = art.restingPieces[widthClass === 'thick' ? 2 : index % 2];
    if (!atlas.has(frame)) return null;
    const variation = (piece.w - equalWidth) * BEET_GROUP_SIZE.thicknessScale;
    return { frame, w: BEET_GROUP_SIZE.w + variation, h: BEET_GROUP_SIZE.h + variation };
}

function pieceFrame(atlas, art, product, board, piece, index, progress, equalWidth) {
    if (art.party) return preparedPiece(atlas, art, board, piece, index, progress, equalWidth);
    const first = index === 0;
    const last = piece.x + piece.w === board.x + board.w;
    if (product === 'potato') {
        const w = Math.max(MIN_POTATO_STICK_PX, piece.w);
        return { frame: art.pieces[first || last ? 0 : 1], w, h: board.h, mirror: last };
    }
    if (product === 'tomato') return tomatoPiece(art, piece, first, last, progress);
    const flatHeight = CHEESE_SLICE_HEIGHT + piece.w * CHEESE_THICKNESS_SCALE;
    return { frame: art.slice, w: piece.w + (CHEESE_SLICE_WIDTH - piece.w) * progress,
        h: board.h * (1 - progress) + flatHeight * progress };
}

function drawPotatoStick(ctx, atlas, art, board, piece, index, progress, equalWidth) {
    const frame = potatoStickFrame(piece, index, equalWidth);
    const target = (art.boardPile ?? STICK_PILE)[index];
    drawSettlingPile(ctx, atlas, art, board, piece, index, progress, frame, target, { shadow: STICK_SHADOW });
}

function batonSlice(piece, index, incision) {
    const w = Math.min(BATON_SLICE_PX, piece.w);
    return { ...piece, w, x: index === 0 ? incision.at - w : incision.at };
}

export function drawCutArt(ctx, atlas, art, state, age, reduce) {
    const { product, stages } = state.p.products[state.productIndex];
    const { board, pieces, rest } = cutStock(state);
    const equalWidth = board.w / (stages[0].positions.length + 1);
    const batonCut = product === 'baton' ? state.cuts[0] : null;
    if (batonCut) {
        const { pose, box, shadow } = BATON_REST;
        drawBoardPiece(ctx, atlas, art.stock, pose, { box, shadow });
    } else {
        drawStock(ctx, atlas, art, product, board, rest, state.cuts.length);
    }
    const flatSlice = art.settledSlice && atlas.has(art.settledSlice.frame) ? art.settledSlice : null;
    let looseFromCut = false;
    for (const [index, span] of pieces.entries()) {
        const stockX = !rest && index === pieces.length - 1 ? pieces[index - 1].x : span.x;
        const piece = batonCut ? batonSlice(span, index, batonCut) : { ...span, stockX };
        const progress = pieceProgress(state, piece, age, reduce);
        const width = cutWidthClass(piece.w, equalWidth);
        if (art.sticks) {
            drawPotatoStick(ctx, atlas, art, board, piece, index, progress, equalWidth);
            continue;
        }
        if (art.loose) {
            looseFromCut = looseFromCut || roughIncision(state.cuts[index]);
            const style = loosePieceStyle(state, index);
            const disturbed = looseFromCut || width !== 'mid';
            const pileStyle = style === 'even' && disturbed ? 'rough' : style;
            if (drawLoosePiece(ctx, atlas, art, board, piece, index, progress, width, pileStyle)) continue;
        }
        if ((art.kind === 'row' || art.fixedPieceScale) && !art.loose && !art.restingPieces) {
            const frame = art.fixedPieceScale
                ? fixedCutPieceFrame(art, index, width)
                : art.pieces[width === 'thick' ? 2 : index % 2];
            const target = (art.boardPile ?? art.loosePile ?? FLAT_PILE)[index];
            const scale = art.fixedPieceScale ? 1 : Math.sqrt(Math.max(MIN_RESTING_SLICE_RATIO, piece.w / equalWidth));
            const shadow = art.fixedPieceScale && !art.bakedContact ? LAYERED_PILE_SHADOW : null;
            drawSettlingPile(ctx, atlas, art, board, piece, index, progress, frame, target, { scale, shadow });
            continue;
        }
        const flat = flatSlice && !rest && progress === 1;
        const pose = cutPiecePose(art, product, board, piece, index, progress, flat);
        if (art.natural) {
            const scale = product === 'taco_beef' ? Math.sqrt(Math.max(MIN_RESTING_SLICE_RATIO, piece.w / equalWidth)) : 1;
            drawBoardPiece(ctx, atlas, art.pieces[index], pose, { scale });
            continue;
        }
        const normalWidth = batonCut ? BATON_SLICE_PX : equalWidth;
        let sprite = pieceFrame(atlas, art, product, board, piece, index, progress, normalWidth);
        if (art.restingPieces) {
            sprite = restingBeetGroup(atlas, art, index, piece, equalWidth, progress) ?? sprite;
        }
        if (flat) {
            const height = flatSlice.h + (piece.w - equalWidth) * SLICE_THICKNESS_SCALE;
            sprite = { frame: flatSlice.frame, w: piece.w + (flatSlice.w - piece.w) * progress,
                h: board.h + (height - board.h) * progress };
        }
        const { frame, w, h, mirror } = sprite;
        const shadowProgress = art.kind === 'row' ? progress : Math.max(0, (progress - 0.5) * 2);
        const shadow = cutShadow(product, w, h, shadowProgress);
        const reveal = art.restingPieces ? pileReveal(progress) : 1;
        if (reveal < 1) {
            ctx.save();
            ctx.globalAlpha *= 1 - reveal;
            drawStockFragment(ctx, atlas, art, board, piece, pose.x - piece.w / 2, pose.y - board.h / 2);
            ctx.restore();
        }
        if (reveal === 0) continue;
        ctx.save();
        ctx.globalAlpha *= reveal;
        drawBoardPiece(ctx, atlas, frame, pose, { box: { x: -w / 2, y: -h / 2, w, h }, mirror, shadow });
        ctx.restore();
    }
}
