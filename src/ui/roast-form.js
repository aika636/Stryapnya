const CHICKEN = { width: 34, height: 20 };
const WEDGE = { width: 17, height: 12 };
export const ROAST_FORM_BOTTOM_PX = 18;
export const ROAST_FORM_WIDTH_PX = 74;

export const ROAST_CHICKEN = [
    { ...CHICKEN, frame: 'roast_chicken.leg.0', bowl: { x: -4, y: -4 }, form: { x: -7, y: -21 } },
    { ...CHICKEN, frame: 'roast_chicken.leg.1', bowl: { x: 4, y: 1 }, form: { x: 7, y: -17 } },
];

export const ROAST_WEDGES = [
    { ...WEDGE, frame: 'roast_chicken.wedge.0', bowl: { x: -6, y: -4 }, form: { x: -17, y: -23 } },
    { ...WEDGE, frame: 'roast_chicken.wedge.1', bowl: { x: 4, y: -4.5 }, form: { x: 9, y: -25 } },
    { ...WEDGE, frame: 'roast_chicken.wedge.2', bowl: { x: 11, y: -2 }, form: { x: 20, y: -22 } },
    { ...WEDGE, frame: 'roast_chicken.wedge.3', bowl: { x: -11, y: -2 }, form: { x: -19, y: -17 } },
    { ...WEDGE, frame: 'roast_chicken.wedge.1', bowl: { x: 11, y: 4 }, form: { x: 18, y: -12 } },
    { ...WEDGE, frame: 'roast_chicken.wedge.2', bowl: { x: -8, y: 4 }, form: { x: -12, y: -10 } },
    { ...WEDGE, frame: 'roast_chicken.wedge.0', bowl: { x: 0, y: -1 }, form: { x: 0, y: -9 } },
];

const FIRST_FALL = .54;
export const WEDGES_BEHIND_CHICKEN = 3;

export function roastPieceProgress(index, count, poured) {
    const delay = count === 1 ? 0 : (1 - FIRST_FALL) * index / (count - 1);
    return Math.max(0, Math.min(1, (poured - delay) / FIRST_FALL));
}

export function drawRoastPiece(ctx, atlas, { frame, width, height }, x, y) {
    atlas.drawFrameBox(ctx, frame, { x: x - width / 2, y: y - height / 2, w: width, h: height });
}

export function roastStage(stage, uneven) {
    return uneven && stage === 'golden' ? 'uneven' : stage;
}

export function roastTransferFrame(stage) {
    return stage === 'uneven' ? 'serve.layer.plated.roast_chicken.uneven' : `roast_chicken.transfer.${stage}`;
}

export function drawRoastForm(ctx, atlas, x, bottom, chicken, potatoes, filling) {
    if (chicken && potatoes && (!filling || filling.poured === 1)) {
        atlas.draw(ctx, 'oven.roast_chicken.raw', x, bottom);
        return;
    }
    atlas.draw(ctx, 'roast_chicken.arrange.empty', x, bottom);
    const drawLanded = (piece, slot, index, count) => {
        if (filling?.index === slot && roastPieceProgress(index, count, filling.poured) < 1) return;
        drawRoastPiece(ctx, atlas, piece, x + piece.form.x, bottom + piece.form.y);
    };
    const drawWedge = index => drawLanded(ROAST_WEDGES[index], 1, index, ROAST_WEDGES.length);
    if (potatoes) for (let index = 0; index < WEDGES_BEHIND_CHICKEN; index++) drawWedge(index);
    if (chicken) ROAST_CHICKEN.forEach((piece, index) => drawLanded(piece, 0, index, ROAST_CHICKEN.length));
    if (potatoes) for (let index = WEDGES_BEHIND_CHICKEN; index < ROAST_WEDGES.length; index++) drawWedge(index);
    atlas.draw(ctx, 'roast_chicken.arrange.front', x, bottom);
}
