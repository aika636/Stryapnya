import { BALANCE } from '../core/balance.js?v=0.12.1';
import { thirteenHeatPortion } from '../data/party-thirteen-art.js?v=0.12.1';

const BODY = { x: 53, y: 185, scale: .82 };
const BOARD = { x: 133, y: 209, scaleX: .64, scaleY: .55 };
const SLOT_Y = BODY.y - 56 * BODY.scale;
const LEVER_X = BODY.x + 36 * BODY.scale;
const LEVER_Y = BODY.y - 37 * BODY.scale;
const LEVER_TRAVEL = 10;
const LOWER_SECONDS = .37;
const POP_SECONDS = .53;
const BREAD_SCALE = .70;
const TOASTED_SCALE = { x: 110 / 164, y: 75 / 112 };
const BREAD_INSERTION_PX = 46;
const POP_HEIGHT_PX = 42;
const TAP_TRAVEL_PX = 5;

export function toasterHint(state) {
    if (state.phase === 'ready') return 'Опусти ломоть в слот';
    if (state.zone === 'golden') return 'Корочка готова · подними рычаг';
    if (state.zone === 'overdone' || state.zone === 'burnt') return 'Доставай, пока корочка не сгорела';
    return 'Дождись золотой корочки';
}

export function hitsToaster(point) {
    return Math.abs(point.x - BODY.x) <= 48 && point.y >= SLOT_Y - 36 && point.y <= BODY.y;
}

export function toasterIntent(start, end, phase) {
    const vertical = end.y - start.y;
    const travel = phase === 'ready' ? vertical : -vertical;
    const tap = Math.abs(vertical) + Math.abs(end.x - start.x) <= TAP_TRAVEL_PX;
    if (!tap && travel < BALANCE.oven.trayTravelPx) return null;
    return phase === 'ready' ? { lower: true } : { lift: true };
}

function drawLever(ctx, travel) {
    const y = LEVER_Y + LEVER_TRAVEL * travel;
    ctx.fillStyle = '#5b3e2d';
    ctx.fillRect(LEVER_X - 3, y, 10, 4);
    ctx.fillStyle = '#b78c60';
    ctx.fillRect(LEVER_X - 2, y, 8, 1.5);
}

export function drawToaster(ctx, atlas, step, state, grip, reduce, age = 0) {
    const result = state.phase === 'done';
    const held = state.phase === 'ready' && grip;
    let lowering = 0;
    if (held) lowering = Math.max(0, Math.min(1, (grip.last.y - grip.start.y) / LEVER_TRAVEL));
    else if (state.phase !== 'ready') lowering = reduce ? 1 : Math.min(1, state.t / LOWER_SECONDS);
    const pop = result ? (reduce ? 1 : Math.min(1, age / POP_SECONDS)) : 0;
    ctx.save();
    ctx.translate(BOARD.x, BOARD.y);
    ctx.fillStyle = '#5c351d55';
    ctx.beginPath();
    ctx.ellipse(0, -2, 33, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.scale(BOARD.scaleX, BOARD.scaleY);
    atlas.draw(ctx, 'serve.bread_board', 0, 0);
    ctx.restore();

    ctx.save();
    ctx.translate(BODY.x, BODY.y);
    ctx.scale(BODY.scale, BODY.scale);
    atlas.draw(ctx, 'thirteen.toast.toaster', 0, 0);
    ctx.restore();
    drawLever(ctx, lowering * (1 - pop));

    ctx.save();
    const travel = Math.max(0, (pop - .4) / .6);
    if (!travel) {
        ctx.beginPath();
        ctx.rect(BODY.x - 39, SLOT_Y - 62, 78, 62);
        ctx.clip();
    }
    const rise = Math.min(1, pop / .4);
    const x = BODY.x + (BOARD.x - BODY.x) * travel;
    const y = result
        ? SLOT_Y + BREAD_INSERTION_PX * (1 - rise)
            + (BOARD.y - 7 - SLOT_Y) * travel - POP_HEIGHT_PX * Math.sin(pop * Math.PI)
        : SLOT_Y + lowering * BREAD_INSERTION_PX;
    ctx.translate(x, y);
    ctx.rotate(result ? -.15 * Math.sin(pop * Math.PI) : 0);
    ctx.scale(BREAD_SCALE, BREAD_SCALE);
    const frame = thirteenHeatPortion(step.output, result ? state.zone : 'raw');
    if (frame !== 'thirteen.toast.bread') ctx.scale(TOASTED_SCALE.x, TOASTED_SCALE.y);
    atlas.draw(ctx, frame, 0, 0);
    ctx.restore();
}
