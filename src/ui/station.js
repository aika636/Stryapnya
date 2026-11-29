import { PAL } from './atlas.js?v=0.10.0';
import { drawPortion } from './portions.js?v=0.10.0';
import { drawMeter } from './scene.js?v=0.10.0';
import { cut, cutPieces, cutGuides } from '../core/verbs/cut.js?v=0.10.0';
import { CUT_BOARD } from '../data/cut-plans.js?v=0.10.0';
import { BALANCE } from '../core/balance.js?v=0.10.0';
import { drawPan } from './pan-scene.js?v=0.10.0';
import { drawBowl } from './bowl-scene.js?v=0.10.0';
import { mix } from '../core/verbs/mix.js?v=0.10.0';
import { drawAssembly } from './plate-scene.js?v=0.10.0';
import { POT, potPosition } from '../core/gesture.js?v=0.10.0';
import { drawPot } from './pot-scene.js?v=0.10.0';

const CUT_BOARD_TOP = 121;
const CUT_COUNTER_GAP_PX = 14;
export const CUT_COUNTER_Y = CUT_BOARD_TOP - CUT_COUNTER_GAP_PX;

function drawBoard(ctx) {
    ctx.fillStyle = PAL.ink; ctx.fillRect(24, CUT_BOARD_TOP, 132, 91);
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

export function drawStation(ctx, atlas, { zone, step, inputs = [], state, knife, potGrip, panSlide, whisk, plateControls, recipe, time, viewTop, transition, reduce }) {
    const ingredients = transition?.portion?.ingredients ?? inputs.flatMap(portion => portion.ingredients ?? []);
    const composition = recipe?.showComposition ? ingredients : undefined;
    atlas.draw(ctx, zone === 'heat' ? 'bg.stove' : `bg.${zone}`, 0, 0);
    if (step?.verb === 'assemble' && state) {
        drawAssembly(ctx, atlas, state, inputs, recipe, plateControls);
        return;
    }
    if (transition?.step.verb === 'turn' || step?.verb === 'turn' && state) {
        drawPan(ctx, atlas, transition?.state ?? state, panSlide, transition, time, reduce, composition);
        return;
    }
    if (transition?.step.verb === 'mix' || step?.verb === 'mix') {
        drawBowl(ctx, atlas, transition?.state ?? state ?? mix.create(step.params), whisk, transition, reduce, composition);
        return;
    }
    const cutStep = transition?.step.verb === 'cut' ? transition.step : step?.verb === 'cut' ? step : null;
    if (cutStep) {
        drawCut(ctx, atlas, cutStep, state ?? transition?.state ?? cut.create(cutStep.params), knife, transition, reduce);
        return;
    }
    if (!step && !transition) return;
    if ((transition?.step ?? step).params?.vessel === 'pot' && (transition || state)) {
        const soup = transition?.state ?? state;
        const position = transition ? transition.potPosition ?? POT.rest : potPosition(potGrip, soup.phase);
        drawPot(ctx, atlas, soup, position, time, reduce, (transition?.step ?? step).output, composition);
        drawMeter(ctx, soup, viewTop);
        return;
    }
    atlas.draw(ctx, 'station.board', 90, 190, time);
    let portions = inputs;
    if (transition) portions = [transition.portion ?? { id: transition.step.output }];
    portions.forEach((portion, i) => {
        const shown = state && state.zone !== 'raw' ? { id: step.output, outcome: state.zone } : portion;
        const bounce = transition && !reduce ? Math.sin(transition.age / 0.4 * Math.PI) * 10 : 0;
        drawPortion(ctx, atlas, shown, 90 + (i - (portions.length - 1) / 2) * 28, 176 - bounce, recipe, time);
    });
    if (state) drawMeter(ctx, state, viewTop);
}
