import { visibleCutArea } from './cut-area.js?v=0.13.0';
import { unscaleCutPoint } from './cut-product-scale.js?v=0.13.0';
import { cutStock, fixedCutPieceFrame, pieceProgress, potatoStickFrame, restingCutPiece } from './cut-art-geometry.js?v=0.13.0';
import { cutWidthClass } from './cut-geometry.js?v=0.13.0';
import { drawBoardPiece, fitBoardPiece } from './cut-board-fit.js?v=0.13.0';
import { dicePortion, drawDicePortion, hasLooseDice, looseLeafPortion } from './cut-dice-pile.js?v=0.13.0';
import { cutSilhouette, cutSliceBox, describeCutStock, drawCrossSection, drawCutFragment, drawWholeCutStock } from './cut-silhouette.js?v=0.13.0';
import { BALANCE } from '../core/balance.js?v=0.13.0';
import { resetScene, sizeSceneCanvas, snapToScenePixel, translateToScenePixel, SCENE_SCALE } from './scene-canvas.js?v=0.13.0';

const SEPARATE_UNTIL = 0.22;
const PIECE_GAP_PX = 4;
const EDGE_ON_AT = 0.53;
const EDGE_WIDTH_RATIO = 0.18;
const CHOP_AT = 0.72;
const LAND_FOR_DICE_AT = 0.50;
const DICE_SCORE_AT = 0.54;
const DICE_SEPARATE_AT = 0.66;
const DICE_BLEND_AT = 0.76;
const DICE_REVEAL_UNTIL = 0.94;
const DICE_CUT_GAP_PX = 1.8;
const DICE_PACKED_SPACING = 0.7;
const DICE_GRID_COLUMNS = 2;
const DICE_GRID_ROWS = 3;
const DICE_SCORE_WIDTH_PX = 0.75;
const fragmentLayers = new WeakMap();
const BREAD_PRODUCTS = new Set(['bread', 'baton']);
const PACKED_PORTION_RATIO = 0.65;
export const FLAT_FRAGMENT_DEPTH = 0.82;
const STICK_SHADOW = { rx: 11, ry: 2.5, opacity: 0.32 };
const PIECE_SHADOW = { rx: 9, ry: 2, opacity: 0.24 };
const STICK_PILE = [
    { x: 70, y: 155, angle: -0.36 }, { x: 65, y: 166, angle: 0.33 },
    { x: 76, y: 177, angle: -0.22 }, { x: 104, y: 189, angle: 0.13 },
    { x: 78, y: 191, angle: 0.21 },
];
const DICE_PILE = [
    { x: 62, y: 174, angle: -0.12 }, { x: 84, y: 173, angle: 0.13 },
    { x: 72, y: 186, angle: 0.08 }, { x: 96, y: 188, angle: -0.16 },
];
const SHRED_PILE = [
    { x: 69, y: 176 }, { x: 92, y: 176 }, { x: 77, y: 189 }, { x: 110, y: 190 },
];
const FLAT_PILE = [
    { x: 62, y: 173, angle: -0.15 }, { x: 83, y: 176, angle: 0.13 },
    { x: 68, y: 184, angle: 0.06 }, { x: 91, y: 187, angle: -0.10 },
];
const BEEF_PILE = [
    ...DICE_PILE, { x: 54, y: 187, angle: -0.17 }, { x: 105, y: 188, angle: 0.20 },
];
const FAN_START = { x: 52, y: 188 };
const FAN_STEP_PX = 24;
const FAN_STAGGER_PX = [0, -4, 2, -3];
const FAN_TURN_RAD = 0.12;
const CAESAR_SLICE_ORDER = [0, 0, 2, 1];
const SLICE_THICKNESS_SCALE = 0.58;
const MIN_PORTION_RATIO = 0.44;
const STOCK_CLEARANCE_PX = 2;

function ease(fraction) {
    const value = Math.max(0, Math.min(1, fraction));
    return value * value * (3 - 2 * value);
}

function mix(from, to, amount) {
    return from + (to - from) * amount;
}

