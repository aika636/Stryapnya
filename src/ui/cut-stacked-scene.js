import { visibleCutArea } from './cut-area.js?v=0.13.1';
import { BALANCE } from '../core/balance.js?v=0.13.1';
import { drawBoardPiece, fitBoardPiece } from './cut-board-fit.js?v=0.13.1';
import { cutStock, pieceProgress } from './cut-art-geometry.js?v=0.13.1';
import { drawCutStage, drawMovingFragment, FLAT_FRAGMENT_DEPTH, fragmentCenter, standingHeight } from './cut-art-scene.js?v=0.13.1';
import { dicePortion, drawDicePortion } from './cut-dice-pile.js?v=0.13.1';
import { unscaleCutPoint } from './cut-product-scale.js?v=0.13.1';
import { cutSliceBox, describeCutStock } from './cut-silhouette.js?v=0.13.1';
import { translateToScenePixel } from './scene-canvas.js?v=0.13.1';

const SLICE_SPACING_PX = { okroshka_potato: 16, okroshka_egg: 17, radish: 14 };
const SLICE_STAGGER_PX = 2;
const LOOSE_SLICE = [
    { x: 53, y: 185, angle: -0.22 },
    { x: 83, y: 188, angle: 0.16 },
    { x: 116, y: 184, angle: -0.17 },
];
const ROW_GAP_PX = 5;
const ROW_TURN_RAD = 0.10;
const STACK_CLIP = { left: 0, right: 180, top: 115, bottom: 201 };
const DICE_SEPARATE_UNTIL = 0.30;
const DICE_FORM_AT = 0.62;
const SLICE_FRAMES = {
    okroshka_potato: 'thirteen.cut.slice.potato',
    radish: 'thirteen.cut.slice.radish',
};

function ease(progress) {
    const value = Math.max(0, Math.min(1, progress));
    return value * value * (3 - 2 * value);
}

function interpolate(from, to, amount) {
    return from + (to - from) * amount;
}

function stackPose(board, product, index) {
    const offset = index - 1;
    return {
        x: board.x + board.w / 2 + offset * SLICE_SPACING_PX[product],
        y: board.y + board.h / 2 + offset * SLICE_STAGGER_PX,
        angle: 0,
    };
}

function sliceResult(atlas, stock, product, raw, piece, worldPose, geometry) {
    const target = geometry ? { ...worldPose, ...unscaleCutPoint(worldPose, geometry) } : worldPose;
    if (product === 'okroshka_egg') return { target, local: true, faceUp: true, frame: stock.stock };
    const frame = SLICE_FRAMES[product] + (raw ? '.raw' : '');
    const bounds = atlas.frameBounds?.(frame);
    const diameter = standingHeight(stock, piece) || stock.board.h;
    const width = bounds?.w ? diameter * bounds.frame.w / bounds.w : diameter;
    const height = width * (bounds ? bounds.frame.h / bounds.frame.w : FLAT_FRAGMENT_DEPTH);
    const box = cutSliceBox(atlas, frame, stock, piece) ?? { x: -width / 2, y: -height / 2, w: width, h: height };
    const position = fitBoardPiece(atlas, frame, target, { box, geometry });
    return { target: position, local: true, frame, box };
}

function renderSlices(ctx, atlas, state, stock, raw, age, reduce, geometry) {
    const { product, stages } = state.p.products[state.productIndex];
    const { rest } = cutStock(state, 0);
    drawCutStage(ctx, atlas, state, stock, age, reduce, geometry, (piece, index, _, progress) => {
        const loose = LOOSE_SLICE[index];
        const target = stackPose(stages[1].board, product, index);
        const gather = rest ? 0 : ease(progress);
        return sliceResult(atlas, stock, product, raw, piece, {
            x: interpolate(loose.x, target.x, gather),
            y: interpolate(loose.y, target.y, gather),
            angle: interpolate(loose.angle, target.angle, gather),
        }, geometry);
    }, false);
    return stock;
}

function drawSlice(ctx, atlas, stock, slice, geometry) {
    ctx.save();
    if (geometry) {
        ctx.translate(geometry.x, geometry.y);
        ctx.scale(geometry.scaleX, geometry.scaleY);
    }
    const { piece, target, faceUp } = slice;
    if (faceUp) {
        drawMovingFragment(ctx, atlas, stock, piece, fragmentCenter(stock, piece), target,
            { along: 1, across: FLAT_FRAGMENT_DEPTH }, slice.direction, 1);
    } else {
        drawBoardPiece(ctx, atlas, slice.frame, target, { ...slice, geometry });
    }
    ctx.restore();
}

function bands(state, stage, age, reduce) {
    const { pieces, rest } = cutStock(state, stage);
    const strips = rest ? [...pieces, rest] : pieces;
    return strips.map((piece, index) => ({
        ...piece,
        start: index ? piece.x : -Infinity,
        end: index === strips.length - 1 ? Infinity : piece.x + piece.w,
        progress: index < pieces.length ? pieceProgress(state, piece, age, reduce) : 0,
    }));
}

