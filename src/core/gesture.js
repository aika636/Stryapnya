// Жесты чистые. Время в секундах и точки в координатах сцены передаёт вызывающий.
import { BALANCE } from './balance.js?v=0.13.2';

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const ev = type => ({ type });

export function createGestureQueue() {
    let commands = [];
    return {
        add(input, gestureToken) { commands.push({ input, gestureToken }); },
        cancel(gestureToken) { commands = commands.filter(command => command.gestureToken !== gestureToken); },
        clear() { commands = []; },
        pending() { return commands.length > 0; },
        drain() {
            return commands.splice(0).map(command => command.input);
        },
    };
}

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
export function gripCancel(gesture, phase, escaped = gesture.escaped) {
    const lowered = phase === 'frying';
    return { ...gesture, grabbed: false, lowered, escaped, target: Number(lowered) };
}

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
export const createKnifeGesture = () => ({ grabbed: false, points: [] });
export const knifeDown = (g, p) => ({ ...g, grabbed: true, points: [{ ...p }], x: p.x, y: p.y });
export function knifeMove(g, p) {
    if (!g.grabbed) return g;
    const previous = g.points.at(-1), dx = p.x - previous.x, dy = p.y - previous.y;
    if (!dx && !dy) return g;
    return { ...g, x: p.x, y: p.y, points: [...g.points, { ...p }] };
}
export function knifeUp(g, p, tapPx = BALANCE.ui.tapPx) {
    if (!g.grabbed) return [g, {}];
    const next = knifeMove(g, p), first = next.points[0];
    const distance = Math.max(...next.points.map(q => Math.hypot(q.x - first.x, q.y - first.y)));
    return [{ ...next, grabbed: false, points: [] }, distance < tapPx ? { tap: { ...p } } : { stroke: next.points }];
}
export const knifeCancel = () => createKnifeGesture();

const panRules = BALANCE.gesture.pan;

export const panDown = (point, time) => ({ start: point, samples: [{ ...point, time }] });

export function panMove(grip, point, time) {
    const last = grip.samples.at(-1);
    if (point.x === last.x && point.y === last.y) return grip;
    const cutoff = time - panRules.flickWindowSec;
    const firstRecent = grip.samples.findIndex(sample => sample.time > cutoff);
    // Сохраняем точку перед быстрым движением, даже если палец долго держал сковороду.
    const from = firstRecent < 0 ? grip.samples.length - 1 : Math.max(0, firstRecent - 1);
    return { ...grip, samples: [...grip.samples.slice(from), { ...point, time }] };
}

function panDelta(grip) {
    const last = grip.samples.at(-1);
    return { x: last.x - grip.start.x, y: last.y - grip.start.y };
}

export function panSlide(grip) {
    const delta = panDelta(grip);
    if (Math.abs(delta.x) >= Math.abs(delta.y)) return { x: delta.x, y: 0 };
    return { x: 0, y: Math.max(0, delta.y) };
}

function upward(from, to, travelPx) {
    const rise = from.y - to.y;
    return rise >= travelPx && Math.atan2(Math.abs(to.x - from.x), rise) * 180 / Math.PI <= panRules.flickAngleDeg;
}

// Переворот решает смещение от точки касания, скорость отличает только сильный взмах.
function panFlick(grip, time) {
    const end = grip.samples.at(-1);
    if (!upward(grip.start, end, panRules.flickTravelPx)) return null;
    const cutoff = time - panRules.flickWindowSec;
    const firstRecent = grip.samples.findIndex(sample => sample.time > cutoff);
    const strong = firstRecent >= 0 && grip.samples.slice(Math.max(0, firstRecent - 1), -1)
        .some(start => upward(start, end, panRules.strongTravelPx) &&
            (start.y - end.y) / (time - Math.max(cutoff, start.time)) >= panRules.strongSpeedPxSec);
    return { strength: strong ? 'strong' : 'normal' };
}