function fanPose(index) {
    return {
        x: FAN_START.x + FAN_STEP_PX * (index % FAN_STAGGER_PX.length),
        y: FAN_START.y + FAN_STAGGER_PX[index % FAN_STAGGER_PX.length],
        angle: (index - 1) * FAN_TURN_RAD,
    };
}

function looseFrame(atlas, art, cuts, index, width) {
    const quality = Math.min(cuts[index - 1]?.quality ?? 1, cuts[index]?.quality ?? 1);
    const rough = cuts.slice(0, index + 1).some(cut =>
        cut.quality < BALANCE.cut.even || Math.abs(cut.at - cut.target) >= BALANCE.cut.visibleOffsetPx);
    let style = 'even';
    if (quality < BALANCE.cut.rustic) style = 'wild';
    else if (rough || width !== 'mid') style = 'rough';
    const frame = art.stock.replace('.stock', '') + `.loose.${style}.${width}`;
    return atlas.has(frame) ? frame : null;
}

function portionPose(art, product, index) {
    const custom = art.restingPile ?? art.boardPile ?? art.loosePile;
    if (custom?.[index]) return custom[index];
    if (art.sticks) return STICK_PILE[index];
    if (art.shreds) return SHRED_PILE[index];
    if (art.dicePile) return DICE_PILE[index];
    if (product === 'taco_beef') return BEEF_PILE[index];
    if (art.kind === 'row') return FLAT_PILE[index] ?? fanPose(index);
    if (art.slices || art.slice || BREAD_PRODUCTS.has(product)) return restingCutPiece(product, index);
    return fanPose(index);
}

export function standingHeight(stock, piece) {
    const cuts = [piece.x, piece.x + piece.w / 2, piece.x + piece.w];
    return Math.max(0, ...cuts.flatMap(at => cutSilhouette(stock, at).map(({ top, bottom }) => bottom - top)));
}

function settledPiece(atlas, art, product, stock, cuts, piece, index, equalWidth) {
    const width = cutWidthClass(piece.w, equalWidth);
    const ratio = Math.max(MIN_PORTION_RATIO, piece.w / equalWidth);
    const variant = art.tip ? CAESAR_SLICE_ORDER[index] : index % 2;
    const thickVariant = width === 'thick' ? 2 : variant;
    const loose = art.loose && looseFrame(atlas, art, cuts, index, width);
    let frame = loose || art.pieces?.[thickVariant];
    let shadow;
    let box;
    let scale = art.pileScale ?? 1;
    if (art.portionScale) scale *= Math.sqrt(ratio);
    if (art.sticks) {
        frame = potatoStickFrame(piece, index, equalWidth);
        shadow = STICK_SHADOW;
    } else if (art.slices) {
        const slice = index === 0 ? 0 : piece.x + piece.w === stock.board.x + stock.board.w ? 2 : 1;
        frame = art.slices[slice].flat;
    } else if (art.slice) {
        frame = art.slice;
        const height = 12 + piece.w * 0.35;
        box = { x: -14, y: -height / 2, w: 28, h: height };
    } else if (art.piecesInOrder || art.natural) {
        frame = (art.piecesInOrder ?? art.pieces)[index];
        if (art.piecesInOrder || product === 'taco_beef') scale *= Math.sqrt(ratio);
        if (art.piecesInOrder) shadow = PIECE_SHADOW;
    } else if (art.restingPieces) {
        frame = art.restingPieces[thickVariant];
        const width = 34 * Math.sqrt(ratio);
        const height = 21 * Math.sqrt(ratio);
        box = { x: -width / 2, y: -height / 2, w: width, h: height };
        shadow = PIECE_SHADOW;
    } else if (art.fixedPieceScale) {
        frame = fixedCutPieceFrame(art, index, width);
        if (!art.bakedContact) shadow = PIECE_SHADOW;
    } else if (index === 0 && art.tip) {
        frame = art.tip;
    } else if (!loose && art.kind !== 'row') {
        const height = art.height + (piece.w - equalWidth) * SLICE_THICKNESS_SCALE;
        const width = art.kind === 'chunk' ? art.width * Math.sqrt(ratio) : art.width;
        box = { x: -width / 2, y: -height / 2, w: width, h: height };
    } else if (!loose) {
        scale *= Math.sqrt(ratio);
    }
    const round = stock.round && product !== 'sushi_roll' && !loose && !art.scatter && art.kind !== 'row' && art.kind !== 'chunk';
    const sliceBox = round && cutSliceBox(atlas, frame, stock, piece);
    if (sliceBox) {
        box = sliceBox;
        scale = 1;
    }
    return { frame, box, scale, shadow };
}

