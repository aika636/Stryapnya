import { dryRender } from './held-view.js?v=0.12.1';

// Запас за краем рисунка: палец у самой кромки всё ещё на посуде.
const EDGE_PX = 3;
const TABLE_MARKS = new Set(['serve.shadow', 'serve.spill']);

const contains = (box, { x, y }) => x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;

function rowRects(atlas, { frame, x, y, zx, zy, matrix }) {
    const outline = atlas.frameOutline?.(frame);
    if (!outline?.rows) return [];
    const [a, b, c, d, tx, ty] = matrix;
    if (b || c) return [];
    const { pivotX, pivotY, scale } = outline;
    return outline.rows.map(row => {
        const xs = [row.left, row.right].map(px => a * (x + zx * (px - pivotX) / scale) + tx);
        const ys = [row.y, row.y + 1].map(py => d * (y + zy * (py - pivotY) / scale) + ty);
        return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    });
}

/**
 * Где отпущенная порция принимается: над нарисованной посудой и тем, что уже лежит на ней.
 * Посуда — кадры под целью, кроме источников на своих местах. Без неё возвращается null.
 */
export function drawnDropArea(atlas, draw, anchors, sources) {
    const rects = dryRender(atlas, draw)
        .filter(box => box.matrix && !TABLE_MARKS.has(box.key) && anchors.some(point => contains(box, point)) &&
            !sources.some(point => contains(box, point)))
        .flatMap(box => rowRects(atlas, { ...box, frame: box.key }));
    if (!rects.length) return null;
    return ({ x, y }) => rects.some(([left, top, right, bottom]) =>
        Math.hypot(Math.max(left - x, 0, x - right), Math.max(top - y, 0, y - bottom)) <= EDGE_PX);
}