function drawStrip(ctx, atlas, stock, slices, geometry, row, column, dx = 0, dy = 0) {
    const top = Math.max(STACK_CLIP.top, row.start);
    const bottom = Math.min(STACK_CLIP.bottom, row.end);
    const left = Math.max(STACK_CLIP.left, column.start);
    const right = Math.min(STACK_CLIP.right, column.end);
    ctx.save();
    translateToScenePixel(ctx, dx, dy);
    if (row.progress > 0 && row.progress < 1 && dy) {
        const { target } = slices[1];
        const pivotX = target.x * (geometry?.scaleX ?? 1) + (geometry?.x ?? 0);
        const pivotY = row.x + row.w / 2;
        const turn = Math.sign(dy) * ROW_TURN_RAD * Math.sin(row.progress * Math.PI);
        ctx.translate(pivotX, pivotY);
        ctx.rotate(turn);
        ctx.translate(-pivotX, -pivotY);
    }
    ctx.beginPath();
    ctx.rect(left, top, right - left, bottom - top);
    ctx.clip();
    for (const slice of slices) drawSlice(ctx, atlas, stock, slice, geometry);
    ctx.restore();
}

function rowOffset(row, index) {
    return (index - 1) * ROW_GAP_PX * ease(row.progress);
}

function drawDicedStack(ctx, atlas, state, stock, slices, geometry, rows, raw, age, reduce) {
    const { product, stages } = state.p.products[state.productIndex];
    const columns = bands(state, 2, age, reduce);
    const rough = state.cuts.some(cut => cut.quality < BALANCE.cut.even);
    const board = stages[2].board;
    for (const [index, column] of columns.entries()) {
        const { progress } = column;
        const center = column.x + column.w / 2;
        const cutGap = (index === columns.length - 1 ? 1 : -1) * ROW_GAP_PX * ease(progress / DICE_SEPARATE_UNTIL);
        if (!progress) {
            for (const [rowIndex, row] of rows.entries()) {
                drawStrip(ctx, atlas, stock, slices, geometry, row, column, 0, rowOffset(row, rowIndex));
            }
            continue;
        }
        const area = visibleCutArea(ctx, state.cuts, index, layer => {
            for (const [rowIndex, row] of rows.entries()) {
                const settled = { ...row, progress: 1 };
                drawStrip(layer, atlas, stock, slices, geometry, settled, column, 0, rowOffset(settled, rowIndex));
            }
        }) ?? column.w * board.h;
        const portion = dicePortion(atlas, product, index, area, rough, { raw });
        const travel = ease((progress - DICE_SEPARATE_UNTIL) / (1 - DICE_SEPARATE_UNTIL));
        const dice = ease((progress - DICE_FORM_AT) / (1 - DICE_FORM_AT));
        const dx = interpolate(cutGap, portion.target.x - center, travel);
        const dy = (portion.target.y - board.y - board.h / 2) * travel;
        if (dice < 1) {
            ctx.save();
            ctx.globalAlpha = 1 - dice;
            for (const [rowIndex, row] of rows.entries()) {
                drawStrip(ctx, atlas, stock, slices, geometry, row, column, dx, dy + rowOffset(row, rowIndex));
            }
            ctx.restore();
        }
        if (dice > 0) {
            ctx.save();
            ctx.globalAlpha = dice;
            drawDicePortion(ctx, atlas, portion.dice, { x: center + dx, y: board.y + board.h / 2 + dy });
            ctx.restore();
        }
    }
}

export function drawStackedCut(ctx, atlas, state, frame, raw, age, reduce, firstGeometry) {
    const { product, stages } = state.p.products[state.productIndex];
    const stock = describeCutStock(atlas, frame, stages[0].board, product);
    if (!state.stage) return renderSlices(ctx, atlas, state, stock, raw, age, reduce, firstGeometry);

    const { pieces } = cutStock(state, 0);
    const slices = pieces.map((piece, index) => ({
        ...sliceResult(atlas, stock, product, raw, piece, stackPose(stages[1].board, product, index), firstGeometry),
        piece, direction: index === pieces.length - 1 ? 1 : -1,
    }));
    const rows = bands(state, 1, age, reduce);
    const shift = stages[2].board.x - stages[1].board.x;
    const advance = ease(rows.at(-1).progress) * shift;
    const aligned = slices.map(slice => ({
        ...slice, target: { ...slice.target, x: slice.target.x + advance / (firstGeometry?.scaleX ?? 1) },
    }));
    if (state.stage === 2) {
        drawDicedStack(ctx, atlas, state, stock, aligned, firstGeometry, rows, raw, age, reduce);
        return;
    }
    const wholeRow = { start: -Infinity, end: Infinity };
    for (const [index, row] of rows.entries()) {
        drawStrip(ctx, atlas, stock, aligned, firstGeometry, row, wholeRow, 0, rowOffset(row, index));
    }
}