export function panUp(grip, point, time, canRemove) {
    const moved = panMove(grip, point, time);
    if (canRemove) {
        const slide = panSlide(moved);
        return { hold: false, remove: Math.max(Math.abs(slide.x), slide.y) >= panRules.removeTravelPx };
    }
    const flick = panFlick(moved, time);
    return flick ? { hold: false, flick } : { hold: false };
}

export const POT = {
    rest: { x: 40, y: 162 },
    stoveRest: { x: 55, y: 271 },
    burner: { x: 90, y: 190 },
    width: 56,
    height: 44,
    surface: { rise: 34, radiusX: 22, radiusY: 12 },
};
export const WIDE_STIR_PAN = {
    rest: { x: 41, y: 213 },
    width: 76,
    height: 72,
    surface: { rise: 34, radiusX: 26, radiusY: 15 },
};

export const SKIM = {
    rest: { x: 121, y: 151 },
    islands: [{ x: 76, y: 156 }, { x: 102, y: 157 }, { x: 88, y: 153 }],
    gripWidth: 62,
    gripTop: 140,
    gripBottom: 168,
    handleReachX: 32,
    handleReachY: 27,
};

const potRules = BALANCE.gesture.pot;
const potBase = (phase, stirPan, rest) => phase === 'ready'
    ? rest ?? (stirPan ? WIDE_STIR_PAN.rest : POT.rest)
    : POT.burner;
const distance = (first, second) => Math.hypot(first.x - second.x, first.y - second.y);

const LARGE_POT_GRIPS = {
    sprat_egg: { width: 100, height: 77 },
    mimosa_eggs: { width: 100, height: 77 },
    mimosa_vegetables: { width: 100, height: 77 },
    herring_coat: { width: 83, height: 75 },
    mulled_drink: { width: 83, height: 70 },
    medovik_bath: { width: 80, height: 75 },
    fondant_chocolate: { width: 75, height: 63 },
    latte_coffee: { width: 61, height: 60 },
    latte_milk: { width: 69, height: 63 },
    meatball_stew: { width: 88, height: 40 },
    risotto_toast: { width: 76, height: 41 },
    risotto_broth: { width: 76, height: 41 },
    popcorn_pop: { width: 76, height: 63 },
};

export function potGripSize(product, stirPan) {
    return LARGE_POT_GRIPS[product] ?? (stirPan ? WIDE_STIR_PAN : POT);
}

export function potRest() {
    return POT.stoveRest;
}

function stirPoint(point, vessel) {
    const { rise, radiusX, radiusY } = vessel.surface;
    return { x: (point.x - POT.burner.x) / radiusX, y: (point.y - POT.burner.y + rise) / radiusY };
}

function hitsSkimmer(point) {
    const overSurface = Math.abs(point.x - POT.burner.x) <= SKIM.gripWidth / 2 &&
        point.y >= SKIM.gripTop && point.y <= SKIM.gripBottom;
    const overHandle = point.x >= SKIM.rest.x - BALANCE.pot.skim.catchRadiusPx &&
        point.x <= SKIM.rest.x + SKIM.handleReachX && point.y >= SKIM.rest.y - SKIM.handleReachY &&
        point.y <= SKIM.rest.y + BALANCE.pot.skim.catchRadiusPx;
    return overSurface || overHandle;
}

function insidePot(point, base, vessel, margin = 0) {
    return Math.abs(point.x - base.x) <= vessel.width / 2 + margin
        && point.y >= base.y - vessel.height - margin && point.y <= base.y + margin;
}

function clampStir(point) {
    const radius = Math.max(1, Math.hypot(point.x, point.y));
    return { x: point.x / radius, y: point.y / radius };
}

const STIR_PAN_MARGIN_PX = 5;
const STIR_PAN_TRAVEL_PX = 40;

