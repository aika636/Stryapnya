import { ELEVEN_SHAPES, bliniFillStage, bliniFoldedFrame, bliniHeatStage, elevenPortion, elevenStewFrame, meatballStage, mimosaStage,
    spratLidStuck, spratBreadFrameStage, spratToastFrame } from '../data/party-eleven-art.js?v=0.13.1';
import { BLINI_FILLINGS } from '../data/party-eleven-recipes.js?v=0.13.1';
import { PLATE, PLATE_LAYOUTS } from '../data/plate-layouts.js?v=0.13.1';
import { BALANCE } from '../core/balance.js?v=0.13.1';
import { shapeInTarget } from '../core/verbs/shape.js?v=0.13.1';
import { PAL } from './atlas.js?v=0.13.1';
import { portionFrame } from './portions.js?v=0.13.1';
import { drawDoseStream } from './pour-effects.js?v=0.13.1';
import { drawFillingBlend, drawFillingLayer, isFillingBowl } from './filling-bowls.js?v=0.13.1';
import { drawMinceInclusions } from './mix-art.js?v=0.13.1';

const PLATE_FOOT = PLATE.y + 31;
const BOARD_FOOT = 185;
const MEATBALL_REMAINDER_X = 56;
const MEATBALL_REMAINDER_BOXES = [{ w: 46, h: 36 }, { w: 33, h: 26 }];
const MINCE_BOARD_BOX = { w: 82, h: 62 };
const CARRY_BOX = { w: 42, h: 31 };
const RING_RELEASE_FRACTION = 0.63;
const SPRAT_CAN_BOX = { w: 52, h: 48 };
const SPRAT_CAN_X = 72;
const SPRAT_OPEN_X = 90;
const SPRAT_LID = { hingeX: 18, hingeY: -26, w: 29, h: 17, tip: 0.83 };
const SPRAT_FIRST_PULL = 0.46;
const SPRAT_LID_OPEN_DEPTH = 0.52;
const SPRAT_TOPPING_PAIR_GAP = 13;
const SPRAT_FORK_BOX = { w: 66, h: 64 };
const SPRAT_SCOOP_DEPTH = 0.35;
const SPRAT_RIM_CLEAR_DEPTH = 0.62;
const SPRAT_LIFT_PX = 29;
export const MAYONNAISE_SPREAD_SEC = 0.52;
const MAYONNAISE_PATH = { left: 61, right: 121, y: 145 };
const MAYONNAISE_COLORS = { edge: '#c4ae80', body: '#f3e7c2', light: '#fff5db' };
const MAYONNAISE_BOX = { w: 29, h: 36 };
const OPEN_MAYONNAISE = { w: 25, h: 36, noseX: 23, noseY: 3, angle: Math.PI * 0.84 };
const GARLIC_CLOVE_BOX = { w: 18, h: 13 };
const GRATE_PRODUCT_BOX = { w: 29, h: 22 };
const MIMOSA_GRATER = 'herring.grater';
const GRATER_BOX = { w: 55, h: 71 };
const GRATER_LIFT_PX = 9;
const GRATER_FACE_INSET_PX = 24;
const GRATER_FACE_OFFSET_X = -8;
const GRATING_STROKE_PX = 15;
const GRATED_PILE_BOX = { w: 43, h: 27 };
const GRATED_COARSE_BOX = { w: 12, h: 9 };
const GRATED_COARSE_SCALE = { x: .78, y: .76 };
const GRATED_PACKED_SCALE = { x: 1.12, y: .72 };
const MIMOSA_CAN_X = 90;
const MIMOSA_FORK_OFFSET_X = 2;
const MIMOSA_CAN_SCALE = 2;
const MIMOSA_GRATE_FOOD = [
    { id: 'potato', x: 48 },
    { id: 'carrot', x: 96 },
    { id: 'white', x: 144 },
];
const GRATE_PARTICLE_OFFSETS = [0, -7, 5, -3, 8];
const GRATE_PARTICLE_SIZE = { w: 4, h: 3 };
const YOLK_PRODUCT_BOX = { w: 27, h: 24 };
const YOLK_GRATER_BOTTOM = 111;
const YOLK_GRATER_ANGLE = Math.PI / 3;
const YOLK_LAYER_Y = 119;
const GRATER_TOUCH_MARGIN_PX = 7;
const STEW_PAN_BOX = { w: 88, h: 72 };
const BLINI_PLATE_BOX = { w: 96, h: 74 };
const BLINI_PLATE_DROP = { x: PLATE.x, y: PLATE.y };
const STEW_ON_PLATE = { w: 60, h: 56, left: 29, top: 31, radiusX: 24, radiusY: 15 };

