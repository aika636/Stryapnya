import { BALANCE } from '../core/balance.js?v=0.10.0';
import { OVEN_TRAY, ovenCanRotate } from '../core/oven.js?v=0.10.0';
import { COOKIE_FORMS, pelmeniSeal, shapeInTarget, SHAPE_BOARD, SHAPE_SIZES } from '../core/verbs/shape.js?v=0.10.0';
import { depthFrame, PAL } from './atlas.js?v=0.10.0';

const PRESS_ANGLES = [-0.29, 0.24, -0.13, 0.19];
const SAMPLE_ROW = { x: 90, y: 198, gap: 34, width: 30, height: 22 };
const EAR_SAMPLE_WIDTH = 36;
const PELMENI_WRAPPER = { width: 49, height: 38 };
const SYRNIKI_START = { width: 27, height: 25 };
const TRAY_SIZE = { w: 97, h: 31 };
const DOOR = { x: 23, y: 98, w: 134, h: 75 };
const OPEN_DOOR = { x: 20, y: 98, w: 140, h: 93 };
const WINDOW = { x: 32, y: 116, w: 116, h: 49 };
const INNER_DOOR = { x: WINDOW.x - 4, y: WINDOW.y - 7, w: WINDOW.w + 8, h: 84 };
const BROWNING_START = 0.35;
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

function drawShapeSamples(ctx, atlas, state) {
    const { x, y } = SHAPE_BOARD;
    const { form, pressure, depth } = state;
    const finished = state.phase === 'done';
    const [radiusX, radiusY] = SHAPE_SIZES[form];
    const pelmeni = form === 'pelmeni';
    const sampleFrame = value => pelmeni ? `shape.pelmeni.${pelmeniSeal(value)}` : 'shape.syrniki';
    const spread = Math.min(BALANCE.shape.pressLimit, depth);
    const raw = pelmeni ? PELMENI_WRAPPER : SYRNIKI_START;
    const width = raw.width + (radiusX * 2 - raw.width) * spread;
    const height = raw.height + (radiusY * 2 - raw.height) * spread;
    if (!finished) {
        ctx.save();
        ctx.translate(x, y);
        let frame = sampleFrame(depth);
        if (depth < BALANCE.shape.underMax) frame = pelmeni ? 'shape.pelmeni.filled' : 'big.curd';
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
        box(ctx, atlas, 'shortcrust.sheet', x, y, COOKIE_SHEET.width, COOKIE_SHEET.height);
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
    if (COOKIE_FORMS.includes(state.form)) {
        drawCookieShape(ctx, atlas, state);
        return;
    }
    if (state.form === 'pelmeni' || state.form === 'syrniki') {
        drawShapeSamples(ctx, atlas, state);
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
    const frame = finished && flat ? `shape.${state.form}` : flat ? 'dough.round' : 'dough.raw';
    const width = 32 + (rx * 2 - 32) * spread;
    const height = 26 + (ry * 2 - 26) * spread;
    box(ctx, atlas, frame, 0, 0, width, height);
    if (filling && (!finished || state.result.outcome === 'overpressed')) {
        const { evenMax, overMin } = BALANCE.shape;
        const spill = clamp((spread - evenMax) / (overMin - evenMax), 0, 1);
        box(ctx, atlas, `garnish.${filling}`, spill * width / 2, 0, 15, 11);
    }
    ctx.restore();
}

function drawBakingPiece(ctx, atlas, family, x, y, w, h, heat) {
    const brown = clamp((heat - BROWNING_START) / (1 - BROWNING_START), 0, 1);
    ctx.save();
    if (brown < 1) box(ctx, atlas, `oven.${family}.raw`, x, y, w, h);
    if (brown > 0) {
        ctx.globalAlpha *= brown;
        const darkness = clamp(1 - (heat - 1) * 0.62, 0.25, 1);
        ctx.filter = `brightness(${darkness}) saturate(${darkness + 0.12})`;
        box(ctx, atlas, `oven.${family}.golden`, x, y, w, h);
    }
    ctx.restore();
}

const CAKE_IN_OVEN = { y: -7, width: 68, height: 38 };
function drawOvenFood(ctx, atlas, state, family, { y, width, height }) {
    const frame = depthFrame(atlas, `oven.${family}.${state.zone}`);
    const [left, right] = state.sideHeat;
    const uneven = Math.min(0.25, Math.abs(left - right) / state.center);
    box(ctx, atlas, frame, 0, y, width, height);
    if (!uneven || state.zone === 'burnt') return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(left >= right ? -width / 2 : 0, y - height / 2, width / 2, height);
    ctx.clip();
    ctx.filter = `brightness(${1 - uneven})`;
    box(ctx, atlas, frame, 0, y, width, height);
    ctx.restore();
}

function drawTray(ctx, atlas, state, position, output, tilt) {
    ctx.save();
    ctx.translate(Math.round(position.x), Math.round(position.y));
    ctx.rotate(tilt);
    box(ctx, atlas, 'oven.tray', 0, 0, TRAY_SIZE.w, TRAY_SIZE.h);
    const family = output.split('.')[0];
    if (COOKIE_FORMS.includes(family)) {
        drawOvenFood(ctx, atlas, state, family, { y: -2, width: 64, height: 29 });
    } else if (family === 'charlotte') {
        drawOvenFood(ctx, atlas, state, family, CAKE_IN_OVEN);
    } else {
        const loaf = output === 'home_bread.baked';
        for (const [index, seconds] of state.sideHeat.entries()) {
            const side = state.zone === 'burnt' ? 2.4 : seconds / state.center;
            if (!loaf) {
                const offset = index ? 1 : -1;
                drawBakingPiece(ctx, atlas, 'pirozhok', offset * 19, -7, 27, 16, side);
                drawBakingPiece(ctx, atlas, 'pirozhok', offset * 23, 3, 29, 18, side);
                continue;
            }
            ctx.save();
            ctx.beginPath();
            ctx.rect(index ? 0 : -40, -20, 40, 40);
            ctx.clip();
            drawBakingPiece(ctx, atlas, 'loaf', 0, -4, 66, 29, side);
            ctx.restore();
        }
    }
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

export function drawOven(ctx, atlas, step, state, grip, reduce) {
    const doorOpen = state.phase !== 'frying';
    const { rest, inside } = OVEN_TRAY;
    const dx = grip ? grip.last.x - grip.start.x : 0;
    const dy = grip ? grip.last.y - grip.start.y : 0;
    const pullingOut = !doorOpen && dy > BALANCE.oven.trayTravelPx / 2 && dy > Math.abs(dx);
    if (doorOpen || pullingOut) {
        drawDoor(ctx, atlas, 'oven.door.open', OPEN_DOOR);
        const y = doorOpen ? clamp(rest.y + dy, inside.y, rest.y) : clamp(inside.y + dy, inside.y, rest.y);
        drawTray(ctx, atlas, state, { x: rest.x + clamp(dx, -12, 12), y }, step.output, 0);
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
    drawTray(ctx, atlas, state, inside, step.output, turnTilt);
    ctx.restore();
    drawDoor(ctx, atlas, 'oven.door', DOOR);
    if (ovenCanRotate(state)) {
        ctx.strokeStyle = PAL.gold;
        ctx.strokeRect(WINDOW.x, WINDOW.y, WINDOW.w, WINDOW.h);
    }
}
