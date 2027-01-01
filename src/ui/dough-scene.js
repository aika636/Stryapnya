import { looseRoll } from '../core/verbs/cut.js?v=0.13.1';
import { thirteenHeatPortion } from '../data/party-thirteen-art.js?v=0.13.1';
import { twelveOvenFrame } from '../data/party-twelve-art.js?v=0.13.1';
import { drawElevenShape } from './party-eleven-scene.js?v=0.13.1';
import { drawNewYearShape } from './new-year-scene.js?v=0.13.1';
import { NEW_YEAR_OVEN } from '../data/new-year-art.js?v=0.13.1';
import { POPULAR_TOPPINGS } from '../data/popular-frames.js?v=0.13.1';
import { drawShawarma } from './shawarma.js?v=0.13.1';
import { BALANCE } from '../core/balance.js?v=0.13.1';
import { OVEN_TRAY, ovenCanRotate } from '../core/oven.js?v=0.13.1';
import { COOKIE_FORMS, pelmeniSeal, pocketSeamOpen, shapeInTarget, SHAPE_BOARD, SHAPE_MOVE_SEC, SHAPE_SIZES } from '../core/verbs/shape.js?v=0.13.1';
import { depthFrame, PAL } from './atlas.js?v=0.13.1';
import { drawBrowning, ovenBrowning } from './oven-browning.js?v=0.13.1';
import { drawBoardPiece, drawUniformFrameBox } from './cut-board-fit.js?v=0.13.1';
import { shashlikCutPieces } from './cut-art-geometry.js?v=0.13.1';

const FORMED_LOAF = { x: SHAPE_BOARD.x, y: SHAPE_BOARD.y, width: 89, height: 24.5, angle: .19 };
const DOUGH_ANGLE = 0.19;
const SAMPLE_ROW = { y: 193, gap: 34, width: 30, height: 22 };
const SHAPE_ROW_GAP_PX = 32;
const HAND_FORM_SCALE = .53;
const PASTRY_START = { width: 32, height: 26 };
const CUTTER_PIECE_SCALE = .5;
const PELMENI_WRAPPER = { width: 49, height: 38 };
const CHERRY_FOLD_START = 0.24;
const CHERRY_FOLD_TRAVEL_PX = 12;
const PATTY_START = {
    syrniki: { width: 27, height: 25 },
    cutlet: { width: 48, height: 30 },
};
const TRAY_BOUNDS = { x: -48.5, y: -26, w: 97, h: 42 };
const CUPCAKE_TRAY = { x: -48.5, y: -22, w: 97, h: 38 };
const CUPCAKE_ROWS = [{ columns: [-26, 0, 26], bottom: 6, width: 22, height: 22, shadow: false }];
const PASTRY_PORTION_ON_TRAY = { x: -32, y: -31, w: 64, h: 38 };
const PASTRY_FEET = [{ x: -16, y: -7 }, { x: 16, y: -7 }, { x: 0, y: 6 }];
const PASTRY_FOOT_SIZE = { w: 25, h: 12 };
const COOKIE_ROWS = [
    { columns: [0], bottom: -10, width: 17, height: 12 },
    { columns: [-21, 21], bottom: 6, width: 18, height: 13 },
];
const BOAT_ON_TRAY = { x: -37, y: -24, w: 74, h: 35 };
const CHEESECAKE_SCALE = { inside: .62, extended: .86 };
const LASAGNA_ON_RACK = { x: -37, y: -28, w: 74, h: 35 };
const LASAGNA_RACK_POSE = { x: -6, y: -3, crossSlope: .26, depthSlope: -.58 };
const MUSSELS_ON_RACK = { x: -50, y: -39, w: 100, h: 46 };
const FONDANT_ON_RACK = { x: -23, y: -40, w: 46, h: 47 };
const LOAF_ON_TRAY = { x: -33, y: -22, w: 66, h: 32 };
const CAKE_ON_TRAY = { x: -30, y: -24, w: 60, h: 33 };
const TRAY_SHADOW = { depth: 1.6, edge: '#60402B52', contact: '#60402B72' };
const MAX_UNEVEN_SHADE = 0.25;
const FILLING_SIZE = { width: 21, height: 12 };
const ROLL_MAT_CENTER = { x: 90, y: 156 };
const ROLL_MAT_HALF = { width: 52, height: 29 };

export function hitsRollMat({ x, y }) {
    return Math.abs(x - ROLL_MAT_CENTER.x) <= ROLL_MAT_HALF.width &&
        Math.abs(y - ROLL_MAT_CENTER.y) <= ROLL_MAT_HALF.height;
}
const ROLL_SEAT_PX = 7;
const DOOR = { x: 23, y: 98, w: 134, h: 75 };
const OPEN_DOOR = { x: 4, y: 96, w: 172, h: 115 };
const RACK = { halfWidth: 51, frontY: 144, reach: 39, flare: 12, bars: 11 };
const TRAY_INSIDE = { scaleX: 0.93, scaleY: 0.55 };
const TRAY_EXTENDED = { scaleX: 1.18, scaleY: 1.04 };
const SLIDE_SEC = 0.32;
const TURN_TILT = 0.055;
const WINDOW = { x: 32, y: 116, w: 116, h: 49 };
const RACK_CONTACT_INSET_PX = 1.5;
const PIZZA_TOPPING_SHADE = [0, 0.15, 0.26, 0.69];
const CRUST_SHADE = '#813b15';
const ovenPieceLayers = new WeakMap();
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function box(ctx, atlas, frame, x, y, w, h) {
    if (atlas.has(frame)) atlas.drawFrameBox(ctx, frame, { x: x - w / 2, y: y - h / 2, w, h });
    else atlas.draw(ctx, frame, x, y + h / 2);
}

