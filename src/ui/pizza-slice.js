import { PLATE, servingScale, servingTableFit } from '../data/plate-layouts.js?v=0.13.1';
import { cutLinePoint } from '../core/verbs/cut.js?v=0.13.1';
import { drawPortionKnife } from './cut-knife.js?v=0.13.1';

const CUT_ENDPOINTS = [
    { left: [-51, -8], right: [50, -12] },
    { left: [-33, -40], right: [29, 26] },
    { left: [-26, 30], right: [27, -39] },
];
const SEAM_HALF_WIDTH_PX = 4;
const STROKE_START = .14;
const STROKE_END = .56;
const ORIGINAL_BOARD_SCALE = .79;
const ROUND_BOARD_RIM_SCALE = 1.12;
const lines = CUT_ENDPOINTS.map(({ left, right }) => ({
    axis: 'y', start: PLATE.x + left[0], end: PLATE.x + right[0],
    at: PLATE.y + left[1], slope: (right[1] - left[1]) / (right[0] - left[0]),
    sideDepth: 0,
}));

function slicePose(progress) {
    const strokes = progress * lines.length;
    const index = Math.min(lines.length - 1, Math.floor(strokes));
    return { index, progress: strokes - index };
}

export function drawRoundPizzaBoard(ctx, atlas) {
    ctx.save();
    ctx.translate(PLATE.x, PLATE.y);
    ctx.scale(ROUND_BOARD_RIM_SCALE, ROUND_BOARD_RIM_SCALE);
    ctx.translate(-PLATE.x, -PLATE.y);
    atlas.draw(ctx, 'serve.pizza_board', PLATE.x, PLATE.y);
    ctx.restore();
}

export function drawPizzaBoard(ctx, atlas, frame, progress) {
    if (atlas.servingLayout) drawRoundPizzaBoard(ctx, atlas);
    const whole = frame.replace('plated.pizza.', 'whole.pizza.');
    if (progress === undefined || progress >= 1 || !atlas.has(whole)) {
        atlas.draw(ctx, frame, PLATE.x, PLATE.y);
        return;
    }
    atlas.draw(ctx, whole, PLATE.x, PLATE.y);
    if (!progress) return;

    const slice = slicePose(progress);
    const fit = atlas.servingLayout ? servingTableFit('pizza') : servingScale('pizza') * ORIGINAL_BOARD_SCALE;
    const cut = Math.max(0, Math.min(1, (slice.progress - STROKE_START) / (STROKE_END - STROKE_START)));
    ctx.save();
    ctx.beginPath();
    for (let index = 0; index <= slice.index; index++) {
        const line = lines[index];
        const end = index < slice.index ? line.end : line.start + (line.end - line.start) * cut;
        if (end === line.start) continue;
        const tip = cutLinePoint(line, end);
        const edge = cutLinePoint(line, line.start);
        const x = along => PLATE.x + (along - PLATE.x) * fit;
        const y = across => PLATE.y + (across - PLATE.y) * fit;
        ctx.moveTo(x(tip.x), y(tip.y - SEAM_HALF_WIDTH_PX));
        ctx.lineTo(x(edge.x), y(edge.y - SEAM_HALF_WIDTH_PX));
        ctx.lineTo(x(edge.x), y(edge.y + SEAM_HALF_WIDTH_PX));
        ctx.lineTo(x(tip.x), y(tip.y + SEAM_HALF_WIDTH_PX));
        ctx.closePath();
    }
    ctx.clip();
    atlas.draw(ctx, frame, PLATE.x, PLATE.y);
    ctx.restore();
}

export function drawPizzaKnife(ctx, atlas, progress) {
    const slice = slicePose(progress);
    const line = lines[slice.index];
    const edge = cutLinePoint(line, line.end);
    const reversed = { ...line, start: 2 * PLATE.x - line.end, end: 2 * PLATE.x - line.start,
        at: 2 * PLATE.y - edge.y };
    ctx.save();
    ctx.translate(PLATE.x, PLATE.y);
    ctx.rotate(Math.PI);
    ctx.translate(-PLATE.x, -PLATE.y);
    drawPortionKnife(ctx, atlas, reversed, slice.progress, () => {});
    ctx.restore();
}
