import { CUT_ART } from '../data/cut-art.js?v=0.12.1';
import { cutWidthClass } from './cut-geometry.js?v=0.12.1';
import { cutStockKey } from '../data/cut-plans.js?v=0.12.1';

export const CUT_ART_TIMING = { settleSec: 0.39, resultMotionSec: 0.65 };
const SLICE_PILES = {
    tomato: { x: 41, y: 189, stepX: 12, stepY: 3, angle: -0.21, turn: 0.13 },
    cheese: { x: 49, y: 175, stepX: 25, stepY: 6, angle: -0.19, turn: 0.10 },
};

export function resolveCutArt(plan, has, stockKey = cutStockKey(plan.product, plan.mode)) {
    if (!plan.stages[0].sequential || !has) return null;
    const art = CUT_ART[stockKey];
    if (!art) return null;
    const slices = art.slices?.flatMap(slice => [slice.edge, slice.flat]) ?? [];
    const frames = [art.stock, art.face, art.slice, art.party, art.tip,
        ...(art.remainders ?? []), ...(art.piecesInOrder ?? art.pieces ?? []),
        ...Object.values(art.sticks ?? {}).flat(), ...slices];
    if (!frames.filter(Boolean).every(has)) return null;
    return art.sparse && !has(art.sparse) ? { ...art, sparse: undefined } : art;
}

export function cutStock(state) {
    const { board, positions } = state.p.products[state.productIndex].stages[0];
    const right = board.x + board.w;
    const remaining = state.cuts.at(-1)?.at ?? board.x;
    const pieces = state.cuts.map((cut, index) => {
        const left = state.cuts[index - 1]?.at ?? board.x;
        return { x: left, w: cut.at - left, time: cut.time };
    });
    if (state.cuts.length === positions.length) {
        pieces.push({ x: remaining, w: right - remaining, time: state.cuts.at(-1).time });
        return { board, pieces, rest: null };
    }
    return { board, pieces, rest: { x: remaining, w: right - remaining } };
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

export function restingCutPiece(product, index) {
    const pile = SLICE_PILES[product];
    return { x: pile.x + index * pile.stepX, y: pile.y + index * pile.stepY, angle: pile.angle + index * pile.turn };
}