function pressureColor(depth) {
    if (shapeInTarget(depth)) return '#C9E495';
    return depth > BALANCE.shape.evenMax ? PAL.orange : PAL.cream;
}

function drawContour(ctx, rx, ry, depth) {
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.setLineDash([3, 2]);
    ctx.lineWidth = 3;
    ctx.strokeStyle = PAL.choc;
    ctx.stroke();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = pressureColor(depth);
    ctx.stroke();
    ctx.setLineDash([]);
}

function drawCherryFold(ctx, atlas, x, y, width, height, depth) {
    box(ctx, atlas, 'shape.vareniki.cherry', x, y, width, height);
    const fold = clamp((depth - CHERRY_FOLD_START) / (BALANCE.shape.evenMin - CHERRY_FOLD_START), 0, 1);
    if (fold === 0) return;
    const rise = (1 - fold) * CHERRY_FOLD_TRAVEL_PX;
    const flapHeight = height * (0.55 + 0.45 * fold);
    ctx.save();
    ctx.globalAlpha *= Math.min(1, fold * 4);
    box(ctx, atlas, 'shape.vareniki.cherry.flap', x, y - rise + (height - flapHeight) / 2, width, flapHeight);
    ctx.restore();
}

function sampleDimensions(form, depth, raw, scale) {
    const [radiusX, radiusY] = SHAPE_SIZES[form];
    const spread = Math.min(BALANCE.shape.pressLimit, depth);
    return {
        width: (raw.width + (radiusX * 2 - raw.width) * spread) * scale,
        height: (raw.height + (radiusY * 2 - raw.height) * spread) * scale,
    };
}

function sampleSeat(state, index, origin) {
    const rowX = SHAPE_BOARD.x + (index - (state.presses - 1) / 2) * SHAPE_ROW_GAP_PX;
    const age = (state.pressAge ?? SHAPE_MOVE_SEC) + (state.displayAge ?? 0);
    const travel = index === state.pressure.length - 1 ? Math.min(1, age / SHAPE_MOVE_SEC) : 1;
    return {
        x: origin.x + (rowX - origin.x) * travel,
        y: origin.y + (SAMPLE_ROW.y - origin.y) * travel,
    };
}

function drawShapeSamples(ctx, atlas, state, inputs) {
    const { x, y } = SHAPE_BOARD;
    const { form, pressure, depth } = state;
    const [radiusX, radiusY] = SHAPE_SIZES[form];
    const wrapper = ['pelmeni', 'vareniki', 'khinkali'].includes(form);
    const cutlet = form === 'cutlet';
    const cherry = form === 'vareniki' && inputs.some(input => input.ingredients?.includes('sour_cherry'));
    const raw = wrapper ? PELMENI_WRAPPER : PATTY_START[form];
    const drawSample = (x, y, value, working) => {
        const { width, height } = sampleDimensions(form, value, raw, wrapper ? HAND_FORM_SCALE : 1);
        const seam = pelmeniSeal(value);
        let frame = wrapper ? `shape.${form}.${seam}` : `shape.${form}`;
        if (working && value < BALANCE.shape.underMax) {
            if (wrapper) frame = `shape.${form}.filled`;
            else if (cutlet) frame = 'shape.cutlet.raw';
            else frame = atlas.has('bowl.fill.curd.12') ? 'bowl.fill.curd.12' : 'big.curd';
        }
        if (cherry && seam === 'open') drawCherryFold(ctx, atlas, x, y, width, height, value);
        else box(ctx, atlas, frame, x, y, width, height);
    };
    const finished = state.phase === 'done';
    if (!finished && (!wrapper || showNextSample(state))) {
        ctx.save();
        ctx.translate(x, y);
        drawSample(0, 0, depth, true);
        const scale = wrapper ? HAND_FORM_SCALE : 1;
        if (depth > 0 || !wrapper) drawContour(ctx, radiusX * scale, radiusY * scale, depth);
        ctx.restore();
    }
    for (const [index, value] of pressure.entries()) {
        if (wrapper) {
            const point = sampleSeat(state, index, SHAPE_BOARD);
            drawSample(point.x, point.y, value, false);
        } else {
            const sampleX = x + (index - (state.presses - 1) / 2) * SAMPLE_ROW.gap;
            const scale = clamp(value, 0.6, 1.25);
            box(ctx, atlas, `shape.${form}`, sampleX, finished ? y : SAMPLE_ROW.y,
                SAMPLE_ROW.width * scale, SAMPLE_ROW.height * scale);
        }
    }
}

function showNextSample(state) {
    return state.depth > 0 || state.pressAge == null || state.pressAge >= SHAPE_MOVE_SEC;
}