function drawContained(ctx, atlas, frame, box, x, bottom) {
    const size = atlas.frameSize?.(frame);
    const scale = size ? Math.min(box.w / size.width, box.h / size.height) : 1;
    const w = size ? size.width * scale : box.w;
    const h = size ? size.height * scale : box.h;
    atlas.drawFrameBox(ctx, frame, { x: x - w / 2, y: bottom - h, w, h });
}

function drawSmall(ctx, atlas, frame, point) {
    drawContained(ctx, atlas, frame, CARRY_BOX, point.x, point.y + 8);
}

export function drawSpratToppingPairs(ctx, atlas, frame, { x, y }) {
    drawSmall(ctx, atlas, frame, { x: x - SPRAT_TOPPING_PAIR_GAP, y: y + 4 });
    drawSmall(ctx, atlas, frame, { x: x + SPRAT_TOPPING_PAIR_GAP, y: y - 5 });
}

function drawMinceOnBoard(ctx, atlas, box, x) {
    drawContained(ctx, atlas, ELEVEN_SHAPES.meatballs[0], box, x, BOARD_FOOT);
    const scale = box.w / MINCE_BOARD_BOX.w;
    drawMinceInclusions(ctx, atlas, { x, y: BOARD_FOOT - 19 * scale }, 1.2 * scale);
}

function drawMeatballSide(ctx, atlas, portion, frame, zone) {
    if (portion.id === 'potato_mash.mixed') {
        atlas.draw(ctx, `serve.${portionFrame(portion)}`, zone.x, zone.y + 13);
        return;
    }
    const { w, h, left, top, radiusX, radiusY } = STEW_ON_PLATE;
    ctx.save();
    ctx.beginPath();
    // В исходном кадре соус занимает чашу сковороды; ручка и борт остаются за маской.
    ctx.ellipse(zone.x, zone.y, radiusX, radiusY, -0.08, 0, 2 * Math.PI);
    ctx.clip();
    atlas.drawFrameBox(ctx, frame, { x: zone.x - left, y: zone.y - top, w, h });
    ctx.restore();
}

function drawBliniPlate(ctx, atlas, frame, point = BLINI_PLATE_DROP) {
    const { w, h } = BLINI_PLATE_BOX;
    atlas.drawFrameBox(ctx, frame, { x: point.x - w / 2, y: point.y + PLATE_FOOT - PLATE.y - h, w, h });
}

function shapeFrame(state, inputs, recipe) {
    const frames = ELEVEN_SHAPES[state.form];
    const done = state.phase === 'done';
    const pressed = state.pressure.length > 0;
    const good = state.result?.outcome === 'even';
    const tags = inputs[0]?.tags ?? [];
    switch (state.form) {
        case 'mimosa_open':
            return frames[Number(done || pressed)];
        case 'mimosa_fish':
            return frames[done ? 2 : pressed || state.depth > 0 ? 1 : 0];
        case 'sprat_rub':
            return elevenPortion(inputs[0], recipe);
        case 'meatballs':
            return done && !good ? frames.at(-1) : frames[state.pressure.length];
        case 'blini_fold': {
            const filling = recipe?.filling ?? inputs[0]?.ingredients?.find(product => Object.hasOwn(BLINI_FILLINGS, product));
            const folded = done || pressed;
            if (!filling) return folded ? frames[1] : frames[0];
            if (!folded) return `blini.${filling}.filled.${bliniFillStage(tags)}`;
            if (!done) return `blini.${filling}.half.${bliniHeatStage(tags)}`;
            const foldTags = done && !good ? [...tags, 'blini_fold_crooked'] : tags;
            return bliniFoldedFrame(filling, foldTags);
        }
    }
}

function drawSpratLid(ctx, atlas, canX, opened) {
    const { hingeX, hingeY, w, h, tip } = SPRAT_LID;
    ctx.save();
    ctx.translate(canX + hingeX, BOARD_FOOT + hingeY);
    ctx.rotate(tip * opened);
    atlas.drawFrameBox(ctx, 'sprat.can.lid', { x: -w, y: -h / 2, w, h });
    ctx.restore();
}