function reservedStock(stock, firstAt) {
    const { outline, box } = stock;
    if (!outline?.rows || stock.axis !== 'x') return null;
    const rows = outline.rows.filter(row => row.right > (firstAt - box.x) / box.w * outline.width);
    if (!rows.length) return null;
    return {
        left: firstAt - STOCK_CLEARANCE_PX,
        right: box.x + Math.max(...rows.map(row => row.right)) / outline.width * box.w + STOCK_CLEARANCE_PX,
        top: box.y + rows[0].y / outline.height * box.h - STOCK_CLEARANCE_PX,
        bottom: box.y + (rows.at(-1).y + 1) / outline.height * box.h + STOCK_CLEARANCE_PX,
    };
}

function localTarget(atlas, result, target, geometry, reserve, local) {
    const position = geometry && !local ? { ...target, ...unscaleCutPoint(target, geometry) } : target;
    return fitBoardPiece(atlas, result.frame, position, { ...result, geometry }, reserve);
}

function drawSettledPortion(ctx, atlas, result, pose, geometry) {
    if (result.paint) result.paint(ctx, pose);
    else if (result.dice) drawDicePortion(ctx, atlas, result.dice, pose, geometry, result.spacing);
    else drawBoardPiece(ctx, atlas, result.frame, pose, { ...result, geometry });
}

function fragmentLimits(stock, piece) {
    const { board, axis, box } = stock;
    const start = box[axis];
    const span = axis === 'x' ? 'w' : 'h';
    return {
        start: piece.x === board[axis] ? Math.min(piece.x, start) : piece.x,
        end: piece.x + piece.w === board[axis] + board[span] ? Math.max(piece.x + piece.w, start + box[span]) : piece.x + piece.w,
    };
}

export function fragmentCenter(stock, piece) {
    const along = piece.x + piece.w / 2;
    const spans = cutSilhouette(stock, along);
    const { box, axis } = stock;
    const across = spans.length ? (spans[0].top + spans.at(-1).bottom) / 2
        : axis === 'x' ? box.y + box.h / 2 : box.x + box.w / 2;
    return axis === 'x' ? { x: along, y: across } : { x: across, y: along };
}

function paintFragment(ctx, atlas, stock, piece, { start, end }, direction, opening) {
    drawCutFragment(ctx, atlas, stock, start, end);
    if (direction < 0 && piece.x > stock.board[stock.axis]) {
        drawCrossSection(ctx, atlas, stock, piece.x, -1);
    }
    drawCrossSection(ctx, atlas, stock, direction < 0 ? end : start, -direction, opening);
}

function transformFragment(ctx, stock, from, pose, fold) {
    translateToScenePixel(ctx, pose.x, pose.y);
    ctx.rotate(pose.angle);
    if (stock.axis === 'x') ctx.scale(fold.along, fold.across);
    else ctx.scale(fold.across, fold.along);
    ctx.translate(-from.x, -from.y);
    ctx.imageSmoothingEnabled = false;
}

export function drawMovingFragment(ctx, atlas, stock, piece, from, pose, fold, direction, opening) {
    ctx.save();
    transformFragment(ctx, stock, from, pose, fold);
    paintFragment(ctx, atlas, stock, piece, fragmentLimits(stock, piece), direction, opening);
    ctx.restore();
}

