import { cakeState, THIRTEEN_CUTS, thirteenFrame, thirteenPortion } from '../data/party-thirteen-art.js?v=0.12.0';
import { drawToaster } from './toaster.js?v=0.12.0';
import { PAL } from './atlas.js?v=0.12.0';
import { drawPortion } from './portions.js?v=0.12.0';
import { drawMeter, H, W } from './scene.js?v=0.12.0';
import { isServingStep } from '../core/recipe.js?v=0.12.0';
import { cut, cutPieces, cutLines, cutLinePoint } from '../core/verbs/cut.js?v=0.12.0';
import { CUT_BOARD } from '../data/cut-plans.js?v=0.12.0';
import { AVOCADO_BOARD_FOOD } from '../data/plate-layouts.js?v=0.12.0';
import { graySpratEgg } from '../data/party-eleven-art.js?v=0.12.0';
import { BALANCE } from '../core/balance.js?v=0.12.0';
import { drawFondantLatteHeat } from './fondant-latte-scene.js?v=0.12.0';
import { drawFormedLoaf, drawOven, drawShape } from './dough-scene.js?v=0.12.0';
import { drawWaffleIron } from './waffles.js?v=0.12.0';
import { drawDose } from './dose-scene.js?v=0.12.0';
import { drawPan } from './pan-scene.js?v=0.12.0';
import { drawBowl } from './bowl-scene.js?v=0.12.0';
import { mix } from '../core/verbs/mix.js?v=0.12.0';
import { drawAssembly, drawServingBackdrop } from './plate-scene.js?v=0.12.0';
import { POT, WIDE_STIR_PAN, potPosition, potRest, potUsesCounter } from '../core/gesture.js?v=0.12.0';
import { usesWideStirPan } from '../core/party-twelve-heat.js?v=0.12.0';
import { drawSpratToppingPairs } from './party-eleven-scene.js?v=0.12.0';
import { drawPot, drawRestingPotShadow } from './pot-scene.js?v=0.12.0';
import { CUT_CLASSES, CUT_VARIANTS, cutSpriteGeometry } from './cut-geometry.js?v=0.12.0';
import { CUT_ART_TIMING, resolveCutArt } from './cut-art-geometry.js?v=0.12.0';
import { drawCutArt } from './cut-art-scene.js?v=0.12.0';
import { drawBoardPiece } from './cut-board-fit.js?v=0.12.0';
import { CUT_FOLLOW_THROUGH_SEC, CUT_VIEW_RISE_PX, cutKnifeExiting, drawCutKnife } from './cut-knife.js?v=0.12.0';
import { snapToScenePixel } from './scene-canvas.js?v=0.12.0';