function drawSpratOpening(ctx, atlas, state) {
    const done = state.phase === 'done';
    const firstPull = state.pressure.length > 0;
    const depth = Math.min(state.depth / SPRAT_LID_OPEN_DEPTH, 1);
    const opening = firstPull
        ? SPRAT_FIRST_PULL + (1 - SPRAT_FIRST_PULL) * depth
        : SPRAT_FIRST_PULL * depth;
    const frame = opening > 0 || done ? 'sprat.can' : 'sprats.raw';
    drawContained(ctx, atlas, frame, SPRAT_CAN_BOX, SPRAT_OPEN_X, BOARD_FOOT);
    if (done && state.result.outcome === 'crooked') drawSpratLid(ctx, atlas, SPRAT_OPEN_X, 1);
    else if (!done && opening > 0) drawSpratLid(ctx, atlas, SPRAT_OPEN_X, opening);
}

function drawSpratLift(ctx, atlas, state, opened) {
    const stuck = spratLidStuck(opened?.tags);
    const canX = stuck ? SPRAT_OPEN_X : SPRAT_CAN_X;
    if (state.phase === 'done') {
        drawContained(ctx, atlas, 'sprat.can.empty', SPRAT_CAN_BOX, canX, BOARD_FOOT);
        if (stuck) drawSpratLid(ctx, atlas, canX, 1);
        const fork = state.result.outcome === 'even' ? 'sprat.fork.whole' : 'sprat.fork.broken';
        drawContained(ctx, atlas, fork, SPRAT_FORK_BOX, 122, BOARD_FOOT);
        return;
    }
    const firstPress = state.pressure[0];
    const scooping = state.depth >= SPRAT_SCOOP_DEPTH;
    const firstPair = firstPress !== undefined;
    const fullFork = firstPair && scooping;
    const can = fullFork ? 'sprat.can.empty' : firstPair || scooping ? 'sprat.can.partial' : 'sprat.can';
    drawContained(ctx, atlas, can, SPRAT_CAN_BOX, canX, BOARD_FOOT);
    if (stuck) drawSpratLid(ctx, atlas, canX, 1);
    if (!firstPair && !scooping) return;
    const broken = firstPress !== undefined && !shapeInTarget(firstPress);
    const climb = Math.min(1, state.depth);
    const quality = broken ? 'broken' : 'whole';
    const fork = `sprat.fork.${quality}${fullFork ? '' : '.pair'}`;
    drawContained(ctx, atlas, fork, SPRAT_FORK_BOX, 88 + climb * 24, BOARD_FOOT - climb * SPRAT_LIFT_PX);
    if (climb < SPRAT_RIM_CLEAR_DEPTH) {
        drawContained(ctx, atlas, 'sprat.can.front', SPRAT_CAN_BOX, canX, BOARD_FOOT);
    }
}

function drawGratedParticles(ctx, atlas, frame, x, from, to, depth) {
    if (depth <= 0) return;
    for (const [index, offset] of GRATE_PARTICLE_OFFSETS.entries()) {
        const fall = (depth * 2 + index / GRATE_PARTICLE_OFFSETS.length) % 1;
        const y = from + (to - from) * fall * fall;
        drawContained(ctx, atlas, frame, GRATE_PARTICLE_SIZE, x + offset * fall, y);
    }
}

export function hitsMimosaGrater(point, state) {
    if (state.form === 'mimosa_grate') {
        const x = MIMOSA_GRATE_FOOD[state.pressure.length]?.x;
        return inGraterBox(point.x - x, point.y - BOARD_FOOT);
    }
    if (state.form !== 'mimosa_yolk') return false;
    const dx = point.x - PLATE.x;
    const dy = point.y - YOLK_GRATER_BOTTOM;
    const cosine = Math.cos(YOLK_GRATER_ANGLE);
    const sine = Math.sin(YOLK_GRATER_ANGLE);
    return inGraterBox(dx * cosine + dy * sine, dy * cosine - dx * sine);
}

function inGraterBox(x, y) {
    return Math.abs(x) <= GRATER_BOX.w / 2 + GRATER_TOUCH_MARGIN_PX &&
        y >= -GRATER_BOX.h - GRATER_TOUCH_MARGIN_PX && y <= GRATER_TOUCH_MARGIN_PX;
}

