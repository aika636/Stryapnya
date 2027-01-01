import { NOODLE_LIMIT, NOODLE_TOPPINGS } from '../core/noodle-toppings.js?v=0.13.0';
import { thirteenFrame } from '../data/party-thirteen-art.js?v=0.13.0';
import { PLATE } from '../data/plate-layouts.js?v=0.13.0';

const TRAY_ROWS = [
    { y: 193, centers: [24, 57, 90, 123, 156] },
    { y: 219, centers: [40, 73, 107, 140] },
];
const homes = TRAY_ROWS.flatMap(row => row.centers.map(x => ({ x, y: row.y })));
const TRAY_ITEMS = NOODLE_TOPPINGS.map((item, index) => ({ ...item, ...homes[index] }));

const TOUCH_HALF_WIDTH = 16;
const TOUCH_HALF_HEIGHT = 13;
export const TOPPING_SETTLE_SEC = .26;
const CARRY_RISE = 7;
const RIM_CLEARANCE = 12;
const RIM_APPROACH_Y = PLATE.y + 17;
const RIM_APPROACH_DEPTH = 17;
const TRAY_BOWL = 'thirteen.noodles.cheese_bowl_empty';
const BOWL_WIDTH = 33;
const TRAY_WIDTH = 174;
const TRAY_DEPTH = 61;
const TRAY_BOTTOM = 237;
const TRAY_START = .82;
const TRAY_TRAVEL = 185;
const NOODLE_SURFACE = { x: PLATE.x, y: PLATE.y - 7, radiusX: 35, radiusY: 15 };
const TOPPING_LIFT = 25;
const SCATTER_BLEND = .18;
const PIECE_STAGGER = .23;
export const SOFT_NOODLE_DROP = 4;

const BOWL_SEATS = {
    sausage_round: [7, -21], sausage_bias: [22, -11], egg: [-16, -18],
    mushrooms: [-23, -5], chicken: [-3, -4], bok_choy: [20, 3],
    corn: [-17, 1], sesame: [0, 4], onion: [13, 3],
};

const BOWL_WIDTHS = {
    egg: 27, sausage_round: 26, sausage_bias: 26, mushrooms: 24, chicken: 26,
    sesame: 21, onion: 21, corn: 19, bok_choy: 27,
};

// Each piece keeps its own landing point, size and turn when the bowl is exported.
const BOWL_PIECES = {
    onion: [
        [-19, -15, 4.7, 0, -.2], [-5, -23, 4.6, 1, .2], [12, -20, 4.7, 2, -.4],
        [24, -12, 4.5, 1, .45], [5, -9, 5, 0, .35], [-9, -9, 4.4, 2, -.5],
        [-26, -5, 4.1, 1, -.2], [-12, 1, 4.8, 0, .65], [9, 1, 4.1, 1, -.6],
        [27, -2, 4.7, 2, .3], [18, -5, 4.3, 0, -.42],
    ],
    sesame: [
        [-7, -21, 3.6, 0, -.32], [12, -19, 3.4, 1, .37], [5, -20.5, 3.3, 2, -.25],
        [0, -19.5, 3.9, 0, .77], [6, -15, 3.7, 1, -.4], [26, -12, 3.8, 1, .14],
        [20.5, -11.5, 3.9, 0, -.4], [17, -10.5, 3.5, 1, .59], [1, -11, 3.4, 2, .41],
        [-28, -11, 3.7, 0, -.38], [-10, -12, 3.8, 1, .54], [-6, -10.5, 3.4, 2, -.21],
        [-13, -8.5, 3.9, 0, .1], [14, -6.5, 3.5, 1, -.55], [9, -6, 3.8, 0, .61],
        [9, -2, 3.9, 1, .48], [-8, -2, 3.7, 0, -.29], [-27, -.5, 3.6, 2, .28],
        [0, 1, 3.5, 1, -.62], [5, 3, 3.8, 0, .33],
    ],
    sausage_round: [
        [3, -23, 14, 1, -.18], [16, -18, 15, 0, .26],
        [-3, -14, 15, 0, .13], [9, -9, 16, 1, -.22],
    ],
    sausage_bias: [
        [24, -16, 17, 0, .15], [24, -7, 18, 1, -.23], [30, -1, 15, 0, .48],
    ],
};

// The noodles in front of the remaining whole toppings.
const NOODLE_OVERLAP = {
    egg: [[-9, 10, 5, 2.7], [9, 6, 5, 2.3]],
    mushrooms: [[-5, 4, 5, 2.5], [5, 5, 4, 2.4]],
    chicken: [[-8, 4, 6, 3.6], [4, 5, 5, 3.1]],
    bok_choy: [[-9, 8, 6, 2.4], [6, 7, 5, 2.2]],
};

export function trayItemAt(point, toppings) {
    if (toppings.length >= NOODLE_LIMIT) return;
    return TRAY_ITEMS.find(item => Math.abs(point.x - item.x) <= TOUCH_HALF_WIDTH &&
        Math.abs(point.y - item.y) <= TOUCH_HALF_HEIGHT && !toppings.includes(item.id));
}