const CUT_BOARD_TOP = 121;
const CUT_BOARD_LEFT = 24;
const GATHER_POINT = { x: 90, y: 166 };
const EGG_ROUNDS_ON_BOARD = { x: 81, y: 174 };
const CAKE_CUT_SHADOW = { rx: 14, ry: 2.5, opacity: 0.26 };
const EGG_BOARD_SHADOW = { rx: 14, ry: 2.5, opacity: 0.26 };
const RISOTTO_ONION_FOOT = 183;
const FACE_WIDTH_PX = 12;
const FACE_HEIGHT_PX = 64;
const CUT_BOARD_WIDTH_PX = 152;
const CUT_BOARD_DEPTH_PX = 97;
const COUNTER_POT_FOOT = { x: 58, y: 213 };
const COMPLETED_PORTION = { x: 49, y: 170 };
const COMPLETED_HERRING = { x: 56, y: 170 };
const COMPLETED_MEAT = { x: 28, y: 141, w: 55, h: 31 };
const PARKED_PEPPER_PILE = [
    { x: 49, y: 138 }, { x: 59, y: 141 }, { x: 51, y: 145 }, { x: 58, y: 149 },
];
const PILAF_CARROT_PILE = [
    { x: 109, y: 167 }, { x: 124, y: 169 }, { x: 113, y: 175 }, { x: 128, y: 178 },
];
const RIGHT_ONION_PILE = [
    { x: 118, y: 171, angle: -0.34 }, { x: 137, y: 177, angle: 0.28 },
    { x: 125, y: 186, angle: 0.11 },
];
const PILAF_ONION_PILE = [
    { x: 48, y: 177, angle: -0.32 }, { x: 66, y: 181, angle: 0.27 },
    { x: 55, y: 187, angle: 0.1 },
];
const BURGER_ONION_PILE = [
    { x: 113, y: 171, angle: -0.14 }, { x: 137, y: 175, angle: 0.11 },
    { x: 117, y: 182, angle: 0.06 }, { x: 139, y: 185, angle: -0.15 },
];
const LEFT_STICK_PILE = [
    { x: 59, y: 140, angle: -0.21 }, { x: 59, y: 149, angle: 0.22 },
    { x: 59, y: 155, angle: -0.20 }, { x: 62, y: 163, angle: 0.11 },
    { x: 57, y: 170, angle: -0.33 },
];
const COMPLETED_CUCUMBER = { x: 31, y: 174, w: 43, h: 27 };
const COMPLETED_ROW_Y = [153, 180, 202];
const COMPLETED_PARTY_BOX = { x: 29, w: 47, h: 27 };
const KEPT_CUT_ROWS = {
    burger: [null, 192],
    olivier: [144, 170, 195, 192],
    pilaf: [148],
};
const CUT_ROW_POSES = [
    { x: 38, y: 1, angle: -0.15 }, { x: 50, y: -3, angle: 0.06 },
    { x: 63, y: 2, angle: 0.12 }, { x: 75, y: -1, angle: -0.12 },
];
const OLIVIER_BOLOGNA_OFFSET_PX = 64;
const COMPLETED_TOMATO = [
    { slice: 0, x: 32, y: 142, w: 28, h: 18 },
    { slice: 1, x: 42, y: 145, w: 33, h: 23 },
    { slice: 1, x: 31, y: 153, w: 33, h: 23 },
    { slice: 2, x: 47, y: 160, w: 26, h: 20 },
];
const LOAF_SCORE_BOX = { width: 15, height: 16 };
const LOAF_SCORE_TOP = [150, 153, 156];
const PRODUCT_REVEAL_SEC = .16;
export const CUT_HANDOFF_SEC = CUT_FOLLOW_THROUGH_SEC + PRODUCT_REVEAL_SEC;
const OVEN_TILE_REPEAT_PX = 34;
const OVEN_SHELF_PATCHES = [
    { x: 51, y: 50, w: 25.5, h: 10.5, feather: 3.5 },
    { x: 96.5, y: 36.5, w: 37.5, h: 24, feather: 4.5 },
];
const OVEN_PATCH_LAYERS = 4;
const MIX_SHELF_CROP_PX = 32;
const COMPACT_MIX_PRODUCTS = new Set(['dough', 'pizza_dough', 'sponge_foam', 'sponge_batter']);
const MIX_WALL_PATCH = { x: 50.5, y: 40.5 };

function drawBoard(ctx, atlas) {
    const frame = 'cut.board.wide';
    if (atlas.has?.(frame)) {
        atlas.draw(ctx, frame, CUT_BOARD_LEFT, CUT_BOARD_TOP);
        return;
    }
    ctx.fillStyle = PAL.ink;
    ctx.fillRect(CUT_BOARD_LEFT, CUT_BOARD_TOP, CUT_BOARD_WIDTH_PX, CUT_BOARD_DEPTH_PX);
    ctx.fillStyle = PAL.brown;
    ctx.fillRect(CUT_BOARD_LEFT + 1, CUT_BOARD_TOP + 1, CUT_BOARD_WIDTH_PX - 2, CUT_BOARD_DEPTH_PX - 2);
    ctx.fillStyle = PAL.cream;
    ctx.fillRect(28, 123, CUT_BOARD_WIDTH_PX - 8, 1);
    ctx.fillStyle = PAL.choc;
    for (const y of [130, 153, 177, 202]) {
        ctx.fillRect(29, y, 10, 1);
        ctx.fillRect(163, y, 7, 1);
    }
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

function drawCutFood(ctx, atlas, state, product, frames, age, reduce) {
    const { shift } = state.p.products[state.productIndex].stages[state.stage];
    const x = CUT_BOARD.x + shift.x;
    const y = CUT_BOARD.y + shift.y;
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
        const px = Math.round(left);
        const py = Math.round(top);
        atlas.drawRegion(ctx, big, piece, px, py);
        if (hasFace && face) drawCutFace(ctx, atlas, faceFrame, face, piece, px, py);
    }
    for (const sprite of sprites) {
        const { x, y } = sprite;
        drawBoardPiece(ctx, atlas, sprite.frame, {
            x: snapToScenePixel(x), y: snapToScenePixel(y), angle: sprite.angle,
        }, { squash: sprite.squash });
    }
}

