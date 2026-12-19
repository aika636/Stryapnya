import { PAL } from './atlas.js?v=0.11.0';
import { drawPortion } from './portions.js?v=0.11.0';
import { drawMeter } from './scene.js?v=0.11.0';
import { cut, cutPieces, cutGuides, cutLines } from '../core/verbs/cut.js?v=0.11.0';
import { CUT_BOARD } from '../data/cut-plans.js?v=0.11.0';
import { BALANCE } from '../core/balance.js?v=0.11.0';
import { drawFondantLatteHeat, drawFondantLatteMix } from './fondant-latte-scene.js?v=0.11.0';
import { drawOven, drawShape } from './dough-scene.js?v=0.11.0';
import { drawWaffleIron } from './waffles.js?v=0.11.0';
import { drawDose } from './dose-scene.js?v=0.11.0';
import { drawPan } from './pan-scene.js?v=0.11.0';
import { drawBowl } from './bowl-scene.js?v=0.11.0';
import { mix } from '../core/verbs/mix.js?v=0.11.0';
import { drawAssembly } from './plate-scene.js?v=0.11.0';
import { POT, potPosition } from '../core/gesture.js?v=0.11.0';
import { drawPot } from './pot-scene.js?v=0.11.0';
import { CUT_CLASSES, CUT_VARIANTS, cutSpriteGeometry } from './cut-geometry.js?v=0.11.0';
import { CUT_ART_TIMING, resolveCutArt } from './cut-art-geometry.js?v=0.11.0';
import { drawCutArt } from './cut-art-scene.js?v=0.11.0';
import { drawCutKnife } from './cut-knife.js?v=0.11.0';
import { snapToScenePixel } from './scene-canvas.js?v=0.11.0';

const CUT_BOARD_TOP = 121;
const CUT_BOARD_LEFT = 24;
const GATHER_POINT = { x: 90, y: 166 };
const PACKED_Y = 174;
const FACE_WIDTH_PX = 12;
const FACE_HEIGHT_PX = 64;
const CUT_ART_BOARD_EXTENSION_PX = 20;
const CUT_ART_BOARD_DEPTH_PX = 6;
const TRANSFER_TRAVEL_PX = 42;
const COMPLETED_PORTION = { x: 49, y: 170 };
const COMPLETED_MEAT = { x: 28, y: 141, w: 55, h: 31 };
const COMPLETED_PEPPER = [
    { x: 29, y: 133, w: 42, h: 26 },
    { x: 35, y: 151, w: 39, h: 24 },
];
const COMPLETED_MUSHROOM = { x: 30, y: 145, w: 38, h: 25 };
const COMPLETED_TOMATO = [
    { slice: 0, x: 32, y: 142, w: 28, h: 18 },
    { slice: 1, x: 42, y: 145, w: 33, h: 23 },
    { slice: 1, x: 31, y: 153, w: 33, h: 23 },
    { slice: 2, x: 47, y: 160, w: 26, h: 20 },
];
const GUIDE_DASH_PX = 3;
const GUIDE_PERIOD_PX = 6;
const GUIDE_OUTLINE_PX = 3;
const GUIDE_STRIPE_PX = 1;
const LOAF_SCORE_BOX = { width: 15, height: 16 };
const LOAF_SCORE_TOP = [155, 151, 148];

function drawBoard(ctx, atlas, roomy) {
    const frame = roomy ? 'cut.board.wide' : 'cut.board';
    if (atlas.has?.(frame)) {
        atlas.draw(ctx, frame, CUT_BOARD_LEFT, CUT_BOARD_TOP);
        return;
    }
    const extension = roomy ? CUT_ART_BOARD_EXTENSION_PX : 0;
    const depth = roomy ? CUT_ART_BOARD_DEPTH_PX : 0;
    ctx.fillStyle = PAL.ink; ctx.fillRect(CUT_BOARD_LEFT, CUT_BOARD_TOP, 132 + extension, 91 + depth);
    ctx.fillStyle = PAL.brown; ctx.fillRect(25, 122, 130 + extension, 89 + depth);
    ctx.fillStyle = PAL.cream; ctx.fillRect(28, 123, 124 + extension, 1);
    ctx.fillStyle = PAL.choc;
    for (const y of [130, 153, 177, 202]) { ctx.fillRect(29, y, 10, 1); ctx.fillRect(143, y + 2, 8, 1); }
}

function cutFrames(atlas, product) {
    const frames = Object.fromEntries(CUT_CLASSES.map(widthClass => [
        widthClass,
        CUT_VARIANTS.map(index => `cut.${product}.piece.${widthClass}.${index}`)
            .map(frame => atlas.has?.(frame) ? frame : null),
    ]));
    return Object.values(frames).some(variants => variants.some(Boolean)) ? frames : null;
}

