import { CUT_ART_TIMING } from './cut-art-geometry.js?v=0.13.2';
import { cutSliceBox, describeCutStock, drawWholeCutStock } from './cut-silhouette.js?v=0.13.2';
import { drawCutStage, laidCutArea, standingHeight } from './cut-art-scene.js?v=0.13.2';
import { unscaleCutPoint } from './cut-product-scale.js?v=0.13.2';
import { dicePortion, hasLooseDice, looseLeafPortion } from './cut-dice-pile.js?v=0.13.2';
import { BALANCE } from '../core/balance.js?v=0.13.2';

const PILE = { x: 63, y: 187, stepX: 13, stepY: 5 };
const SCALLION_X_STEP_PX = 8;
const DICED_ONION_X_STEP_PX = 24;
const CUCUMBER_DICE_PILE_SCALE = 1.22;
const AVOCADO_STOCK_PAD = { x: 10, y: 8 };
const AVOCADO = [{ x: 80, y: 177 }, { x: 115, y: 184 }];
const SLICE_SPRITES = {
    okroshka_cucumber: 'cut.cucumber.piece.plain.0',
};
const SLICE_DEPTH = 0.86;
const PREPARED_FILL = 0.88;
const BOARD_EDGE = { left: 36, top: 126, bottom: 201 };

function preparedStock(atlas, frame, stage) {
    const { board, axis } = stage;
    const stock = describeCutStock(atlas, frame, board, null, axis);
    const bounds = atlas.frameBounds?.(frame);
    if (!bounds?.w || !bounds?.h) return stock;
    const scale = axis === 'y' ? Math.min(board.w / bounds.w, board.h * PREPARED_FILL / bounds.h)
        : Math.min(board.w * PREPARED_FILL / bounds.w, (BOARD_EDGE.bottom - BOARD_EDGE.top) / bounds.h);
    const width = bounds.w * scale;
    const depth = bounds.h * scale;
    const left = Math.max(BOARD_EDGE.left, board.x + (board.w - width) / 2);
    const top = Math.max(BOARD_EDGE.top, Math.min(BOARD_EDGE.bottom - depth, board.y + (board.h - depth) / 2));
    return {
        ...stock,
        box: {
            x: left - (bounds.x - bounds.frame.x) * scale,
            y: top - (bounds.y - bounds.frame.y) * scale,
            w: bounds.frame.w * scale,
            h: bounds.frame.h * scale,
        },
    };
}

function partialPilePose(index, product) {
    let step = PILE.stepX;
    if (product === 'green_onion') step = SCALLION_X_STEP_PX;
    if (product === 'onion') step = DICED_ONION_X_STEP_PX;
    return { x: PILE.x + step * index, y: PILE.y + PILE.stepY * (index % 2), angle: index % 2 ? 0.18 : -0.15 };
}

function stageResult(ctx, atlas, state, stock, nextStock, pile, geometry, piece, index, complete, progress) {
    const { product, stages } = state.p.products[state.productIndex];
    const { board, positions, axis } = stages[state.stage];
    const length = axis === 'x' ? board.w : board.h;
    const fraction = Math.max(0.08, piece.w / length);
    const target = partialPilePose(index, product);

    if (product === 'toast_avocado') {
        return {
            frame: `cut.avocado.half.${index}`,
            target: { ...AVOCADO[index], angle: target.angle },
        };
    }
    if (!nextStock) {
        const portions = positions.length + 1;
        const rough = state.cuts.some(cut => Math.abs(cut.at - cut.target) >= BALANCE.cut.visibleOffsetPx);
        if (hasLooseDice(atlas, product)) {
            const area = laidCutArea(ctx, atlas, state.cuts, stock, piece, index, portions);
            return dicePortion(atlas, product, index, area, rough, { geometry });
        }
        const loose = looseLeafPortion(atlas, product, index, fraction * portions, rough, geometry);
        if (loose) return loose;
        const pileScale = product === 'okroshka_cucumber' ? CUCUMBER_DICE_PILE_SCALE : 1;
        return { frame: pile, target, scale: pileScale * Math.sqrt(fraction), scatter: true, chop: product === 'onion' };
    }

    const gather = complete ? Math.min(1, progress * 2) : 0;
    const { box } = nextStock;
    const end = {
        x: box.x + box.w * (index + 0.5) / (positions.length + 1),
        y: box.y + box.h / 2,
    };
    const position = geometry ? unscaleCutPoint(target, geometry) : target;
    const pose = { x: position.x + (end.x - position.x) * gather, y: position.y + (end.y - position.y) * gather,
        angle: target.angle * (1 - gather) };
    const slice = state.stage === 0 && SLICE_SPRITES[product];
    const frame = slice || nextStock.stock;
    const diameter = standingHeight(stock, piece) || stock.box.h;
    let size = { w: box.w * Math.sqrt(fraction), h: box.h * Math.sqrt(fraction) };
    if (slice) size = { w: diameter, h: diameter * SLICE_DEPTH };
    return {
        frame, target: pose, local: true,
        box: (slice ? cutSliceBox(atlas, frame, stock, piece) : null) ?? { x: -size.w / 2, y: -size.h / 2, ...size },
    };
}

export function drawStagedCut(ctx, atlas, state, stockFrame, outputFrame, stageFrames, age, reduce, geometry) {
    const { stages, product } = state.p.products[state.productIndex];
    const stage = stages[state.stage];
    const { board, axis } = stage;
    const stock = state.stage === 0
        ? describeCutStock(atlas, stockFrame, board, product, axis)
        : preparedStock(atlas, stageFrames[state.stage - 1], stage);
    if (product === 'toast_avocado') {
        const { x, y } = AVOCADO_STOCK_PAD;
        const extended = { x: board.x - x, y: board.y - y, w: board.w + x * 2, h: board.h + y * 2 };
        stock.box = describeCutStock(atlas, stockFrame, extended, product, axis).box;
    }
    const next = stages[state.stage + 1];
    const destination = next && preparedStock(atlas, stageFrames[state.stage], next);
    if (destination && geometry) {
        const { box } = destination;
        destination.box = { ...unscaleCutPoint(box, geometry), w: box.w / geometry.scaleX, h: box.h / geometry.scaleY };
    }
    const complete = state.cuts.filter(cut => cut.id.startsWith(`${state.stage}:`)).length === stage.positions.length;
    const newest = state.cuts.at(-1);
    const elapsed = newest ? state.t + age - newest.time : 0;
    if (destination && complete && (reduce || elapsed >= CUT_ART_TIMING.settleSec)) {
        drawWholeCutStock(ctx, atlas, destination);
        return destination;
    }
    drawCutStage(ctx, atlas, state, stock, age, reduce, geometry, (piece, index, _, progress) =>
        stageResult(ctx, atlas, state, stock, destination, outputFrame, geometry, piece, index, complete, progress));
    return stock;
}
