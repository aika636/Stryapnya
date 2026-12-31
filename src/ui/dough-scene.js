import { thirteenHeatPortion } from '../data/party-thirteen-art.js?v=0.12.1';
import { twelveOvenFrame } from '../data/party-twelve-art.js?v=0.12.1';
import { drawElevenShape } from './party-eleven-scene.js?v=0.12.1';
import { drawNewYearShape } from './new-year-scene.js?v=0.12.1';
import { NEW_YEAR_OVEN } from '../data/new-year-art.js?v=0.12.1';
import { POPULAR_TOPPINGS } from '../data/popular-frames.js?v=0.12.1';
import { drawShawarma } from './shawarma.js?v=0.12.1';
import { BALANCE } from '../core/balance.js?v=0.12.1';
import { OVEN_TRAY, ovenCanRotate } from '../core/oven.js?v=0.12.1';
import { COOKIE_FORMS, pelmeniSeal, pocketSeamOpen, shapeInTarget, SHAPE_BOARD, SHAPE_SIZES } from '../core/verbs/shape.js?v=0.12.1';
import { depthFrame, PAL } from './atlas.js?v=0.12.1';
import { roastStage } from './roast-form.js?v=0.12.1';
import { drawBoardPiece, drawUniformFrameBox } from './cut-board-fit.js?v=0.12.1';
import { shashlikCutPieces } from './cut-art-geometry.js?v=0.12.1';

const FORMED_LOAF = { x: SHAPE_BOARD.x, y: SHAPE_BOARD.y, width: 89, height: 24.5, angle: .19 };
const PRESS_ANGLES = [-0.29, 0.24, -0.13, 0.19];
const SAMPLE_ROW = { x: 90, y: 198, gap: 34, width: 30, height: 22 };
const EAR_SAMPLE_WIDTH = 36;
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
const CRUST_SHADE_STEPS = 6;
const FILLING_SIZE = { width: 21, height: 12 };
const DOOR = { x: 23, y: 98, w: 134, h: 75 };
const OPEN_DOOR = { x: 4, y: 96, w: 172, h: 115 };
const RACK = { halfWidth: 51, frontY: 144, reach: 39, flare: 12, bars: 11 };
const TRAY_INSIDE = { scaleX: 0.93, scaleY: 0.55 };
const TRAY_EXTENDED = { scaleX: 1.18, scaleY: 1.04 };
const SLIDE_SEC = 0.32;
const TURN_TILT = 0.055;
const WINDOW = { x: 32, y: 116, w: 116, h: 49 };
const RACK_CONTACT_INSET_PX = 1.5;
const PIZZA_TOPPING_SHADE = { raw: 0, pale: 0.1, golden: 0.15, overdone: 0.26, burnt: 0.69 };
const CRUST_SHADE = '#813b15';
const HOT_COOKIE_FILTER = 'brightness(.85) saturate(1.3)';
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

function drawShapeSamples(ctx, atlas, state, inputs) {
    const { x, y } = SHAPE_BOARD;
    const { form, pressure, depth } = state;
    const finished = state.phase === 'done';
    const [radiusX, radiusY] = SHAPE_SIZES[form];
    const pelmeni = form === 'pelmeni';
    const vareniki = form === 'vareniki';
    const wrapper = pelmeni || vareniki || form === 'khinkali';
    const cutlet = form === 'cutlet';
    const cherry = vareniki && inputs.some(input => input.ingredients?.includes('sour_cherry'));
    const sampleFrame = value => {
        if (wrapper) return `shape.${form}.${pelmeniSeal(value)}`;
        return cutlet ? 'shape.cutlet' : 'shape.syrniki';
    };
    const spread = Math.min(BALANCE.shape.pressLimit, depth);
    const raw = wrapper ? PELMENI_WRAPPER : PATTY_START[form];
    const width = raw.width + (radiusX * 2 - raw.width) * spread;
    const height = raw.height + (radiusY * 2 - raw.height) * spread;
    if (!finished) {
        ctx.save();
        ctx.translate(x, y);
        let frame = sampleFrame(depth);
        if (depth < BALANCE.shape.underMax) {
            if (wrapper) frame = `shape.${form}.filled`;
            else frame = cutlet ? 'shape.cutlet.raw' : 'big.curd';
        }
        if (cherry && pelmeniSeal(depth) === 'open') drawCherryFold(ctx, atlas, 0, 0, width, height, depth);
        else box(ctx, atlas, frame, 0, 0, width, height);
        drawContour(ctx, radiusX, radiusY, depth);
        ctx.restore();
    }
    const rowY = finished ? y : SAMPLE_ROW.y;
    for (const [index, value] of pressure.entries()) {
        const sampleX = SAMPLE_ROW.x + (index - (state.presses - 1) / 2) * SAMPLE_ROW.gap;
        const scale = pelmeni ? 1 : clamp(value, 0.6, 1.25);
        const sampleWidth = pelmeni && pelmeniSeal(value) === 'ear' ? EAR_SAMPLE_WIDTH : SAMPLE_ROW.width * scale;
        const sampleHeight = SAMPLE_ROW.height * scale;
        if (cherry && pelmeniSeal(value) === 'open') drawCherryFold(ctx, atlas, sampleX, rowY, sampleWidth, sampleHeight, value);
        else box(ctx, atlas, sampleFrame(value), sampleX, rowY, sampleWidth, sampleHeight);
    }
}

