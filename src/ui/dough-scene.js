import { POPULAR_TOPPINGS } from '../data/popular-frames.js?v=0.11.0';
import { BALANCE } from '../core/balance.js?v=0.11.0';
import { OVEN_TRAY, ovenCanRotate } from '../core/oven.js?v=0.11.0';
import { COOKIE_FORMS, pelmeniSeal, shapeInTarget, SHAPE_BOARD, SHAPE_SIZES } from '../core/verbs/shape.js?v=0.11.0';
import { depthFrame, PAL } from './atlas.js?v=0.11.0';

const PRESS_ANGLES = [-0.29, 0.24, -0.13, 0.19];
const SAMPLE_ROW = { x: 90, y: 198, gap: 34, width: 30, height: 22 };
const EAR_SAMPLE_WIDTH = 36;
const PELMENI_WRAPPER = { width: 49, height: 38 };
const SYRNIKI_START = { width: 27, height: 25 };
const TRAY_BOUNDS = { x: -48.5, y: -26, w: 97, h: 42 };
const CUPCAKE_ROWS = [{ columns: [-26, 0, 26], bottom: 8, width: 23, height: 23 }];
const PASTRY_ROWS = [
    { columns: [-17, 17], bottom: -10, width: 23, height: 13 },
    { columns: [-20, 20], bottom: 8, width: 26, height: 14 },
];
const COOKIE_ROWS = [
    { columns: [-23, 0, 23], bottom: -10, width: 14, height: 10 },
    { columns: [-25, 0, 25], bottom: 8, width: 16, height: 11 },
];
const LOAF_ON_TRAY = { x: -33, y: -22, w: 66, h: 32 };
const CAKE_ON_TRAY = { x: -30, y: -24, w: 60, h: 33 };
const TRAY_SHADOW = { inset: 3, height: 2, edge: '#AD8766', contact: '#89674E' };
const MAX_UNEVEN_SHADE = 0.25;
const CRUST_SHADE_STEPS = 6;
const FILLING_SIZE = { width: 14, height: 8 };
const DOOR = { x: 23, y: 98, w: 134, h: 75 };
const OPEN_DOOR = { x: 20, y: 98, w: 140, h: 93 };
const WINDOW = { x: 32, y: 116, w: 116, h: 49 };
const PIZZA_TOPPING_SHADE = { raw: 0, pale: 0.1, golden: 0.15, overdone: 0.26, burnt: 0.69 };
const INNER_DOOR = { x: WINDOW.x - 4, y: WINDOW.y - 7, w: WINDOW.w + 8, h: 84 };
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