export function hitsNoodleSurface(point) {
    const horizontal = (point.x - NOODLE_SURFACE.x) / NOODLE_SURFACE.radiusX;
    const depth = (point.y - NOODLE_SURFACE.y) / NOODLE_SURFACE.radiusY;
    return horizontal ** 2 + depth ** 2 <= 1;
}

export function noodleTrayHint(state, carry, hints = []) {
    const count = state.toppings.length;
    if (count >= NOODLE_LIMIT) return 'Миска полная';
    if (carry?.topping) return 'Отпусти над лапшой';
    const requested = hints.some(id => !state.toppings.includes(id));
    const text = requested ? 'Подсвечено из чата' : 'Перетащи добавки в миску';
    return text + ' · ' + count + '/' + NOODLE_LIMIT;
}

function drawToppingFrame(ctx, atlas, frame, x, y, width) {
    const size = atlas.frameSize(frame);
    if (!size) return;
    const height = width * size.height / size.width;
    atlas.drawFrameBox(ctx, frame, { x: x - width / 2, y: y - height / 2, w: width, h: height });
}

function drawFood(ctx, atlas, id, x, y, width) {
    drawToppingFrame(ctx, atlas, thirteenFrame('noodles.plated.' + id), x, y, width);
}

function drawNoodleContact(ctx, x, y, width, offsetY = 5) {
    ctx.save();
    ctx.translate(x, y + offsetY);
    ctx.scale(1, .30);
    const radius = width * .47;
    const shadow = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
    shadow.addColorStop(0, '#7836199e');
    shadow.addColorStop(.52, '#78361966');
    shadow.addColorStop(1, '#78361900');
    ctx.fillStyle = shadow;
    ctx.fillRect(-radius, -radius, 2 * radius, 2 * radius);
    ctx.restore();
}

function toppingCarryY(point, id) {
    const approach = Math.max(0, 1 - Math.abs(point.y - RIM_APPROACH_Y) / RIM_APPROACH_DEPTH);
    const height = point.y - CARRY_RISE - RIM_CLEARANCE * approach;
    if (!BOWL_PIECES[id]) return height;
    const surfaceEdge = NOODLE_SURFACE.y + NOODLE_SURFACE.radiusY;
    const lift = (TRAY_ROWS[0].y - point.y) / (TRAY_ROWS[0].y - surfaceEdge);
    return height - TOPPING_LIFT * Math.max(0, Math.min(1, lift));
}

function coverSausageEdge(ctx, atlas, frame, x, y, width, angle, opacity) {
    const left = x - width * .42;
    const right = x + width * .42;
    const edge = y + width * .12;
    const slope = angle * width * .28;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(left, edge + slope);
    ctx.bezierCurveTo(x - width * .17, edge + 2, x + width * .15, edge - 2, right, edge - slope);
    ctx.lineTo(right, y + width * .44);
    ctx.lineTo(left, y + width * .44);
    ctx.closePath();
    ctx.clip();
    ctx.globalAlpha *= opacity;
    atlas.draw(ctx, thirteenFrame(frame), PLATE.x, PLATE.y + 9);
    ctx.restore();
}

function drawFallingPieces(ctx, atlas, id, progress, point, noodleFrame) {
    const pieces = BOWL_PIECES[id];
    const sausage = id.startsWith('sausage_');
    const soft = noodleFrame?.startsWith('noodles.mush');
    const startX = point?.x ?? PLATE.x;
    const startY = point ? toppingCarryY(point, id) : PLATE.y;
    const [centerX, centerY] = BOWL_SEATS[id];
    if (progress < SCATTER_BLEND) {
        ctx.save();
        ctx.globalAlpha *= 1 - progress / SCATTER_BLEND;
        drawFood(ctx, atlas, id, startX, startY, BOWL_WIDTHS[id]);
        ctx.restore();
    }

    for (const [index, [dx, dy, width, piece, angle]] of pieces.entries()) {
        const delay = PIECE_STAGGER * index / (pieces.length - 1);
        const travel = Math.max(0, Math.min(1, (progress - delay) / (1 - PIECE_STAGGER)));
        const landingX = PLATE.x + dx;
        const landingY = PLATE.y + dy + (soft ? SOFT_NOODLE_DROP : 0);
        const x = landingX * travel + (startX + (dx - centerX) * .28) * (1 - travel);
        const y = landingY * travel ** 2 + (startY + (dy - centerY) * .24) * (1 - travel ** 2);
        const contact = Math.max(0, (travel - .86) / .14);
        if (sausage && contact > 0) drawNoodleContact(ctx, x, y, width, 2);
        ctx.save();
        ctx.globalAlpha *= Math.min(1, travel / SCATTER_BLEND);
        ctx.translate(x, y);
        ctx.rotate(angle + (1 - travel) * (index % 2 ? .54 : -.46));
        drawToppingFrame(ctx, atlas, thirteenFrame(`noodles.piece.${id}.${piece}`), 0, 0, width);
        ctx.restore();
        if (sausage && noodleFrame && contact > 0) {
            coverSausageEdge(ctx, atlas, noodleFrame, x, y, width, angle, contact);
        }
    }
}

