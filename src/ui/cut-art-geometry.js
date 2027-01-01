import { CUT_ART } from '../data/cut-art.js?v=0.13.0';
import { cutWidthClass } from './cut-geometry.js?v=0.13.0';
import { cutStockKey } from '../data/cut-plans.js?v=0.13.0';

export const CUT_ART_TIMING = { settleSec: 0.39, resultMotionSec: 0.65 };
const SLICE_PILES = {
    cheese: { x: 49, y: 175, stepX: 25, stepY: 6, angle: -0.19, turn: 0.10 },
    baton: { x: 60, y: 169, stepX: 20, stepY: 20, angle: -0.12, turn: 0.06 },
    bread: { x: 58, y: 173, stepX: 20, stepY: 9, angle: -0.12, turn: 0.06 },
};

export function resolveCutArt(plan, has, stockKey = cutStockKey(plan.product, plan.mode)) {
    if (!plan.stages[0].sequential || !has) return null;
    const art = CUT_ART[stockKey];
    if (!art) return null;
    const slices = art.slices?.map(slice => slice.flat) ?? [];
    const frames = [art.stock, art.slice, art.party, art.tip,
        ...(art.piecesInOrder ?? art.pieces ?? []),
        ...Object.values(art.sticks ?? {}).flat(), ...slices];
    if (!frames.filter(Boolean).every(has)) return null;
    return art.sparse && !has(art.sparse) ? { ...art, sparse: undefined } : art;
}

export function cutStock(state, stageIndex = 0) {
    const { board, positions, axis, keepRemainder, slicesPerCut = 1 } = state.p.products[state.productIndex].stages[stageIndex];
    const start = board[axis];
    const end = start + (axis === 'x' ? board.w : board.h);
    const cuts = state.cuts.filter(cut => cut.id.startsWith(`${stageIndex}:`));
    const remaining = cuts.at(-1)?.at ?? start;
    const pieces = cuts.flatMap((cut, index) => {
        const left = cuts[index - 1]?.at ?? start;
        const width = (cut.at - left) / slicesPerCut;
        return Array.from({ length: slicesPerCut }, (_, slice) => ({
            x: left + slice * width, w: width, time: cut.time,
        }));
    });
    if (!keepRemainder && cuts.length === positions.length) {
        pieces.push({ x: remaining, w: end - remaining, time: cuts.at(-1).time });
        return { board, pieces, rest: null };
    }
    return { board, pieces, rest: { x: remaining, w: end - remaining } };
}

export function potatoStickFrame(piece, index, equalWidth) {
    const width = cutWidthClass(piece.w, equalWidth);
    return CUT_ART['potato.sticks'].sticks[width][index % 2];
}

export function fixedCutPieceFrame(art, index, width) {
    if (width === 'thin' && art.sparse) return art.sparse;
    return art.pieces[width === 'thick' ? 2 : index % 2];
}

export function shashlikCutPieces(state, productIndex, stockKey) {
    const art = CUT_ART[stockKey];
    const cuts = productIndex === state?.productIndex ? state?.cuts : state?.completed[productIndex]?.cuts;
    if (!cuts?.length) return art.boardPile.map((_, index) => fixedCutPieceFrame(art, index, 'mid'));
    const { board, pieces } = cutStock({ ...state, productIndex, cuts });
    const equalWidth = board.w / pieces.length;
    return pieces.map((piece, index) => fixedCutPieceFrame(art, index, cutWidthClass(piece.w, equalWidth)));
}

export function finishedPotatoSticks(state) {
    const plan = state?.p?.products?.[state.productIndex];
    if (state?.phase !== 'done' || plan?.product !== 'potato' || plan.mode !== 'sticks') return null;
    const { board, pieces } = cutStock(state);
    const equalWidth = board.w / (plan.stages[0].positions.length + 1);
    return pieces.map((piece, index) => potatoStickFrame(piece, index, equalWidth));
}

export function pieceProgress(state, piece, age, reduce) {
    if (reduce) return 1;
    return Math.max(0, Math.min(1, (state.t + age - piece.time) / CUT_ART_TIMING.settleSec));
}

const TOMATO_ROUNDS = [
    { x: 58, y: 154, angle: -0.18 }, { x: 51, y: 181, angle: 0.13 },
    { x: 86, y: 190, angle: -0.10 }, { x: 125, y: 189, angle: 0.16 },
];

export function restingCutPiece(product, index) {
    if (product === 'tomato') return TOMATO_ROUNDS[index];
    const pile = SLICE_PILES[product];
    return { x: pile.x + index * pile.stepX, y: pile.y + index * pile.stepY, angle: pile.angle + index * pile.turn };
}