export function laidCutArea(ctx, atlas, cuts, stock, piece, index, portions) {
    const last = index === portions - 1;
    const fallback = piece.w * (standingHeight(stock, piece) || stock.box.h) * FLAT_FRAGMENT_DEPTH;
    return visibleCutArea(ctx, cuts, index, layer => {
        const center = fragmentCenter(stock, piece);
        drawMovingFragment(layer, atlas, stock, piece, center, center,
            { along: 1, across: FLAT_FRAGMENT_DEPTH }, last ? 1 : -1, 1);
    }) ?? fallback;
}

function fragmentLayer(canvas, width, height) {
    if (!canvas?.ownerDocument) return null;
    let layer = fragmentLayers.get(canvas);
    if (!layer) {
        layer = canvas.ownerDocument.createElement('canvas').getContext('2d');
        fragmentLayers.set(canvas, layer);
    }
    if (layer.canvas.width < width * SCENE_SCALE || layer.canvas.height < height * SCENE_SCALE) {
        sizeSceneCanvas(layer.canvas, Math.max(width, layer.canvas.width / SCENE_SCALE),
            Math.max(height, layer.canvas.height / SCENE_SCALE));
    }
    return layer;
}

function gridLines(start, end, divisions) {
    return Array.from({ length: divisions - 1 }, (_, index) => snapToScenePixel(mix(start, end, (index + 1) / divisions)));
}

function scoreFragment(layer, xLines, yLines, { width, height }, amount) {
    layer.save();
    // Надрезы меняют цвет только там, где уже нарисован ломоть, включая оба торца.
    layer.globalCompositeOperation = 'source-atop';
    layer.globalAlpha = amount;
    layer.fillStyle = '#533026';
    for (const x of xLines) layer.fillRect(x, 0, DICE_SCORE_WIDTH_PX, height);
    for (const y of yLines) layer.fillRect(0, y, width, DICE_SCORE_WIDTH_PX);
    layer.restore();
}

function drawGridCells(ctx, image, { left, top, width, height }, xLines, yLines, gap) {
    if (!gap) {
        ctx.drawImage(image, 0, 0, width * SCENE_SCALE, height * SCENE_SCALE, left, top, width, height);
        return;
    }
    const columns = [0, ...xLines, width];
    const rows = [0, ...yLines, height];
    for (let row = 0; row < rows.length - 1; row++) {
        for (let column = 0; column < columns.length - 1; column++) {
            const x = columns[column];
            const y = rows[row];
            const w = columns[column + 1] - x;
            const h = rows[row + 1] - y;
            const offsetX = snapToScenePixel((column - (columns.length - 2) / 2) * gap);
            const offsetY = snapToScenePixel((row - (rows.length - 2) / 2) * gap);
            ctx.drawImage(image, x * SCENE_SCALE, y * SCENE_SCALE, w * SCENE_SCALE, h * SCENE_SCALE,
                left + x + offsetX, top + y + offsetY, w, h);
        }
    }
}

function drawChoppingFragment(ctx, atlas, stock, piece, from, pose, fold, direction, opening, progress, columns) {
    const limits = fragmentLimits(stock, piece);
    const { x, y, w, h } = stock.box;
    const horizontal = stock.axis === 'x';
    const pad = Math.ceil((horizontal ? h : w) / 2);
    const left = Math.floor(horizontal ? limits.start - pad : x);
    const top = Math.floor(horizontal ? y : limits.start - pad);
    const right = Math.ceil(horizontal ? limits.end + pad : x + w);
    const bottom = Math.ceil(horizontal ? y + h : limits.end + pad);
    const bounds = { left, top, width: right - left, height: bottom - top };
    const layer = fragmentLayer(ctx.canvas, bounds.width, bounds.height);
    if (!layer) {
        drawMovingFragment(ctx, atlas, stock, piece, from, pose, fold, direction, opening);
        return;
    }
    resetScene(layer);
    layer.clearRect(0, 0, bounds.width, bounds.height);
    layer.save();
    layer.translate(-left, -top);
    paintFragment(layer, atlas, stock, piece, limits, direction, opening);
    layer.restore();
    const xLines = gridLines((horizontal ? limits.start : x) - left, (horizontal ? limits.end : x + w) - left, columns ?? DICE_GRID_COLUMNS);
    const yLines = gridLines((horizontal ? y : limits.start) - top, (horizontal ? y + h : limits.end) - top, DICE_GRID_ROWS);
    const score = ease((progress - DICE_SCORE_AT) / (DICE_SEPARATE_AT - DICE_SCORE_AT));
    if (score) scoreFragment(layer, xLines, yLines, bounds, score);
    const gap = ease((progress - DICE_SEPARATE_AT) / (DICE_REVEAL_UNTIL - DICE_SEPARATE_AT)) * DICE_CUT_GAP_PX;
    ctx.save();
    transformFragment(ctx, stock, from, pose, fold);
    drawGridCells(ctx, layer.canvas, bounds, xLines, yLines, gap);
    ctx.restore();
}