const COOKIE_SHEET = { width: 83, height: 48 };
const CUTTER_OFFSET_PX = 12;

function drawCookieShape(ctx, atlas, { form, phase, depth, pressure, presses }) {
    const { x, y } = SHAPE_BOARD;
    const [radiusX, radiusY] = SHAPE_SIZES[form];
    const done = phase === 'done';
    if (!done) {
        const dough = form === 'doughnut' ? 'dough.round' : 'shortcrust.sheet';
        box(ctx, atlas, dough, x, y, COOKIE_SHEET.width, COOKIE_SHEET.height);
        ctx.save();
        ctx.translate(x, y);
        drawContour(ctx, radiusX, radiusY, depth);
        ctx.restore();
        const lift = CUTTER_OFFSET_PX * (1 - clamp(depth, 0, 1));
        box(ctx, atlas, `cutter.${form}`, x, y - lift, 2 * radiusX, 2 * radiusY);
    }
    for (const [index, value] of pressure.entries()) {
        const sampleX = x + (index - (presses - 1) / 2) * SAMPLE_ROW.gap;
        const scale = clamp(value, 0.65, 1.24);
        box(ctx, atlas, `shape.${form}`, sampleX, done ? y : SAMPLE_ROW.y, SAMPLE_ROW.width * scale, SAMPLE_ROW.height * scale);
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
        drawShawarma(ctx, atlas, state.fillingTags, inputs[0]?.sauceAmount ?? 0, state.pressure.length);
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
    const finished = state.phase === 'done';
    if (finished && state.form === 'loaf') {
        drawFormedLoaf(ctx, atlas);
        return;
    }
    const depth = finished ? Math.max(...state.pressure) : state.depth;
    const [rx, ry] = SHAPE_SIZES[state.form];
    const spread = depth || state.pressure.at(-1) || 0;
    const ingredients = inputs.flatMap(input => input.ingredients ?? []);
    const filling = ingredients.find(id => id === 'apple' || id === 'cabbage');
    const { x, y } = SHAPE_BOARD;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(PRESS_ANGLES[Math.min(state.pressure.length, PRESS_ANGLES.length - 1)]);
    if (!finished) drawContour(ctx, rx, ry, depth);
    const flat = spread >= BALANCE.shape.underMax;
    let frame = flat ? 'dough.round' : 'dough.raw';
    if (state.form === 'sushi_roll') {
        const base = flat ? 'shape.sushi_roll' : 'roll.prepared';
        frame = ingredients.includes('salmon') ? base + '.salmon' : base;
    } else if (state.form === 'pizza') frame = flat ? 'shape.pizza' : 'pizza.mixed';
    else if (finished && flat) frame = `shape.${state.form}`;
    const width = 32 + (rx * 2 - 32) * spread;
    const height = 26 + (ry * 2 - 26) * spread;
    const split = filling && spread > BALANCE.shape.evenMax && (!finished || state.result.outcome === 'overpressed');
    if (split) {
        box(ctx, atlas, `shape.pirozhok.split.${filling}`, 0, 0, width, height);
    } else {
        box(ctx, atlas, frame, 0, 0, width, height);
        if (state.form === 'sushi_roll' && !flat) {
            if (ingredients.includes('avocado')) box(ctx, atlas, 'rolls.layer.avocado.cut', 0, 0, width, height);
            if (ingredients.includes('sesame')) box(ctx, atlas, 'rolls.layer.sesame', 0, 0, width, height);
        }
        if (filling && !finished) {
            box(ctx, atlas, `shape.pirozhok.filling.${filling}`, 0, -1, FILLING_SIZE.width, FILLING_SIZE.height);
        }
    }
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

function drawTrayRows(ctx, atlas, frame, rows, hotSide, shade) {
    for (const { columns, bottom, width, height, shadow = true, contact } of rows) {
        for (const x of columns) {
            const bounds = { x: x - width / 2, y: bottom - height, w: width, h: height };
            const onHotSide = Math.sign(x) === hotSide;
            if (shadow) drawTrayShadow(ctx, bounds, contact);
            if (onHotSide && shade > 0 && rows === COOKIE_ROWS) {
                ctx.save();
                ctx.filter = HOT_COOKIE_FILTER;
                drawOvenPiece(ctx, atlas, frame, bounds);
                ctx.restore();
            } else if (rows === CUPCAKE_ROWS) {
                const hot = `${frame}.hot`;
                drawOvenPiece(ctx, atlas, onHotSide && shade > 0 && atlas.has(hot) ? hot : frame, bounds);
            } else drawOvenPiece(ctx, atlas, frame, bounds, onHotSide ? shade : 0);
        }
    }
}

function drawLasagnaOnRack(ctx, atlas, frame, hotSide, shade) {
    const { x, y, crossSlope, depthSlope } = LASAGNA_RACK_POSE;
    ctx.save();
    ctx.translate(x, y);
    drawTrayShadow(ctx, { x: -20, y: -8, w: 49, h: 13 });
    // Поперечные края формы параллельны перекладинам, боковые идут вдоль прутьев.
    ctx.transform(1, 0, depthSlope, 1, 0, 0);
    ctx.transform(1, crossSlope, 0, 1, 0, 0);
    drawLargeBake(ctx, atlas, frame, LASAGNA_ON_RACK, hotSide, shade, false);
    ctx.restore();
}

function drawPastriesOnTray(ctx, atlas, frame, hotSide, shade) {
    const { w, h } = PASTRY_FOOT_SIZE;
    for (const { x, y } of PASTRY_FEET) {
        drawTrayShadow(ctx, { x: x - w / 2, y: y - h, w, h });
    }
    drawLargeBake(ctx, atlas, frame, PASTRY_PORTION_ON_TRAY, hotSide, shade, false);
}

function drawLargeBake(ctx, atlas, frame, bounds, hotSide, shade, trayShadow = true) {
    if (trayShadow) drawTrayShadow(ctx, bounds);
    if (!shade) {
        drawOvenPiece(ctx, atlas, frame, bounds);
        return;
    }
    const stripWidth = bounds.w / CRUST_SHADE_STEPS;
    for (let index = 0; index < CRUST_SHADE_STEPS; index++) {
        const offset = hotSide < 0 ? index : CRUST_SHADE_STEPS - 1 - index;
        ctx.save();
        ctx.beginPath();
        ctx.rect(bounds.x + offset * stripWidth, bounds.y, stripWidth, bounds.h);
        ctx.clip();
        drawOvenPiece(ctx, atlas, frame, bounds, shade * (1 - index / CRUST_SHADE_STEPS));
        ctx.restore();
    }
}

function drawTray(ctx, atlas, state, extension, output, tilt, ingredients) {
    ctx.save();
    const family = output.split('.')[0];
    const rackY = RACK.frontY + RACK.reach * extension;
    const scaleX = TRAY_INSIDE.scaleX + (TRAY_EXTENDED.scaleX - TRAY_INSIDE.scaleX) * extension;
    const scaleY = TRAY_INSIDE.scaleY + (TRAY_EXTENDED.scaleY - TRAY_INSIDE.scaleY) * extension;
    let foot = TRAY_BOUNDS.y + TRAY_BOUNDS.h;
    if (family === 'thirteen_cake') foot = 5;
    else if (family === 'fondant' || family === 'mussels' || family === 'lasagna' ||
        family === 'roast_chicken' || NEW_YEAR_OVEN.includes(family)) foot = LASAGNA_ON_RACK.y + LASAGNA_ON_RACK.h;
    ctx.translate(OVEN_TRAY.inside.x, rackY - RACK_CONTACT_INSET_PX);
    ctx.scale(scaleX, scaleY);
    ctx.rotate(tilt);
    ctx.translate(0, -foot);
    const [left, right] = state.sideHeat;
    const hotSide = left >= right ? -1 : 1;
    const showUneven = !['raw', 'pale', 'burnt'].includes(state.zone);
    const shade = showUneven ? Math.min(MAX_UNEVEN_SHADE, Math.abs(left - right) / state.center) : 0;
    const thirteen = thirteenHeatPortion(output, state.zone);
    if (thirteen) {
        const size = atlas.frameSize(thirteen);
        let bounds = CAKE_ON_TRAY;
        if (family === 'thirteen_cake' && size) {
            const formScale = CHEESECAKE_SCALE.inside + (CHEESECAKE_SCALE.extended - CHEESECAKE_SCALE.inside) * extension;
            const w = size.width * formScale;
            const h = size.height * formScale;
            bounds = { x: -w / 2, y: 5 - h, w, h };
        }
        drawTrayShadow(ctx, bounds);
        drawOvenPiece(ctx, atlas, thirteen, bounds);
        ctx.restore();
        return;
    }
    if (family === 'mussels') {
        drawOvenPiece(ctx, atlas, twelveOvenFrame(state.zone), MUSSELS_ON_RACK);
        ctx.restore();
        return;
    }
    if (NEW_YEAR_OVEN.includes(family)) {
        const torn = state.tornCookies && ['raw', 'pale', 'golden'].includes(state.zone);
        const stage = torn ? `torn.${state.zone}` : state.zone;
        drawLargeBake(ctx, atlas, `oven.${family}.${stage}`, LASAGNA_ON_RACK, hotSide, shade, false);
        ctx.restore();
        return;
    }
    if (family === 'fondant') {
        drawOvenPiece(ctx, atlas, `oven.fondant.${state.zone}`, FONDANT_ON_RACK);
        ctx.restore();
        return;
    }
    if (family === 'roast_chicken') {
        const uneven = state.result?.missed ?? (!state.rotated && state.t >= state.rotateAt);
        drawOvenPiece(ctx, atlas, `oven.roast_chicken.${roastStage(state.zone, uneven)}`, LASAGNA_ON_RACK);
        ctx.restore();
        return;
    }
    if (family === 'lasagna') {
        drawLasagnaOnRack(ctx, atlas, `oven.${family}.${state.zone}`, hotSide, shade);
        ctx.restore();
        return;
    }
    const cupcakes = family === 'cupcakes';
    const tray = cupcakes ? 'dose.cupcake_tin' : 'oven.tray';
    const trayBounds = cupcakes ? CUPCAKE_TRAY : TRAY_BOUNDS;
    drawOvenPiece(ctx, atlas, tray, trayBounds);
    const stage = state.zone === 'pale' ? 'raw' : state.zone;
    if (COOKIE_FORMS.includes(family)) {
        const cookieFrame = `oven.${family}.single.${state.zone}`;
        const frame = atlas.has(cookieFrame) ? cookieFrame : `oven.${family}.single.${stage}`;
        drawTrayRows(ctx, atlas, frame, COOKIE_ROWS, hotSide, shade);
    } else if (cupcakes) {
        drawTrayRows(ctx, atlas, `oven.cupcakes.${state.zone}`, CUPCAKE_ROWS, hotSide, shade);
    } else if (family === 'khachapuri') {
        let frame = state.zone === 'raw' ? 'boat.filled' : `boat.${state.zone}`;
        if (state.splitBoat && state.zone === 'golden') frame = 'boat.split';
        drawLargeBake(ctx, atlas, frame, BOAT_ON_TRAY, hotSide, shade);
    } else if (family === 'wedges') {
        drawLargeBake(ctx, atlas, `oven.${family}.${state.zone}`, BOAT_ON_TRAY, hotSide, shade);
    } else if (family === 'pizza') {
        drawLargeBake(ctx, atlas, `oven.pizza.${state.zone}`, CAKE_ON_TRAY, hotSide, shade);
        const toppingShade = PIZZA_TOPPING_SHADE[state.zone];
        for (const product of POPULAR_TOPPINGS.pizza) {
            if (ingredients.includes(product)) drawOvenPiece(ctx, atlas, `oven.pizza.topping.${product}`, CAKE_ON_TRAY, toppingShade);
        }
    } else if (family === 'charlotte') {
        const frame = depthFrame(atlas, `oven.charlotte.${state.zone}`);
        drawLargeBake(ctx, atlas, frame, CAKE_ON_TRAY, hotSide, shade);
    } else if (family === 'home_bread') {
        drawLargeBake(ctx, atlas, `oven.loaf.${stage}`, LOAF_ON_TRAY, hotSide, shade);
    } else if (family.startsWith('pirozhki_')) {
        const portion = state.zone === 'raw' ? `oven.${family}.raw` : `table.${output}.${state.zone}`;
        drawPastriesOnTray(ctx, atlas, portion, hotSide, shade);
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
    if (ovenCanRotate(state)) {
        ctx.strokeStyle = PAL.gold;
        ctx.strokeRect(WINDOW.x, WINDOW.y, WINDOW.w, WINDOW.h);
    }
}
