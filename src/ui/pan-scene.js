import { BALANCE } from '../core/balance.js?v=0.11.0';
import { panBatterThickness, pancakeBubbles, panHasSparks, panSideResult, panWarning } from '../core/verbs/turn.js?v=0.11.0';
import { DISH_OUTCOMES } from '../data/dish-outcomes.js?v=0.11.0';
import { drawGarnishes, friedEggToppedFrame } from './portions.js?v=0.11.0';
import { depthFrame, PAL } from './atlas.js?v=0.11.0';
import { snapToScenePixel } from './scene-canvas.js?v=0.11.0';
import { drawLiquidStream, drawPourImpact } from './pour-effects.js?v=0.11.0';

export const PAN = {
    x: 90, y: 168, hitWidth: 100, hitHeight: 48,
    panX: 102, panY: 188, flameY: 193, foodY: 176,
    holdLiftPx: 9, slideX: 34, slideY: 24,
};

const PANCAKE_SIZE = { thin: 0.78, thick: 1.14 };
const FOLLOW_RATE = 24;
const FLIGHT_HEIGHT_PX = 46;
const FLIGHT_TRAVEL_PX = 18;
const FLIGHT_PIVOT_PX = 11;
const LAND_AT = 0.73;
const SQUASH_FRACTION = 0.45;
const SQUASH_HEIGHT = 0.24;
const SQUASH_WIDTH = 0.06;
const BOUNCE_HEIGHT_PX = 4;
const PAN_KICK_FRACTION = 0.38;
const PAN_KICK_PX = 12;
const EDGE_SCALE = 0.23;
const BITE_HEIGHT_PX = 61;
const BITE_TRAVEL_PX = 32;
const TOP_RAW_FRACTION = 0.2;
const SYRNIKI_FLIP_CENTER = { start: 0.3, end: 0.7 };
const EMBERS = [[-21, 20], [7, 28], [23, 18], [-5, 35]];
const STILL_SPARK_PROGRESS = 0.45;
const OIL_SPOTS = [
    [-30, -10], [28, -10], [15, 0], [-24, -2], [4, -23], [31, -15],
    [-26, -18], [-12, 0], [25, -5], [-11, -23], [18, -21], [1, 1],
];
const LANDING_SPRAY = [[-23, -10, -64, 119], [21, -6, 62, 94], [-22, -4, -42, 75], [26, -13, 35, 122]];
const LANDING_STEAM = [[-22, -14, -29], [24, -12, 24], [17, -19, 17]];
const RESTING_SLIDE = { y: PAN.slideY };
const EGG_POUR_SEC = 0.62;
const EGG_POUR_STAGES = 4;
const EGG_CARTON_LIFT_PX = 25;
const EGG_POUR = { bowlX: -22, bowlY: -41, nozzleX: -5, nozzleY: -33, surfaceY: -18, bend: 2 };
const EGG_STREAM_COLORS = { edge: '#AE7334', body: '#E4AA4C', light: '#FFE5A1' };

export function hitsPan(point) {
    return Math.abs(point.x - PAN.panX) <= PAN.hitWidth / 2 && Math.abs(point.y - PAN.y) <= PAN.hitHeight / 2;
}

export function createPanMotion() {
    return { x: 0, y: 0, lift: 0, time: 0, windows: null };
}

function follow(value, target, ease) {
    if (Math.abs(value - target) < 0.25) return target;
    return value + (target - value) * ease;
}

function advancePanMotion(motion, state, x, y, lift, time) {
    if (motion.windows !== state.windows) {
        motion.windows = state.windows;
        motion.x = x;
        motion.y = y;
        motion.lift = lift;
        motion.time = time;
        return;
    }
    const ease = 1 - Math.exp(-FOLLOW_RATE * (time - motion.time));
    motion.x = follow(motion.x, x, ease);
    motion.y = follow(motion.y, y, ease);
    motion.lift = follow(motion.lift, lift, ease);
    motion.time = time;
}

