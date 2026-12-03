import { BALANCE } from '../core/balance.js?v=0.10.0';
import { panHasSparks, panSideResult, panWarning } from '../core/verbs/turn.js?v=0.10.0';
import { DISH_OUTCOMES } from '../data/dish-outcomes.js?v=0.10.0';
import { drawGarnishes } from './portions.js?v=0.10.0';
import { PAL } from './atlas.js?v=0.10.0';

export const PAN = {
    x: 90, y: 168, hitWidth: 100, hitHeight: 48,
    panX: 102, panY: 188, flameY: 193, foodY: 176,
    holdLiftPx: 9, slideX: 34, slideY: 24,
};

const FLIGHT_HEIGHT_PX = 43;
const BITE_HEIGHT_PX = 61;
const BITE_TRAVEL_PX = 32;
const REMOVE_ANIMATION_SEC = 0.35;
const TOP_RAW_FRACTION = 0.2;
const EMBERS = [[-21, 20], [7, 28], [23, 18], [-5, 35]];
const STILL_SPARK_PROGRESS = 0.45;

export function hitsPan(point) {
    return Math.abs(point.x - PAN.panX) <= PAN.hitWidth / 2 && Math.abs(point.y - PAN.y) <= PAN.hitHeight / 2;
}

function slideOffset(slide) {
    return {
        x: Math.max(-PAN.slideX, Math.min(PAN.slideX, slide?.x ?? 0)),
        y: Math.min(PAN.slideY, slide?.y ?? 0),
    };
}

function drawFlight(ctx, atlas, state, reduce, ingredients) {
    const progress = state.flight.age / BALANCE.turn.flightSec;
    const arc = 4 * progress * (1 - progress);
    const root = `turn.${state.product}`;
    const flipped = state.sides.at(-1).outcome;
    let frame = flipped;
    if (progress < 0.5) frame = state.sides.at(-2)?.outcome ?? 'raw';
    if (arc > 0.65) frame = arc > 0.92 ? 'edge.1' : 'edge.0';
    const y = PAN.foodY - (reduce ? 0 : arc * FLIGHT_HEIGHT_PX);
    atlas.draw(ctx, `${root}.${reduce ? flipped : frame}`, PAN.x, y);
    if (reduce || !frame.startsWith('edge')) {
        drawGarnishes(ctx, atlas, `${state.product}.fried`, ingredients, PAN.x, y - 8, 2);
    }
    if (state.flight.tossed && !reduce) {
        atlas.draw(ctx, `${root}.bite`, PAN.x + arc * BITE_TRAVEL_PX, PAN.foodY - arc * BITE_HEIGHT_PX);
    }
}

function drawCurl(ctx, x, y) {
    ctx.fillStyle = PAL.ink;
    ctx.fillRect(x - 2, y + 1, 7, 3);
    ctx.fillRect(x + 4, y - 2, 3, 4);
    ctx.fillStyle = PAL.choc;
    ctx.fillRect(x - 1, y + 1, 6, 2);
    ctx.fillRect(x + 4, y - 1, 2, 2);
}

function drawSparks(ctx, atlas, state, x, y, reduce) {
    const progress = reduce ? STILL_SPARK_PROGRESS : state.sparkAge / BALANCE.turn.sparkSec;
    for (const [spread, height] of EMBERS) {
        const sparkX = x + spread * (0.4 + progress);
        const sparkY = y - height * (0.35 + progress);
        atlas.draw(ctx, 'spark', sparkX, sparkY, reduce ? 0 : state.sparkAge + height / 100);
    }
}

export function drawPan(ctx, atlas, state, slide, transition, time, reduce, ingredients) {
    const done = state.phase === 'done';
    const ready = state.phase === 'ready';
    const lifted = state.held || !!state.flight;
    const progress = Math.min(1, (transition?.age ?? 0) / REMOVE_ANIMATION_SEC);
    const offset = slideOffset(done ? transition?.slide ?? { y: PAN.slideY } : ready ? null : slide);
    const fraction = done && !reduce && !transition?.slide ? progress : 1;
    const dx = offset.x * fraction;
    const dy = offset.y * fraction - (lifted ? PAN.holdLiftPx : 0);
    const foodX = Math.round(PAN.x + dx);
    const foodY = Math.round(PAN.foodY + dy);

    if (!done && !ready) atlas.draw(ctx, 'flame', PAN.x, PAN.flameY, reduce ? 0 : time);
    atlas.draw(ctx, lifted ? 'turn.pan.tilt' : 'turn.pan', PAN.panX + dx, PAN.panY + dy);
    if (ready) {
        const frame = state.product === 'dragon_egg' ? 'big.dragon_egg' : 'big.egg';
        atlas.draw(ctx, frame, foodX, foodY);
        return;
    }
    if (state.flight) {
        drawFlight(ctx, atlas, state, reduce, ingredients);
        return;
    }
    const lower = panSideResult(state).outcome;
    const upper = state.sides.at(-1)?.outcome ?? 'raw';
    let outcome = done ? state.result.outcome : state.held ? lower : upper;
    const showTop = DISH_OUTCOMES.pan[state.product];
    if (showTop && !done) {
        const raw = state.elapsed < state.windows[state.side].start * TOP_RAW_FRACTION;
        outcome = raw ? 'raw' : lower;
    }
    if (!reduce && !done && state.product === 'dragon_egg' && state.elapsed < BALANCE.turn.shellFlashSec) outcome = 'crack';
    if (!done && lower === 'burnt') outcome = 'burnt';
    if (done && outcome === 'burnt' && state.product === 'meat') outcome = 'puck';
    atlas.draw(ctx, `turn.${state.product}.${outcome}`, foodX, foodY);
    if (outcome !== 'burnt') drawGarnishes(ctx, atlas, `${state.product}.fried`, ingredients, foodX, foodY - 8, 2);
    if (panHasSparks(state) && !done) drawSparks(ctx, atlas, state, foodX, foodY - 9, reduce);
    if (outcome !== 'burnt' && outcome !== 'puck' && !done && panWarning(state)) {
        drawCurl(ctx, foodX + 19, foodY - 9);
    }
    if ((!done && panWarning(state)) || state.result?.outcome === 'burnt') {
        ctx.save();
        ctx.globalAlpha = lower === 'burnt' ? 1 : 0.65;
        atlas.draw(ctx, 'smoke', foodX + 23, foodY - 13, reduce ? 0 : time);
        ctx.restore();
    }
}