function drawSettlingFragment(ctx, atlas, stock, piece, result, target, progress, direction, geometry) {
    if (progress === 1 && !result.faceUp && !result.keepFragment) {
        drawSettledPortion(ctx, atlas, result, target, geometry);
        return;
    }
    const changeAt = result.scatter ? CHOP_AT : EDGE_ON_AT;
    const scatterLandAt = result.scatter ? CHOP_AT : 1;
    const landAt = result.chop ? LAND_FOR_DICE_AT : scatterLandAt;
    const slide = ease((progress - SEPARATE_UNTIL) / (landAt - SEPARATE_UNTIL));
    const opening = ease(progress / SEPARATE_UNTIL);
    const gap = PIECE_GAP_PX * direction * opening;
    const from = fragmentCenter(stock, piece);
    const splitX = stock.axis === 'x' ? gap / (geometry?.scaleX ?? 1) : 0;
    const splitY = stock.axis === 'y' ? gap / (geometry?.scaleY ?? 1) : 0;
    const pose = {
        x: mix(from.x + splitX, target.x, slide),
        y: mix(from.y + splitY, target.y, slide),
        angle: (target.angle ?? 0) * slide,
    };
    if (result.rollSlice) {
        drawSettledPortion(ctx, atlas, result, pose, geometry);
        return;
    }
    if (result.faceUp || result.keepFragment) {
        const depth = result.faceUp ? mix(1, FLAT_FRAGMENT_DEPTH, slide) : 1;
        drawMovingFragment(ctx, atlas, stock, piece, from, pose, { along: 1, across: depth }, direction, opening);
        return;
    }
    if (result.chop) {
        const reveal = ease((progress - DICE_BLEND_AT) / (DICE_REVEAL_UNTIL - DICE_BLEND_AT));
        if (reveal < 1) {
            const depth = mix(1, FLAT_FRAGMENT_DEPTH, slide);
            ctx.save();
            ctx.globalAlpha = 1 - reveal;
            drawChoppingFragment(ctx, atlas, stock, piece, from, pose, { along: 1, across: depth }, direction, opening, progress, result.columns);
            ctx.restore();
        }
        if (reveal > 0) {
            const spacing = mix(DICE_PACKED_SPACING, 1, reveal);
            ctx.save();
            ctx.globalAlpha = reveal;
            drawSettledPortion(ctx, atlas, { ...result, spacing }, pose, geometry);
            ctx.restore();
        }
        return;
    }
    if (result.solid) {
        if (progress < SEPARATE_UNTIL) {
            drawMovingFragment(ctx, atlas, stock, piece, from, pose, { along: 1, across: 1 }, direction, opening);
        } else {
            drawSettledPortion(ctx, atlas, result, { ...pose, angle: mix(-direction * 0.12, target.angle ?? 0, slide) }, geometry);
        }
        return;
    }
    if (progress < changeAt) {
        const edge = ease((progress - SEPARATE_UNTIL) / (changeAt - SEPARATE_UNTIL));
        const width = result.scatter ? 1 : mix(1, EDGE_WIDTH_RATIO, edge);
        drawMovingFragment(ctx, atlas, stock, piece, from, pose, { along: width, across: 1 }, direction, opening);
        return;
    }
    const placed = ease((progress - changeAt) / (1 - changeAt));
    const shape = result.scatter ? mix(PACKED_PORTION_RATIO, 1, placed) : mix(EDGE_WIDTH_RATIO, 1, placed);
    ctx.save();
    translateToScenePixel(ctx, pose.x, pose.y);
    ctx.imageSmoothingEnabled = false;
    if (stock.axis === 'x' || result.scatter) ctx.scale(shape, result.scatter ? shape : 1);
    else ctx.scale(1, shape);
    ctx.translate(-pose.x, -pose.y);
    drawSettledPortion(ctx, atlas, { ...result, shadow: undefined }, pose, geometry);
    ctx.restore();
}

