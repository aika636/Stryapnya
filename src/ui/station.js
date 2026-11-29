import { PAL } from './atlas.js?v=0.4.0';
import { drawPortion } from './portions.js?v=0.4.0';
import { drawMeter } from './scene.js?v=0.4.0';
import { cut, cutPieces, cutGuides } from '../core/verbs/cut.js?v=0.4.0';
import { CUT_BOARD } from '../data/cut-plans.js?v=0.4.0';
import { BALANCE } from '../core/balance.js?v=0.4.0';
import { drawPan } from './pan-scene.js?v=0.4.0';
import { drawBowl } from './bowl-scene.js?v=0.4.0';
import { mix } from '../core/verbs/mix.js?v=0.4.0';

function drawBoard(ctx) {
    ctx.fillStyle = PAL.ink; ctx.fillRect(24, 121, 132, 91);
    ctx.fillStyle = PAL.brown; ctx.fillRect(25, 122, 130, 89);
    ctx.fillStyle = PAL.brown; ctx.fillRect(26, 122, 128, 86);
    ctx.fillStyle = PAL.cream; ctx.fillRect(28, 123, 124, 1);
    ctx.fillStyle = PAL.choc;
    for (const y of [130, 153, 177, 202]) { ctx.fillRect(29, y, 10, 1); ctx.fillRect(143, y + 2, 8, 1); }
}

function drawCut(ctx, atlas, step, state, knife, transition, reduce) {
    drawBoard(ctx);
    const { x, y, w } = CUT_BOARD, product = state.p.products[state.productIndex].product;
    const age = transition?.age ?? 0;
    const frame = `big.${product}`, pieces = cutPieces(state, !reduce, age);
    const holdEnd = BALANCE.cut.splitSec + 0.6, gatherEnd = holdEnd + 0.35;
    const gather = state.phase === 'done' ? Math.min(1, Math.max(0, age - holdEnd) / (gatherEnd - holdEnd)) : 0;
    const packed = state.phase === 'done' && age >= gatherEnd;
    if (!packed) for (const piece of pieces) {
        const move = reduce ? 0 : gather;
        const px = Math.round(x + piece.x + piece.dx + (90 - x - piece.x - piece.dx - piece.w / 2) * move);
        const py = Math.round(y + piece.y + piece.dy + (166 - y - piece.y - piece.dy - piece.h / 2) * move);
        atlas.drawRegion(ctx, frame, piece, px, py);
    }
    if (packed) {
        const fly = reduce ? 0 : Math.min(1, Math.max(0, age - gatherEnd - 0.15) / 0.8);
        drawPortion(ctx, atlas, { id: step.output }, 90, 174 + Math.round(42 * fly));
    }
    if (state.phase !== 'done') {
        for (const line of cutGuides(state)) {
            for (let pos = line.start; pos < line.end; pos += 6) {
                const n = Math.min(3, line.end - pos), vertical = line.axis === 'x';
                ctx.fillStyle = PAL.ink;
                ctx.fillRect(vertical ? line.at - 1 : pos, vertical ? pos : line.at - 1, vertical ? 3 : n, vertical ? n : 3);
                ctx.fillStyle = PAL.cream;
                ctx.fillRect(vertical ? line.at : pos, vertical ? pos : line.at, vertical ? 1 : n, vertical ? n : 1);
            }
        }
        const k = knife ?? { x: x + w / 2, y: y - 8, angle: 0 };
        ctx.save(); ctx.translate(Math.round(k.x), Math.round(k.y)); ctx.rotate(k.angle);
        // Лезвие исходного кадра горизонтально; его режущая кромка лежит на пальце.
        atlas.draw(ctx, k.grabbed ? 'knife.down' : 'knife.up', 9, 0);
        ctx.restore();
    }
    const impact = state.lastImpact, impactAge = impact ? state.t - impact.at + age : Infinity;
    if (impactAge < BALANCE.cut.impactSec) {
        if (impact.type === 'cut') atlas.draw(ctx, 'chop', impact.x, impact.y, reduce ? 0 : impactAge);
        else { ctx.fillStyle = PAL.cream; ctx.fillRect(Math.round(impact.x) - 2, Math.round(impact.y), 5, 1); }
    }
}

export function drawStation(ctx, atlas, { zone, step, inputs = [], state, knife, panSlide, whisk, recipe, time, viewTop, transition, reduce, final = false }) {
    atlas.draw(ctx, zone === 'heat' ? 'bg.stove' : `bg.${zone}`, 0, 0);
    if (transition?.step.verb === 'turn' || step?.verb === 'turn' && state) {
        drawPan(ctx, atlas, transition?.state ?? state, panSlide, transition, time, reduce);
        return;
    }
    if (transition?.step.verb === 'mix' || step?.verb === 'mix') {
        drawBowl(ctx, atlas, transition?.state ?? state ?? mix.create(step.params), whisk, transition, reduce);
        return;
    }
    const cutStep = transition?.step.verb === 'cut' ? transition.step : step?.verb === 'cut' ? step : null;
    if (cutStep) {
        drawCut(ctx, atlas, cutStep, state ?? transition?.state ?? cut.create(cutStep.params), knife, transition, reduce);
        return;
    }
    if (!step && !final && !transition) return;
    const vessel = step?.params?.vessel ?? (zone === 'serve' ? (step?.params?.layout === 'bowl' ? 'bowl' : 'plate') : 'board');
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