function drawMimosaGrating(ctx, atlas, state) {
    const done = state.phase === 'done';
    for (const [index, { id, x }] of MIMOSA_GRATE_FOOD.entries()) {
        if (index > state.pressure.length) break;
        const grated = `mimosa.${id}`;
        if (done || index < state.pressure.length) {
            drawMimosaGratingPile(ctx, atlas, id, grated, x, state.pressure[index]);
            continue;
        }
        const depth = Math.min(1, state.depth);
        const graterBottom = BOARD_FOOT - GRATER_LIFT_PX;
        const faceX = x + GRATER_FACE_OFFSET_X;
        drawContained(ctx, atlas, MIMOSA_GRATER, GRATER_BOX, x, graterBottom);
        if (depth > 0) {
            const pile = { w: GRATED_PILE_BOX.w * depth, h: GRATED_PILE_BOX.h * depth };
            drawContained(ctx, atlas, grated, pile, x, BOARD_FOOT);
        }
        drawGratedParticles(ctx, atlas, grated, faceX, graterBottom, BOARD_FOOT, depth);
        const remaining = Math.max(0.25, 1 - depth * 0.75);
        const produce = { w: GRATE_PRODUCT_BOX.w * remaining, h: GRATE_PRODUCT_BOX.h * remaining };
        const faceY = graterBottom - GRATER_FACE_INSET_PX + depth * GRATING_STROKE_PX;
        drawContained(ctx, atlas, `mimosa.grate.${id}`, produce, faceX, faceY);
    }
}

function drawMimosaGratingPile(ctx, atlas, id, frame, x, depth) {
    const coarse = depth < BALANCE.shape.evenMin;
    const scale = coarse ? GRATED_COARSE_SCALE : GRATED_PACKED_SCALE;
    if (depth === undefined || shapeInTarget(depth)) {
        drawContained(ctx, atlas, frame, GRATED_PILE_BOX, x, BOARD_FOOT);
        return;
    }
    ctx.save();
    ctx.translate(x, BOARD_FOOT);
    ctx.scale(scale.x, scale.y);
    drawContained(ctx, atlas, frame, GRATED_PILE_BOX, 0, 0);
    ctx.restore();
    if (coarse) drawContained(ctx, atlas, `mimosa.grate.${id}`, GRATED_COARSE_BOX, x + GRATED_COARSE_BOX.h, BOARD_FOOT);
}

function drawMimosaYolk(ctx, atlas, state, portion) {
    const stage = mimosaStage(portion.tags);
    const color = stage.startsWith('gray') ? 'gray' : stage === 'pale' ? 'pale' : 'golden';
    const done = state.phase === 'done';
    const depth = Math.min(1, state.depth);
    const coverage = done ? 1 : (state.pressure.length + depth) / state.presses;
    atlas.draw(ctx, 'mimosa.layer.7', PLATE.x, PLATE_FOOT);
    if (coverage > 0) {
        ctx.save();
        if (!done) {
            const spread = Math.sqrt(coverage);
            ctx.beginPath();
            ctx.ellipse(PLATE.x, YOLK_LAYER_Y, 39 * spread, 30 * spread, 0, 0, 2 * Math.PI);
            ctx.clip();
            ctx.globalAlpha *= 0.6 + 0.4 * coverage;
        }
        atlas.draw(ctx, `mimosa.topping.${color}`, PLATE.x, PLATE_FOOT);
        ctx.restore();
    }
    if (done) return;
    ctx.save();
    ctx.translate(PLATE.x, YOLK_GRATER_BOTTOM);
    ctx.rotate(YOLK_GRATER_ANGLE);
    drawContained(ctx, atlas, MIMOSA_GRATER, GRATER_BOX, 0, 0);
    const remaining = 1 - coverage;
    if (remaining > 0) {
        const yolk = color === 'gray' ? 'mimosa.grate.yolk.gray' : 'mimosa.grate.yolk';
        const product = { w: YOLK_PRODUCT_BOX.w * remaining, h: YOLK_PRODUCT_BOX.h * remaining };
        const faceY = -GRATER_FACE_INSET_PX + depth * GRATING_STROKE_PX;
        drawContained(ctx, atlas, yolk, product, GRATER_FACE_OFFSET_X, faceY);
    }
    ctx.restore();
    drawGratedParticles(ctx, atlas, `mimosa.crumb.${color}`, PLATE.x, YOLK_GRATER_BOTTOM, YOLK_LAYER_Y, depth);
}