const COOKIE_SHEET = { width: 94, height: 49 };
const CUTTER_OFFSET_PX = 8;
const CUTTER_ROW_GAP_PX = 25;
const CUTTER_COLUMN_GAP_PX = 34;
const COOKIE_HOLE_INSET = .79;
const CUTOUT_WALL_PX = 1.5;
const cookieSheetMasks = new WeakMap();

function cutterPoint(index, presses) {
    const row = Math.floor(index / 2);
    const columns = Math.min(2, presses - row * 2);
    return {
        x: SHAPE_BOARD.x + (index % 2 - (columns - 1) / 2) * CUTTER_COLUMN_GAP_PX,
        y: SHAPE_BOARD.y + (row - (Math.ceil(presses / 2) - 1) / 2) * CUTTER_ROW_GAP_PX,
    };
}

function drawCookieSheet(ctx, atlas, state, width, height) {
    const { x, y } = SHAPE_BOARD;
    const bounds = { x: x - COOKIE_SHEET.width / 2, y: y - COOKIE_SHEET.height / 2,
        w: COOKIE_SHEET.width, h: COOKIE_SHEET.height };
    const dough = state.form === 'doughnut' ? 'dough.round' : 'shortcrust.sheet';
    const owner = ctx.canvas?.ownerDocument;
    if (!state.pressure.length || !owner) {
        atlas.drawFrameBox(ctx, dough, bounds);
        return;
    }
    let mask = cookieSheetMasks.get(ctx.canvas);
    if (!mask) {
        mask = owner.createElement('canvas').getContext('2d');
        mask.canvas.width = bounds.w * 2;
        mask.canvas.height = bounds.h * 2;
        cookieSheetMasks.set(ctx.canvas, mask);
    }
    mask.setTransform(2, 0, 0, 2, 0, 0);
    mask.globalCompositeOperation = 'source-over';
    mask.imageSmoothingEnabled = false;
    mask.clearRect(0, 0, bounds.w, bounds.h);
    atlas.drawFrameBox(mask, dough, { x: 0, y: 0, w: bounds.w, h: bounds.h });
    const cutout = (point, offsetY) => box(mask, atlas, `shape.${state.form}`,
        point.x - bounds.x, point.y - bounds.y + offsetY,
        width * COOKIE_HOLE_INSET, height * COOKIE_HOLE_INSET);
    mask.globalCompositeOperation = 'source-atop';
    mask.filter = 'brightness(.63) saturate(.9)';
    for (const index of state.pressure.keys()) cutout(cutterPoint(index, state.presses), 0);
    mask.filter = 'none';
    mask.globalCompositeOperation = 'destination-out';
    for (const index of state.pressure.keys()) {
        cutout(cutterPoint(index, state.presses), CUTOUT_WALL_PX);
    }
    ctx.drawImage(mask.canvas, bounds.x, bounds.y, bounds.w, bounds.h);
}

function drawCookieShape(ctx, atlas, state) {
    const { form, phase, depth, pressure, presses } = state;
    const [radiusX, radiusY] = SHAPE_SIZES[form].map(radius => radius * CUTTER_PIECE_SCALE);
    const width = 2 * radiusX;
    const height = 2 * radiusY;
    drawCookieSheet(ctx, atlas, state, width, height);
    if (phase !== 'done' && showNextSample(state)) {
        const point = cutterPoint(pressure.length, presses);
        const lift = CUTTER_OFFSET_PX * (1 - clamp(depth, 0, 1));
        ctx.save();
        ctx.translate(point.x, point.y);
        drawContour(ctx, radiusX, radiusY, depth);
        ctx.restore();
        box(ctx, atlas, `cutter.${form}`, point.x, point.y - lift, width, height);
    }
    for (const index of pressure.keys()) {
        const point = sampleSeat(state, index, cutterPoint(index, presses));
        box(ctx, atlas, `shape.${form}`, point.x, point.y, width, height);
    }
}

const SKEWER_STEPS = ['shape.shashlik.empty', 'shape.shashlik.1', 'shape.shashlik.2', 'shape.shashlik'];
const SKEWER_MEAT = [
    { x: 47, y: 149, angle: -0.10 }, { x: 71, y: 146, angle: 0.13 },
    { x: 95, y: 150, angle: 0.09 }, { x: 119, y: 148, angle: -0.13 },
];
const SKEWER_ONION = [
    { x: 145, y: 142, angle: -0.11 }, { x: 154, y: 150, angle: 0.25 }, { x: 141, y: 153, angle: 0.12 },
];
const SKEWER_MEAT_TAKEN = [0, 1, 2];
const SKEWER_ONION_TAKEN = [0, 0, 1];
const SKEWER_FOOD_SHADOW = { rx: 9, ry: 2, opacity: 0.24 };
const PRESSURE_METER = { x: 48, y: 189, width: 84, height: 4 };

function drawSkewer(ctx, atlas, state, cutState) {
    const done = state.phase === 'done';
    const count = done ? state.presses : state.pressure.length;
    if (!done) {
        const meat = shashlikCutPieces(cutState, 0, 'shashlik.meat');
        const onion = shashlikCutPieces(cutState, 1, 'shashlik.onion');
        for (let index = SKEWER_MEAT_TAKEN[count]; index < meat.length; index++) {
            drawBoardPiece(ctx, atlas, meat[index], SKEWER_MEAT[index], { shadow: SKEWER_FOOD_SHADOW });
        }
        for (let index = SKEWER_ONION_TAKEN[count]; index < onion.length; index++) {
            drawBoardPiece(ctx, atlas, onion[index], SKEWER_ONION[index], { shadow: SKEWER_FOOD_SHADOW });
        }
    }
    atlas.draw(ctx, SKEWER_STEPS[count], SHAPE_BOARD.x, SHAPE_BOARD.y);
    if (!done) drawPressureMeter(ctx, state.depth);
}

