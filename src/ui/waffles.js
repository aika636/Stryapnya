import { BALANCE } from '../core/balance.js?v=0.11.0';

const BASE = { x: 27, y: 132, w: 134, h: 73 };
const HINGE_Y = 137;
const OPEN = { x: 32.5, w: 123, h: 76 };
const CLOSED = { x: 26, w: 136, h: 53 };
const LID_SEC = 0.38;
const GRID = { left: 67, right: 121, y: 155, width: 58, height: 39 };
const SPILL = { x: 48, y: 168, w: 87, h: 21 };
const PLATE_FILL = 0.5;
const POUR_SHIFT = 0.08;
const VENTS = [45, 99, 142];
const STEAM_DELAY_SEC = 0.19;

export function waffleHint(state) {
    if (state.phase === 'ready') return 'Опусти крышку вафельницы';
    if (state.zone === 'golden') return 'Вафли готовы · открой крышку';
    if (state.zone === 'overdone' || state.zone === 'burnt') return 'Скорее открывай, вафли горят';
    return 'Открой крышку на золотистой отметке';
}

export function hitsIron(point, phase) {
    const top = phase === 'ready' ? HINGE_Y - OPEN.h : BASE.y;
    return point.x >= BASE.x && point.x <= BASE.x + BASE.w && point.y >= top && point.y <= BASE.y + BASE.h;
}

function drawLid(ctx, atlas, closure) {
    // Поворот вокруг задней петли. При прохождении ребра видна внешняя сторона.
    const facing = Math.cos(closure * Math.PI);
    const open = facing > 0;
    const lid = open ? OPEN : CLOSED;
    const height = Math.max(6, lid.h * Math.abs(facing));
    const y = open ? HINGE_Y - height + 2 : HINGE_Y + 10 * facing;
    atlas.drawFrameBox(ctx, open ? 'iron.open' : 'iron.closed', { x: lid.x, y, w: lid.w, h: height });
}

function drawBatter(ctx, atlas, x, fill) {
    if (fill <= 0) return;
    const spread = Math.sqrt(Math.min(1, fill));
    const w = GRID.width * spread;
    const h = GRID.height * spread;
    const frame = fill < 0.7 ? 'iron.pool' : 'iron.batter';
    atlas.drawFrameBox(ctx, frame, { x: x - w / 2, y: GRID.y - h / 2, w, h });
}

function drawSpill(ctx, atlas, amount) {
    if (amount < BALANCE.dose.overFrom) return;
    const excess = (amount - BALANCE.dose.overFrom) / (BALANCE.dose.capacity - BALANCE.dose.overFrom);
    atlas.drawFrameBox(ctx, 'iron.spill', { ...SPILL, h: SPILL.h * (0.5 + 0.5 * excess) });
}

function fillGrids(ctx, atlas, amount) {
    const shift = Math.min(1, Math.max(0, (amount - PLATE_FILL) / POUR_SHIFT));
    const x = GRID.left + shift * (GRID.right - GRID.left);
    drawBatter(ctx, atlas, GRID.left, amount / PLATE_FILL);
    drawBatter(ctx, atlas, x, (amount - PLATE_FILL) / PLATE_FILL);
    return { x, y: GRID.y, rippleRadius: 4 };
}

export function drawFilledIron(ctx, atlas, amount) {
    atlas.drawFrameBox(ctx, 'iron.base', BASE);
    drawLid(ctx, atlas, 0);
    const landing = fillGrids(ctx, atlas, amount);
    drawSpill(ctx, atlas, amount);
    return landing;
}

export function drawWaffleIron(ctx, atlas, state, time, reduce, resultAge = LID_SEC) {
    const done = state.phase === 'done';
    const elapsed = done ? resultAge : state.t;
    const progress = reduce ? 1 : Math.min(1, elapsed / LID_SEC);
    const closure = done ? 1 - progress : progress;
    if (state.phase === 'ready') {
        drawFilledIron(ctx, atlas, state.batterAmount);
        return;
    }
    atlas.drawFrameBox(ctx, 'iron.base', BASE);
    if (done) {
        const frame = state.overflow && state.zone === 'golden' ? 'overflow' : state.zone;
        atlas.drawFrameBox(ctx, `waffles.${frame}`, { x: 34, y: 128, w: 120, h: 52 });
    } else if (closure < 1) {
        fillGrids(ctx, atlas, state.batterAmount);
    }
    drawLid(ctx, atlas, closure);
    drawSpill(ctx, atlas, state.batterAmount);
    if (done || state.zone === 'raw') return;
    const vapor = state.zone === 'burnt' ? 'smoke' : 'steam';
    for (const [index, x] of VENTS.entries()) {
        atlas.draw(ctx, vapor, x, HINGE_Y, reduce ? 0 : time + index * STEAM_DELAY_SEC);
    }
}
