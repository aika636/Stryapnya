import { dryRender } from './held-view.js?v=0.13.2';

// Запас за краем рисунка: палец у самой кромки всё ещё на посуде.
const EDGE_PX = 3;
const TABLE_MARKS = new Set(['serve.shadow', 'serve.spill']);

const contains = (box, { x, y }) => x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;

function rowRects(atlas, { frame, x, y, zx, zy, matrix }) {
    const outline = atlas.frameOutline?.(frame);
    if (!outline?.rows) return [];
    const [a, b, c, d, tx, ty] = matrix;
    const { pivotX, pivotY, scale } = outline;
    return outline.rows.map(row => {
        const corners = [row.left, row.right].flatMap(px => [row.y, row.y + 1].map(py => {
            const u = x + zx * (px - pivotX) / scale, v = y + zy * (py - pivotY) / scale;
            return [a * u + c * v + tx, b * u + d * v + ty];
        }));
        const xs = corners.map(corner => corner[0]), ys = corners.map(corner => corner[1]);
        return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
    });
}

const inRects = (rects, { x, y }, edge = EDGE_PX) => rects.some(([left, top, right, bottom]) =>
    Math.hypot(Math.max(left - x, 0, x - right), Math.max(top - y, 0, y - bottom)) <= edge);

// Временные холсты порций каждый раз новые, поэтому они сравниваются только по месту.
const sameBox = (a, b) => (typeof a.key === 'string' ? a.key === b.key : typeof b.key !== 'string') &&
    ['left', 'top', 'right', 'bottom'].every(side => Math.abs(a[side] - b[side]) < .05);

function boxRects(atlas, box) {
    const rows = box.matrix && typeof box.key === 'string' ? rowRects(atlas, { ...box, frame: box.key }) : [];
    return rows.length ? rows : [[box.left, box.top, box.right, box.bottom]];
}

const frameRows = new WeakMap();

export function frameContains(atlas, box, point, inset = 0) {
    if (!frameRows.has(box)) frameRows.set(box, boxRects(atlas, box));
    const rows = frameRows.get(box);
    if (!inset) return inRects(rows, point, 0);
    return [-inset, 0, inset].every(dx => [-inset, 0, inset].every(dy =>
        inRects(rows, { x: point.x + dx, y: point.y + dy }, 0)));
}

/**
 * Где порция берётся пальцем: всё, что уходит вслед за ней из кадра покоя, и стоящая под её местом посуда.
 * draw(ctx, atlas, carry) рисует сцену; рисунок под целью без источника относится к блюду, а не к порции.
 */
export function drawnSources(atlas, draw, homes, anchors) {
    const render = carry => dryRender(atlas, (ctx, sprites) => draw(ctx, sprites, carry))
        .filter(box => !TABLE_MARKS.has(box.key));
    let resting;
    const cache = new Map();
    return (index, point, portion) => {
        if (!cache.has(index)) {
            resting ??= render(null).map(box => {
                const rects = boxRects(atlas, box);
                const under = homes.map((home, slot) => ({ home, slot })).filter(({ home }) => home && inRects(rects, home));
                const middle = { x: (box.left + box.right) / 2, y: (box.top + box.bottom) / 2 };
                under.sort((a, b) => Math.hypot(a.home.x - middle.x, a.home.y - middle.y) -
                    Math.hypot(b.home.x - middle.x, b.home.y - middle.y));
                return { box, rects, under: under.map(item => item.slot),
                    target: anchors.some(anchor => contains(box, anchor)) };
            });
            const home = homes[index];
            const carried = render({ portion, origin: home, x: home.x + 37, y: home.y - 61 });
            cache.set(index, resting.flatMap(({ box, rects, under, target }) => {
                const moves = !carried.some(other => sameBox(box, other));
                const own = moves ? !target || under.includes(index) : !target && under[0] === index;
                return own ? rects : [];
            }));
        }
        // Без запаса: кромка источника не должна забирать касание по блюду рядом.
        return inRects(cache.get(index), point, 0);
    };
}

/**
 * Где отпущенная порция принимается: над нарисованной посудой и тем, что уже лежит на ней.
 * Посуда — кадры под целью, кроме источников на своих местах. Без неё возвращается null.
 */
export function drawnDropArea(atlas, draw, anchors, sources) {
    const rects = dryRender(atlas, draw)
        .filter(box => box.matrix && !box.matrix[1] && !box.matrix[2] && !TABLE_MARKS.has(box.key) && anchors.some(point => contains(box, point)) &&
            !sources.some(point => contains(box, point)))
        .flatMap(box => rowRects(atlas, { ...box, frame: box.key }));
    if (!rects.length) return null;
    return point => inRects(rects, point);
}