function drawPressureMeter(ctx, depth) {
    const { x, y, width, height } = PRESSURE_METER;
    const { pressLimit, evenMin, evenMax } = BALANCE.shape;
    const unit = width / pressLimit;
    ctx.fillStyle = PAL.choc;
    ctx.fillRect(x, y, width, height);
    ctx.fillStyle = '#A5CA70';
    ctx.fillRect(x + evenMin * unit, y, (evenMax - evenMin) * unit, height);
    ctx.fillStyle = PAL.cream;
    ctx.fillRect(x + unit * depth - 1, y - 2, 2, height + 4);
}

const TURNOVER_CENTER_Y = 158;
const ROLLER_TRAVEL_PX = 28;
const DOUGH_START = { width: 37, height: 27 };
const FILLING = { y: 168, width: 65, height: 19, startWidth: 29 };

function drawTurnover(ctx, atlas, state) {
    const { x } = SHAPE_BOARD;
    const stage = state.pressure.length;
    const progress = clamp(state.depth, 0, 1);
    if (stage === 0) {
        const [radiusX, radiusY] = SHAPE_SIZES.chebureki;
        const width = DOUGH_START.width + (2 * radiusX - DOUGH_START.width) * progress;
        const height = DOUGH_START.height + (2 * radiusY - DOUGH_START.height) * progress;
        box(ctx, atlas, 'shape.chebureki.disk', x, TURNOVER_CENTER_Y, width, height);
        const rollerY = TURNOVER_CENTER_Y + (progress - 0.5) * ROLLER_TRAVEL_PX;
        atlas.draw(ctx, 'shape.chebureki.roller', x, rollerY);
    } else if (stage === 1 || stage === 2 && state.depth < BALANCE.shape.underMax) {
        const spread = stage === 1 ? progress : 1;
        const width = FILLING.startWidth + (FILLING.width - FILLING.startWidth) * spread;
        atlas.draw(ctx, 'shape.chebureki.disk', x, TURNOVER_CENTER_Y);
        box(ctx, atlas, 'shape.chebureki.mince', x, FILLING.y, width, FILLING.height);
    } else {
        let seam = state.depth < BALANCE.shape.evenMin ? 'closed' : 'sealed';
        if (state.result) seam = state.result.outcome === 'even' ? 'sealed' : 'closed';
        if (state.result?.outcome === 'overpressed' || state.depth >= BALANCE.shape.overMin) seam = 'split';
        atlas.draw(ctx, `shape.chebureki.${seam}`, x, TURNOVER_CENTER_Y);
    }
    if (state.phase !== 'done') drawPressureMeter(ctx, state.depth);
}

const BOAT_DOUGH_START = { width: 44, height: 32 };
const PINCH = { inset: 8, rise: 4 };

function drawBoatShape(ctx, atlas, state) {
    const { x } = SHAPE_BOARD;
    const y = TURNOVER_CENTER_Y;
    const count = state.pressure.length;
    const progress = Math.min(1, state.depth);
    const [radiusX, radiusY] = SHAPE_SIZES.khachapuri;
    const width = radiusX * 2;
    const height = radiusY * 2;
    if (count === 0) {
        const frame = progress < BALANCE.shape.underMax ? 'pizza.mixed' : 'boat.flat';
        const rolledWidth = BOAT_DOUGH_START.width + (width - BOAT_DOUGH_START.width) * progress;
        const rolledHeight = BOAT_DOUGH_START.height + (height - BOAT_DOUGH_START.height) * progress;
        box(ctx, atlas, frame, x, y, rolledWidth, rolledHeight);
    } else if (count === 1) {
        box(ctx, atlas, 'boat.flat', x, y, width, height);
        ctx.save();
        ctx.globalAlpha *= progress;
        box(ctx, atlas, 'boat.empty', x, y, width, height);
        ctx.restore();
    } else {
        const pinch = count === state.presses ? 1 : progress;
        box(ctx, atlas, 'boat.empty', x, y, width - PINCH.inset * pinch, height + PINCH.rise * pinch);
    }
    if (state.phase !== 'done') drawPressureMeter(ctx, state.depth);
}