function drawOil(ctx, state, x, y) {
    const heat = Math.min(1, state.elapsed / state.windows[state.side].end);
    const count = 4 + Math.floor(heat * (OIL_SPOTS.length - 4));
    for (let index = 0; index < count; index++) {
        const [offsetX, offsetY] = OIL_SPOTS[index];
        const phase = (state.elapsed * (1.7 + heat * 1.3) + index * 0.618) % 1;
        if (phase > 0.48) continue;
        const left = snapToScenePixel(x + offsetX);
        const floor = snapToScenePixel(y + offsetY);
        if (phase < 0.24) {
            const size = phase < 0.12 ? 1 : 2;
            ctx.fillStyle = PAL.choc;
            ctx.fillRect(left - 1, floor, size + 2, size + 1);
            ctx.fillStyle = PAL.gold;
            ctx.fillRect(left, floor - 0.5, size, size);
        } else {
            const hop = (phase - 0.24) / 0.24;
            const top = snapToScenePixel(floor - (4 + 8 * heat) * 4 * hop * (1 - hop));
            ctx.fillStyle = PAL.yellow;
            ctx.fillRect(left + Math.sign(offsetX) * 2, top, 1, 1.5);
        }
    }
}

function drawLanding(ctx, x, y, progress) {
    const fall = progress * progress;
    ctx.globalAlpha = Math.sin(progress * Math.PI) * 0.85;
    for (const [offsetX, offsetY, speed] of LANDING_STEAM) {
        const left = snapToScenePixel(x + offsetX + speed * progress * 0.35);
        const top = snapToScenePixel(y + offsetY - progress * 13);
        const size = Math.round(2 + progress * 4);
        ctx.fillStyle = PAL.sand;
        ctx.fillRect(left - size, top, size * 2, size);
        ctx.fillStyle = PAL.cream;
        ctx.fillRect(left - size / 2, top - size / 2, size, size);
    }
    for (const [offsetX, offsetY, vx, vy] of LANDING_SPRAY) {
        const left = snapToScenePixel(x + offsetX + vx * progress * 0.23);
        const top = snapToScenePixel(y + offsetY - vy * progress * 0.25 + 23 * fall);
        ctx.fillStyle = PAL.orange;
        ctx.fillRect(left, top + 0.5, 2, 1.5);
        ctx.fillStyle = PAL.yellow;
        ctx.fillRect(left, top, 1.5, 1);
    }
    ctx.globalAlpha = 1;
}

function drawPanFood(ctx, atlas, product, frame, outcome, ingredients, x, y) {
    const original = depthFrame(atlas, frame);
    if (product === 'fried_egg') {
        atlas.draw(ctx, friedEggToppedFrame(atlas, original, ingredients), x, y);
        return;
    }
    atlas.draw(ctx, original, x, y);
    if (outcome !== 'burnt') drawGarnishes(ctx, atlas, `${product}.fried`, ingredients, x, y - 8, 2);
}