function drawCutFace(ctx, atlas, frame, edge, piece, x, y) {
    const vertical = edge === 'left' || edge === 'right';
    const length = Math.min(vertical ? piece.h : piece.w, FACE_HEIGHT_PX);
    const width = Math.min(vertical ? piece.w : piece.h, FACE_WIDTH_PX);
    const region = { x: 0, y: vertical ? piece.y : (FACE_HEIGHT_PX - length) / 2, w: width, h: length };
    if (edge === 'left') {
        atlas.drawRegion(ctx, frame, region, x, y);
        return;
    }
    ctx.save();
    if (edge === 'right') {
        ctx.translate(x + piece.w, y);
        ctx.scale(-1, 1);
        atlas.drawRegion(ctx, frame, region, 0, 0);
    } else {
        const inset = (piece.w - length) / 2;
        ctx.translate(x + inset, edge === 'bottom' ? y + piece.h : y);
        if (edge === 'bottom') ctx.scale(1, -1);
        ctx.rotate(Math.PI / 2);
        atlas.drawRegion(ctx, frame, region, 0, -length);
    }
    ctx.restore();
}

function drawCutFood(ctx, atlas, state, product, frames, age, reduce, gather) {
    const { x, y } = CUT_BOARD;
    const big = `big.${product}`;
    const faceFrame = `cut.${product}.face`;
    const pieces = cutPieces(state, !reduce, age);
    const geometry = frames ? cutSpriteGeometry(state, pieces, age, reduce) : pieces.map(piece => ({ piece }));
    const hasFace = frames && atlas.has(faceFrame);
    const sprites = [];
    for (const { piece, face, widthClass, variant, motion } of geometry) {
        const variants = frames?.[widthClass];
        const sprite = variants?.[variant] ?? variants?.find(Boolean);
        if (sprite) {
            sprites.push({ frame: sprite, ...motion });
            continue;
        }
        const left = x + piece.x + piece.dx;
        const top = y + piece.y + piece.dy;
        const px = Math.round(left + (GATHER_POINT.x - left - piece.w / 2) * gather);
        const py = Math.round(top + (GATHER_POINT.y - top - piece.h / 2) * gather);
        atlas.drawRegion(ctx, big, piece, px, py);
        if (hasFace && face) drawCutFace(ctx, atlas, faceFrame, face, piece, px, py);
    }
    for (const sprite of sprites) {
        const x = sprite.x + (GATHER_POINT.x - sprite.x) * gather;
        const y = sprite.y + (PACKED_Y - sprite.y) * gather;
        ctx.save();
        ctx.translate(snapToScenePixel(x), snapToScenePixel(y));
        ctx.rotate(sprite.angle);
        ctx.scale(1, sprite.squash);
        atlas.draw(ctx, sprite.frame, 0, 0);
        ctx.restore();
    }
}

function drawCutGuides(ctx, state) {
    for (const line of cutGuides(state)) {
        const vertical = line.axis === 'x';
        const outlineAt = line.at - GUIDE_OUTLINE_PX / 2;
        const stripeAt = line.at - GUIDE_STRIPE_PX / 2;
        for (let position = line.start; position < line.end; position += GUIDE_PERIOD_PX) {
            const length = Math.min(GUIDE_DASH_PX, line.end - position);
            ctx.fillStyle = PAL.ink;
            if (vertical) ctx.fillRect(outlineAt, position, GUIDE_OUTLINE_PX, length);
            else ctx.fillRect(position, outlineAt, length, GUIDE_OUTLINE_PX);
            ctx.fillStyle = PAL.cream;
            if (vertical) ctx.fillRect(stripeAt, position, GUIDE_STRIPE_PX, length);
            else ctx.fillRect(position, stripeAt, length, GUIDE_STRIPE_PX);
        }
    }
}

function cutPortionId({ product, mode }) {
    if (product === 'caesar_chicken') return 'caesar_chicken.fried';
    if (product === 'romaine') return 'caesar.greens';
    return product === 'potato' && mode === 'dice' ? 'potato.diced' : `${product}.cut`;
}

function drawPreviousProduct(ctx, atlas, state) {
    if (state.cuts.length || !state.productIndex) return;
    const previous = state.p.products[state.productIndex - 1];
    const current = state.p.products[state.productIndex];
    const tomato = previous.product === 'tomato' && current.product === 'cucumber'
        && resolveCutArt(previous, atlas.has);
    if (tomato) {
        for (const box of COMPLETED_TOMATO) atlas.drawFrameBox(ctx, tomato.slices[box.slice].flat, box);
    } else if (previous.product === 'bell_pepper' && atlas.has('wok.cut.bell_pepper.party')) {
        for (const box of COMPLETED_PEPPER) atlas.drawFrameBox(ctx, 'wok.cut.bell_pepper.party', box);
    } else if (previous.product === 'mushroom') {
        atlas.drawFrameBox(ctx, 'cut.mushroom.party', COMPLETED_MUSHROOM);
    } else if (previous.product === 'meat' && atlas.has('classic.cut.meat.party')) {
        atlas.drawFrameBox(ctx, 'classic.cut.meat.party', COMPLETED_MEAT);
    } else {
        drawPortion(ctx, atlas, { id: cutPortionId(previous) }, COMPLETED_PORTION.x, COMPLETED_PORTION.y);
    }
}

