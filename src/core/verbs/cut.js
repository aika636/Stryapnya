import { BALANCE } from '../balance.js?v=0.3.0';

const B = BALANCE.cut;
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
const number = (n, fallback) => Number.isFinite(n) ? n : fallback;

function parameters(params = {}) {
    const mode = params.mode === 'cubes' ? 'dice' : params.mode ?? B.mode;
    if (!['sticks', 'slices', 'dice', 'chunks'].includes(mode)) throw new Error(`[cut] неизвестный режим «${mode}»`);
    const meat = mode === 'chunks';
    const repeats = clamp(Math.round(number(params.repeats, B.repeats)), meat ? B.meatMin : B.minRepeats, meat ? B.meatMax : B.maxRepeats);
    const target = clamp(number(params.targetThickness, B.targetThickness), B.minThickness, B.maxThickness);
    const length = target * repeats;
    // Интеграл медленного участка и плавного разгона: полная порция проезжает за feedSec.
    const equivalent = length + B.slowPieces * target * (1 / B.slowFactor - 1);
    const rampLoss = B.rampSec * (1 - B.slowFactor) / 2;
    const requested = number(params.feedSpeed, equivalent / (B.feedSec - rampLoss));
    const speed = clamp(requested, equivalent / (B.maxFeedSec - rampLoss), equivalent / (B.minFeedSec - rampLoss));
    const slowSec = B.slowPieces * target / (speed * B.slowFactor);
    const feedSec = equivalent / speed + rampLoss;
    return { mode, repeats, target, length, speed, slowSec, feedSec, endAt: B.entrySec + feedSec, cooldown: meat ? B.chopCooldown : B.cooldown };
}

/** Пройденная длина; подача зависит только от времени, не от частоты кадров или ударов. */
export function cutFeedAt(p, t) {
    const elapsed = Math.max(0, t - B.entrySec);
    const slow = Math.min(elapsed, p.slowSec);
    const ramp = clamp(elapsed - p.slowSec, 0, B.rampSec);
    const fast = Math.max(0, elapsed - p.slowSec - B.rampSec);
    return Math.min(p.length, p.speed * (slow * B.slowFactor + ramp * B.slowFactor
        + (1 - B.slowFactor) * ramp * ramp / (2 * B.rampSec) + fast));
}

function finish(state) {
    const { p } = state;
    const tail = p.length - state.lastCut;
    const pieces = tail > B.epsilon ? [...state.pieces, { thickness: tail, at: state.t, remainder: true }] : state.pieces;
    // Каждый кусок участвует в оценке; частые тонкие щепки не скрывают оставшийся булыжник.
    const quality = pieces.reduce((sum, piece) => sum + Math.max(0, 1 - B.errorSlope * Math.abs(piece.thickness / p.target - 1)), 0)
        / Math.max(p.repeats, pieces.length);
    const outcome = quality >= B.even ? 'even' : quality >= B.rustic ? 'rustic' : 'chaos';
    return { ...state, phase: 'done', lastCut: p.length, pieces, result: { outcome, quality, labels: [outcome], tags: ['cut', outcome], critical: false } };
}

/** Одна порция. input.cut — одиночный удар; стук по пустой доске только визуальный. */
export const cut = {
    id: 'cut', stub: false, events: [],
    create(params, seed = 1) {
        return { p: parameters(params), seed, phase: 'cutting', t: 0, feed: 0, lastCut: 0,
            lastHit: -Infinity, hits: 0, pieces: [], events: [], result: null };
    },
    step(state, dt, input = {}) {
        if (!(dt > 0) || !Number.isFinite(dt) || state.phase === 'done') return state;
        const { p } = state;
        const t = Math.min(state.t + dt, p.endAt + B.finishGrace);
        const feed = cutFeedAt(p, t);
        let next = { ...state, t, feed, events: [] };
        if (input.cut && t - state.lastHit >= p.cooldown && state.hits < p.repeats) {
            next.lastHit = t;
            const thickness = feed - state.lastCut;
            if (thickness > B.epsilon) {
                next = { ...next, lastCut: feed, hits: state.hits + 1,
                    pieces: [...state.pieces, { thickness, at: t }], events: [{ type: 'cut' }] };
            } else next.events = [{ type: 'knock' }];
        }
        if (t >= B.minSec && ((feed >= p.length - B.epsilon && next.hits >= p.repeats) || t >= p.endAt + B.finishGrace)) return finish(next);
        return next;
    },
    isDone: state => state.phase === 'done',
    result(state) {
        if (!state.result) throw new Error('[cut] результат недоступен до конца шага');
        return state.result;
    },
};