function drawGnomePocketsShape(ctx, atlas, state) {
    const { x } = SHAPE_BOARD;
    const stage = state.pressure.length;
    const depth = state.depth;
    let frame = 'dough';
    if (stage === 1 && depth > 0) frame = 'filled';
    if (stage >= 2) {
        frame = depth < BALANCE.shape.underMax ? 'filled' : 'closed';
        if (shapeInTarget(depth) || state.result?.outcome === 'even') frame = 'sealed';
        if (depth >= BALANCE.shape.overMin || pocketSeamOpen(state.result?.tags)) frame = 'split';
        else if (state.result && frame === 'filled') frame = 'closed';
    }
    const root = 'shape.gnome_pockets';
    if (stage === 0) {
        const progress = Math.min(1, depth);
        const [radiusX, radiusY] = SHAPE_SIZES.gnome_pockets;
        const width = DOUGH_START.width + (2 * radiusX - DOUGH_START.width) * progress;
        const height = DOUGH_START.height + (2 * radiusY - DOUGH_START.height) * progress;
        box(ctx, atlas, `${root}.dough`, x, TURNOVER_CENTER_Y, width, height);
        atlas.draw(ctx, `${root}.roller`, x, TURNOVER_CENTER_Y + (progress - 0.5) * ROLLER_TRAVEL_PX);
    } else atlas.draw(ctx, `${root}.${frame}`, x, TURNOVER_CENTER_Y);
    if (state.phase !== 'done') drawPressureMeter(ctx, depth);
}


export function drawFormedLoaf(ctx, atlas) {
    const { x, y, width, height, angle } = FORMED_LOAF;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    drawUniformFrameBox(ctx, atlas, 'shape.loaf', { x: -width / 2, y: -height / 2, w: width, h: height });
    ctx.restore();
}

function rolledDoughProgress(state) {
    const completed = state.pressure.reduce((total, depth) => total + Math.min(depth, 1), 0);
    return Math.min(1, (completed + Math.min(state.depth, 1)) / state.presses);
}

function drawPastryShape(ctx, atlas, state, filling) {
    const { x, y } = SHAPE_BOARD;
    const [radiusX, radiusY] = SHAPE_SIZES.pirozhok;
    const frame = depth => depth > BALANCE.shape.evenMax ? `shape.pirozhok.split.${filling}` : 'shape.pirozhok';
    for (const [index, depth] of state.pressure.entries()) {
        const point = sampleSeat(state, index, SHAPE_BOARD);
        const { width, height } = sampleDimensions(state.form, depth, PASTRY_START, HAND_FORM_SCALE);
        box(ctx, atlas, frame(depth), point.x, point.y, width, height);
    }
    if (state.phase === 'done' || !showNextSample(state)) return;
    const { width, height } = sampleDimensions(state.form, state.depth, PASTRY_START, HAND_FORM_SCALE);
    const closing = state.depth >= BALANCE.shape.underMax;
    ctx.save();
    ctx.translate(x, y);
    box(ctx, atlas, closing ? frame(state.depth) : 'dough.round', 0, 0, width, height);
    if (!closing) box(ctx, atlas, `shape.pirozhok.filling.${filling}`, 0, -1,
        FILLING_SIZE.width * HAND_FORM_SCALE, FILLING_SIZE.height * HAND_FORM_SCALE);
    if (state.depth > 0) drawContour(ctx, radiusX * HAND_FORM_SCALE, radiusY * HAND_FORM_SCALE, state.depth);
    ctx.restore();
}

function drawRollShape(ctx, atlas, state, ingredients) {
    const { x, y } = ROLL_MAT_CENTER;
    const suffix = ingredients.includes('salmon') ? '.salmon' : '';
    const progress = rolledDoughProgress(state);
    const packed = state.pressure.length > 0 || state.depth >= BALANCE.shape.underMax;
    if (packed) {
        atlas.draw(ctx, 'serve.roll_mat', x, y);
        const bent = `shape.sushi_roll${suffix}.loose`;
        const irregular = looseRoll(state.result?.tags) || state.pressure.some(depth => !shapeInTarget(depth));
        const frame = irregular && atlas.has(bent) ? bent : 'shape.sushi_roll' + suffix;
        atlas.draw(ctx, frame, x, y + ROLL_SEAT_PX * progress);
    } else {
        atlas.draw(ctx, 'roll.prepared' + suffix, x, y);
        for (const addition of ['avocado', 'sesame']) {
            if (!ingredients.includes(addition)) continue;
            const layer = addition === 'avocado' ? 'avocado.cut' : addition;
            atlas.draw(ctx, `rolls.layer.${layer}`, x, y);
        }
    }
    if (state.phase !== 'done' && state.depth > 0) drawPressureMeter(ctx, state.depth);
}