function drawEdgeCut(ctx, atlas, art, state, knife, transition, reduce) {
    const age = transition?.age ?? 0;
    const duration = transition?.duration ?? BALANCE.ui.cutResultSec;
    const transferStart = duration - CUT_ART_TIMING.transferSec;
    if (state.phase !== 'done' || transition?.toHeat || age < transferStart || reduce) {
        drawCutArt(ctx, atlas, art, state, age, reduce);
        drawPreviousProduct(ctx, atlas, state);
        drawCutGuides(ctx, state);
        drawCutKnife(ctx, atlas, state, knife, age);
        return;
    }
    const travel = Math.min(1, (age - transferStart) / CUT_ART_TIMING.transferSec);
    drawPortion(ctx, atlas, transition.portion ?? { id: transition.step.output },
        GATHER_POINT.x, PACKED_Y + Math.round(TRANSFER_TRAVEL_PX * travel));
}

function dishCutVariant(recipe, product) {
    if (product === 'meat' && ['shashlik', 'pilaf'].includes(recipe?.id)) return 'classic.meat';
    if (recipe?.id === 'shashlik' && product === 'onion') return 'shashlik.onion';
    if (recipe?.id === 'pilaf' && product === 'carrot') return 'pilaf.carrot';
    if (recipe?.id !== 'rolls') return undefined;
    if (product === 'cucumber') return 'rolls_cucumber';
    if (product === 'sushi_roll' && recipe.ingredients.includes('salmon')) return 'sushi_roll.salmon';
    return undefined;
}

function drawCut(ctx, atlas, step, state, knife, transition, reduce, recipe) {
    const plan = state.p.products[state.productIndex];
    const { product } = plan;
    const burgerOnion = step.output === 'burger.vegetables' && product === 'onion';
    const variant = burgerOnion ? 'burger.onion' : dishCutVariant(recipe, product);
    const art = resolveCutArt(plan, atlas.has, variant) ?? (variant && resolveCutArt(plan, atlas.has));
    drawBoard(ctx, atlas, Boolean(art));
    if (plan.mode === 'score') {
        atlas.draw(ctx, 'big.loaf', CUT_BOARD.x, CUT_BOARD.y);
        for (const [index, { id, cut }] of cutLines(state).entries()) {
            if (!cut) continue;
            const { at } = state.cuts.find(incision => incision.id === id);
            const size = LOAF_SCORE_BOX;
            atlas.drawFrameBox(ctx, `cut.loaf.score.${index}`, {
                x: at - size.width / 2, y: LOAF_SCORE_TOP[index], w: size.width, h: size.height,
            });
        }
        drawCutGuides(ctx, state);
        drawCutKnife(ctx, atlas, state, knife, transition?.age ?? 0);
        return;
    }
    if (art) {
        drawEdgeCut(ctx, atlas, art, state, knife, transition, reduce);
        return;
    }
    const age = transition?.age ?? 0;
    const frames = cutFrames(atlas, product);
    const holdEnd = BALANCE.cut.splitSec + 0.6, gatherEnd = holdEnd + 0.35;
    const transferring = state.phase === 'done' && !transition?.toHeat;
    const gather = transferring ? Math.min(1, Math.max(0, age - holdEnd) / (gatherEnd - holdEnd)) : 0;
    const packed = transferring && age >= gatherEnd;
    const gatherProgress = reduce ? 0 : gather;
    if (!packed) drawCutFood(ctx, atlas, state, product, frames, age, reduce, gatherProgress);
    if (packed) {
        const fly = reduce ? 0 : Math.min(1, Math.max(0, age - gatherEnd - 0.15) / 0.8);
        const piecePortion = cutPortionId(plan);
        const id = frames && atlas.has(piecePortion) ? piecePortion : step.output;
        drawPortion(ctx, atlas, { id }, GATHER_POINT.x, PACKED_Y + Math.round(42 * fly));
    }
    drawCutGuides(ctx, state);
    drawCutKnife(ctx, atlas, state, knife, age);
    const impact = state.lastImpact;
    if (impact?.type === 'cut' && !plan.stages[0].sequential) {
        const impactAge = state.t + age - impact.at;
        if (impactAge < BALANCE.cut.impactSec) atlas.draw(ctx, 'chop', impact.x, impact.y, reduce ? 0 : impactAge);
    }
}