export function drawElevenShape(ctx, atlas, state, inputs, recipe) {
    if (!ELEVEN_SHAPES[state.form]) return false;
    if (state.form === 'sprat_open') {
        drawSpratOpening(ctx, atlas, state);
        return true;
    }
    if (state.form === 'sprat_lift') {
        drawSpratLift(ctx, atlas, state, inputs[0]);
        return true;
    }
    if (state.form === 'mimosa_grate') {
        drawMimosaGrating(ctx, atlas, state);
        return true;
    }
    if (state.form === 'mimosa_yolk') {
        drawMimosaYolk(ctx, atlas, state, inputs[0]);
        return true;
    }
    const frame = shapeFrame(state, inputs, recipe);
    if (state.form === 'blini_fold') {
        drawBliniPlate(ctx, atlas, frame);
        return true;
    }
    if (frame === 'mimosa.opened' || frame === 'mimosa.fork' || frame === 'mimosa.mashed_can') {
        ctx.save();
        ctx.translate(MIMOSA_CAN_X + (frame === 'mimosa.fork' ? MIMOSA_FORK_OFFSET_X : 0), BOARD_FOOT);
        ctx.scale(MIMOSA_CAN_SCALE, MIMOSA_CAN_SCALE);
        atlas.draw(ctx, frame, 0, 0);
        ctx.restore();
        return true;
    }
    const rolled = state.pressure.length;
    if (state.form === 'meatballs' && state.phase !== 'done') {
        if (!rolled) {
            drawMinceOnBoard(ctx, atlas, MINCE_BOARD_BOX, 90);
            return true;
        }
        drawMinceOnBoard(ctx, atlas, MEATBALL_REMAINDER_BOXES[rolled - 1], MEATBALL_REMAINDER_X);
    }
    drawContained(ctx, atlas, frame, { w: 82, h: 62 }, 90, BOARD_FOOT);
    if (state.form === 'sprat_rub' && state.phase !== 'done') {
        const secondToast = state.pressure.length > 0;
        const x = (secondToast ? 108 : 87) - Math.min(1, state.depth) * 14;
        const y = BOARD_FOOT - (secondToast ? 14 : 31);
        drawContained(ctx, atlas, 'sprat.garlic.clove', GARLIC_CLOVE_BOX, x, y);
    }
    return true;
}

function drawPlateTarget(ctx, zone) {
    const { x, y, radiusX, radiusY } = zone;
    ctx.beginPath();
    ctx.ellipse(x, y, radiusX, radiusY, 0, 0, 2 * Math.PI);
    ctx.strokeStyle = PAL.cream;
    ctx.stroke();
}

function drawBliniAssembly(ctx, atlas, state, portions, controls, filling) {
    const { layout, placements } = state;
    const [base, topping] = portions;
    const { homes, zones } = PLATE_LAYOUTS[layout];
    if (!base) return;
    const carry = controls?.carry;
    const stage = bliniFillStage(base.tags ?? []);
    let frame = `blini.open.${stage}`;
    if (layout.startsWith('blini_serve_')) {
        frame = bliniFoldedFrame(layout.slice('blini_serve_'.length), base.tags ?? []);
    } else if (placements[1]) {
        frame = `blini.${layout.slice('blini_fill_'.length)}.filled.${stage}`;
    }
    if (!placements[0] && controls?.targetPortion === base.id) {
        drawPlateTarget(ctx, zones[0]);
    }
    const position = placements[0] ? BLINI_PLATE_DROP : carry?.portion === base.id ? carry : homes[0];
    drawFillingBlend(ctx, filling, () => drawBliniPlate(ctx, atlas, `blini.open.${stage}`, position),
        () => drawBliniPlate(ctx, atlas, frame, position));
    if (topping && !placements[1] && controls?.targetPortion === topping.id) {
        drawPlateTarget(ctx, { ...zones[1], radiusX: 18, radiusY: 9 });
    }
    if (topping && !placements[1] && !isFillingBowl(layout, 1, topping.id)) {
        const source = carry?.portion === topping.id ? carry : homes[1];
        drawSmall(ctx, atlas, topping.id + '.raw', source);
    }
}