function drawFlight(ctx, atlas, state, reduce, ingredients, x, y, floorY) {
    const root = `turn.${state.product}`;
    const flipped = state.sides.at(-1).outcome;
    if (reduce) {
        atlas.draw(ctx, depthFrame(atlas, `${root}.${flipped}`), x, floorY);
        drawGarnishes(ctx, atlas, `${state.product}.fried`, ingredients, x, floorY - 8, 2);
        return;
    }

    const progress = state.flight.age / BALANCE.turn.flightSec;
    const flight = Math.min(1, progress / LAND_AT);
    const arc = 4 * flight * (1 - flight);
    const landing = Math.max(0, (progress - LAND_AT) / (1 - LAND_AT));
    const squash = landing < SQUASH_FRACTION ? Math.sin(landing / SQUASH_FRACTION * Math.PI) : 0;
    const bounce = landing > SQUASH_FRACTION
        ? Math.sin((landing - SQUASH_FRACTION) / (1 - SQUASH_FRACTION) * Math.PI) : 0;
    const face = flight < 0.5 ? state.sides.at(-2)?.outcome ?? 'raw' : flipped;
    const scaleY = EDGE_SCALE + (1 - EDGE_SCALE) * Math.abs(Math.cos(flight * Math.PI)) - squash * SQUASH_HEIGHT;
    const centerX = snapToScenePixel(x + arc * FLIGHT_TRAVEL_PX * (flight - 0.75));
    const centerY = snapToScenePixel(y - arc * FLIGHT_HEIGHT_PX - bounce * BOUNCE_HEIGHT_PX);
    // В воздухе поворот идёт вокруг середины продукта, при ударе сжимается верх.
    const pivot = landing > 0 ? 0 : -FLIGHT_PIVOT_PX;
    const syrnikiFlip = state.product === 'syrniki' && flipped === 'golden'
        && flight >= SYRNIKI_FLIP_CENTER.start && flight <= SYRNIKI_FLIP_CENTER.end
        && atlas.has(`${root}.flip`);
    if (state.flight.tossed && landing === 0 && atlas.has(`${root}.bite`)) {
        atlas.draw(ctx, `${root}.bite`, x + arc * BITE_TRAVEL_PX, floorY - arc * BITE_HEIGHT_PX - FLIGHT_PIVOT_PX);
    }
    ctx.save();
    ctx.translate(centerX, centerY + pivot);
    ctx.scale(1 + squash * SQUASH_WIDTH, syrnikiFlip ? 1 : scaleY);
    const frame = syrnikiFlip ? `${root}.flip` : depthFrame(atlas, `${root}.${face}`);
    atlas.draw(ctx, frame, 0, -pivot);
    if (face !== 'burnt') drawGarnishes(ctx, atlas, `${state.product}.fried`, ingredients, 0, -pivot - 8, 2);
    ctx.restore();
    if (landing > 0) drawLanding(ctx, x, y, landing);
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

function drawEggPour(ctx, atlas, state, x, y) {
    const progress = state.elapsed / EGG_POUR_SEC;
    const stage = Math.min(EGG_POUR_STAGES - 1, Math.floor(progress * EGG_POUR_STAGES));
    atlas.draw(ctx, `depth.turn.egg.pour.${stage}`, x, y);
    atlas.draw(ctx, 'depth.turn.egg.jug', x + EGG_POUR.bowlX, y + EGG_POUR.bowlY);
    const from = { x: x + EGG_POUR.nozzleX, y: y + EGG_POUR.nozzleY };
    const surfaceY = y + EGG_POUR.surfaceY;
    const strength = 0.75 - 0.5 * progress;
    drawPourImpact(ctx, from.x + EGG_POUR.bend, surfaceY, strength, state.elapsed, EGG_STREAM_COLORS, 5);
    drawLiquidStream(ctx, from, surfaceY, EGG_POUR.bend, strength, state.elapsed, EGG_STREAM_COLORS);
}

export function drawPan(ctx, atlas, state, slide, transition, time, reduce, ingredients, motion) {
    const done = state.phase === 'done';
    const ready = state.phase === 'ready';
    const target = done ? transition?.slide ?? RESTING_SLIDE : ready ? null : slide;
    const targetX = Math.max(-PAN.slideX, Math.min(PAN.slideX, target?.x ?? 0));
    const targetY = Math.min(PAN.slideY, target?.y ?? 0);
    const targetLift = state.held ? PAN.holdLiftPx : 0;
    if (motion && !reduce) advancePanMotion(motion, state, targetX, targetY, targetLift, time);
    const dx = snapToScenePixel(motion?.x ?? targetX);
    const dy = snapToScenePixel(motion?.y ?? targetY);
    const lift = snapToScenePixel(motion?.lift ?? targetLift);
    const kickPhase = state.flight && !reduce
        ? Math.min(1, state.flight.age / (BALANCE.turn.flightSec * PAN_KICK_FRACTION)) : 1;
    const kick = snapToScenePixel(Math.sin(kickPhase * Math.PI) * PAN_KICK_PX);
    const foodX = PAN.x + dx;
    const foodY = PAN.foodY + dy - lift;

    if (!done && !ready) atlas.draw(ctx, 'flame', PAN.x, PAN.flameY, reduce ? 0 : time);
    const tilt = state.held || kickPhase < 1;
    atlas.draw(ctx, tilt ? 'turn.pan.tilt' : 'turn.pan', PAN.panX + dx, PAN.panY + dy - Math.max(lift, kick));
    if (ready) {
        const dragon = state.product === 'dragon_egg';
        const frame = dragon ? 'big.dragon_egg' : 'big.egg';
        const cartonVisible = !dragon && atlas.hasSources?.(['egg-and-cuts']);
        atlas.draw(ctx, frame, foodX, cartonVisible ? foodY - EGG_CARTON_LIFT_PX : foodY);
        return;
    }
    if (state.flight) {
        drawFlight(ctx, atlas, state, reduce, ingredients, foodX, foodY, PAN.foodY + dy);
        return;
    }
    if (state.product === 'egg' && state.side === 0 && !done && !reduce && !tilt
        && state.elapsed < EGG_POUR_SEC && depthFrame(atlas, 'turn.egg.jug') !== 'turn.egg.jug') {
        drawEggPour(ctx, atlas, state, PAN.panX + dx, PAN.panY + dy);
        return;
    }

    const lower = panSideResult(state).outcome;
    const upper = state.sides.at(-1)?.outcome ?? 'raw';
    let outcome = done ? state.result.outcome : state.held ? lower : upper;
    const showTop = DISH_OUTCOMES.pan[state.product] && !['blini', 'syrniki', 'pancakes', 'bacon', 'caesar_chicken', 'caesar_shrimp'].includes(state.product);
    if (showTop && !done) {
        const raw = state.elapsed < state.windows[state.side].start * TOP_RAW_FRACTION;
        outcome = raw ? 'raw' : lower;
    }
    if (state.product === 'egg' && state.held && state.side === 0
        && state.elapsed < state.windows[0].start * TOP_RAW_FRACTION
        && depthFrame(atlas, 'turn.egg.raw') !== 'turn.egg.raw') outcome = 'raw';
    if (!reduce && !done && state.product === 'dragon_egg' && state.elapsed < BALANCE.turn.shellFlashSec) outcome = 'crack';
    if (!done && lower === 'burnt') outcome = 'burnt';
    if (done && outcome === 'burnt' && state.product === 'meat') outcome = 'puck';
    let frame = `turn.${state.product}.${outcome}`;
    const thickness = panBatterThickness(state);
    if (state.product === 'blini' && !done && thickness !== 'regular' && ['raw', 'golden'].includes(outcome)) {
        frame = `turn.blini.${thickness}.${outcome}`;
    }
    const pancakeSize = state.product === 'pancakes' ? PANCAKE_SIZE[thickness] ?? 1 : 1;
    if (!done && pancakeBubbles(state) && outcome !== 'burnt') frame = 'turn.pancakes.bubbles';
    const rawEgg = frame === 'turn.egg.raw' && depthFrame(atlas, frame) !== frame;
    if (rawEgg) {
        const pose = tilt ? 'tilt' : 'flat';
        atlas.draw(ctx, `depth.turn.egg.raw.${pose}`, PAN.panX + dx, PAN.panY + dy - lift);
        drawGarnishes(ctx, atlas, `${state.product}.fried`, ingredients, foodX, foodY - 8, 2);
    } else if (pancakeSize !== 1 && !done) {
        ctx.save();
        ctx.translate(foodX, foodY);
        ctx.scale(pancakeSize, pancakeSize);
        drawPanFood(ctx, atlas, state.product, frame, outcome, ingredients, 0, 0);
        ctx.restore();
    } else drawPanFood(ctx, atlas, state.product, frame, outcome, ingredients, foodX, foodY);
    if (['bacon', 'caesar_chicken', 'caesar_shrimp', 'croutons', 'fried_potatoes', 'cutlet'].includes(state.product)) {
        const rim = tilt ? 'turn.dinner_pan.front.tilt' : 'turn.dinner_pan.front';
        atlas.draw(ctx, rim, PAN.panX + dx, PAN.panY + dy - lift);
    }
    if (!reduce && !done && !state.held) drawOil(ctx, state, foodX, foodY);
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