export function potDown(point, phase, skim = false, stirPan = false, readyOnBurner = false, rest, vessel) {
    const base = readyOnBurner ? POT.burner : potBase(phase, stirPan, rest);
    const body = vessel ?? potGripSize(undefined, stirPan);
    if (phase === 'frying' && skim && hitsSkimmer(point)) return { mode: 'skim', point };
    if (phase === 'frying' && stirPan && insidePot(point, base, body, STIR_PAN_MARGIN_PX)) {
        return { mode: 'stir', start: point, last: clampStir(stirPoint(point, WIDE_STIR_PAN)), sweep: 0, stirPan, body };
    }
    if (!insidePot(point, base, body)) return null;
    const relative = stirPoint(point, POT);
    if (phase === 'frying' && Math.hypot(relative.x, relative.y) <= 1) {
        return { mode: 'stir', start: point, last: relative, sweep: 0 };
    }
    return { mode: 'drag', phase, start: point, position: base, stirPan, base };
}

export function potPosition(grip, phase, stirPan = false, rest) {
    return grip?.mode === 'drag' ? grip.position : potBase(phase, stirPan, rest);
}

export function potOverBurner(position) {
    return distance(position, POT.burner) <= potRules.snapPx;
}

function stirArc(grip, point) {
    const radius = Math.hypot(point.x, point.y);
    const lastRadius = Math.hypot(grip.last.x, grip.last.y);
    if (Math.min(radius, lastRadius) < potRules.stirRadiusMin || Math.max(radius, lastRadius) > 1) return null;
    const cross = grip.last.x * point.y - grip.last.y * point.x;
    const dot = grip.last.x * point.x + grip.last.y * point.y;
    const angle = Math.atan2(cross, dot) * 180 / Math.PI;
    return Math.abs(angle) <= potRules.stirMaxArcDeg ? angle : null;
}

function dragPot(grip, point) {
    const base = grip.base ?? POT.burner;
    return { ...grip, position: { x: base.x + point.x - grip.start.x, y: base.y + point.y - grip.start.y } };
}

export function potMove(grip, point) {
    if (grip.mode === 'drag') return [dragPot(grip, point), {}];
    if (grip.mode === 'skim') {
        if (point.x === grip.point.x && point.y === grip.point.y) return [grip, {}];
        return [{ ...grip, point }, { skimStroke: [grip.point, point] }];
    }
    const relative = stirPoint(point, grip.stirPan ? WIDE_STIR_PAN : POT);
    const outside = grip.stirPan ? !insidePot(point, POT.burner, grip.body ?? WIDE_STIR_PAN, STIR_PAN_MARGIN_PX)
        : Math.hypot(relative.x, relative.y) > potRules.stirExitRadius;
    if (outside && distance(grip.start, point) >= potRules.stirExitTravelPx) {
        return [dragPot({ mode: 'drag', phase: 'frying', start: grip.start }, point), {}];
    }
    const last = grip.stirPan ? clampStir(relative) : relative;
    if (grip.stirPan) {
        const { radiusX, radiusY } = WIDE_STIR_PAN.surface;
        const travel = Math.hypot((last.x - grip.last.x) * radiusX, (last.y - grip.last.y) * radiusY);
        const sweep = grip.sweep + travel;
        const stir = sweep >= STIR_PAN_TRAVEL_PX;
        return [{ ...grip, last, sweep: stir ? 0 : sweep }, stir ? { stir: true } : {}];
    }
    const arc = stirArc(grip, last);
    const sweep = arc === null ? 0 : grip.sweep + arc;
    const stir = Math.abs(sweep) >= potRules.stirSweepDeg - 1e-6;
    return [{ ...grip, last, sweep: stir ? 0 : sweep }, stir ? { stir } : {}];
}

export function potUp(grip, point) {
    const [moved, input] = potMove(grip, point);
    if (moved.mode !== 'drag') return input;
    if (moved.phase === 'ready') return potOverBurner(moved.position) ? { lower: true } : {};
    return distance(moved.position, POT.burner) >= potRules.removePx ? { lift: true } : {};
}