export function drawShape(ctx, atlas, state, inputs, recipe, shashlikCut) {
    if (state.form !== 'mimosa_yolk') atlas.draw(ctx, 'cut.board.wide', 24, 121);
    if (drawElevenShape(ctx, atlas, state, inputs, recipe) || drawNewYearShape(ctx, atlas, state, inputs)) {
        if (state.phase !== 'done') drawPressureMeter(ctx, state.depth);
        return;
    }
    if (state.form === 'taco_shells') {
        const finished = state.phase === 'done';
        const frame = finished ? 'shape.taco_shells'
            : state.pressure.length ? 'shape.taco_shells.first' : 'shape.taco_shells.dough';
        atlas.draw(ctx, frame, SHAPE_BOARD.x, SHAPE_BOARD.y + 13);
        if (!finished) drawPressureMeter(ctx, state.depth);
        return;
    }
    if (state.form === 'khachapuri') {
        drawBoatShape(ctx, atlas, state);
        return;
    }
    if (state.form === 'gnome_pockets') {
        drawGnomePocketsShape(ctx, atlas, state);
        return;
    }
    if (state.form === 'chebureki') {
        drawTurnover(ctx, atlas, state);
        return;
    }
    if (state.form === 'shawarma') {
        drawShawarma(ctx, atlas, state.result?.tags ?? state.fillingTags, inputs[0]?.sauceAmount ?? 0, state.pressure.length, state.result?.outcome);
        if (state.phase !== 'done') drawPressureMeter(ctx, state.depth);
        return;
    }
    if (state.form === 'shashlik') {
        drawSkewer(ctx, atlas, state, shashlikCut);
        return;
    }
    if (COOKIE_FORMS.includes(state.form) || state.form === 'doughnut') {
        drawCookieShape(ctx, atlas, state);
        return;
    }
    if (['pelmeni', 'syrniki', 'vareniki', 'khinkali', 'cutlet'].includes(state.form)) {
        drawShapeSamples(ctx, atlas, state, inputs);
        return;
    }
    const ingredients = inputs.flatMap(input => input.ingredients ?? []);
    if (state.form === 'sushi_roll') {
        drawRollShape(ctx, atlas, state, ingredients);
        return;
    }
    if (state.form === 'pirozhok') {
        drawPastryShape(ctx, atlas, state, ingredients.includes('apple') ? 'apple' : 'cabbage');
        return;
    }
    const finished = state.phase === 'done';
    if (finished && state.form === 'loaf') {
        drawFormedLoaf(ctx, atlas);
        return;
    }
    if (finished && state.form === 'pizza' && state.result?.outcome === 'even') {
        atlas.draw(ctx, 'pizza.layer.pizza.shaped', SHAPE_BOARD.x, SHAPE_BOARD.y);
        return;
    }
    const depth = finished ? Math.max(...state.pressure) : state.depth;
    const [rx, ry] = SHAPE_SIZES[state.form];
    const spread = rolledDoughProgress(state);
    const { x, y } = SHAPE_BOARD;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(DOUGH_ANGLE);
    if (!finished) drawContour(ctx, rx, ry, depth);
    const flat = spread >= BALANCE.shape.underMax;
    let frame = flat ? 'dough.round' : 'dough.raw';
    if (state.form === 'pizza') frame = flat ? 'shape.pizza' : 'pizza.mixed';
    else if (state.form === 'loaf' && flat) frame = 'shape.loaf';
    else if (finished && flat) frame = `shape.${state.form}`;
    const targetWidth = state.form === 'loaf' ? FORMED_LOAF.width : rx * 2;
    const targetHeight = state.form === 'loaf' ? FORMED_LOAF.height : ry * 2;
    const width = 32 + (targetWidth - 32) * spread;
    const height = 26 + (targetHeight - 26) * spread;
    box(ctx, atlas, frame, 0, 0, width, height);
    ctx.restore();
}

