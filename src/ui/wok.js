import { BALANCE } from '../core/balance.js?v=0.11.0';
import { panSideResult, panWarning } from '../core/verbs/turn.js?v=0.11.0';

const PAN = { width: 88, height: 38, depth: 31, rimX: 48, rimY: 20 };
const BOWL = { width: 118, height: 51, depth: 7, rimX: 65, rimY: 19 };
const TOSS = { rise: 44, travel: 12, tilt: 0.25, strongRise: 54 };
const SOY = { x: 79, bottom: 205, landing: 166, rippleRadius: 4, markX: 168 };
const CARRY = { scale: 0.48, bottom: 13 };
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

export function drawWok(ctx, atlas, state, x, bottom, time, reduce) {
    const stage = wokStage(state);
    const flight = state.flight && !reduce ? state.flight.age / BALANCE.turn.flightSec : 0;
    atlas.draw(ctx, 'wok.pan', x, bottom);
    drawNoodles(ctx, atlas, stage, PAN, x, bottom - PAN.depth, 0, flight, state.flight?.tossed);
    if (stage === 'burnt' || !state.result && panWarning(state)) {
        atlas.draw(ctx, 'smoke', x, bottom - PAN.depth - SMOKE_RISE, reduce ? 0 : time);
    }
}

export function drawSoyDose(ctx, atlas, state) {
    const { x, bottom, landing, rippleRadius } = SOY;
    atlas.draw(ctx, 'wok.pan', x, bottom);
    drawNoodles(ctx, atlas, state.heat ?? 'golden', PAN, x, bottom - PAN.depth, state.amount);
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
    if (!portion) return;
    const { stage, amount } = servedWok(portion);
    drawNoodles(ctx, atlas, stage, BOWL, x, y - BOWL.depth, amount);
}

export function drawWokSource(ctx, atlas, portion, { x, y }) {
    const { stage, amount } = servedWok(portion);
    ctx.save();
    ctx.translate(x, y + CARRY.bottom);
    ctx.scale(CARRY.scale, CARRY.scale);
    atlas.draw(ctx, 'wok.pan', 0, 0);
    drawNoodles(ctx, atlas, stage, PAN, 0, -PAN.depth, amount);
    ctx.restore();
}