function stagedPlate(state, portions, progress) {
    const { layout, placements } = state;
    const count = placements.filter(Boolean).length;
    const tags = portions.flatMap(portion => portion?.tags ?? []);
    if (layout === 'mimosa_layers') return `mimosa.layer.${count}`;
    if (!count) return null;
    if (layout === 'mimosa') {
        const stage = mimosaStage(tags);
        if (state.phase === 'opening') return elevenPortion(portions[0]);
        if (progress < RING_RELEASE_FRACTION) return `mimosa.intact.${stage}`;
        return `mimosa.serve.${stage}`;
    }
    if (layout === 'meatballs_mash') return count === 2 ? `meatballs.serve.${meatballStage(tags)}` : null;
    return null;
}

function drawSpratMayonnaise(ctx, atlas, x, y, tilted) {
    if (!tilted) {
        drawContained(ctx, atlas, 'big.mayonnaise', MAYONNAISE_BOX, x, y);
        return;
    }
    ctx.save();
    ctx.translate(x, y);
    const { w, h, noseX, noseY, angle } = OPEN_MAYONNAISE;
    ctx.rotate(angle);
    atlas.drawFrameBox(ctx, 'dose.mayonnaise', { x: -noseX, y: -noseY, w, h });
    ctx.restore();
}

function drawSpratAssembly(ctx, atlas, state, portions, controls, motion) {
    const [base, topping] = portions;
    if (!base || !topping) return;
    const { layout, placements } = state;
    const tags = [...(base.tags ?? []), ...(topping.tags ?? [])];
    const bread = spratBreadFrameStage(base.tags ?? []);
    const finished = Boolean(placements[1]);
    let frame;
    if (layout === 'sprat_spread') {
        frame = finished ? `sprat.spread.${bread}` : `sprat.plate.toast.${bread}`;
    } else if (layout === 'sprat_top') {
        const product = topping.id.split('.').at(-1).replace('_sliced', '');
        frame = finished ? spratToastFrame(product, tags, true) : `sprat.spread.${bread}`;
    } else {
        frame = spratToastFrame(layout.split('_').at(-1), tags, !finished);
    }
    const release = motion?.release;
    const spreadTime = layout === 'sprat_spread' && release ? motion.time - release.at : MAYONNAISE_SPREAD_SEC;
    if (finished && spreadTime < MAYONNAISE_SPREAD_SEC) {
        const progress = spreadTime / MAYONNAISE_SPREAD_SEC;
        const x = MAYONNAISE_PATH.left + (MAYONNAISE_PATH.right - MAYONNAISE_PATH.left) * progress;
        atlas.draw(ctx, `sprat.plate.toast.${bread}`, PLATE.x, PLATE_FOOT);
        ctx.save();
        ctx.beginPath();
        ctx.rect(MAYONNAISE_PATH.left, 0, x - MAYONNAISE_PATH.left, PLATE_FOOT);
        ctx.clip();
        atlas.draw(ctx, frame, PLATE.x, PLATE_FOOT);
        ctx.restore();
        drawSpratMayonnaise(ctx, atlas, x, MAYONNAISE_PATH.y - 6, true);
        drawDoseStream(ctx, { x, y: MAYONNAISE_PATH.y - 6 }, MAYONNAISE_PATH.y, 0, 0.6,
            motion.time, MAYONNAISE_COLORS, false, 1);
    } else atlas.draw(ctx, frame, PLATE.x, PLATE_FOOT);
    if (finished || controls?.hiddenSources?.has(1)) return;
    const { homes, zones } = PLATE_LAYOUTS[layout];
    const carry = controls?.carry;
    if (controls?.targetPortion === topping.id) drawPlateTarget(ctx, zones[1]);
    if (controls?.hideCarry && carry?.portion === topping.id) return;
    const sprite = elevenPortion(topping) ?? topping.id + '.raw';
    const point = carry?.portion === topping.id ? carry : homes[1];
    if (layout === 'sprat_spread') {
        drawSpratMayonnaise(ctx, atlas, point.x, point.y + 8, false);
    } else if (topping.id === 'sprat_toasts.lifted') {
        drawContained(ctx, atlas, sprite, SPRAT_FORK_BOX, point.x, point.y + 10);
    } else if (layout === 'sprat_top') {
        drawSpratToppingPairs(ctx, atlas, sprite, point);
    } else drawSmall(ctx, atlas, sprite, point);
}

