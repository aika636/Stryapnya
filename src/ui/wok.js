import { BALANCE } from '../core/balance.js?v=0.13.1';
import { panSideResult, panWarning } from '../core/verbs/turn.js?v=0.13.1';
import { clipVesselFood, vesselOpening, WOK_BOWL_OPENING, WOK_PAN_OPENING } from './dish-fit.js?v=0.13.1';

const PAN = { width: 101, height: 41, depth: 31, rimX: 48, rimY: 20 };
const BOWL = { width: 129, height: 44, depth: 4, rimX: 62, rimY: 17 };
const PAN_FRAME = { w: 132, h: 57, pivotX: 51, pivotY: 56 };
const BOWL_FRAME = { w: 134, h: 58, pivotX: 67, pivotY: 29 };
const TOSS = { rise: 44, travel: 12, tilt: 0.25, strongRise: 54 };
const SOY = { x: 79, bottom: 205, landing: 166, rippleRadius: 4, markX: 168 };
const CARRY = { scale: .83, bottom: 13 };
const SMOKE_RISE = 16;
const SAUCE_OPACITY = 0.75;
const SAUCE_PATHS = [
    [-16, 3, -10, -5, 5, 0, 14, -5],
    [-12, 9, -4, 4, 8, 8, 17, 0],
    [-17, -2, -10, -10, 4, -5, 10, -9],
];

function drawSauce(ctx, amount) {
    if (!amount) return;
    const spread = Math.sqrt(amount);
    ctx.scale(spread, spread);
    ctx.globalAlpha *= Math.min(SAUCE_OPACITY, amount);
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#501B12';
    ctx.lineWidth = 2 * spread;
    for (const [x, y, ...curve] of SAUCE_PATHS) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.bezierCurveTo(...curve);
        ctx.stroke();
    }
}

function drawNoodles(ctx, atlas, stage, vessel, x, y, amount, flight = 0, strong = false) {
    const { width, height, rimX, rimY } = vessel;
    ctx.save();
    // Отсекаем только переднюю стенку, оставляя место для подброса.
    ctx.beginPath();
    ctx.ellipse(x, y, rimX, rimY, 0, 0, Math.PI);
    ctx.lineTo(x - rimX - TOSS.travel, y - TOSS.strongRise - height);
    ctx.lineTo(x + rimX + TOSS.travel, y - TOSS.strongRise - height);
    ctx.clip();
    const rise = strong ? TOSS.strongRise : TOSS.rise;
    const arc = Math.sin(Math.PI * flight);
    const turn = Math.sin(Math.PI * 2 * flight);
    ctx.translate(x + TOSS.travel * turn, y - rise * arc);
    ctx.rotate(TOSS.tilt * turn);
    atlas.drawFrameBox(ctx, `turn.wok.${stage}`, { x: -width / 2, y: -height / 2, w: width, h: height });
    drawSauce(ctx, amount);
    ctx.restore();
}

function wokStage(state) {
    if (state.result) return state.result.outcome;
    const current = panSideResult(state).outcome;
    const previous = state.sides[0]?.outcome;
    if (previous === 'burnt' || current === 'burnt') return 'burnt';
    if (previous === 'overdone' || current === 'overdone') return 'overdone';
    return previous ?? current;
}

function drawRestingNoodles(ctx, atlas, stage, vessel, frame, profile, x, y, amount) {
    const opening = vesselOpening({ x: x - frame.pivotX, y: y - frame.pivotY, w: frame.w, h: frame.h }, profile);
    clipVesselFood(ctx, opening, () => drawNoodles(ctx, atlas, stage, vessel, opening.x, y - vessel.depth, amount));
}

export function drawWok(ctx, atlas, state, x, bottom, time, reduce) {
    const stage = wokStage(state);
    const flight = state.flight && !reduce ? state.flight.age / BALANCE.turn.flightSec : 0;
    atlas.draw(ctx, 'wok.pan', x, bottom);
    if (flight) drawNoodles(ctx, atlas, stage, PAN, x, bottom - PAN.depth, 0, flight, state.flight?.tossed);
    else drawRestingNoodles(ctx, atlas, stage, PAN, PAN_FRAME, WOK_PAN_OPENING, x, bottom, 0);
    const smoky = stage === 'burnt' || !state.result && panWarning(state);
    if (smoky || !flight && state.phase === 'frying' && atlas.hasSources?.(['heat-effects'])) {
        atlas.draw(ctx, smoky ? 'smoke' : 'steam', x, bottom - PAN.depth - SMOKE_RISE, reduce ? 0 : time);
    }
}

export function drawSoyDose(ctx, atlas, state) {
    const { x, bottom, landing, rippleRadius } = SOY;
    atlas.draw(ctx, 'wok.pan', x, bottom);
    drawRestingNoodles(ctx, atlas, state.heat ?? 'golden', PAN, PAN_FRAME, WOK_PAN_OPENING, x, bottom, state.amount);
    return { x, y: landing, rippleRadius, markX: SOY.markX };
}

function servedWok({ tags = [], outcome }) {
    const stage = ['burnt', 'overdone', 'pale'].find(key => tags.includes(key) || key === outcome) ?? 'golden';
    const extra = tags.includes('dose_soy_sauce_overflow') || tags.includes('dose_soy_sauce_high');
    const amount = extra ? BALANCE.dose.capacity : Number(!tags.includes('dose_soy_sauce_low'));
    return { stage, amount };
}

export function drawWokPlate(ctx, atlas, portion, { x, y }) {
    atlas.draw(ctx, 'wok.bowl', x, y);
    if (portion) {
        const { stage, amount } = servedWok(portion);
        drawRestingNoodles(ctx, atlas, stage, BOWL, BOWL_FRAME, WOK_BOWL_OPENING, x, y, amount);
    }
}

export function drawWokPortion(ctx, atlas, portion, { x, y }) {
    const { stage, amount } = servedWok(portion);
    drawNoodles(ctx, atlas, stage, BOWL, x, y - BOWL.depth, amount);
}

export function drawWokSource(ctx, atlas, portion, { x, y }) {
    const { stage, amount } = servedWok(portion);
    ctx.save();
    ctx.translate(x, y + CARRY.bottom);
    ctx.scale(CARRY.scale, CARRY.scale);
    atlas.draw(ctx, 'wok.pan', 0, 0);
    drawRestingNoodles(ctx, atlas, stage, PAN, PAN_FRAME, WOK_PAN_OPENING, 0, 0, amount);
    ctx.restore();
}
