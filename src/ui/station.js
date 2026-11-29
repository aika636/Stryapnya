import { PAL } from './atlas.js?v=0.3.0';
import { drawPortion, portionFrame } from './portions.js?v=0.3.0';
import { drawMeter, drawCutMeter } from './scene.js?v=0.3.0';
import { cut } from '../core/verbs/cut.js?v=0.3.0';
import { BALANCE } from '../core/balance.js?v=0.3.0';

/** Обрезка и повтор родного кадра: пиксели еды всегда одного размера. */
function strip(ctx, atlas, frame, left, bottom, width, tileWidth) {
    left = Math.round(left); bottom = Math.round(bottom); width = Math.max(1, Math.round(width));
    ctx.save(); ctx.beginPath(); ctx.rect(left, bottom - 15, width, 16); ctx.clip();
    for (let x = left; x < left + width; x += tileWidth) {
        const visible = Math.min(tileWidth, left + width - x);
        atlas.draw(ctx, frame, x + Math.floor(visible / 2), bottom);
    }
    ctx.restore();
}

function drawCut(ctx, atlas, step, state, knife, viewTop, reduce) {
    const { p } = state, B = BALANCE.cut, knifeX = 94;
    const unit = Math.min(24, 66 / p.length), sample = p.target * unit;
    const raw = portionFrame({ id: step.inputs[0] });
    const frame = portionFrame({ id: step.output });
    ctx.save(); ctx.translate(90, 200); ctx.scale(2, 2);
    atlas.draw(ctx, 'station.board', 0, 0); ctx.restore();
    drawCutMeter(ctx, state, viewTop);
    // Полупрозрачный эталон над доской, на той же пиксельной сетке, что и куски.
    ctx.save(); ctx.globalAlpha = 0.5;
    strip(ctx, atlas, frame, 55, 132, sample, 24);
    ctx.restore();
    ctx.fillStyle = PAL.cream; ctx.fillRect(55, 135, Math.max(1, Math.round(sample)), 1);
    ctx.fillRect(55, 133, 1, 4); ctx.fillRect(55 + Math.round(sample) - 1, 133, 1, 4);
    const waiting = Math.max(0, B.entrySec - state.t) * p.speed * unit;
    const pending = state.feed - state.lastCut;
    const left = knifeX - pending * unit + waiting;
    if (p.length - state.lastCut > B.epsilon) strip(ctx, atlas, raw, left, 173, (p.length - state.lastCut) * unit, 16);
    let cursor = 20;
    for (const piece of state.pieces) {
        const width = Math.max(1, Math.round(piece.thickness * unit));
        ctx.save();
        if (piece.thickness < p.target / 2) ctx.globalAlpha = 0.45;
        strip(ctx, atlas, frame, cursor, 192, width, 24);
        ctx.restore(); cursor += width + 2;
    }
    // Метка рубки совмещается с линией ножа, когда проехала нужная толщина.
    if (p.mode === 'chunks' && state.hits < p.repeats) {
        const cue = Math.abs(pending / p.target - 1) <= B.cueTolerance;
        const mark = Math.round(knifeX + (p.target - pending) * unit);
        ctx.fillStyle = cue ? PAL.gold : PAL.cream;
        ctx.fillRect(mark, 151, 1, 6); ctx.fillRect(mark - 2, 151, 5, 1);
    }
    const depth = knife?.depth ?? 0;
    const bladeY = Math.round(173 - (1 - depth) * BALANCE.knifeGesture.travelPx);
    atlas.draw(ctx, depth > 0.85 ? 'knife.down' : 'knife.up', knifeX + 9, bladeY);
    const age = state.t - state.lastHit;
    if (age >= 0 && age < B.impactSec) atlas.draw(ctx, 'chop', knifeX, 176, reduce ? 0 : age);
}

export function drawStation(ctx, atlas, { zone, step, inputs = [], state, knife, recipe, time, viewTop, transition, reduce, final = false }) {
    atlas.draw(ctx, zone === 'heat' ? 'bg.stove' : `bg.${zone}`, 0, 0);
    const cutStep = transition?.step.verb === 'cut' ? transition.step : step?.verb === 'cut' ? step : null;
    if (cutStep) {
        drawCut(ctx, atlas, cutStep, state ?? transition?.state ?? cut.create(cutStep.params), knife, viewTop, reduce);
        return;
    }
    if (!step && !final && !transition) return;
    const vessel = step?.params?.vessel ?? (zone === 'serve' ? (step?.params?.layout === 'bowl' ? 'bowl' : 'plate')
        : step?.verb === 'mix' ? 'bowl' : 'board');
    if (zone === 'heat' && state?.phase === 'frying') atlas.draw(ctx, 'flame', 90, 199, time);
    atlas.draw(ctx, vessel === 'plate' ? 'plate' : `station.${vessel}`, 90, 190, time);
    if (vessel === 'pot' && state) {
        // Поверхность внутри верхнего обода, а не кубики на передней стенке кастрюли.
        const colors = { raw: PAL.sand, pale: PAL.tan, golden: PAL.gold, overdone: PAL.brown, burnt: PAL.dark, monolith: PAL.ink };
        ctx.fillStyle = colors[state.zone] ?? PAL.sand;
        ctx.fillRect(77, 151, 26, 10); ctx.fillRect(73, 153, 34, 6);
        const burnt = state.zone === 'burnt' || state.zone === 'monolith';
        for (const [x, y, color] of [[79, 154, PAL.orange], [93, 152, PAL.cream], [98, 156, PAL.teal], [87, 157, PAL.orange]]) {
            ctx.fillStyle = burnt ? PAL.ink : color; ctx.fillRect(x, y, 3, 2);
        }
        if (state.phase === 'frying') atlas.draw(ctx, burnt ? 'smoke' : 'steam', 90, 148, time);
        drawMeter(ctx, state, viewTop);
        return;
    }
    let portions = inputs;
    if (transition) portions = [transition.portion ?? { id: transition.step.output }];
    if (final) portions = recipe.components.map(c => ({ id: c.result, ...inputs.find(p => p.id === c.result) }));
    portions.forEach((portion, i) => {
        const shown = state && state.zone !== 'raw' ? { id: step.output, outcome: state.zone } : portion;
        const bounce = transition && !reduce ? Math.sin(transition.age / 0.4 * Math.PI) * 10 : 0;
        drawPortion(ctx, atlas, shown, (vessel === 'pan' ? 81 : 90) + (i - (portions.length - 1) / 2) * 28, 176 - bounce, recipe, time);
    });
    if (state) drawMeter(ctx, state, viewTop);
}