function cutPortionId({ product, mode }) {
    if (product === 'caesar_chicken') return 'caesar_chicken.fried';
    if (product === 'romaine') return 'caesar.greens';
    return product === 'potato' && mode === 'dice' ? 'potato.diced' : `${product}.cut`;
}

function recipeCutArt(plan, atlas, recipe, index, variant) {
    const art = resolveCutArt(plan, atlas.has, variant) ?? (variant && resolveCutArt(plan, atlas.has));
    if (!art) return art;
    if (recipe?.id === 'roast_chicken' && atlas.has('roast_chicken.cut.board')) {
        return { ...art, party: 'roast_chicken.cut.board' };
    }
    if (plan.product === 'bell_pepper' && ['wok', 'steak'].includes(recipe?.id)) {
        return { ...art, boardPile: PARKED_PEPPER_PILE };
    }
    if (recipe?.id === 'fried_potatoes' && plan.product === 'potato' && plan.mode === 'sticks') {
        return { ...art, boardPile: LEFT_STICK_PILE };
    }
    if (plan.product === 'onion' && ['fried_potatoes', 'burger'].includes(recipe?.id)) {
        return { ...art, boardPile: recipe.id === 'burger' ? BURGER_ONION_PILE : RIGHT_ONION_PILE };
    }
    if (plan.product === 'onion' && recipe?.id === 'pilaf') {
        return { ...art, boardPile: PILAF_ONION_PILE };
    }
    const row = KEPT_CUT_ROWS[recipe?.id]?.[index];
    if (row) {
        const offset = recipe.id === 'olivier' && plan.product === 'bologna' ? OLIVIER_BOLOGNA_OFFSET_PX : 0;
        const boardPile = CUT_ROW_POSES.map(({ x, y, angle }) =>
            ({ x: x + offset, y: y + row, angle }));
        return { ...art, boardPile };
    }
    if (recipe?.id === 'pilaf' && plan.product === 'carrot') {
        return { ...art, loosePile: PILAF_CARROT_PILE };
    }
    return art;
}

function drawCompletedCut(ctx, atlas, state, index, recipe) {
    const plan = state.p.products[index];
    const { product } = plan;
    const variant = dishCutVariant(recipe, product);
    const art = recipeCutArt(plan, atlas, recipe, index, variant);
    const completed = { ...state, productIndex: index, cuts: state.completed[index].cuts };
    if (art?.boardPile) {
        drawCutArt(ctx, atlas, art, completed, 0, true);
    } else if (product === 'tomato' && art?.slices) {
        for (const { slice, ...box } of COMPLETED_TOMATO) drawCutBox(ctx, atlas, art.slices[slice].flat, box);
    } else if (product === 'bell_pepper' && art?.loose) {
        drawCutArt(ctx, atlas, { ...art, boardPile: PARKED_PEPPER_PILE }, completed, 0, true);
    } else if (product === 'cucumber' && art?.party) {
        drawCutBox(ctx, atlas, art.party, COMPLETED_CUCUMBER);
    } else if (product === 'meat' && atlas.has('classic.cut.meat.party')) {
        drawCutBox(ctx, atlas, 'classic.cut.meat.party', COMPLETED_MEAT);
    } else if (product === 'herring') {
        drawBoardPiece(ctx, atlas, 'herring.cut', COMPLETED_HERRING);
    } else if (art?.party) {
        const { h, ...box } = COMPLETED_PARTY_BOX;
        drawCutBox(ctx, atlas, art.party, { ...box, y: COMPLETED_ROW_Y[index] - h, h });
    } else {
        drawPortion(ctx, atlas, { id: cutPortionId(plan) }, COMPLETED_PORTION.x, COMPLETED_ROW_Y[index], recipe);
    }
}

