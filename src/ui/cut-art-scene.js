import { unscaleCutPoint } from './cut-product-scale.js?v=0.12.1';
import { cutStock, fixedCutPieceFrame, pieceProgress, potatoStickFrame, restingCutPiece } from './cut-art-geometry.js?v=0.12.1';
import { cutWidthClass } from './cut-geometry.js?v=0.12.1';
import { drawBoardPiece, drawCutStockShadow, drawUniformFrameBox } from './cut-board-fit.js?v=0.12.1';
import { BALANCE } from '../core/balance.js?v=0.12.1';

const POTATO_FACE_PX = 2.5;
const STOCK_SHADOW = { rx: 15, ry: 2.5, opacity: 0.28 };
const TOMATO_EDGE_END = 0.36;
const TOMATO_EDGE_HEIGHT = 35;
const TOMATO_FLAT_WIDTH = 30;
const TOMATO_FLAT_HEIGHT = 19;
const TOMATO_OUTER_SCALE = 0.83;
const TOMATO_THICKNESS_SCALE = 0.38;
const SLIDE_ARC_PX = 8;
const SLIDE_CORNER = 0.42;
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
    { x: 82, y: 157, angle: -0.36 }, { x: 111, y: 162, angle: 0.33 },
    { x: 92, y: 170, angle: -0.22 }, { x: 112, y: 181, angle: 0.13 },
    { x: 81, y: 181, angle: 0.21 },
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
const LOWER_PILE_REVEAL = { start: 0.38, end: 0.74 };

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

function restingPosition(target, geometry) {
    if (!geometry) return target;
    // Место для кучки задаётся на доске, независимо от сдвига целой заготовки.
    return { ...target, ...unscaleCutPoint(target, geometry) };
}

function slideFraction(progress, slideBelow) {
    if (!slideBelow) return { x: progress, y: progress };
    return {
        x: Math.max(0, (progress - SLIDE_CORNER) / (1 - SLIDE_CORNER)),
        y: Math.min(1, progress / SLIDE_CORNER),
    };
}

function poseBetween(start, end, progress) {
    const eased = progress * progress * (3 - 2 * progress);
    return start + (end - start) * eased;
}

function drawSettlingPile(ctx, atlas, art, board, piece, index, progress, frame, target, { spread = 0, scale = 1, shadow, geometry, box } = {}) {
    target = restingPosition(target, geometry);
    const eased = progress * progress * (3 - 2 * progress);
    const x = piece.x + piece.w / 2;
    const y = board.y + board.h / 2;
    const motion = slideFraction(eased, art.slideBelow);
    const pileX = x + (target.x - x) * motion.x;
    const pileY = y + (target.y + LOOSE_STAGGER_PX[index % LOOSE_STAGGER_PX.length] * spread - y) * motion.y;
    const pose = { x: pileX, y: pileY, angle: (target.angle ?? 0) * eased };
    const reveal = pileReveal(progress, art.slideBelow ? LOWER_PILE_REVEAL : PILE_REVEAL);
    if (reveal < 1) {
        ctx.save();
        ctx.globalAlpha *= 1 - reveal;
        drawStockFragment(ctx, atlas, art, board, piece, pileX - piece.w / 2, pileY - board.h / 2);
        ctx.restore();
    }
    if (reveal === 1) {
        drawBoardPiece(ctx, atlas, frame, pose, { scale, shadow, geometry, box });
    } else if (reveal > 0) {
        ctx.save();
        ctx.globalAlpha *= reveal;
        drawBoardPiece(ctx, atlas, frame, pose, { scale, shadow, geometry, box });
        ctx.restore();
    }
}

function pileReveal(progress, { start, end } = PILE_REVEAL) {
    return Math.min(1, Math.max(0, (progress - start) / (end - start)));
}