export function drawCutStage(ctx, atlas, state, stock, age, reduce, geometry, portion, reserveSpace = true) {
    const { pieces, rest } = cutStock(state, state.stage);
    if (!pieces.length) {
        drawWholeCutStock(ctx, atlas, stock);
        return;
    }
    const plan = state.p.products[state.productIndex].stages[state.stage];
    const firstAt = plan.board.x + plan.board.w * Math.max(0, plan.positions[0] - 0.06);
    const reserve = reserveSpace ? reservedStock(stock, firstAt) : null;
    const lastProgress = pieceProgress(state, pieces.at(-1), age, reduce);
    if (rest) {
        const { start, end } = fragmentLimits(stock, rest);
        drawCutFragment(ctx, atlas, stock, start, end);
        drawCrossSection(ctx, atlas, stock, start, -1, ease(lastProgress / SEPARATE_UNTIL));
    }
    for (const [index, piece] of pieces.entries()) {
        const direction = !rest && index === pieces.length - 1 ? 1 : -1;
        const progress = pieceProgress(state, piece, age, reduce);
        const { target, local, ...result } = portion(piece, index, pieces.length, lastProgress);
        const pose = result.faceUp ? target : localTarget(atlas, result, target, geometry, reserve, local);
        drawSettlingFragment(ctx, atlas, stock, piece, result, pose, progress, direction, geometry);
    }
}

export function drawCutArt(ctx, atlas, art, state, age, reduce, geometry) {
    const { product, stages, mode } = state.p.products[state.productIndex];
    const { board, positions } = stages[0];
    const { keepRemainder, slicesPerCut = 1 } = stages[0];
    const portionWidth = keepRemainder ? board.w * positions.at(-1) : board.w;
    const portionCount = keepRemainder ? positions.length * slicesPerCut : positions.length + 1;
    const equalWidth = portionWidth / portionCount;
    const stock = describeCutStock(atlas, art.stock, board, art.material ?? product);
    const reserveSpace = product !== 'chicken' && art.reserveSpace !== false;
    const rough = state.cuts.some(cut => Math.abs(cut.at - cut.target) >= BALANCE.cut.visibleOffsetPx);
    drawCutStage(ctx, atlas, state, stock, age, reduce, geometry, (piece, index) => {
        if (mode === 'sticks' && art.keepFragment) {
            return { target: portionPose(art, product, index), keepFragment: true };
        }
        const diced = mode === 'dice' && !art.rounds && (product !== 'onion' || art.chop);
        if (diced && hasLooseDice(atlas, product)) {
            const area = laidCutArea(ctx, atlas, state.cuts, stock, piece, index, portionCount);
            return dicePortion(atlas, product, index, area, rough, { geometry, center: art.pileCenter });
        }
        if (product === 'herbs') {
            const pile = looseLeafPortion(atlas, product, index, piece.w / equalWidth, rough, geometry);
            if (pile) return pile;
        }
        const result = settledPiece(atlas, art, product, stock, state.cuts, piece, index, equalWidth);
        const rollSlice = product === 'sushi_roll';
        return {
            ...result, target: portionPose(art, product, index),
            scale: rollSlice ? 1 / (geometry?.scaleX ?? 1) : result.scale,
            solid: mode === 'chunks', keepFragment: art.keepFragment, rollSlice,
            chop: mode === 'dice' && (art.dicePile || art.chop),
            scatter: art.scatter ?? (mode === 'dice' || mode === 'chop' || mode === 'sticks'),
        };
    }, reserveSpace);
    return stock;
}