function drawCutBox(ctx, atlas, frame, { x, y, w, h }) {
    drawBoardPiece(ctx, atlas, frame, { x, y }, { box: { x: 0, y: 0, w, h } });
}

function dishCutVariant(recipe, product) {
    if (recipe?.id === 'pirozhki_apple' && product === 'apple') return 'apple.filling';
    if (recipe?.id === 'chicken_broth' && product === 'carrot') return 'broth.carrot';
    if (recipe?.id === 'mimosa' && product === 'onion') return 'mimosa.onion';
    if (recipe?.id === 'shashlik' && product === 'meat') return 'shashlik.meat';
    if (recipe?.id === 'pilaf' && product === 'meat') return 'classic.meat';
    if (recipe?.id === 'shashlik' && product === 'onion') return 'shashlik.onion';
    if (recipe?.id === 'pilaf' && product === 'carrot') return 'pilaf.carrot';
    if (recipe?.id !== 'rolls') return undefined;
    if (product === 'cucumber') return 'rolls_cucumber';
    if (product === 'sushi_roll' && recipe.ingredients.includes('salmon')) return 'sushi_roll.salmon';
    return undefined;
}

function drawScallionCut(ctx, atlas, state, stock, pile) {
    const { board } = state.p.products[state.productIndex].stages[0];
    const { x, y, w, h } = board;
    const cut = state.cuts.at(-1);
    const completed = state.phase === 'done';
    const boundary = completed ? x + w : cut?.target ?? x;
    if (boundary < x + w) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(boundary, y, x + w - boundary, h);
        ctx.clip();
        atlas.drawFrameBox(ctx, thirteenFrame(stock), board);
        ctx.restore();
    }
    const progress = (boundary - x) / w;
    if (progress === 0) return;
    const width = 17 + 22 * progress;
    const height = 8 + 14 * progress;
    drawCutBox(ctx, atlas, thirteenFrame(pile), {
        x: completed ? x + 17 : boundary - width - 2,
        y: completed ? y + 23 : y + 26,
        w: width, h: height,
    });
}

const CHERRY_CUT_X = [98, 115, 132];

function drawCherryCut(ctx, atlas, state) {
    const { shift } = state.p.products[state.productIndex].stages[0];
    for (const [index, x] of CHERRY_CUT_X.entries()) {
        if (state.hits <= index) {
            atlas.draw(ctx, thirteenFrame('toast.cherry_stock'), x, 172 + shift.y);
            continue;
        }
        for (const side of [-1, 1]) {
            drawBoardPiece(ctx, atlas, thirteenFrame('toast.cherry_half.' + (index + (side > 0 ? 1 : 0)) % 3),
                { x: x + side * 4, y: 174 + side * 5 + shift.y });
        }
    }
}

