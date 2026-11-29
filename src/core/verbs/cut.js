import { BALANCE } from '../balance.js?v=0.10.0';
import { CUT_BOARD, cutPlan } from '../../data/cut-plans.js?v=0.10.0';

const B = BALANCE.cut;
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const point = p => p && Number.isFinite(p.x) && Number.isFinite(p.y);

function parameters(params = {}) {
    const mode = params.mode === 'cubes' ? 'dice' : params.mode ?? 'sticks';
    const products = params.products ?? [{ product: params.product ?? (mode === 'chunks' ? 'meat' : mode === 'slices' ? 'tomato' : mode === 'dice' ? 'carrot' : 'potato'), mode }];
    if (!Array.isArray(products) || !products.length) throw new Error('[cut] пустой план');
    return { products: products.map(p => cutPlan(p.product, p.mode ?? mode)) };
}

/** Все линии текущего этапа. axis=x — вертикальный разрез, axis=y — горизонтальный. */
export function cutLines(state) {
    const stage = state.p.products[state.productIndex].stages[state.stage];
    const { x, y, w, h } = CUT_BOARD;
    return stage.positions.map((fraction, i) => {
        const at = Math.round((stage.axis === 'x' ? x : y) + fraction * (stage.axis === 'x' ? w : h));
        return { id: `${state.stage}:${i}`, axis: stage.axis, at,
            start: stage.axis === 'x' ? y : x, end: stage.axis === 'x' ? y + h : x + w,
            cut: state.cuts.some(c => c.id === `${state.stage}:${i}`) };
    });
}

/** Вырезки 1:1; по умолчанию конечные смещения для пунктира, animate — плавное раздвижение еды. */
export function cutPieces(state, animate = false, age = 0) {
    const xs = [0, ...state.cuts.filter(c => c.axis === 'x').map(c => c.at - CUT_BOARD.x).sort((a, b) => a - b), CUT_BOARD.w];
    const ys = [0, ...state.cuts.filter(c => c.axis === 'y').map(c => c.at - CUT_BOARD.y).sort((a, b) => a - b), CUT_BOARD.h];
    const offset = (axis, center) => state.cuts.filter(c => c.axis === axis).reduce((sum, c) => {
        const progress = animate ? clamp((state.t + age - c.time) / B.splitSec, 0, 1) : 1;
        const eased = progress * progress * (3 - 2 * progress);
        return sum + (center < c.at ? -1 : 1) * B.gap / 2 * eased;
    }, 0);
    return ys.slice(1).flatMap((bottom, row) => xs.slice(1).map((right, col) => ({
        x: xs[col], y: ys[row], w: right - xs[col], h: bottom - ys[row],
        dx: Math.round(offset('x', CUT_BOARD.x + (xs[col] + right) / 2)),
        dy: Math.round(offset('y', CUT_BOARD.y + (ys[row] + bottom) / 2)),
    })));
}

/** Сегменты пунктира следуют за раздвинутыми кусками, координаты жеста остаются координатами доски. */
export function cutGuides(state) {
    return cutLines(state).filter(l => !l.cut).flatMap(l => cutPieces(state).flatMap(p => {
        const origin = l.axis === 'x' ? CUT_BOARD.x : CUT_BOARD.y;
        const a = l.axis === 'x' ? p.x : p.y, size = l.axis === 'x' ? p.w : p.h;
        if (l.at <= origin + a || l.at >= origin + a + size) return [];
        return [{ ...l, at: l.at + (l.axis === 'x' ? p.dx : p.dy),
            start: l.axis === 'x' ? CUT_BOARD.y + p.y + p.dy : CUT_BOARD.x + p.x + p.dx,
            end: l.axis === 'x' ? CUT_BOARD.y + p.y + p.h + p.dy : CUT_BOARD.x + p.x + p.w + p.dx }];
    }));
}

// Среднее поперечное положение взвешено длиной сегментов, а не частотой pointermove.
function strokeGeometry(stroke, axis) {
    const along = axis === 'x' ? 'y' : 'x';
    let length = 0, weighted = 0, crossTravel = 0, alongTravel = 0;
    for (let i = 1; i < stroke.length; i++) {
        const a = stroke[i - 1], b = stroke[i], segment = Math.hypot(b.x - a.x, b.y - a.y);
        length += segment; weighted += (a[axis] + b[axis]) / 2 * segment;
        crossTravel += Math.abs(b[axis] - a[axis]); alongTravel += Math.abs(b[along] - a[along]);
    }
    const first = stroke[0], last = stroke.at(-1);
    return { at: length ? weighted / length : first[axis],
        lo: Math.min(first[along], last[along]), hi: Math.max(first[along], last[along]),
        angle: Math.atan2(crossTravel, alongTravel) * 180 / Math.PI };
}

