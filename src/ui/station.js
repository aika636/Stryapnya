import { caesarChickenFilter } from './caesar-art.js?v=0.13.2';
import { THIRTEEN_CUTS, thirteenFrame, thirteenPortion } from '../data/party-thirteen-art.js?v=0.13.2';
import { drawToaster } from './toaster.js?v=0.13.2';
import { PAL } from './atlas.js?v=0.13.2';
import { drawPortion } from './portions.js?v=0.13.2';
import { drawMeter, H, W } from './scene.js?v=0.13.2';
import { isServingStep } from '../core/recipe.js?v=0.13.2';
import { cut, cutPieces, cutLines, cutLinePoint } from '../core/verbs/cut.js?v=0.13.2';
import { CUT_BOARD, STACKED_CUTS } from '../data/cut-plans.js?v=0.13.2';
import { graySpratEgg } from '../data/party-eleven-art.js?v=0.13.2';
import { looseRoll } from '../core/verbs/cut.js?v=0.13.2';
import { toppingSuffix } from '../data/popular-frames.js?v=0.13.2';
import { BALANCE } from '../core/balance.js?v=0.13.2';
import { drawFondantLatteHeat } from './fondant-latte-scene.js?v=0.13.2';
import { drawFormedLoaf, drawOven, drawShape } from './dough-scene.js?v=0.13.2';
import { drawWaffleIron } from './waffles.js?v=0.13.2';
import { drawDose } from './dose-scene.js?v=0.13.2';
import { drawPan, OMELETTE_STOVE_RISE_PX } from './pan-scene.js?v=0.13.2';
import { drawBowl } from './bowl-scene.js?v=0.13.2';
import { mix } from '../core/verbs/mix.js?v=0.13.2';
import { drawAssembly, drawServingBackdrop } from './plate-scene.js?v=0.13.2';
import { POT, potOverBurner, potPosition } from '../core/gesture.js?v=0.13.2';
import { drawBurnerTarget, drawPot, drawRestingPotShadow, POT_SETTLE_SEC, POT_STOVE_RISE_PX, settlePotPosition } from './pot-scene.js?v=0.13.2';
import { CUT_CLASSES, CUT_VARIANTS, cutSpriteGeometry } from './cut-geometry.js?v=0.13.2';
import { CUT_ART_TIMING, resolveCutArt } from './cut-art-geometry.js?v=0.13.2';
import { cutProductScale } from './cut-product-scale.js?v=0.13.2';
import { drawCutArt, drawCutStage } from './cut-art-scene.js?v=0.13.2';
import { describeCutStock } from './cut-silhouette.js?v=0.13.2';
import { drawStagedCut } from './cut-staged-scene.js?v=0.13.2';
import { drawStackedCut } from './cut-stacked-scene.js?v=0.13.2';
import { drawCutCake } from './cut-cake-scene.js?v=0.13.2';
import { drawBoardPiece, drawUniformFrameBox } from './cut-board-fit.js?v=0.13.2';
import { CUT_FOLLOW_THROUGH_SEC, CUT_VIEW_RISE_PX, cutKnifeExiting, drawCutKnife } from './cut-knife.js?v=0.13.2';
import { snapToScenePixel } from './scene-canvas.js?v=0.13.2';

