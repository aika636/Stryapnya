import { THIRTEEN_CUTS, thirteenFrame } from '../../data/party-thirteen-art.js?v=0.13.1';
import { doseTag } from './dose.js?v=0.13.1';
import { BALANCE } from '../balance.js?v=0.13.1';
import { CUT_ART } from '../../data/cut-art.js?v=0.13.1';
import { CUT_BOARD, cutPlan, cutSourcePosition, cutStockKey } from '../../data/cut-plans.js?v=0.13.1';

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
    const plan = state.p.products[state.productIndex];
    const stage = plan.stages[state.stage];
    const { x, y, w, h } = stage.board ?? CUT_BOARD;
    return stage.positions.map((fraction, i) => {
        const at = Math.round((stage.axis === 'x' ? x : y) + fraction * (stage.axis === 'x' ? w : h));
        return { id: `${state.stage}:${i}`, axis: stage.axis, at,
            start: stage.axis === 'x' ? y : x, end: stage.axis === 'x' ? y + h : x + w,
            ...(stage.slope && { slope: stage.slope }),
            ...(stage.sideDepth !== undefined && { sideDepth: stage.sideDepth }),
            ...(plan.mode === 'score' && { score: true }),
            cut: state.cuts.some(c => c.id === `${state.stage}:${i}`) };
    });
}

export function cutLinePoint(line, along, offset = 0) {
    const across = line.at + (line.slope ?? 0) * (along - line.start) + offset;
    return line.axis === 'x' ? { x: across, y: along } : { x: along, y: across };
}

function straightenPoint(line, point) {
    const along = line.axis === 'x' ? point.y : point.x;
    return { ...point, [line.axis]: point[line.axis] - line.slope * (along - line.start) };
}

