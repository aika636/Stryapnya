import { CUT_BOARD, cutSourcePosition } from '../data/cut-plans.js?v=0.12.0';

const THIN_LIMIT = 0.75;
const THICK_LIMIT = 1.25;
const VARIANTS = 3;
const ROW_WIDTH_PX = 124;
const FIRST_ROW_Y = 151;
const LAST_ROW_Y = 210;
const SLICE_ROW_Y = 200;
const HOP_HEIGHT_PX = 12;
const HOP_ANGLE = 0.18;
const HOP_SEC = 0.24;
const LANDING_SEC = 1 / 60;
const LANDING_SQUASH = 0.91;

export const CUT_CLASSES = ['thin', 'mid', 'thick'];
export const CUT_VARIANTS = Array.from({ length: VARIANTS }, (_, index) => index);

export function cutWidthClass(width, equalWidth) {
    const ratio = width / equalWidth;
    if (ratio < THIN_LIMIT) return 'thin';
    if (ratio > THICK_LIMIT) return 'thick';
    return 'mid';
}

function axisCuts(state, plan, axis, count) {
    const vertical = axis === 'x';
    const origin = vertical ? CUT_BOARD.x : CUT_BOARD.y;
    const size = vertical ? CUT_BOARD.w : CUT_BOARD.h;
    const borders = [{ at: 0, index: 0, time: -Infinity }, { at: size, index: count, time: -Infinity }];
    for (const cut of state.cuts) {
        if (cut.axis !== axis) continue;
        const index = Number(cut.id.split(':')[1]) + 1;
        borders.push({ at: cutSourcePosition(plan, cut) - origin, index, time: cut.time });
    }
    return { size, borders: new Map(borders.map(border => [border.at, border])) };
}

function restingPoint(column, row, columns, rows) {
    return {
        x: CUT_BOARD.x + CUT_BOARD.w / 2 + ((column + 0.5) / columns - 0.5) * ROW_WIDTH_PX,
        y: rows === 1 ? SLICE_ROW_Y : FIRST_ROW_Y + row / (rows - 1) * (LAST_ROW_Y - FIRST_ROW_Y),
    };
}

function fly(from, to, seconds, direction) {
    if (seconds >= HOP_SEC) {
        return { ...to, angle: 0, squash: seconds < HOP_SEC + LANDING_SEC ? LANDING_SQUASH : 1 };
    }
    const progress = Math.max(0, seconds / HOP_SEC);
    const arc = 4 * progress * (1 - progress);
    return {
        x: from.x + (to.x - from.x) * progress,
        y: from.y + (to.y - from.y) * progress - HOP_HEIGHT_PX * arc,
        angle: direction * HOP_ANGLE * arc,
        squash: 1,
    };
}

export function cutSpriteGeometry(state, pieces, age, reduce) {
    const plan = state.p.products[state.productIndex];
    const { shift } = plan.stages[state.stage];
    const lastStage = plan.stages.at(-1);
    const finalStage = state.stage === plan.stages.length - 1;
    const vertical = lastStage.axis === 'x';
    const columns = (plan.stages.find(stage => stage.axis === 'x')?.positions.length ?? 0) + 1;
    const rows = (plan.stages.find(stage => stage.axis === 'y')?.positions.length ?? 0) + 1;
    const across = axisCuts(state, plan, 'x', columns);
    const down = axisCuts(state, plan, 'y', rows);

    return pieces.map(piece => {
        const left = across.borders.get(piece.x);
        const right = across.borders.get(piece.x + piece.w);
        const top = down.borders.get(piece.y);
        const bottom = down.borders.get(piece.y + piece.h);
        let face = null;
        if (left.time > -Infinity) face = 'left';
        else if (right.time > -Infinity) face = 'right';
        else if (top.time > -Infinity) face = 'top';
        else if (bottom.time > -Infinity) face = 'bottom';

        const start = vertical ? left : top;
        const end = vertical ? right : bottom;
        if (!finalStage || end.index - start.index !== 1) return { piece, face };

        const index = top.index * columns + left.index;
        const count = vertical ? columns : rows;
        const equalWidth = (vertical ? across : down).size / count;
        const widthClass = cutWidthClass(vertical ? piece.w : piece.h, equalWidth);
        const resting = restingPoint(left.index, top.index, columns, rows);
        const launch = start.time > end.time ? start : end;
        const direction = launch === start ? 1 : -1;
        const from = {
            x: CUT_BOARD.x + shift.x + (vertical ? launch.at : piece.x + piece.w / 2) + piece.dx,
            y: CUT_BOARD.y + shift.y + (vertical ? piece.y + piece.h : launch.at) + piece.dy,
        };
        const motion = reduce ? { ...resting, angle: 0, squash: 1 } : fly(from, resting, state.t + age - launch.time, direction);
        return { piece, face, widthClass, variant: index % VARIANTS, motion };
    });
}