function drawCutProduct(ctx, atlas, step, state, transition, reduce, recipe, inputs) {
    const plan = state.p.products[state.productIndex];
    const { product } = plan;
    if (product === 'cherry_tomato' && plan.mode === 'halves') {
        drawCherryCut(ctx, atlas, state);
        return;
    }
    const sausageArt = product === 'okroshka_sausage' && recipeCutArt(plan, atlas, recipe, state.productIndex);
    if (THIRTEEN_CUTS[product] && !sausageArt) {
        const [whole, pieces] = THIRTEEN_CUTS[product];
        const tags = inputs[0]?.tags ?? [];
        const portioning = product === 'cheesecake_wedge';
        const age = transition?.age ?? 0;
        const completed = state.phase === 'done' && (!portioning || reduce || !cutKnifeExiting(state, age));
        const { shift } = plan.stages[state.stage];
        const moveStock = !completed || product === 'cheesecake_wedge';
        const stockX = moveStock ? shift.x : 0;
        const stockY = moveStock ? shift.y : 0;
        const cake = cakeState(tags);
        let frame = whole.startsWith('big.') ? whole : thirteenFrame(whole);
        if (completed) {
            frame = product === 'cheesecake_wedge' ? thirteenFrame(cake === 'golden' ? 'cake.sliced' : `cake.sliced.${cake}`) :
                thirteenPortion(step.output, tags) ?? thirteenFrame(pieces);
        } else if (product === 'cheesecake_wedge' || product === 'okroshka_potato') {
            frame = thirteenPortion(inputs[0]?.id ?? '', tags) ?? frame;
        }
        const avocado = product === 'toast_avocado';
        const stageFrame = thirteenFrame(`okroshka.cut_stage.${product}.${state.stage}`);
        if (product === 'green_onion') {
            drawScallionCut(ctx, atlas, state, whole, pieces);
        } else if (!completed && product !== 'cheesecake_wedge' && state.stage > 0 && atlas.has(stageFrame)) {
            atlas.draw(ctx, stageFrame, 108 + stockX, 180 + stockY);
        } else if (product === 'okroshka_cucumber' && !completed) {
            ctx.save();
            ctx.translate(107 + stockX, 180 + stockY);
            ctx.scale(.77, .77);
            atlas.draw(ctx, frame, 0, 0);
            ctx.restore();
        } else if (product === 'radish' && !completed) {
            atlas.draw(ctx, frame, 104 + stockX, 182 + stockY);
        } else {
            const position = avocado ? AVOCADO_BOARD_FOOD : { x: 98, y: 183 };
            const pose = { x: position.x + stockX, y: position.y + stockY };
            const wholeEgg = product === 'okroshka_egg' && !completed;
            if (wholeEgg) drawBoardPiece(ctx, atlas, frame, pose, { shadow: EGG_BOARD_SHADOW });
            else if (completed) drawBoardPiece(ctx, atlas, frame, pose);
            else atlas.draw(ctx, frame, pose.x, pose.y);
        }
        if (completed && product === 'cheesecake_wedge') {
            const lift = reduce ? 1 : Math.min(1, Math.max(0, age - CUT_FOLLOW_THROUGH_SEC) / 0.28);
            const x = 119 + stockX * (1 - lift) + 21 * lift;
            const air = 6 * Math.sin(lift * Math.PI);
            const bottom = 182 + stockY * (1 - lift) + 8 * lift;
            const golden = cake === 'golden';
            const scale = golden ? .57 : 1;
            const sector = golden ? thirteenFrame('cake.slice.golden') : thirteenFrame(`cake.wedge.${cake}`);
            drawBoardPiece(ctx, atlas, sector, { x, y: bottom - air }, { scale, shadow: CAKE_CUT_SHADOW });
        }
        return;
    }
    const burgerOnion = step.output === 'burger.vegetables' && product === 'onion';
    let variant = burgerOnion ? 'burger.onion' : dishCutVariant(recipe, product);
    if (step.output === 'sprat_toasts.egg_sliced' && graySpratEgg(inputs[0]?.tags ?? [])) {
        variant = 'boiled_egg.slices.gray';
    }
    const art = sausageArt || recipeCutArt(plan, atlas, recipe, state.productIndex, variant);
    if (plan.mode === 'score') {
        drawFormedLoaf(ctx, atlas);
        for (const [index, { id, cut }] of cutLines(state).entries()) {
            if (!cut) continue;
            const { at } = state.cuts.find(incision => incision.id === id);
            const size = LOAF_SCORE_BOX;
            atlas.drawFrameBox(ctx, `cut.loaf.score.${index}`, {
                x: at - size.width / 2, y: LOAF_SCORE_TOP[index], w: size.width, h: size.height,
            });
        }
        return;
    }
    if (art) {
        if (step.output === 'sprat_toasts.egg_sliced' && state.phase === 'done') {
            drawSpratToppingPairs(ctx, atlas, art.party, EGG_ROUNDS_ON_BOARD);
            return;
        }
        if (step.output === 'risotto.onion' && state.phase === 'done') {
            atlas.draw(ctx, 'twelve.risotto.onion.diced', GATHER_POINT.x, RISOTTO_ONION_FOOT);
            return;
        }
        drawCutArt(ctx, atlas, art, state, transition?.age ?? 0, reduce);
        return;
    }
    const age = transition?.age ?? 0;
    const frames = cutFrames(atlas, product);
    drawCutFood(ctx, atlas, state, product, frames, age, reduce);
}

// Последний рез остаётся в completed, пока ядро уже принимает резы следующего продукта.
export function cutProductHandoff(before, after) {
    const { cuts } = after.completed[before.productIndex];
    const record = cuts.at(-1);
    const line = cutLines(before).find(line => line.id === record.id);
    const point = cutLinePoint(line, (line.start + line.end) / 2, record.at - line.at);
    return { ...before, cuts, phase: 'done', hits: after.hits,
        lastImpact: { type: 'cut', at: record.time, ...point } };
}