export function stationBackdrop(zone, step, state) {
    if (step?.id === 'latte.brew' && state?.phase === 'done') return 'bg.table';
    if (step?.params.product === 'shashlik') return 'bg.mangal';
    if (step?.params.vessel === 'waffle_iron') return 'bg.table';
    if (step?.params.vessel === 'oven' && state) return 'bg.oven';
    return zone === 'heat' ? 'bg.stove' : `bg.${zone}`;
}

export function drawStation(ctx, atlas, { zone, step, inputs = [], state, knife, potGrip, ovenGrip, panSlide, panMotion,
    whisk, bowlMotion, plateControls, recipe, time, viewTop, transition, reduce, background = true }) {
    const composition = recipe?.showComposition
        ? transition?.portion?.ingredients ?? inputs.flatMap(portion => portion.ingredients ?? [])
        : undefined;
    const shown = transition?.step ?? step;
    const shownState = transition?.state ?? state;
    if (background) atlas.draw(ctx, stationBackdrop(zone, shown, shownState), 0, 0);
    if (shown?.params.vessel === 'waffle_iron' && shownState) {
        drawWaffleIron(ctx, atlas, shownState, time, reduce, transition?.age);
        if (shownState.phase !== 'ready') drawMeter(ctx, shownState, viewTop);
        return;
    }
    if (shown?.params.vessel === 'oven' && shownState) {
        drawOven(ctx, atlas, shown, shownState, ovenGrip, reduce, composition, transition?.age);
        if (shownState.phase !== 'ready') drawMeter(ctx, shownState, viewTop);
        return;
    }
    if (shown?.verb === 'dose' && shownState) {
        drawDose(ctx, atlas, shownState, time, reduce);
        return;
    }
    if (shown?.verb === 'shape' && shownState) {
        drawShape(ctx, atlas, shownState, transition?.inputs ?? inputs);
        return;
    }
    if (shown?.verb === 'assemble' && shownState) {
        const progress = transition && !reduce ? transition.age / transition.duration : 1;
        drawAssembly(ctx, atlas, shownState, transition?.inputs ?? inputs, recipe, plateControls, progress);
        return;
    }
    if (transition?.step.verb === 'turn' || step?.verb === 'turn' && state) {
        drawPan(ctx, atlas, transition?.state ?? state, panSlide, transition, time, reduce, composition, panMotion);
        return;
    }
    const moonMix = step?.params.product === 'moon_porridge';
    if (shown?.verb === 'mix' || step?.verb === 'mix' && !moonMix) {
        const mixture = shownState ?? mix.create(step.params, undefined, moonMix ? inputs : []);
        if (drawFondantLatteMix(ctx, atlas, mixture, whisk)) return;
        drawBowl(ctx, atlas, mixture, whisk, transition, reduce,
            composition, bowlMotion, time);
        return;
    }
    const cutStep = transition?.step.verb === 'cut' ? transition.step : step?.verb === 'cut' ? step : null;
    if (cutStep) {
        drawCut(ctx, atlas, cutStep, state ?? transition?.state ?? cut.create(cutStep.params), knife, transition, reduce, recipe);
        return;
    }
    if (!step && !transition) return;
    if ((transition?.step ?? step).params?.vessel === 'pot' && (transition || state)) {
        const soup = transition?.state ?? state;
        const stoppedOverHeat = soup.moon && soup.zone === 'burnt';
        const position = transition ? transition.potPosition ?? (stoppedOverHeat ? POT.burner : POT.rest)
            : potPosition(potGrip, soup.phase);
        if (!drawFondantLatteHeat(ctx, atlas, shown.params.product, soup, position, time, transition, reduce)) {
            drawPot(ctx, atlas, soup, position, time, reduce, shown.output, composition, potGrip);
        }
        if (!(transition && shown.id === 'latte.brew')) drawMeter(ctx, soup, viewTop);
        return;
    }
    atlas.draw(ctx, 'station.board', 90, 190, time);
    let portions = inputs;
    if (transition) portions = [transition.portion ?? { id: transition.step.output }];
    portions.forEach((portion, i) => {
        const shown = state && state.zone !== 'raw' ? { id: step.output, outcome: state.zone } : portion;
        const duration = transition?.duration ?? BALANCE.ui.portionResultSec;
        const bounce = transition && !reduce ? Math.sin(transition.age / duration * Math.PI) * 10 : 0;
        drawPortion(ctx, atlas, shown, 90 + (i - (portions.length - 1) / 2) * 28, 176 - bounce, recipe, time);
    });
    if (state) drawMeter(ctx, state, viewTop);
}