function drawTrayShadow(ctx, { x, y, w, h }, footOffset = 0) {
    const { depth, edge, contact } = TRAY_SHADOW;
    const bottom = y + h;
    const foot = x + w / 2 + footOffset;
    const radius = w * (footOffset ? 0.32 : 0.41);
    ctx.fillStyle = edge;
    ctx.beginPath();
    ctx.ellipse(foot + 1.5, bottom - 1.5, radius, depth * 1.5, -0.07, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = contact;
    ctx.beginPath();
    ctx.ellipse(foot - 1, bottom - 2, radius * 0.78, depth, -0.07, 0, Math.PI * 2);
    ctx.fill();
}

function drawOvenPiece(ctx, atlas, frame, { x, y, w, h }, shade = 0) {
    const owner = ctx.canvas?.ownerDocument;
    if (!shade || !owner || !atlas.has(frame)) {
        box(ctx, atlas, frame, x + w / 2, y + h / 2, w, h);
        return;
    }
    let layer = ovenPieceLayers.get(ctx.canvas);
    if (!layer) {
        layer = owner.createElement('canvas').getContext('2d');
        ovenPieceLayers.set(ctx.canvas, layer);
    }
    layer.canvas.width = Math.ceil(w * 2);
    layer.canvas.height = Math.ceil(h * 2);
    layer.scale(2, 2);
    layer.imageSmoothingEnabled = false;
    atlas.drawFrameBox(layer, frame, { x: 0, y: 0, w, h });
    // Подрумянивание смешивается с цветом корки только внутри силуэта.
    layer.globalCompositeOperation = 'source-atop';
    layer.fillStyle = CRUST_SHADE;
    layer.globalAlpha = shade;
    layer.fillRect(0, 0, w, h);
    ctx.drawImage(layer.canvas, x, y, w, h);
}

function drawTrayRows(ctx, rows, bake, hotSide, shade) {
    for (const { columns, bottom, width, height, shadow = true } of rows) {
        for (const x of columns) {
            const bounds = { x: x - width / 2, y: bottom - height, w: width, h: height };
            if (shadow) drawTrayShadow(ctx, bounds);
            bake(bounds, Math.sign(x) === hotSide ? shade : 0);
        }
    }
}

function drawLasagnaOnRack(ctx, bake) {
    const { x, y, crossSlope, depthSlope } = LASAGNA_RACK_POSE;
    ctx.save();
    ctx.translate(x, y);
    drawTrayShadow(ctx, { x: -20, y: -8, w: 49, h: 13 });
    // Поперечные края формы параллельны перекладинам, боковые идут вдоль прутьев.
    ctx.transform(1, 0, depthSlope, 1, 0, 0);
    ctx.transform(1, crossSlope, 0, 1, 0, 0);
    bake(LASAGNA_ON_RACK);
    ctx.restore();
}

function drawPastriesOnTray(ctx, bake) {
    const { w, h } = PASTRY_FOOT_SIZE;
    for (const { x, y } of PASTRY_FEET) {
        drawTrayShadow(ctx, { x: x - w / 2, y: y - h, w, h });
    }
    bake(PASTRY_PORTION_ON_TRAY);
}

function drawTray(ctx, atlas, state, extension, output, tilt, ingredients) {
    ctx.save();
    const family = output.split('.')[0];
    const rackY = RACK.frontY + RACK.reach * extension;
    const scaleX = TRAY_INSIDE.scaleX + (TRAY_EXTENDED.scaleX - TRAY_INSIDE.scaleX) * extension;
    const scaleY = TRAY_INSIDE.scaleY + (TRAY_EXTENDED.scaleY - TRAY_INSIDE.scaleY) * extension;
    let foot = TRAY_BOUNDS.y + TRAY_BOUNDS.h;
    if (family === 'thirteen_cake') foot = 5;
    else if (['fondant', 'mussels', 'lasagna', 'roast_chicken', ...NEW_YEAR_OVEN].includes(family)) {
        foot = LASAGNA_ON_RACK.y + LASAGNA_ON_RACK.h;
    }
    ctx.translate(OVEN_TRAY.inside.x, rackY - RACK_CONTACT_INSET_PX);
    ctx.scale(scaleX, scaleY);
    ctx.rotate(tilt);
    ctx.translate(0, -foot);
    const [left, right] = state.sideHeat;
    const hotSide = left >= right ? -1 : 1;
    const { zone } = state;
    const browning = Number.isFinite(state.ws) ? ovenBrowning(state) : 1;
    const shade = Math.min(MAX_UNEVEN_SHADE, Math.abs(left - right) / state.center) * Math.min(1, browning, 3 - browning);
    const fallback = `oven.${family}.${zone}`;
    const bake = (key, frame, bounds, uneven = shade, side = hotSide) =>
        drawBrowning(ctx, atlas, key, frame, bounds, browning, uneven, side);
    const bakeOnTray = (key, frame, bounds) => {
        drawTrayShadow(ctx, bounds);
        bake(key, frame, bounds);
    };
    if (family === 'thirteen_cake') {
        const frame = thirteenHeatPortion(output, zone);
        const size = atlas.frameSize('browning.cheesecake.golden') ?? atlas.frameSize(frame);
        let bounds = CAKE_ON_TRAY;
        if (size) {
            const formScale = CHEESECAKE_SCALE.inside + (CHEESECAKE_SCALE.extended - CHEESECAKE_SCALE.inside) * extension;
            const w = size.width * formScale;
            const h = size.height * formScale;
            bounds = { x: -w / 2, y: 5 - h, w, h };
        }
        bakeOnTray('cheesecake', frame, bounds);
        ctx.restore();
        return;
    }
    if (family === 'lasagna') {
        drawLasagnaOnRack(ctx, bounds => bake(family, fallback, bounds));
        ctx.restore();
        return;
    }
    if (family === 'mussels' || family === 'fondant' || family === 'roast_chicken' || NEW_YEAR_OVEN.includes(family)) {
        let key = family;
        let frame = fallback;
        let bounds = LASAGNA_ON_RACK;
        if (state.tornCookies) {
            key = 'gingerbread_torn';
            frame = `oven.gingerbread.torn.${zone}`;
        } else if (state.unevenLayers) {
            key = 'medovik_uneven';
            frame = fallback + '.uneven';
        }
        if (family === 'mussels') {
            frame = twelveOvenFrame(zone);
            bounds = MUSSELS_ON_RACK;
        } else if (family === 'fondant') bounds = FONDANT_ON_RACK;
        bake(key, frame, bounds);
        ctx.restore();
        return;
    }
    const cupcakes = family === 'cupcakes';
    const tray = cupcakes ? 'dose.cupcake_tin' : 'oven.tray';
    const trayBounds = cupcakes ? CUPCAKE_TRAY : TRAY_BOUNDS;
    drawOvenPiece(ctx, atlas, tray, trayBounds);
    if (COOKIE_FORMS.includes(family) || cupcakes) {
        const frame = cupcakes ? fallback : `oven.${family}.single.${zone}`;
        drawTrayRows(ctx, cupcakes ? CUPCAKE_ROWS : COOKIE_ROWS,
            (bounds, uneven) => bake(family, frame, bounds, uneven, 0), hotSide, shade);
    } else if (family === 'khachapuri') {
        const frame = zone === 'raw' ? 'boat.filled' : `boat.${zone}`;
        bakeOnTray(state.splitBoat ? 'boat_split' : 'boat', frame, BOAT_ON_TRAY);
    } else if (family === 'wedges') {
        bakeOnTray(family, fallback, BOAT_ON_TRAY);
    } else if (family === 'pizza') {
        bakeOnTray(family, fallback, CAKE_ON_TRAY);
        const stage = Math.floor(browning);
        const toppingShade = PIZZA_TOPPING_SHADE[stage] +
            (PIZZA_TOPPING_SHADE[Math.min(stage + 1, 3)] - PIZZA_TOPPING_SHADE[stage]) * (browning - stage);
        for (const product of POPULAR_TOPPINGS.pizza) {
            if (ingredients.includes(product)) drawOvenPiece(ctx, atlas, `oven.pizza.topping.${product}`, CAKE_ON_TRAY, toppingShade);
        }
    } else if (family === 'charlotte') {
        bakeOnTray(family, depthFrame(atlas, fallback), CAKE_ON_TRAY);
    } else if (family === 'home_bread') {
        bakeOnTray('loaf', `oven.loaf.${zone === 'pale' ? 'raw' : zone}`, LOAF_ON_TRAY);
    } else if (family.startsWith('pirozhki_')) {
        const frame = zone === 'raw' ? fallback : `table.${output}.${zone}`;
        drawPastriesOnTray(ctx, bounds => bake(family.slice('pirozhki_'.length), frame, bounds));
    }
    atlas.drawFrameBox(ctx, `${tray}.front`, trayBounds);
    ctx.restore();
}

function drawDoor(ctx, atlas, frame, bounds) {
    if (atlas.has(frame)) atlas.drawFrameBox(ctx, frame, bounds);
    else {
        ctx.strokeStyle = PAL.sand;
        ctx.lineWidth = 3;
        ctx.strokeRect(bounds.x, bounds.y, bounds.w, bounds.h);
    }
}

function drawRails(ctx, extension) {
    const center = OVEN_TRAY.inside.x;
    const frontY = RACK.frontY + extension * RACK.reach;
    const halfWidth = RACK.halfWidth + extension * RACK.flare;
    ctx.save();
    ctx.beginPath();
    // Продолжение прутьев из спрайта над откинутой дверцей.
    for (let i = 1; i <= RACK.bars; i++) {
        const offset = 2 * i / (RACK.bars + 1) - 1;
        ctx.moveTo(center + offset * RACK.halfWidth, RACK.frontY);
        ctx.lineTo(center + offset * halfWidth, frontY);
    }
    ctx.strokeStyle = PAL.ink;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = PAL.sand;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(center - RACK.halfWidth, RACK.frontY);
    ctx.lineTo(center - halfWidth, frontY);
    ctx.lineTo(center + halfWidth, frontY);
    ctx.lineTo(center + RACK.halfWidth, RACK.frontY);
    ctx.strokeStyle = PAL.dark;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = PAL.sand;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
}

function trayExtension(state, travel, reduce, resultAge) {
    const progress = clamp(travel / BALANCE.oven.trayTravelPx, -1, 1);
    if (state.phase === 'ready') return 1 + Math.min(progress, 0);
    // При перетаскивании противень уже проехал весь путь до отпускания.
    const leaving = state.phase === 'done';
    const elapsed = leaving ? resultAge : state.t;
    const slide = reduce || state.trayMoved ? 1 : Math.min(1, elapsed / SLIDE_SEC);
    if (leaving) return slide;
    return Math.max(1 - slide, progress);
}

export function drawOven(ctx, atlas, step, state, grip, reduce, ingredients = [], resultAge = SLIDE_SEC) {
    const dx = grip ? grip.last.x - grip.start.x : 0;
    const dy = grip ? grip.last.y - grip.start.y : 0;
    const vertical = Math.abs(dy) > Math.abs(dx);
    const extension = trayExtension(state, vertical ? dy : 0, reduce, resultAge);
    const doorOpen = state.phase !== 'frying' || extension > 0;
    if (doorOpen) {
        drawDoor(ctx, atlas, 'oven.door.open', OPEN_DOOR);
        drawRails(ctx, extension);
        drawTray(ctx, atlas, state, extension, step.output, 0, ingredients);
        if (state.zone === 'burnt') {
            atlas.draw(ctx, 'smoke', WINDOW.x + WINDOW.w * .58, WINDOW.y + WINDOW.h * .87, reduce ? 0 : state.t);
        }
        return;
    }
    ctx.save();
    ctx.beginPath();
    ctx.rect(WINDOW.x, WINDOW.y, WINDOW.w, WINDOW.h);
    ctx.clip();
    ctx.fillStyle = '#533427';
    ctx.fillRect(WINDOW.x, WINDOW.y, WINDOW.w, WINDOW.h);
    // В проёме и за стеклом решётка остаётся на одних направляющих.
    drawDoor(ctx, atlas, 'oven.door.open', OPEN_DOOR);
    const turn = clamp(dx / BALANCE.oven.rotateTravelPx, -1, 1);
    const tilt = reduce || vertical ? 0 : turn * TURN_TILT;
    drawTray(ctx, atlas, state, extension, step.output, tilt, ingredients);
    ctx.restore();
    drawDoor(ctx, atlas, 'oven.door', DOOR);
    if (['overdone', 'burnt'].includes(state.zone)) {
        atlas.draw(ctx, 'smoke', WINDOW.x + WINDOW.w * .8, WINDOW.y + 3, reduce ? 0 : state.t);
    }
    if (ovenCanRotate(state)) {
        ctx.strokeStyle = PAL.gold;
        ctx.strokeRect(WINDOW.x, WINDOW.y, WINDOW.w, WINDOW.h);
    }
}