function drawShapeSamples(ctx, atlas, state, inputs) {
    const { x, y } = SHAPE_BOARD;
    const { form, pressure, depth } = state;
    const finished = state.phase === 'done';
    const [radiusX, radiusY] = SHAPE_SIZES[form];
    const pelmeni = form === 'pelmeni';
    const vareniki = form === 'vareniki';
    const crescent = pelmeni || vareniki;
    const cutlet = form === 'cutlet';
    const cherry = vareniki && inputs.some(input => input.ingredients?.includes('sour_cherry'));
    const sampleFrame = value => {
        if (crescent) return `shape.${form}.${pelmeniSeal(value)}`;
        return cutlet ? 'shape.cutlet' : 'shape.syrniki';
    };
    const spread = Math.min(BALANCE.shape.pressLimit, depth);
    const raw = crescent ? PELMENI_WRAPPER : SYRNIKI_START;
    const width = raw.width + (radiusX * 2 - raw.width) * spread;
    const height = raw.height + (radiusY * 2 - raw.height) * spread;
    if (!finished) {
        ctx.save();
        ctx.translate(x, y);
        let frame = sampleFrame(depth);
        if (depth < BALANCE.shape.underMax) {
            if (crescent) frame = `shape.${form}.${cherry ? 'cherry' : 'filled'}`;
            else frame = cutlet ? 'cutlet_mince.mixed' : 'big.curd';
        }
        box(ctx, atlas, frame, 0, 0, width, height);
        drawContour(ctx, radiusX, radiusY, depth);
        ctx.restore();
    }
    const rowY = finished ? y : SAMPLE_ROW.y;
    for (const [index, value] of pressure.entries()) {
        const sampleX = SAMPLE_ROW.x + (index - (state.presses - 1) / 2) * SAMPLE_ROW.gap;
        const scale = pelmeni ? 1 : clamp(value, 0.6, 1.25);
        const sampleWidth = pelmeni && pelmeniSeal(value) === 'ear' ? EAR_SAMPLE_WIDTH : SAMPLE_ROW.width * scale;
        box(ctx, atlas, sampleFrame(value), sampleX, rowY, sampleWidth, SAMPLE_ROW.height * scale);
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

export function drawShape(ctx, atlas, state, inputs) {
    atlas.draw(ctx, 'cut.board.wide', 24, 121);
    if (COOKIE_FORMS.includes(state.form) || state.form === 'doughnut') {
        drawCookieShape(ctx, atlas, state);
        return;
    }
    if (['pelmeni', 'syrniki', 'vareniki', 'cutlet'].includes(state.form)) {
        drawShapeSamples(ctx, atlas, state, inputs);
        return;
    }
    const finished = state.phase === 'done';
    const depth = finished ? Math.max(...state.pressure) : state.depth;
    const [rx, ry] = SHAPE_SIZES[state.form];
    const spread = depth || state.pressure.at(-1) || 0;
    const filling = inputs.flatMap(input => input.ingredients ?? []).find(id => id === 'apple' || id === 'cabbage');
    const { x, y } = SHAPE_BOARD;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(PRESS_ANGLES[Math.min(state.pressure.length, PRESS_ANGLES.length - 1)]);
    if (!finished) drawContour(ctx, rx, ry, depth);
    const flat = spread >= BALANCE.shape.underMax;
    let frame = flat ? 'dough.round' : 'dough.raw';
    if (state.form === 'sushi_roll') {
        const salmon = inputs.some(input => input.ingredients?.includes('salmon'));
        frame = flat ? 'shape.sushi_roll' : salmon ? 'roll.prepared.salmon' : 'roll.prepared';
    }
    if (state.form === 'pizza') frame = flat ? 'shape.pizza' : 'pizza.mixed';
    else if (finished && flat) frame = `shape.${state.form}`;
    const width = 32 + (rx * 2 - 32) * spread;
    const height = 26 + (ry * 2 - 26) * spread;
    const split = filling && spread > BALANCE.shape.evenMax && (!finished || state.result.outcome === 'overpressed');
    if (split) {
        box(ctx, atlas, `shape.pirozhok.split.${filling}`, 0, 0, width, height);
    } else {
        box(ctx, atlas, frame, 0, 0, width, height);
        if (filling && !finished) {
            box(ctx, atlas, `shape.pirozhok.filling.${filling}`, 0, -1, FILLING_SIZE.width, FILLING_SIZE.height);
        }
    }
    ctx.restore();
}

function drawTrayShadow(ctx, { x, y, w, h }) {
    const { inset, height, edge, contact } = TRAY_SHADOW;
    const bottom = y + h;
    ctx.fillStyle = edge;
    ctx.fillRect(x + inset, bottom - height, w - inset * 2, height + 1);
    ctx.fillStyle = contact;
    ctx.fillRect(x + inset * 2, bottom - height, w - inset * 4, height);
}

function drawOvenPiece(ctx, atlas, frame, { x, y, w, h }, shade = 0) {
    ctx.save();
    if (shade) ctx.filter = `brightness(${1 - shade})`;
    box(ctx, atlas, frame, x + w / 2, y + h / 2, w, h);
    ctx.restore();
}

function drawTrayRows(ctx, atlas, frame, rows, hotSide, shade) {
    for (const { columns, bottom, width, height } of rows) {
        for (const x of columns) {
            const bounds = { x: x - width / 2, y: bottom - height, w: width, h: height };
            const onHotSide = Math.sign(x) === hotSide;
            drawTrayShadow(ctx, bounds);
            drawOvenPiece(ctx, atlas, frame, bounds, onHotSide ? shade : 0);
        }
    }
}

function drawLargeBake(ctx, atlas, frame, bounds, hotSide, shade) {
    drawTrayShadow(ctx, bounds);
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

function drawTray(ctx, atlas, state, position, output, tilt, ingredients) {
    ctx.save();
    ctx.translate(Math.round(position.x), Math.round(position.y));
    ctx.rotate(tilt);
    drawOvenPiece(ctx, atlas, 'oven.tray', TRAY_BOUNDS);
    const [left, right] = state.sideHeat;
    const hotSide = left >= right ? -1 : 1;
    const shade = state.zone === 'burnt' ? 0 : Math.min(MAX_UNEVEN_SHADE, Math.abs(left - right) / state.center);
    const family = output.split('.')[0];
    const stage = state.zone === 'pale' ? 'raw' : state.zone;
    if (COOKIE_FORMS.includes(family)) {
        drawTrayRows(ctx, atlas, `oven.${family}.single.${stage}`, COOKIE_ROWS, hotSide, shade);
    } else if (family === 'cupcakes') {
        drawTrayRows(ctx, atlas, `oven.cupcakes.${state.zone}`, CUPCAKE_ROWS, hotSide, shade);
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
    } else {
        drawTrayRows(ctx, atlas, `oven.pirozhok.${stage}`, PASTRY_ROWS, hotSide, shade);
    }
    atlas.drawFrameBox(ctx, 'oven.tray.front', TRAY_BOUNDS);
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

export function drawOven(ctx, atlas, step, state, grip, reduce, ingredients = []) {
    const doorOpen = state.phase !== 'frying';
    const { rest, inside } = OVEN_TRAY;
    const dx = grip ? grip.last.x - grip.start.x : 0;
    const dy = grip ? grip.last.y - grip.start.y : 0;
    const pullingOut = !doorOpen && dy > BALANCE.oven.trayTravelPx / 2 && dy > Math.abs(dx);
    if (doorOpen || pullingOut) {
        drawDoor(ctx, atlas, 'oven.door.open', OPEN_DOOR);
        const y = doorOpen ? clamp(rest.y + dy, inside.y, rest.y) : clamp(inside.y + dy, inside.y, rest.y);
        drawTray(ctx, atlas, state, { x: rest.x + clamp(dx, -12, 12), y }, step.output, 0, ingredients);
        return;
    }
    ctx.save();
    ctx.beginPath();
    ctx.rect(WINDOW.x, WINDOW.y, WINDOW.w, WINDOW.h);
    ctx.clip();
    ctx.fillStyle = '#533427';
    ctx.fillRect(WINDOW.x, WINDOW.y, WINDOW.w, WINDOW.h);
    if (atlas.has('oven.door.open')) {
        atlas.drawFrameBox(ctx, 'oven.door.open', INNER_DOOR);
    }
    const turnTilt = reduce ? 0 : clamp(dx / 100, -0.27, 0.27);
    drawTray(ctx, atlas, state, inside, step.output, turnTilt, ingredients);
    ctx.restore();
    drawDoor(ctx, atlas, 'oven.door', DOOR);
    if (ovenCanRotate(state)) {
        ctx.strokeStyle = PAL.gold;
        ctx.strokeRect(WINDOW.x, WINDOW.y, WINDOW.w, WINDOW.h);
    }
}