function match(state, input) {
    const lines = cutLines(state).filter(l => !l.cut);
    if (input.auto === true) return { line: lines[0], at: lines[0].at + B.capture * (1 - B.autoQuality), quality: B.autoQuality };
    const tap = point(input.tap) ? input.tap : null;
    const stroke = Array.isArray(input.stroke) && input.stroke.length >= 2 && input.stroke.every(point) ? input.stroke : null;
    if (!tap && !stroke) return null;
    const axis = lines[0].axis, along = axis === 'x' ? 'y' : 'x';
    const g = tap ? { at: tap[axis], lo: tap[along], hi: tap[along], angle: 0 } : strokeGeometry(stroke, axis);
    if (!tap && g.angle > B.maxAngle) return null;
    const guides = cutGuides(state);
    const candidates = lines.filter(l => tap
        ? g.lo >= l.start - B.tapCapture && g.lo <= l.end + B.tapCapture
        : Math.min(g.hi, l.end) - Math.max(g.lo, l.start) >= (l.end - l.start) * B.minCoverage)
        .map(line => {
            const visibleAt = guides.find(g => g.id === line.id)?.at ?? line.at;
            return { line, offset: g.at - visibleAt, distance: Math.abs(g.at - visibleAt) };
        })
        .sort((a, b) => a.distance - b.distance);
    const nearest = candidates[0];
    if (!nearest || nearest.distance > (tap ? B.tapCapture : B.capture)) return null;
    return { line: nearest.line, at: nearest.line.at + nearest.offset, quality: clamp(1 - nearest.distance / B.capture, 0, 1) };
}

function applyCut(state, hit) {
    const { line } = hit;
    const origin = line.axis === 'x' ? CUT_BOARD.x : CUT_BOARD.y, size = line.axis === 'x' ? CUT_BOARD.w : CUT_BOARD.h;
    // Даже при свободном порядке разрез не пересекает соседний фактический разрез.
    const neighbors = state.cuts.filter(c => c.axis === line.axis);
    const lo = Math.max(origin, ...neighbors.filter(c => c.target < line.at).map(c => c.at));
    const hi = Math.min(origin + size, ...neighbors.filter(c => c.target > line.at).map(c => c.at));
    const at = clamp(Math.round(hit.at), lo + B.minPiece, hi - B.minPiece);
    const record = { id: line.id, axis: line.axis, target: line.at, at, quality: hit.quality, time: state.t };
    let next = { ...state, cuts: [...state.cuts, record], qualities: [...state.qualities, hit.quality], hits: state.hits + 1,
        lastImpact: { type: 'cut', at: state.t, x: line.axis === 'x' ? at : (line.start + line.end) / 2,
            y: line.axis === 'y' ? at : (line.start + line.end) / 2 }, events: [{ type: 'cut' }] };
    if (!cutLines(next).every(l => l.cut)) return next;
    const plan = next.p.products[next.productIndex];
    if (next.stage + 1 < plan.stages.length) return { ...next, stage: next.stage + 1, events: [...next.events, { type: 'stage' }] };
    const completed = [...next.completed, { product: plan.product, cuts: next.cuts }];
    if (next.productIndex + 1 < next.p.products.length) return { ...next, productIndex: next.productIndex + 1, stage: 0, cuts: [], completed,
        events: [...next.events, { type: 'product' }] };
    const quality = next.qualities.reduce((sum, q) => sum + q, 0) / next.qualities.length;
    const outcome = quality >= B.even ? 'even' : quality >= B.rustic ? 'rustic' : 'chaos';
    return { ...next, completed, phase: 'done', result: { outcome, quality, labels: [outcome], tags: ['cut', outcome], critical: false } };
}

/** Время нужно только для визуальных эффектов; ожидание не завершает нарезку и не меняет качество. */
export const cut = {
    params: ['product', 'mode', 'products'],
    zone: 'table',
    estimateSec: state => state.p.products.flatMap(product => product.stages)
        .reduce((seconds, stage) => seconds + stage.positions.length * BALANCE.recipe.cutStrokeSec, 0),
    framesFor: state => state.p.products.map(({ product }) => `big.${product}`),
    id: 'cut', stub: false, events: [],
    create(params, seed = 1) {
        return { p: parameters(params), seed, phase: 'cutting', t: 0, productIndex: 0, stage: 0,
            cuts: [], completed: [], qualities: [], hits: 0, lastImpact: null, events: [], result: null };
    },
    step(state, dt, input = {}) {
        if (!(dt > 0) || !Number.isFinite(dt) || state.phase === 'done') return state;
        const next = { ...state, t: state.t + dt, events: [] };
        if (!input.stroke && !input.tap && !input.auto) return next;
        const hit = match(next, input);
        if (hit) return applyCut(next, hit);
        const p = point(input.tap) ? input.tap : input.stroke?.filter?.(point).at(-1);
        return { ...next, lastImpact: { type: 'knock', at: next.t, x: p?.x ?? 90, y: p?.y ?? 166 }, events: [{ type: 'knock' }] };
    },
    isDone: state => state.phase === 'done',
    result(state) {
        if (!state.result) throw new Error('[cut] результат недоступен до конца шага');
        return state.result;
    },
};