function drawCutStroke(ctx, atlas, step, state, knife, transition, reduce, recipe, inputs, time) {
    const plan = state.p.products[state.productIndex];
    const age = transition?.age ?? 0;
    const exiting = !reduce && !knife?.grabbed && cutKnifeExiting(state, age);
    const lastStage = exiting ? Number(state.cuts.at(-1).id.split(':')[0]) : state.stage;
    const foodState = exiting && lastStage !== state.stage
        ? { ...state, stage: lastStage }
        : state;
    const drawFood = target => drawCutProduct(target, atlas, step, foodState, transition, reduce, recipe, inputs);
    drawFood(ctx);
    const knifeAge = reduce ? Math.max(age, CUT_FOLLOW_THROUGH_SEC) : age;
    const parkAtResult = state.phase === 'done';
    const blade = drawCutKnife(ctx, atlas, state, knife, knifeAge, drawFood, reduce ? Infinity : time, parkAtResult);

    const impact = state.lastImpact;
    if (impact?.type === 'cut' && !plan.stages[0].sequential) {
        const impactAge = state.t + age - impact.at;
        if (impactAge < BALANCE.cut.impactSec) atlas.draw(ctx, 'chop', impact.x, impact.y, reduce ? 0 : impactAge);
    }
    return blade;
}

function reveal(elapsed, duration) {
    const progress = Math.max(0, Math.min(1, elapsed / duration));
    return progress * progress * (3 - 2 * progress);
}

function drawCutHandoff(ctx, atlas, step, state, knife, recipe, inputs, time) {
    const previous = { ...knife.handoff, t: state.t };
    const elapsed = state.t - previous.lastImpact.at;
    if (elapsed < CUT_FOLLOW_THROUGH_SEC) {
        return drawCutStroke(ctx, atlas, step, previous, knife, null, false, recipe, inputs, time);
    }

    const index = previous.productIndex;
    const plan = state.p.products[index];
    const art = recipeCutArt(plan, atlas, recipe, index, dishCutVariant(recipe, plan.product));
    const settled = reveal(elapsed - CUT_ART_TIMING.settleSec, CUT_HANDOFF_SEC - CUT_ART_TIMING.settleSec);
    if (art?.boardPile || settled === 0) {
        drawCutProduct(ctx, atlas, step, previous, null, false, recipe, inputs);
    } else {
        ctx.save();
        ctx.globalAlpha *= 1 - settled;
        drawCutProduct(ctx, atlas, step, previous, null, false, recipe, inputs);
        ctx.restore();
        ctx.save();
        ctx.globalAlpha *= settled;
        drawCompletedCut(ctx, atlas, state, index, recipe);
        ctx.restore();
    }
    const shown = reveal(elapsed - CUT_FOLLOW_THROUGH_SEC, PRODUCT_REVEAL_SEC);
    ctx.save();
    ctx.globalAlpha *= shown;
    const drawFood = target => drawCutProduct(target, atlas, step, state, null, false, recipe, inputs);
    drawFood(ctx);
    ctx.restore();
    return drawCutKnife(ctx, atlas, state, knife, 0, drawFood, time, false, shown);
}

function drawCut(ctx, atlas, step, state, knife, transition, reduce, recipe, inputs, time) {
    const handoff = !reduce && !knife?.grabbed && knife?.handoff &&
        state.t - knife.handoff.lastImpact.at < CUT_HANDOFF_SEC;
    drawBoard(ctx, atlas);
    const completed = handoff ? knife.handoff.productIndex : state.productIndex;
    for (let index = 0; index < completed; index++) drawCompletedCut(ctx, atlas, state, index, recipe);
    if (handoff) return drawCutHandoff(ctx, atlas, step, state, knife, recipe, inputs, time);
    return drawCutStroke(ctx, atlas, step, state, knife, transition, reduce, recipe, inputs, time);
}

