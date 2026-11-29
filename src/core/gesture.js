// Жесты ведения корзины и ножа: чистые функции над данными, время передаёт вызывающий (секунды).
import { BALANCE } from './balance.js?v=0.4.0';

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const ev = type => ({ type });

export const createGesture = () => ({
    depth: 0, target: 0, dx: 0, vx: 0, grabbed: false, lowered: false, escaped: false,
    x: 0, legStart: 0, ext: 0, dir: 0, recent: [], batch: [],
});

export const gripDown = g => ({ ...g, grabbed: true, x: 0, legStart: 0, ext: 0, dir: 0, recent: [], batch: [] });

/** Движение пальца: ddx, ddy — приращения в логических px. phase — фаза фритюра. Возвращает [g, events]. */
export function gripMove(g, ddx, ddy, t, phase, P = BALANCE.gesture) {
    if (!g.grabbed) return [g, []];
    const out = [];
    let { x, dir, ext, legStart, recent, batch, escaped, lowered } = g;
    const depth = clamp(g.depth + ddy / P.travelPx, 0, 1);
    const dx = clamp(g.dx + ddx, -P.maxDx, P.maxDx);
    x += ddx;
    let turned = false;
    if (dir === 0) {
        if (Math.abs(x - legStart) >= P.turnMinPx) { dir = Math.sign(x - legStart); ext = x; }
    } else if (dir * (x - ext) > 0) ext = x;
    else if (dir * (ext - x) >= P.turnMinPx) { turned = true; legStart = ext; dir = -dir; ext = x; }
    if (turned && phase === 'frying' && depth >= P.shakeDepth) {
        recent = [...recent.filter(t0 => t - t0 <= P.window), t];
        batch = [...batch.filter(t0 => t - t0 <= P.window), t];
        if (batch.length >= P.shakeTurns) { out.push(ev('shake')); batch = []; }
        if (recent.length >= P.overTurns && !escaped) { escaped = true; out.push(ev('overshake')); }
    }
    let grabbed = true, target = g.target;
    if (phase === 'ready' && depth >= P.lowerAt && !lowered) { lowered = true; out.push(ev('lower')); }
    if (phase === 'frying' && depth <= P.topAt) { out.push(ev('lift')); grabbed = false; target = 0; }
    return [{ ...g, depth, dx, x, dir, ext, legStart, recent, batch, escaped, lowered, grabbed, target }, out];
}

/** Отпустил. Возвращает [g, events]. */
export function gripUp(g, phase, P = BALANCE.gesture) {
    if (!g.grabbed) return [g, []];
    const out = [];
    let { lowered, target } = g;
    if (phase === 'ready') {
        if (g.depth >= P.lowerAt) { if (!lowered) out.push(ev('lower')); lowered = true; target = 1; } else target = 0;
    } else if (phase === 'frying') {
        if (g.depth < P.liftBelow) { out.push(ev('lift')); target = 0; } else target = 1;
    } else target = 0;
    return [{ ...g, grabbed: false, lowered, target }, out];
}

/** Обрыв захвата (пауза, отмена касания): без событий. */
export const gripCancel = (g, phase) => g.grabbed ? { ...g, grabbed: false, target: phase === 'frying' ? 1 : 0 } : g;

/** Кнопки: то же, что жест. */
export const press = (g, kind) => kind === 'lower' ? { ...g, target: 1, lowered: true } : { ...g, target: 0, grabbed: false };

/** Доезд по глубине и пружина по горизонтали после отпускания. dt <= 0 — без изменений. */
export function settle(g, dt, P = BALANCE.gesture) {
    if (!(dt > 0) || g.grabbed) return g;
    let { depth, dx, vx } = g;
    const d = g.target - depth, step = P.settleSpeed * dt;
    depth = Math.abs(d) <= step ? g.target : depth + Math.sign(d) * step;
    for (let left = dt; left > 0; left -= 0.01) {
        const h = Math.min(0.01, left);
        vx += (-P.springK * dx - P.springC * vx) * h;
        dx += vx * h;
    }
    return { ...g, depth, dx, vx };
}


/** Нож хранит весь штрих в координатах сцены; скорость и время жеста не участвуют. */
export const createKnifeGesture = () => ({ grabbed: false, points: [], x: 104, y: 125, angle: 0 });
export const knifeDown = (g, p) => ({ ...g, grabbed: true, points: [{ ...p }], x: p.x, y: p.y });
export function knifeMove(g, p) {
    if (!g.grabbed) return g;
    const previous = g.points.at(-1), dx = p.x - previous.x, dy = p.y - previous.y;
    if (!dx && !dy) return g;
    return { ...g, x: p.x, y: p.y, angle: Math.atan2(dy, dx), points: [...g.points, { ...p }] };
}
export function knifeUp(g, p, tapPx = BALANCE.ui.tapPx) {
    if (!g.grabbed) return [g, {}];
    const next = knifeMove(g, p), first = next.points[0];
    const distance = Math.max(...next.points.map(q => Math.hypot(q.x - first.x, q.y - first.y)));
    return [{ ...next, grabbed: false, points: [] }, distance < tapPx ? { tap: { ...p } } : { stroke: next.points }];
}
export const knifeCancel = () => createKnifeGesture();