/** Вырезки 1:1 для продуктов без отдельных кадров стадий. */
export function cutPieces(state, animate = false, age = 0) {
    const plan = state.p.products[state.productIndex];
    const cuts = state.cuts.map(cut => ({ ...cut, at: cutSourcePosition(plan, cut) }));
    const xs = [0, ...cuts.filter(c => c.axis === 'x').map(c => c.at - CUT_BOARD.x).sort((a, b) => a - b), CUT_BOARD.w];
    const ys = [0, ...cuts.filter(c => c.axis === 'y').map(c => c.at - CUT_BOARD.y).sort((a, b) => a - b), CUT_BOARD.h];
    const offset = (axis, center) => cuts.filter(c => c.axis === axis).reduce((sum, c) => {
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

/** Тот же пунктир используется для отрисовки и оценки. */
export function cutGuides(state) {
    if (state.phase === 'done') return [];
    const lines = cutLines(state).filter(line => !line.cut);
    const stage = state.p.products[state.productIndex].stages[state.stage];
    return stage.sequential ? lines.slice(0, 1) : lines;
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
    const lines = cutGuides(state);
    if (input.auto === true) return { line: lines[0], at: lines[0].at + B.capture * (1 - B.autoQuality), quality: B.autoQuality };
    const [guide] = lines;
    let tap = point(input.tap) ? input.tap : null;
    let stroke = Array.isArray(input.stroke) && input.stroke.length >= 2 && input.stroke.every(point) ? input.stroke : null;
    if (guide.slope) {
        if (tap) tap = straightenPoint(guide, tap);
        if (stroke) stroke = stroke.map(point => straightenPoint(guide, point));
    }
    if (!tap && !stroke) return null;
    const axis = lines[0].axis, along = axis === 'x' ? 'y' : 'x';
    const g = tap ? { at: tap[axis], lo: tap[along], hi: tap[along], angle: 0 } : strokeGeometry(stroke, axis);
    if (!tap && g.angle > B.maxAngle) return null;
    // Отрисовка может укоротить пунктир под силуэт продукта; начало наклона остаётся от самой линии.
    const span = line => {
        const shown = input.guides?.[line.id];
        return Number.isFinite(shown?.start) && Number.isFinite(shown?.end) && shown.end > shown.start ? shown : line;
    };
    const candidates = lines.filter(line => {
        const { start, end } = span(line);
        return tap ? g.lo >= start - B.tapCapture && g.lo <= end + B.tapCapture
            : Math.min(g.hi, end) - Math.max(g.lo, start) >= (end - start) * B.minCoverage;
    })
        .map(line => ({ line, distance: Math.abs(g.at - line.at) }))
        .sort((a, b) => a.distance - b.distance);
    const nearest = candidates[0];
    if (!nearest || nearest.distance > (tap ? B.tapCapture : B.capture)) return null;
    return { line: nearest.line, at: g.at, quality: clamp(1 - nearest.distance / B.capture, 0, 1) };
}

const LOOSE_ROLL_TAGS = ['messy', 'crooked', 'underpressed', 'overpressed', doseTag('sushi_rice', 'low')];
export const looseRoll = (tags = []) => LOOSE_ROLL_TAGS.some(tag => tags.includes(tag));

function rollResult(tags, cutOutcome, quality) {
    if (tags.includes('pale')) {
        return { outcome: 'raw_rice', quality: Math.min(quality, BALANCE.rolls.looseQuality), critical: true, extra: ['raw_center'] };
    }
    const mush = ['overdone', 'burnt', doseTag('sushi_rice', 'high'), doseTag('sushi_rice', 'overflow')];
    if (mush.some(tag => tags.includes(tag))) {
        return { outcome: 'mushy_rice', quality: Math.min(quality, BALANCE.rolls.looseQuality), critical: false, extra: [] };
    }
    if (cutOutcome === 'chaos' || looseRoll(tags)) {
        return { outcome: 'fallen_apart', quality: Math.min(quality, BALANCE.rolls.looseQuality), critical: false, extra: [] };
    }
    return { outcome: 'neat_roll', quality, critical: false, extra: [] };
}

function applyCut(state, hit) {
    const { line } = hit;
    const stage = state.p.products[state.productIndex].stages[state.stage];
    const board = stage.board ?? CUT_BOARD;
    const size = line.axis === 'x' ? board.w : board.h;
    const origin = board[line.axis];
    const index = Number(line.id.split(':')[1]);
    const rightEdge = stage.positions.length;
    let lo = origin + (index + 1) * B.minPiece;
    let hi = origin + size - (rightEdge - index) * B.minPiece;
    if (stage.sequential && index + 1 < rightEdge) {
        // Следующая линия должна остаться на заготовке даже после широкого реза.
        hi = cutLines(state)[index + 1].at - B.minPiece;
    }
    // Оставляем место для ещё не проведённых линий между фактическими резами.
    for (const neighbor of state.cuts) {
        const [neighborStage, neighborIndex] = neighbor.id.split(':').map(Number);
        if (neighborStage !== state.stage) continue;
        const distance = (index - neighborIndex) * B.minPiece;
        if (distance > 0) lo = Math.max(lo, neighbor.at + distance);
        else hi = Math.min(hi, neighbor.at + distance);
    }
    const at = clamp(Math.round(hit.at), lo, hi);
    const record = { id: line.id, axis: line.axis, ...(line.slope && { slope: line.slope }), target: line.at, at, quality: hit.quality, time: state.t };
    let next = { ...state, cuts: [...state.cuts, record], qualities: [...state.qualities, hit.quality], hits: state.hits + 1,
        lastImpact: { type: 'cut', at: state.t, ...cutLinePoint(line, (line.start + line.end) / 2, at - line.at) }, events: [{ type: 'cut' }] };
    if (!cutLines(next).every(l => l.cut)) return next;
    const plan = next.p.products[next.productIndex];
    if (next.stage + 1 < plan.stages.length) return { ...next, stage: next.stage + 1, events: [...next.events, { type: 'stage' }] };
    const completed = [...next.completed, { product: plan.product, cuts: next.cuts }];
    if (next.productIndex + 1 < next.p.products.length) return { ...next, productIndex: next.productIndex + 1, stage: 0, cuts: [], completed, lastImpact: null,
        events: [...next.events, { type: 'product' }] };
    const quality = next.qualities.reduce((sum, q) => sum + q, 0) / next.qualities.length;
    const outcome = quality >= B.even ? 'even' : quality >= B.rustic ? 'rustic' : 'chaos';
    const uneven = completed.filter(({ cuts }) => cuts.some(cut => Math.abs(cut.at - cut.target) >= B.visibleOffsetPx))
        .map(({ product }) => product);
    const result = next.rollTags ? rollResult(next.rollTags, outcome, quality) : { outcome, quality, critical: false, extra: [] };
    return { ...next, completed, phase: 'done', result: {
        outcome: result.outcome, quality: result.quality, uneven, labels: [result.outcome],
        tags: ['cut', result.outcome, ...result.extra], critical: result.critical,
    } };
}

/** Время нужно только для визуальных эффектов; ожидание не завершает нарезку и не меняет качество. */
export const cut = {
    params: ['product', 'mode', 'products'],
    zone: 'table',
    estimateSec: state => state.p.products.flatMap(product => product.stages)
        .reduce((seconds, stage) => seconds + stage.positions.length * BALANCE.recipe.cutStrokeSec, 0),
    framesFor: state => state.p.products.flatMap(({ product, mode, stages }) => {
        if (product === 'cherry_tomato' && mode === 'halves') {
            return ['thirteen.toast.cherry_stock', ...[0, 1, 2].map(index => thirteenFrame('toast.cherry_half.' + index))];
        }
        if (THIRTEEN_CUTS[product]) {
            const [whole, pieces] = THIRTEEN_CUTS[product];
            const stock = whole.startsWith('big.') ? whole : thirteenFrame(whole);
            if (product === 'cheesecake_wedge') {
                return [stock, thirteenFrame(pieces), ...['cracked', 'burnt', 'runny'].flatMap(stage =>
                    [thirteenFrame(`cake.sliced.${stage}`), thirteenFrame(`cake.wedge.${stage}`)])];
            }
            const frames = [stock, thirteenFrame(mode === 'diagonal' ? 'noodles.bias_slices' : pieces)];
            if (product === 'okroshka_potato') frames.push(thirteenFrame('okroshka.cut_potato_raw'));
            frames.push(...stages.slice(1).map((_, index) => thirteenFrame(`okroshka.cut_stage.${product}.${index + 1}`)));
            return frames;
        }
        if (mode === 'wedges' || ['herring', 'orange'].includes(product) || product === 'chicken' || product === 'taco_beef' || product === 'asparagus' || product === 'tomato' && mode === 'dice') {
            const { stock, pieces, party } = CUT_ART[cutStockKey(product, mode)];
            return [`big.${product}`, stock, ...pieces, party];
        }
        if (mode === 'sticks' && product !== 'potato') {
            const art = CUT_ART[`${product}.sticks`];
            return [`big.${product}`, art.stock, ...art.pieces, art.party, `${product}.cut`];
        }
        if (product === 'beet') return ['big.beet', ...CUT_ART.beet.restingPieces];
        if (!['cabbage', 'glowcap', 'pepperoni', 'boiled_egg', 'bologna', 'sushi_roll', 'salmon', 'avocado',
            'caesar_chicken', 'romaine', 'cherry_tomato'].includes(product)) return [`big.${product}`];
        const { stock, face, pieces, piecesInOrder, party, tip } = CUT_ART[cutStockKey(product, mode)];
        const portion = product === 'glowcap' ? 'glowcap.sliced' : `${product}.cut`;
        const separatePortion = ['sushi_roll', 'caesar_chicken', 'romaine'].includes(product) ? null : portion;
        const frames = [`big.${product}`, stock, face, ...(piecesInOrder ?? pieces), party, separatePortion, tip].filter(Boolean);
        if (product === 'boiled_egg' && mode === 'slices') {
            const gray = CUT_ART['boiled_egg.slices.gray'];
            frames.push(gray.stock, ...gray.pieces, gray.party);
        }
        return frames;
    }),
    id: 'cut', stub: false, events: [],
    create(params, seed = 1, inputs = []) {
        const rollTags = params.product === 'sushi_roll' ? inputs.flatMap(input => input.tags) : null;
        return { p: parameters(params), seed, rollTags, phase: 'cutting', t: 0, productIndex: 0, stage: 0,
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
