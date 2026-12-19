import { CUT_ART } from '../data/cut-art.js?v=0.11.0';
import { cutStockKey } from '../data/cut-plans.js?v=0.11.0';

export const CUT_ART_TIMING = { settleSec: 0.39, partySec: 0.65, transferSec: 0.48 };
const POTATO_SLIDE_PX = 19;
const POTATO_GAP_PX = 3.75;
const POTATO_STAGGER_PX = [-3, 2, 4, 0, -2];
const POTATO_TILT_RAD = [0.07, 0.12, 0.13, 0.10, 0.11];
const SLICE_PILES = {
    tomato: { x: 41, y: 189, stepX: 12, stepY: 3, angle: -0.21, turn: 0.13 },
    cheese: { x: 43, y: 181, stepX: 18, stepY: 6, angle: -0.29, turn: 0.07 },
};

export function resolveCutArt(plan, has, stockKey = cutStockKey(plan.product, plan.mode)) {
    if (!plan.stages[0].sequential || !has) return null;
    const art = CUT_ART[stockKey];
    if (!art) return null;
    const slices = art.slices?.flatMap(slice => [slice.edge, slice.flat]) ?? [];
    const frames = [art.stock, art.face, art.slice, art.party, ...(art.remainders ?? []), ...(art.pieces ?? []), ...slices];
    return frames.filter(Boolean).every(has) ? art : null;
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

export function pieceProgress(state, piece, age, reduce) {
    if (reduce) return 1;
    return Math.max(0, Math.min(1, (state.t + age - piece.time) / CUT_ART_TIMING.settleSec));
}

export function restingCutPiece(product, board, piece, index) {
    const { x, w } = piece;
    if (product === 'potato') {
        return {
            x: x + w / 2 - POTATO_SLIDE_PX + index * POTATO_GAP_PX,
            y: board.y + board.h / 2 + POTATO_STAGGER_PX[index],
            angle: POTATO_TILT_RAD[index],
        };
    }
    const pile = SLICE_PILES[product];
    return { x: pile.x + index * pile.stepX, y: pile.y + index * pile.stepY, angle: pile.angle + index * pile.turn };
}