function drawLoosePiece(ctx, atlas, art, board, piece, index, progress, width, style) {
    const frame = art.stock.replace('.stock', '') + `.loose.${style}.${width}`;
    if (!atlas.has(frame)) return false;
    const spots = art.loosePile ?? art.boardPile ?? (art.dicePile ? DICE_PILE : art.shreds ? SHRED_PILE : LOOSE_SPOTS);
    const spread = style === 'wild' ? 1 : 0.35;
    const { x, y, angle } = spots[index];
    const target = { x, y, angle: art.dicePile && !art.boardPile ? angle : 0 };
    const scale = 1 + ((art.pileScale ?? 1) - 1) * progress;
    drawSettlingPile(ctx, atlas, art, board, piece, index, progress, frame, target, { spread, scale, geometry: art.geometry });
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

function drawPreparedRest(ctx, atlas, art, board, rest, piece = rest) {
    const drawSpan = (frame, sourceX, start, width) => {
        const left = Math.max(start, piece.x);
        const right = Math.min(start + width, piece.x + piece.w);
        if (right <= left) return;
        atlas.drawRegion(ctx, frame, { x: sourceX + left - start, y: 0, w: right - left, h: board.h }, left, board.y);
    };
    const face = Math.min(art.faceWidth, rest.w);
    drawSpan(art.face ?? art.stock, 0, rest.x, face);
    const body = rest.w - face;
    if (body <= 0) return;
    const tip = Math.min(STOCK_TIP_PX, body / 2);
    const center = body - tip;
    drawSpan(art.stock, board.w - tip - center, rest.x + face, center);
    drawSpan(art.stock, board.w - tip, rest.x + face + center, tip);
}

function drawStockFragment(ctx, atlas, art, board, piece, x, y) {
    if (art.party && !art.natural && !art.keepStockShape && !art.stockInsetX && piece.stockX > board.x) {
        // Оба куска выходят из той заготовки, которая лежала на доске перед резом.
        const rest = { x: piece.stockX, w: board.x + board.w - piece.stockX };
        ctx.save();
        ctx.translate(x - piece.x, y - board.y);
        drawPreparedRest(ctx, atlas, art, board, rest, piece);
        ctx.restore();
        return;
    }
    const sourceX = (art.stockInsetX ?? 0) + piece.x - board.x;
    if (art.sticks) drawCutStockShadow(ctx, atlas, art.stock, { ...board, x, y, w: piece.w }, sourceX, STOCK_SHADOW, art.geometry);
    atlas.drawRegion(ctx, art.stock, { x: sourceX, y: 0, w: piece.w, h: board.h }, x, y);
}

function drawStock(ctx, atlas, art, product, board, rest, cutCount) {
    if (!rest) return;
    if (product === 'potato' || product === 'pepperoni') {
        const sourceX = (art.stockInsetX ?? 0) + rest.x - board.x;
        if (!art.party || art.stockInsetX || rest.x === board.x) {
            drawCutStockShadow(ctx, atlas, art.stock, { ...board, ...rest }, sourceX, STOCK_SHADOW, art.geometry);
        }
    }
    if (art.stockInsetX) {
        const x = art.stockInsetX + rest.x - board.x;
        atlas.drawRegion(ctx, art.stock, { x, y: 0, w: rest.w, h: board.h }, rest.x, board.y);
        return;
    }
    if (rest.x === board.x) {
        drawUniformFrameBox(ctx, atlas, art.stock, board);
        return;
    }
    if (art.natural || art.keepStockShape) {
        atlas.drawRegion(ctx, art.stock, { x: rest.x - board.x, y: 0, w: rest.w, h: board.h }, rest.x, board.y);
        return;
    }
    if (art.party) {
        drawPreparedRest(ctx, atlas, art, board, rest);
        return;
    }
    if (art.remainders) {
        drawUniformFrameBox(ctx, atlas, art.remainders[cutCount - 1], board);
        return;
    }
    if (product === 'cheese') {
        atlas.drawRegion(ctx, art.face, { x: 0, y: 0, w: rest.w, h: board.h }, rest.x, board.y);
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
    const angle = art.kind === 'row' ? ROW_TILT_RAD : FAN_TILT_RAD + index * FAN_TURN_RAD;
    return { x: FAN_START_X + index * FAN_STEP_PX, y: PARTY_Y + FAN_STAGGER_PX[index], angle };
}

function cutPiecePose(art, product, board, piece, index, progress) {
    const resting = art.party ? preparedTarget(art, product, index) : restingCutPiece(product, index);
    const target = restingPosition(resting, art.geometry);
    const eased = progress * progress * (3 - 2 * progress);
    const sourceX = piece.x + piece.w / 2;
    const sourceY = board.y + board.h / 2;
    const arcHeight = art.natural ? NATURAL_CUT_ARC_PX : SLIDE_ARC_PX;
    const arc = product === 'potato' || art.slideBelow ? 0 : arcHeight * 4 * eased * (1 - eased);
    const motion = slideFraction(eased, art.slideBelow);
    return {
        x: sourceX + (target.x - sourceX) * motion.x,
        y: sourceY + (target.y - sourceY) * motion.y - arc,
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

function restingBeetGroup(atlas, art, index, piece, equalWidth) {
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
    const options = { scale: art.pileScale, shadow: STICK_SHADOW, geometry: art.geometry };
    drawSettlingPile(ctx, atlas, art, board, piece, index, progress, frame, target, options);
}

function batonSlice(piece, index, incision) {
    const w = Math.min(BATON_SLICE_PX, piece.w);
    return { ...piece, w, x: index === 0 ? incision.at - w : incision.at };
}

export function drawCutArt(ctx, atlas, art, state, age, reduce, geometry) {
    if (geometry) art = { ...art, geometry };
    const { product, stages } = state.p.products[state.productIndex];
    const { board, pieces, rest } = cutStock(state);
    const equalWidth = board.w / (stages[0].positions.length + 1);
    const batonCut = product === 'baton' ? state.cuts[0] : null;
    if (batonCut) {
        const { pose, box, shadow } = BATON_REST;
        drawBoardPiece(ctx, atlas, art.stock, restingPosition(pose, geometry), { box, shadow, geometry });
    } else {
        drawStock(ctx, atlas, art, product, board, rest, state.cuts.length);
    }
    let looseFromCut = false;
    for (const [index, span] of pieces.entries()) {
        const stockX = !rest && index === pieces.length - 1 ? pieces[index - 1].x : span.x;
        const piece = batonCut ? batonSlice(span, index, batonCut) : { ...span, stockX };
        const progress = pieceProgress(state, piece, age, reduce);
        const width = cutWidthClass(piece.w, equalWidth);
        const beetGroup = art.restingPieces && restingBeetGroup(atlas, art, index, piece, equalWidth);
        if (beetGroup) {
            const { frame, w, h } = beetGroup;
            const box = { x: -w / 2, y: -h / 2, w, h };
            const shadow = cutShadow(product, w, h, progress);
            drawSettlingPile(ctx, atlas, art, board, piece, index, progress, frame,
                art.restingPile[index], { box, shadow, geometry });
            continue;
        }
        if (art.sticks) {
            drawPotatoStick(ctx, atlas, art, board, piece, index, progress, equalWidth);
            continue;
        }
        if (art.piecesInOrder) {
            const portion = Math.sqrt(Math.max(MIN_RESTING_SLICE_RATIO, piece.w / equalWidth));
            const scale = portion * art.pileScale;
            const options = { scale, shadow: LAYERED_PILE_SHADOW, geometry };
            drawSettlingPile(ctx, atlas, art, board, piece, index, progress,
                art.piecesInOrder[index], art.boardPile[index], options);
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
            const portion = art.fixedPieceScale ? 1 : Math.sqrt(Math.max(MIN_RESTING_SLICE_RATIO, piece.w / equalWidth));
            const scale = portion * (1 + ((art.pileScale ?? 1) - 1) * progress);
            const shadow = art.fixedPieceScale && !art.bakedContact ? LAYERED_PILE_SHADOW : null;
            drawSettlingPile(ctx, atlas, art, board, piece, index, progress, frame, target, { scale, shadow, geometry });
            const extra = art.extraPieces?.[index];
            if (extra && progress > 0) {
                const settled = restingPosition(extra, geometry);
                const x = poseBetween(piece.x + piece.w / 2, settled.x, progress);
                const y = poseBetween(board.y + board.h / 2, settled.y, progress);
                ctx.save();
                ctx.globalAlpha *= pileReveal(progress);
                drawBoardPiece(ctx, atlas, art.pieces[1], { x, y, angle: extra.angle }, { scale: extra.scale, shadow, geometry });
                ctx.restore();
            }
            continue;
        }
        const pose = cutPiecePose(art, product, board, piece, index, progress);
        if (art.natural) {
            const portion = product === 'taco_beef' ? Math.sqrt(Math.max(MIN_RESTING_SLICE_RATIO, piece.w / equalWidth)) : 1;
            const scale = portion * (1 + ((art.pileScale ?? 1) - 1) * progress);
            drawBoardPiece(ctx, atlas, art.pieces[index], pose, { scale, geometry });
            continue;
        }
        if (art.slideBelow) {
            const target = preparedTarget(art, product, index);
            const { frame, w, h } = pieceFrame(atlas, art, product, board, piece, index, 1, equalWidth);
            const box = { x: -w / 2, y: -h / 2, w, h };
            const scale = 1 + ((art.pileScale ?? 1) - 1) * progress;
            drawSettlingPile(ctx, atlas, art, board, piece, index, progress, frame, target, { scale, geometry, box });
            continue;
        }
        const normalWidth = batonCut ? BATON_SLICE_PX : equalWidth;
        const { frame, w, h, mirror } = pieceFrame(atlas, art, product, board, piece, index, progress, normalWidth);
        const shadowProgress = art.kind === 'row' ? progress : Math.max(0, (progress - 0.5) * 2);
        const shadow = cutShadow(product, w, h, shadowProgress);
        const reveal = art.restingPieces ? pileReveal(progress) : 1;
        const scale = 1 + ((art.pileScale ?? 1) - 1) * progress;
        if (reveal < 1) {
            ctx.save();
            ctx.globalAlpha *= 1 - reveal;
            drawStockFragment(ctx, atlas, art, board, piece, pose.x - piece.w / 2, pose.y - board.h / 2);
            ctx.restore();
        }
        if (reveal === 0) continue;
        ctx.save();
        ctx.globalAlpha *= reveal;
        drawBoardPiece(ctx, atlas, frame, pose, { box: { x: -w / 2, y: -h / 2, w, h }, mirror, shadow, scale, geometry });
        ctx.restore();
    }
}