const CUT_BOARD_TOP = 121;
const CUT_BOARD_LEFT = 24;
const CUT_BOARD_WIDTH_PX = 152;
const CUT_BOARD_DEPTH_PX = 97;
const COMPLETED_PORTION = { x: 49, y: 170 };
const CUT_ROLL_PORTION = { x: 98, y: 167 };
const HERRING_PILE_CENTER = { x: 68, y: 164 };
const COMPLETED_MEAT = { x: 28, y: 141, w: 55, h: 31 };
const PARKED_PEPPER_PILE = [
    { x: 49, y: 176 }, { x: 72, y: 177 }, { x: 52, y: 192 }, { x: 72, y: 193 },
];
const WOK_CARROT_PILE = [
    { x: 106, y: 188 }, { x: 130, y: 189 }, { x: 110, y: 194 }, { x: 140, y: 194 },
];
const PILAF_CARROT_PILE = [
    { x: 111, y: 166, angle: -0.24 }, { x: 132, y: 158, angle: 0.16 },
    { x: 125, y: 162, angle: -0.16 }, { x: 149, y: 163, angle: 0.22 },
];
const RIGHT_ONION_PILE = [
    { x: 107, y: 166, angle: -0.34 }, { x: 138, y: 171, angle: 0.28 },
    { x: 135, y: 191, angle: 0.11 },
];
const PILAF_ONION_PILE = [
    { x: 108, y: 193, angle: -0.18 }, { x: 141, y: 195, angle: 0.16 },
    { x: 124, y: 200, angle: 0.08 },
];
const BURGER_ONION_PILE = [
    { x: 108, y: 158, angle: -0.14 }, { x: 135, y: 164, angle: 0.11 },
    { x: 111, y: 180, angle: 0.06 }, { x: 138, y: 187, angle: -0.15 },
];
const BURGER_CUCUMBER_PILE = [
    { x: 49, y: 180, angle: -0.16 }, { x: 72, y: 182, angle: 0.13 },
    { x: 54, y: 193, angle: 0.09 }, { x: 75, y: 194, angle: -0.11 },
];
const LEFT_STICK_PILE = [
    { x: 56, y: 135, angle: -0.31 }, { x: 77, y: 141, angle: 0.29 },
    { x: 56, y: 149, angle: -0.32 }, { x: 75, y: 158, angle: 0.13 },
    { x: 58, y: 171, angle: 0.19 },
];
const COMPLETED_CUCUMBER = { x: 31, y: 174, w: 43, h: 27 };
const COMPLETED_ROW_Y = [153, 180, 202];
const COMPLETED_PARTY_BOX = { x: 29, w: 47, h: 27 };
const KEPT_CUT_ROWS = {
    olivier: [0, 172, 197, 184],
};
const OLIVIER_PILE_POSES = [
    { x: 44, y: -5, angle: -0.08 }, { x: 66, y: -5, angle: 0.06 },
    { x: 51, y: 4, angle: 0.08 }, { x: 73, y: 4, angle: -0.07 },
];
const OLIVIER_POTATO_PILE = [
    { x: 43, y: 132, angle: -0.07 }, { x: 71, y: 132, angle: 0.06 },
    { x: 49, y: 143, angle: 0.08 }, { x: 75, y: 142, angle: -0.09 },
];
const OLIVIER_PILE_OFFSET_PX = { boiled_egg: 12, bologna: 71 };
const OLIVIER_CARROT_SCALE = 1.06;
const COMPLETED_TOMATO = [
    { slice: 0, x: 33, y: 121, w: 28, h: 18 },
    { slice: 1, x: 44, y: 123, w: 33, h: 23 },
    { slice: 1, x: 32, y: 133, w: 33, h: 23 },
    { slice: 2, x: 47, y: 139, w: 26, h: 20 },
];
const SHAWARMA_CUCUMBER_PILE = [
    { x: 52, y: 183, angle: -0.2 }, { x: 78, y: 186, angle: 0.12 },
    { x: 103, y: 181, angle: 0.07 }, { x: 127, y: 187, angle: -0.05 },
];
const HERRING_ONION_PILE = [
    { x: 105, y: 174, angle: -0.15 }, { x: 136, y: 170, angle: 0.18 },
    { x: 123, y: 189, angle: 0.08 },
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

function drawCutFood(ctx, atlas, state, product, frames, age, reduce) {
    const { shift } = state.p.products[state.productIndex].stages[state.stage];
    const x = CUT_BOARD.x + shift.x;
    const y = CUT_BOARD.y + shift.y;
    const big = `big.${product}`;
    const pieces = cutPieces(state, !reduce, age);
    const geometry = frames ? cutSpriteGeometry(state, pieces, age, reduce) : pieces.map(piece => ({ piece }));
    const sprites = [];
    for (const { piece, widthClass, variant, motion } of geometry) {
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
    }
    for (const sprite of sprites) {
        const { x, y } = sprite;
        drawBoardPiece(ctx, atlas, sprite.frame, {
            x: snapToScenePixel(x), y: snapToScenePixel(y), angle: sprite.angle,
        });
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
    if (recipe?.id === 'wok' && plan.product === 'carrot') {
        return { ...art, loosePile: WOK_CARROT_PILE, pileScale: 0.9 };
    }
    if (plan.product === 'cucumber' && ['burger', 'shawarma'].includes(recipe?.id)) {
        const boardPile = recipe.id === 'burger' ? BURGER_CUCUMBER_PILE : SHAWARMA_CUCUMBER_PILE;
        return { ...art, boardPile };
    }
    if (recipe?.id === 'fried_potatoes' && plan.product === 'potato' && plan.mode === 'sticks') {
        return { ...art, boardPile: LEFT_STICK_PILE };
    }
    if (plan.product === 'onion' && ['fried_potatoes', 'burger'].includes(recipe?.id)) {
        return { ...art, boardPile: recipe.id === 'burger' ? BURGER_ONION_PILE : RIGHT_ONION_PILE };
    }
    if (plan.product === 'onion' && recipe?.id === 'pilaf') {
        return { ...art, boardPile: PILAF_ONION_PILE, pileScale: 1.04 };
    }
    if (recipe?.id === 'herring_coat' && plan.product === 'onion') {
        return { ...art, boardPile: HERRING_ONION_PILE };
    }
    if (plan.product === 'herring') return { ...art, pileCenter: HERRING_PILE_CENTER };
    if (recipe?.id === 'olivier' && plan.product === 'potato') {
        return { ...art, boardPile: OLIVIER_POTATO_PILE, pileScale: 1.44, pileCenter: { x: 60, y: 138 } };
    }
    const row = KEPT_CUT_ROWS[recipe?.id]?.[index];
    if (row) {
        const offset = OLIVIER_PILE_OFFSET_PX[plan.product] ?? 0;
        const boardPile = OLIVIER_PILE_POSES.map(({ x, y, angle }) =>
            ({ x: x + offset, y: y + row, angle }));
        let pileScale = art.pileScale;
        if (plan.product === 'bologna') pileScale = 1.67;
        if (plan.product === 'carrot') pileScale = OLIVIER_CARROT_SCALE;
        return { ...art, boardPile, pileScale, pileCenter: { x: 58 + offset, y: row - 4 } };
    }
    if (recipe?.id === 'pilaf' && plan.product === 'carrot') {
        return { ...art, loosePile: PILAF_CARROT_PILE };
    }
    return art;
}

function drawCompletedCut(ctx, atlas, state, index, recipe, inputs = []) {
    const plan = state.p.products[index];
    const { product } = plan;
    const variant = dishCutVariant(recipe, product);
    const art = recipeCutArt(plan, atlas, recipe, index, variant);
    const completed = { ...state, productIndex: index, cuts: state.completed[index].cuts };
    if (art?.boardPile || art?.pileCenter) {
        const geometry = cutProductScale(state, recipe, index);
        withCutScale(ctx, geometry, () => {
            if (product === 'caesar_chicken') {
                const filter = caesarChickenFilter(inputs[0]?.tags);
                if (filter) ctx.filter = filter;
            }
            drawCutArt(ctx, atlas, art, completed, 0, true, geometry);
        });
    } else if (product === 'tomato' && art?.slices) {
        for (const { slice, ...box } of COMPLETED_TOMATO) drawCutBox(ctx, atlas, art.slices[slice].flat, box);
    } else if (product === 'bell_pepper' && art?.loose) {
        drawCutArt(ctx, atlas, { ...art, boardPile: PARKED_PEPPER_PILE }, completed, 0, true);
    } else if (product === 'cucumber' && art?.party) {
        drawCutBox(ctx, atlas, art.party, COMPLETED_CUCUMBER);
    } else if (product === 'meat' && atlas.has('classic.cut.meat.party')) {
        drawCutBox(ctx, atlas, 'classic.cut.meat.party', COMPLETED_MEAT);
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
    if (recipe?.id === 'pilaf' && product === 'meat') return 'pilaf.meat';
    if (recipe?.id === 'shashlik' && product === 'onion') return 'shashlik.onion';
    if (recipe?.id === 'pilaf' && product === 'carrot') return 'pilaf.carrot';
    if (recipe?.id !== 'rolls') return undefined;
    if (product === 'sushi_roll' && recipe.ingredients.includes('salmon')) return 'sushi_roll.salmon';
    return undefined;
}

const CHERRY_CUT_X = [98, 115, 132];

function drawCherryCut(ctx, atlas, state, age, reduce, geometry) {
    const plan = state.p.products[state.productIndex];
    const { shift } = plan.stages[0];
    const stockFrame = thirteenFrame('toast.cherry_stock');
    const outline = atlas.frameOutline?.(stockFrame);
    const size = atlas.frameSize?.(stockFrame) ?? { width: 18, height: 18 };
    const pivotX = outline ? outline.pivotX / outline.scale : size.width / 2;
    const pivotY = outline ? outline.pivotY / outline.scale : size.height;
    const y = 172 + shift.y;
    for (const [index, x] of CHERRY_CUT_X.entries()) {
        const cut = state.cuts[index];
        if (!cut) {
            atlas.draw(ctx, stockFrame, x, y);
            continue;
        }
        const board = { x: x - pivotX, y: y - pivotY, w: size.width, h: size.height };
        const frame = describeCutStock(atlas, stockFrame, board, 'cherry_tomato');
        const stages = [{ board, axis: 'x', positions: [0.5] }];
        const cherry = { ...state, productIndex: 0, p: { products: [{ stages }] }, cuts: [{ ...cut, id: '0:0' }] };
        drawCutStage(ctx, atlas, cherry, frame, age, reduce, geometry, (_, side) => ({
            frame: thirteenFrame(`toast.cherry_half.${(index + side) % 3}`),
            local: true,
            target: { x: x + (side ? 4 : -4), y: y + (side ? 7 : -3) },
        }), false);
    }
}

function withCutScale(ctx, geometry, draw) {
    if (!geometry) return draw();
    ctx.save();
    ctx.translate(geometry.x, geometry.y);
    ctx.scale(geometry.scaleX, geometry.scaleY);
    const result = draw();
    ctx.restore();
    return result;
}

function drawCutProduct(ctx, atlas, step, state, transition, reduce, recipe, inputs) {
    if (step.output === 'sushi_roll.cut' && state.result?.outcome && state.result.outcome !== 'neat_roll' &&
        (state.result.outcome !== 'fallen_apart' || !looseRoll(state.rollTags)) &&
        (reduce || transition?.age >= CUT_FOLLOW_THROUGH_SEC)) {
        const base = `transfer.plated.rolls.${state.result.outcome}`;
        const topped = base + toppingSuffix('rolls', transition?.portion?.ingredients ?? []);
        const frame = atlas.has(topped) ? topped : base;
        if (atlas.has(frame)) {
            atlas.draw(ctx, frame, CUT_ROLL_PORTION.x, CUT_ROLL_PORTION.y);
            return;
        }
    }
    const geometry = cutProductScale(state, recipe);
    return withCutScale(ctx, geometry, () => drawUnscaledCutProduct(ctx, atlas, step, state, transition, reduce, recipe, inputs, geometry));
}

function drawPreparedCut(ctx, atlas, state, plan, step, input, age, reduce, geometry, recipe) {
    const { product, stages } = plan;
    const [whole, pieces] = THIRTEEN_CUTS[product];
    const tags = input?.tags ?? [];
    let stock = thirteenFrame(whole);
    if (product === 'okroshka_potato') stock = thirteenPortion(input?.id ?? '', tags) ?? stock;
    if (product === 'okroshka_cucumber') stock = 'cut.cucumber.stock';
    if (product === 'okroshka_sausage') stock = 'big.bologna';
    if (product === 'radish') stock = 'cut.radish.stock';
    const pile = product === 'green_onion' ? thirteenFrame(pieces)
        : thirteenPortion(step.output ?? '', tags) ?? thirteenFrame(pieces);
    const raw = product === 'okroshka_potato' && pile.endsWith('_raw');
    if (STACKED_CUTS.has(product)) {
        const firstGeometry = state.stage ? cutProductScale({ ...state, stage: 0 }, recipe) : geometry;
        return drawStackedCut(ctx, atlas, state, stock, raw, age, reduce, firstGeometry);
    }
    const stageFrames = stages.slice(1).map((_, index) =>
        thirteenFrame(`okroshka.cut_stage.${product}.${index + 1}`));
    return drawStagedCut(ctx, atlas, state, stock, pile, stageFrames, age, reduce, geometry);
}

function drawUnscaledCutProduct(ctx, atlas, step, state, transition, reduce, recipe, inputs, geometry) {
    const plan = state.p.products[state.productIndex];
    const { product } = plan;
    const age = transition?.age ?? 0;
    if (product === 'cherry_tomato' && plan.mode === 'halves') {
        drawCherryCut(ctx, atlas, state, age, reduce, geometry);
        return;
    }
    if (product === 'cheesecake_wedge') {
        drawCutCake(ctx, atlas, plan, state, inputs[0]?.tags ?? [], age, reduce);
        return;
    }
    const sausageArt = product === 'okroshka_sausage' && recipeCutArt(plan, atlas, recipe, state.productIndex);
    if (THIRTEEN_CUTS[product] && !sausageArt) {
        return drawPreparedCut(ctx, atlas, state, plan, step, inputs[0], age, reduce, geometry, recipe);
    }
    const burgerOnion = step.output === 'burger.vegetables' && product === 'onion';
    let variant = burgerOnion ? 'burger.onion' : dishCutVariant(recipe, product);
    if (step.output === 'sprat_toasts.egg_sliced' && graySpratEgg(inputs[0]?.tags ?? [])) {
        variant = 'boiled_egg.slices.gray';
    }
    let art = sausageArt || recipeCutArt(plan, atlas, recipe, state.productIndex, variant);
    if (art && product === 'sushi_roll' && looseRoll(state.rollTags)) {
        const irregular = art.stock.replace('.stock', '.loose.stock');
        const damaged = art.pieces[0].replace('.plain.0', '.loose');
        if (atlas.has(irregular) && atlas.has(damaged)) {
            const pieces = art.pieces.map(() => damaged);
            const boardPile = art.boardPile.map((point, index) => ({ ...point, angle: index % 2 ? .18 : -.2 }));
            art = { ...art, stock: irregular, pieces, boardPile };
        }
    }
    if (plan.mode === 'score') {
        drawFormedLoaf(ctx, atlas);
        for (const [index, { id, cut }] of cutLines(state).entries()) {
            if (!cut) continue;
            const { at } = state.cuts.find(incision => incision.id === id);
            const size = LOAF_SCORE_BOX;
            drawUniformFrameBox(ctx, atlas, `cut.loaf.score.${index}`, {
                x: at - size.width / 2, y: LOAF_SCORE_TOP[index], w: size.width, h: size.height,
            });
        }
        return;
    }
    if (art && step.output === 'risotto.onion' && atlas.has('twelve.risotto.onion.diced.purple')) {
        return drawStagedCut(ctx, atlas, state, art.stock, 'twelve.risotto.onion.diced.purple', [], age, reduce, geometry);
    }
    if (art) {
        if (product === 'caesar_chicken') {
            const filter = caesarChickenFilter(inputs[0]?.tags);
            if (filter) ctx.filter = filter;
        }
        return drawCutArt(ctx, atlas, art, state, age, reduce, geometry);
    }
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
    const activeCut = state.cuts.at(-1);
    const cutStage = activeCut ? Number(activeCut.id.split(':')[0]) : state.stage;
    const stageSettling = !reduce && cutStage !== state.stage && state.t + age - activeCut.time < CUT_ART_TIMING.settleSec;
    const foodState = stageSettling ? { ...state, stage: cutStage } : state;
    const drawFood = target => drawCutProduct(target, atlas, step, foodState, transition, reduce, recipe, inputs);
    const stock = drawFood(ctx);
    const knifeAge = reduce ? Math.max(age, CUT_FOLLOW_THROUGH_SEC) : age;
    const parkAtResult = state.phase === 'done';
    const blade = drawCutKnife(ctx, atlas, state, knife, knifeAge, drawFood, reduce ? Infinity : time, parkAtResult, 1,
        cutProductScale(state, recipe), stageSettling ? null : stock, cutProductScale(foodState, recipe));

    const impact = state.lastImpact;
    if (impact?.type === 'cut' && !plan.stages[0].sequential && plan.mode !== 'wedge') {
        const impactAge = state.t + age - impact.at;
        if (impactAge < BALANCE.cut.impactSec) {
            const geometry = cutProductScale(state, recipe);
            const x = geometry ? impact.x * geometry.scaleX + geometry.x : impact.x;
            const y = geometry ? impact.y * geometry.scaleY + geometry.y : impact.y;
            atlas.draw(ctx, 'chop', x, y, reduce ? 0 : impactAge);
        }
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

    if (elapsed < CUT_ART_TIMING.settleSec) {
        drawCutProduct(ctx, atlas, step, previous, null, false, recipe, inputs);
    } else {
        drawCompletedCut(ctx, atlas, state, previous.productIndex, recipe, inputs);
    }
    const shown = reveal(elapsed - CUT_FOLLOW_THROUGH_SEC, PRODUCT_REVEAL_SEC);
    ctx.save();
    ctx.globalAlpha *= shown;
    const drawFood = target => drawCutProduct(target, atlas, step, state, null, false, recipe, inputs);
    const stock = drawFood(ctx);
    ctx.restore();
    return drawCutKnife(ctx, atlas, state, knife, 0, drawFood, time, false, shown, cutProductScale(state, recipe), stock);
}

function drawCut(ctx, atlas, step, state, knife, transition, reduce, recipe, inputs, time) {
    const handoff = !reduce && !knife?.grabbed && knife?.handoff &&
        state.t - knife.handoff.lastImpact.at < CUT_HANDOFF_SEC;
    drawBoard(ctx, atlas);
    const completed = handoff ? knife.handoff.productIndex : state.productIndex;
    for (let index = 0; index < completed; index++) drawCompletedCut(ctx, atlas, state, index, recipe, inputs);
    if (handoff) return drawCutHandoff(ctx, atlas, step, state, knife, recipe, inputs, time);
    return drawCutStroke(ctx, atlas, step, state, knife, transition, reduce, recipe, inputs, time);
}

export function stationBackdrop(zone, step, state, recipe, _potGrip, viewTop = 0) {
    if (zone === 'table' && step?.verb === 'mix' && viewTop >= MIX_SHELF_CROP_PX &&
        COMPACT_MIX_PRODUCTS.has(step.params.product)) return 'bg.table.mix.compact';
    if (step?.params?.vessel === 'pot' || step?.params?.product === 'thirteen_vortex') return 'bg.stove.pot';
    if (step?.verb === 'turn' && step.params.product === 'egg') return 'bg.stove.omelette';
    if (step?.params.product === 'sprat_toast' && state?.phase === 'done') return 'bg.table';
    if (step?.params.product === 'shashlik') return 'bg.table';
    if (step?.params.vessel === 'waffle_iron' || step?.id === 'avocado_toast_bread') return 'bg.table';
    if (step?.params.vessel === 'oven' && state) return 'bg.oven.clean';
    return zone === 'heat' ? 'bg.stove' : `bg.${zone}`;
}

export function drawStationBackdrop(ctx, atlas, frame, cutView = false) {
    if (frame === 'bg.stove.omelette') {
        const drop = POT_STOVE_RISE_PX - OMELETTE_STOVE_RISE_PX;
        // Запас над плитой оставляет миску видимой во время наливания на коротком экране.
        atlas.draw(ctx, 'bg.stove.pot', 0, drop);
        atlas.drawRegion(ctx, 'bg.stove.pot', { x: 0, y: 0, w: W, h: drop }, 0, 0);
        return;
    }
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

export function drawStation(ctx, atlas, { zone, step, inputs = [], state, knife, potGrip, potTravel, ovenGrip, panSlide, panMotion,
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
        const displayAge = reduce ? Infinity : transition?.age ?? 0;
        const shapeState = reduce ? { ...shownState, pressAge: Infinity } : { ...shownState, displayAge };
        drawShape(ctx, atlas, shapeState, transition?.inputs ?? inputs, recipe, shashlikCut);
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
        ctx.save();
        if (shownState.product === 'egg') ctx.translate(0, -OMELETTE_STOVE_RISE_PX);
        drawPan(ctx, atlas, transition?.state ?? state, panSlide, transition, time, reduce, composition, panMotion);
        ctx.restore();
        return;
    }
    const moonMix = step?.params.product === 'moon_porridge';
    if (shown?.verb === 'mix' || step?.verb === 'mix' && !moonMix) {
        const usesIngredients = moonMix || ['potato_mash', 'thirteen_noodles'].includes(step?.params.product);
        const mixture = shownState ?? mix.create(step.params, undefined, usesIngredients ? inputs : []);
        const salad = mixture.product === 'salad';
        const saladCuts = salad ? (transition?.inputs ?? inputs).flatMap(portion => portion.uneven ?? []) : undefined;
        ctx.save();
        if (mixture.product === 'thirteen_vortex') ctx.translate(0, -POT_STOVE_RISE_PX);
        drawBowl(ctx, atlas, mixture, whisk, transition, reduce,
            salad ? recipe?.ingredients : composition, bowlMotion, time, saladCuts);
        ctx.restore();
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
        const stoppedOverHeat = soup.moon && soup.zone === 'burnt' && soup.result?.auto;
        const phase = shown.id === 'avocado_toast_poach' ? 'frying' : soup.phase;
        const resting = transition ? (stoppedOverHeat ? POT.burner : POT.stoveRest)
            : potPosition(potGrip, phase, false, POT.stoveRest);
        const from = transition ? transition.potPosition ?? POT.burner : potTravel?.from;
        const elapsed = transition?.age ?? time - (potTravel?.at ?? time);
        const position = settlePotPosition(from, resting, elapsed, reduce);
        ctx.save();
        ctx.translate(0, -POT_STOVE_RISE_PX);
        if (potGrip?.mode === 'drag' && potGrip.phase === 'ready') drawBurnerTarget(ctx, potOverBurner(position));
        drawRestingPotShadow(ctx, position, soup.flares ? 'dragon_punch' : shown.params.product);
        if (!drawFondantLatteHeat(ctx, atlas, shown.params.product, soup, position, time, transition, reduce, POT_SETTLE_SEC)) {
            drawPot(ctx, atlas, soup, position, time, reduce, shown.output, composition, potGrip,
                transition?.inputs ?? inputs, twelveGrip, twelveRelease, recipe?.id, transition?.age, recipe);
        }
        ctx.restore();
        if (!transition) drawMeter(ctx, soup, viewTop);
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