export function stationBackdrop(zone, step, state, recipe, potGrip, viewTop = 0) {
    if (zone === 'table' && step?.verb === 'mix' && viewTop >= MIX_SHELF_CROP_PX &&
        COMPACT_MIX_PRODUCTS.has(step.params.product)) return 'bg.table.mix.compact';
    if (step?.params?.product === 'thirteen_vortex') return 'bg.stove';
    if (step?.id === 'avocado_toast_poach' && state?.phase === 'ready') return 'bg.stove';
    const risottoPan = step?.params.product?.startsWith('risotto_');
    if (state && state.phase !== 'frying' && potGrip?.mode !== 'drag' &&
        (risottoPan || potUsesCounter(step, recipe?.id))) return 'bg.table';
    if (step?.id === 'latte.brew' && state?.phase === 'done') return 'bg.table';
    if (step?.params.product === 'sprat_toast' && state?.phase === 'done') return 'bg.table';
    if (step?.params.product === 'shashlik') return 'bg.table';
    if (step?.params.vessel === 'waffle_iron' || step?.id === 'avocado_toast_bread') return 'bg.table';
    if (step?.params.vessel === 'oven' && state) return 'bg.oven.clean';
    if (zone === 'heat' && (risottoPan || step?.params.product === 'noodles_toss')) return 'bg.twelve.stove';
    return zone === 'heat' ? 'bg.stove' : `bg.${zone}`;
}

export function drawStationBackdrop(ctx, atlas, frame, cutView = false) {
    if (cutView && frame === 'bg.table') {
        atlas.draw(ctx, 'bg.table', 0, -CUT_VIEW_RISE_PX);
        const cabinetHeight = 24;
        const cabinetTop = H - cabinetHeight;
        ctx.save();
        ctx.translate(0, cabinetTop - CUT_VIEW_RISE_PX);
        ctx.scale(1, (cabinetHeight + CUT_VIEW_RISE_PX) / cabinetHeight);
        atlas.drawRegion(ctx, 'bg.table', { x: 0, y: cabinetTop, w: W, h: cabinetHeight }, 0, 0);
        ctx.restore();
        return;
    }
    if (frame === 'bg.serve') {
        drawServingBackdrop(ctx, atlas);
        return;
    }
    if (frame === 'bg.oven.clean' && !atlas.has(frame)) {
        drawLegacyOvenBackdrop(ctx, atlas);
        return;
    }
    if (frame === 'bg.table.mix.compact') {
        atlas.draw(ctx, 'bg.table', 0, 0);
        if (atlas.has(frame)) atlas.draw(ctx, frame, MIX_WALL_PATCH.x, MIX_WALL_PATCH.y);
        return;
    }
    atlas.draw(ctx, frame, 0, 0);
}

function drawLegacyOvenBackdrop(ctx, atlas) {
    atlas.draw(ctx, 'bg.oven', 0, 0);
    if (!atlas.has('bg.oven')) return;
    // В старом PNG плитку под декором берём на два ряда выше, с теми же швами.
    ctx.save();
    const opacity = ctx.globalAlpha;
    for (const patch of OVEN_SHELF_PATCHES) {
        for (let layer = 1; layer <= OVEN_PATCH_LAYERS; layer++) {
            const inset = Math.round(patch.feather * layer / OVEN_PATCH_LAYERS * 2) / 2;
            const x = patch.x + inset;
            const y = patch.y + inset;
            const w = patch.w - 2 * inset;
            const h = patch.h - inset;
            ctx.globalAlpha = opacity / (OVEN_PATCH_LAYERS - layer + 1);
            atlas.drawRegion(ctx, 'bg.oven', { x, y: y - OVEN_TILE_REPEAT_PX, w, h }, x, y);
        }
    }
    ctx.restore();
}