function drawSpratPlate(ctx, atlas, state, portions, controls) {
    const { layout, placements } = state;
    const { homes, zones } = PLATE_LAYOUTS[layout];
    const [base] = portions;
    if (!base) return;
    const carry = controls?.carry;
    const product = layout.split('_').at(-1);
    const frame = spratToastFrame(product, base.tags ?? []);
    if (!placements[0] && controls?.targetPortion === base.id) {
        drawPlateTarget(ctx, zones[0]);
    }
    const position = placements[0] ? PLATE : carry?.portion === base.id ? carry : homes[0];
    atlas.draw(ctx, frame, position.x, position.y + PLATE_FOOT - PLATE.y);
}

export function drawElevenPlate(ctx, atlas, state, portions, recipe, controls, progress = 1, motion, filling) {
    const { layout, placements } = state;
    if (layout.startsWith('blini_fill_') || layout.startsWith('blini_serve_')) {
        drawBliniAssembly(ctx, atlas, state, portions, controls, filling);
        return true;
    }
    if (layout === 'sprat_spread' || layout === 'sprat_top' || layout.startsWith('sprat_build_')) {
        drawSpratAssembly(ctx, atlas, state, portions, controls, motion);
        return true;
    }
    if (layout.startsWith('sprat_serve_')) {
        drawSpratPlate(ctx, atlas, state, portions, controls);
        return true;
    }
    const namedLayout = ['mimosa_layers', 'mimosa', 'meatballs_mash'].includes(layout);
    if (!namedLayout) return false;
    const { frame, homes, zones } = PLATE_LAYOUTS[layout];
    const staged = stagedPlate(state, portions, progress);
    const plated = staged;
    const previousLayer = () => atlas.draw(ctx, `mimosa.layer.${placements.filter(Boolean).length - 1}`, PLATE.x, PLATE_FOOT);
    drawFillingLayer(ctx, filling, previousLayer, () => atlas.draw(ctx, plated ? staged : frame, PLATE.x, PLATE_FOOT));
    if (layout === 'mimosa' && plated && state.phase === 'done' && progress < RING_RELEASE_FRACTION) {
        const lift = progress / RING_RELEASE_FRACTION;
        drawContained(ctx, atlas, 'herring.ring', { w: 73, h: 65 }, PLATE.x, PLATE_FOOT - 12 - lift * 94);
    }
    if (layout === 'mimosa_layers') {
        if (controls?.targetPortion) {
            const layers = placements.filter(Boolean).length;
            drawPlateTarget(ctx, { x: PLATE.x, y: 148 - layers * 2, radiusX: 21, radiusY: 9 });
        }
        return true;
    }
    const drawSlot = (portion, index) => {
        if (!portion || !placements[index] && controls?.hiddenSources?.has(index)) return;
        const carry = controls?.carry;
        const sprite = elevenPortion(portion, recipe) ?? {
            'potato_mash.mixed': portion.tags?.includes('tender') ? 'potato_mash.mixed.tender' : 'potato_mash.mixed.lumpy_mash',
        }[portion.id] ?? portion.id + '.raw';
        if (carry?.portion === portion.id) {
            if (controls.hideCarry) return;
            drawSmall(ctx, atlas, sprite, carry);
        } else if (!placements[index]) {
            drawSmall(ctx, atlas, sprite, homes[index]);
        } else if (placements[index] && !staged && layout === 'meatballs_mash') {
            drawMeatballSide(ctx, atlas, portion, sprite, zones[index]);
        } else if (placements[index] && !staged) {
            drawSmall(ctx, atlas, sprite, zones[index]);
        }
    };
    portions.forEach(drawSlot);
    return true;
}

export function drawElevenPot(ctx, atlas, frames, state, position, time, reduce) {
    if (!frames) return false;
    const { x, y } = position;
    if (state.phase === 'frying') atlas.draw(ctx, 'flame', 90, 193, reduce ? 0 : time);
    const stage = state.zone === 'monolith' ? 'burnt' : state.zone;
    // Pale содержит спокойную воду на уровне стенок, то же состояние перед прогревом.
    const waterStage = stage === 'raw' && ['sprat_egg', 'mimosa_eggs', 'mimosa_vegetables'].includes(state.elevenProduct)
        ? 'pale' : stage;
    const frame = state.elevenStewTags
        ? elevenStewFrame(state.elevenStewTags, stage)
        : frames[['raw', 'pale', 'golden', 'overdone', 'burnt'].indexOf(waterStage)];
    if (state.elevenStewTags) {
        drawContained(ctx, atlas, frame, STEW_PAN_BOX, x, y);
    } else {
        atlas.draw(ctx, frame, x, y);
    }
    return true;
}