export function drawNoodleToppings(ctx, atlas, toppings, release, time, noodleFrame) {
    const surfaceDrop = noodleFrame?.startsWith('noodles.mush') ? SOFT_NOODLE_DROP : 0;
    if (toppings.includes('sesame')) {
        const drop = release?.garnish === 'sesame' ? release : null;
        const progress = drop ? Math.min(1, Math.max(0, (time - drop.at) / TOPPING_SETTLE_SEC)) : 1;
        drawFallingPieces(ctx, atlas, 'sesame', progress, drop?.point, noodleFrame);
    }
    for (const [id, [dx, dy]] of Object.entries(BOWL_SEATS)) {
        if (!toppings.includes(id) || id === 'sesame' || id === 'onion') continue;
        const elapsed = release?.garnish === id ? time - release.at : TOPPING_SETTLE_SEC;
        const remaining = Math.min(1, Math.max(0, 1 - elapsed / TOPPING_SETTLE_SEC));
        if (BOWL_PIECES[id]) {
            drawFallingPieces(ctx, atlas, id, 1 - remaining, remaining > 0 ? release.point : null, noodleFrame);
            continue;
        }
        let x = PLATE.x + dx;
        let y = PLATE.y + dy + surfaceDrop;
        if (remaining > 0) {
            x += (release.point.x - x) * remaining;
            y += (toppingCarryY(release.point, id) - y) * remaining;
        }
        const width = BOWL_WIDTHS[id];
        const contact = 1 - remaining;
        if (contact > .65) drawNoodleContact(ctx, x, y, width);
        drawFood(ctx, atlas, id, x, y, width);
        const strands = NOODLE_OVERLAP[id];
        if (!noodleFrame || contact <= .65 || !strands) continue;
        ctx.save();
        ctx.beginPath();
        for (const [offsetX, offsetY, radiusX, radiusY] of strands) {
            ctx.moveTo(x + offsetX + radiusX, y + offsetY);
            ctx.ellipse(x + offsetX, y + offsetY, radiusX, radiusY, -.24, 0, Math.PI * 2);
        }
        ctx.clip();
        ctx.globalAlpha *= (contact - .65) / .35;
        atlas.draw(ctx, thirteenFrame(noodleFrame), PLATE.x, PLATE.y + 9);
        ctx.restore();
    }
    if (toppings.includes('onion')) {
        const drop = release?.garnish === 'onion' ? release : null;
        const progress = drop ? Math.min(1, Math.max(0, (time - drop.at) / TOPPING_SETTLE_SEC)) : 1;
        drawFallingPieces(ctx, atlas, 'onion', progress, drop?.point, noodleFrame);
    }
}

function drawCup(ctx, atlas, item, active, hinted) {
    const { x, y } = item;
    if (hinted) {
        ctx.beginPath();
        ctx.ellipse(x, y + 1, 16, 11, 0, 0, Math.PI * 2);
        ctx.strokeStyle = '#fff29f';
        ctx.lineWidth = 2;
        ctx.stroke();
    }
    atlas.drawFrameBox(ctx, TRAY_BOWL, { x: x - BOWL_WIDTH / 2, y: y - 10, w: BOWL_WIDTH, h: 22 });
    if (active) drawFood(ctx, atlas, item.id, x, y - 2, BOWL_WIDTHS[item.id]);
}

export function drawNoodleSurfaceGuide(ctx, toppings) {
    if (toppings.length >= NOODLE_LIMIT) return;
    const { x, y, radiusX, radiusY } = NOODLE_SURFACE;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(x, y, radiusX * .7, radiusY * .64, 0, 0, Math.PI * 2);
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#38271A70';
    ctx.stroke();
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#FFF1D2';
    ctx.stroke();
    ctx.restore();
}

export function drawNoodleTray(ctx, atlas, toppings, carry, hints = [], progress) {
    const arrival = Math.max(0, (progress - TRAY_START) / (1 - TRAY_START));
    ctx.save();
    ctx.translate(TRAY_TRAVEL * (1 - arrival) ** 2, 0);
    atlas.drawFrameBox(ctx, 'serve.bread_board', {
        x: PLATE.x - TRAY_WIDTH / 2, y: TRAY_BOTTOM - TRAY_DEPTH, w: TRAY_WIDTH, h: TRAY_DEPTH,
    });
    for (const item of TRAY_ITEMS) {
        const active = !toppings.includes(item.id) && carry?.topping !== item.id;
        drawCup(ctx, atlas, item, active, active && hints.includes(item.id));
    }
    ctx.restore();
    if (carry?.topping && !toppings.includes(carry.topping) && toppings.length < NOODLE_LIMIT) {
        const width = BOWL_WIDTHS[carry.topping];
        drawFood(ctx, atlas, carry.topping, carry.x, toppingCarryY(carry, carry.topping), width);
    }
}