export function drawStation(ctx, atlas, { zone, step, inputs = [], state, knife, potGrip, ovenGrip, panSlide, panMotion,
    whisk, bowlMotion, plateControls, recipe, time, viewTop, transition, twelveGrip, twelveRelease, plateEffect,
    shashlikCut, reduce, background = true }) {
    const composition = recipe?.showComposition
        ? transition?.portion?.ingredients ?? inputs.flatMap(portion => portion.ingredients ?? [])
        : undefined;
    const shown = transition?.step ?? step;
    const shownState = transition?.state ?? state;
    if (background) {
        drawStationBackdrop(ctx, atlas, stationBackdrop(zone, shown, shownState, recipe, potGrip, viewTop), shown?.verb === 'cut');
    }
    if (shown?.params.vessel === 'waffle_iron' && shownState) {
        drawWaffleIron(ctx, atlas, shownState, time, reduce, transition?.age);
        if (shownState.phase !== 'ready') drawMeter(ctx, shownState, viewTop);
        return;
    }
    if (shown?.params.vessel === 'oven' && shownState) {
        if (shown.id === 'avocado_toast_bread') drawToaster(ctx, atlas, shown, shownState, ovenGrip, reduce, transition?.age);
        else drawOven(ctx, atlas, shown, shownState, ovenGrip, reduce, composition, transition?.age);
        if (shownState.phase !== 'ready') drawMeter(ctx, shownState, viewTop);
        return;
    }
    if (shown?.verb === 'dose' && shownState) {
        drawDose(ctx, atlas, shownState, time, reduce, transition?.age);
        return;
    }
    if (shown?.verb === 'shape' && shownState) {
        drawShape(ctx, atlas, shownState, transition?.inputs ?? inputs, recipe, shashlikCut);
        return;
    }
    if (shown?.verb === 'assemble' && shownState) {
        const duration = transition && (transition.animationDuration ||
            (!isServingStep(shown) ? transition.duration : 0));
        const progress = duration && !reduce ? Math.min(1, transition.age / duration) : 1;
        drawAssembly(ctx, atlas, shownState, transition?.inputs ?? inputs, recipe, plateControls, progress,
            { grip: ovenGrip, release: plateEffect, time, viewTop }, shown.zone === 'serve');
        return;
    }
    if (transition?.step.verb === 'turn' || step?.verb === 'turn' && state) {
        drawPan(ctx, atlas, transition?.state ?? state, panSlide, transition, time, reduce, composition, panMotion);
        return;
    }
    const moonMix = step?.params.product === 'moon_porridge';
    if (shown?.verb === 'mix' || step?.verb === 'mix' && !moonMix) {
        const usesIngredients = moonMix || ['potato_mash', 'thirteen_noodles'].includes(step?.params.product);
        const mixture = shownState ?? mix.create(step.params, undefined, usesIngredients ? inputs : []);
        const salad = mixture.product === 'salad';
        const saladCuts = salad ? (transition?.inputs ?? inputs).flatMap(portion => portion.uneven ?? []) : undefined;
        drawBowl(ctx, atlas, mixture, whisk, transition, reduce,
            salad ? recipe?.ingredients : composition, bowlMotion, time, saladCuts);
        return;
    }
    const cutStep = transition?.step.verb === 'cut' ? transition.step : step?.verb === 'cut' ? step : null;
    if (cutStep) {
        ctx.save();
        ctx.translate(0, -CUT_VIEW_RISE_PX);
        const blade = drawCut(ctx, atlas, cutStep, state ?? transition?.state ?? cut.create(cutStep.params), knife, transition, reduce,
            recipe, transition?.inputs ?? inputs, time);
        ctx.restore();
        return blade;
    }
    if (!step && !transition) return;
    if ((transition?.step ?? step).params?.vessel === 'pot' && (transition || state)) {
        const soup = transition?.state ?? state;
        const stoppedOverHeat = soup.moon && soup.zone === 'burnt';
        const stirPan = usesWideStirPan(soup.twelveProduct);
        const rest = stirPan ? WIDE_STIR_PAN.rest : potRest(shown, recipe?.id);
        const onCounter = transition && potUsesCounter(shown, recipe?.id);
        const risottoRemoved = transition && soup.twelveProduct?.startsWith('risotto_') && soup.phase === 'done';
        const position = onCounter || risottoRemoved ? COUNTER_POT_FOOT
            : transition ? transition.potPosition ?? (stoppedOverHeat ? POT.burner : rest)
            : potPosition(potGrip, shown.id === 'avocado_toast_poach' ? 'frying' : soup.phase, stirPan, rest);
        drawRestingPotShadow(ctx, soup, position, potGrip);
        if (!drawFondantLatteHeat(ctx, atlas, shown.params.product, soup, position, time, transition, reduce)) {
            drawPot(ctx, atlas, soup, position, time, reduce, shown.output, composition, potGrip,
                transition?.inputs ?? inputs, twelveGrip, twelveRelease, recipe?.id, transition?.age, recipe);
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
