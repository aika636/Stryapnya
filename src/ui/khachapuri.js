import { BALANCE } from '../core/balance.js?v=0.13.0';
import { PLATE, PLATE_LAYOUTS } from '../data/plate-layouts.js?v=0.13.0';
import { PAL } from './atlas.js?v=0.13.0';
import { drawIngredientBowl, ingredientBowlFoodOffset } from './mix-art.js?v=0.13.0';
import { drawDeposit } from './pour-effects.js?v=0.13.0';
import { drawServingShadow } from './serving-support.js?v=0.13.0';

const BAKING_STAGES = ['pale', 'golden', 'overdone', 'burnt'];
const CHEESE_Y = PLATE.y - 3;
const CHEESE_DEPOSIT = { x: PLATE.x, y: CHEESE_Y, radiusX: 38, radiusY: 14, grain: 1.5 };
const BOARD = { x: 16, y: 116, w: 148, h: 81 };
const YOLK_OFFSET = 12;
const SHELL_HEIGHT = 31;
const SHELL_SPREAD = 23;
const YOLK_FALL = 18;
const LANDING = 0.65;
const CHEESE_BOWL_WIDTH = 44;
const CHEESE_BOWL_FOOT = 9;
const CHEESE_BOWL_LIP = { x: 19, y: -12 };
const CHEESE_PILE = { w: 38, h: 22 };
const CHEESE_POUR = { x: 63, y: 114, angle: Math.PI / 3, liftEnd: .28, pourEnd: .66 };
const CHEESE_FALL_OFFSETS = [-6, 3, -11, 8, 0, 10];
const CHEESE_FALL_FRACTION = .48;
const CHEESE_FALL_SPACING = .1;
const CHEESE_CRUMB = { w: 7, h: 5 };
const HELD_BOWL_LIFT_PX = 12;
export const BOAT_POUR_SEC = .95;
export const BOAT_FILL_SEC = BOAT_POUR_SEC + .4;

export function bakedBoatFrame(portion) {
    const tags = portion.tags ?? [];
    const stage = BAKING_STAGES.find(value => tags.includes(value) || portion.outcome === value) ?? 'golden';
    if (stage === 'golden' && tags.includes('split_boat')) return 'boat.split';
    return `boat.${stage}`;
}

function drawEgg(ctx, atlas, placement, progress) {
    const broken = placement.quality === BALANCE.assemble.messyQuality;
    const offset = Math.max(-YOLK_OFFSET, Math.min(YOLK_OFFSET, placement.x - PLATE.x));
    const x = PLATE.x + offset;
    const fall = Math.min(1, progress / LANDING);
    const y = CHEESE_Y - YOLK_FALL * (1 - fall * fall);
    const frame = broken && fall === 1 ? 'boat.broken' : 'boat.yolk';
    atlas.draw(ctx, frame, x, y);
    if (progress === 1) return;
    for (const side of [-1, 1]) {
        ctx.save();
        ctx.globalAlpha *= 1 - progress;
        ctx.translate(x + side * SHELL_SPREAD * progress, CHEESE_Y - SHELL_HEIGHT);
        ctx.rotate(side * (1 + progress));
        atlas.draw(ctx, 'boat.shell', 0, 0);
        ctx.restore();
    }
}

export function drawBoat(ctx, atlas, state, portion, target, progress = 1, release) {
    const filling = state.layout === 'khachapuri_fill';
    const topping = state.placements[1];
    drawServingShadow(ctx, atlas, PLATE.x, BOARD.y + BOARD.h, BOARD.w - 14);
    atlas.draw(ctx, 'serve.khachapuri_board', PLATE.x, PLATE.y);
    if (!portion) return;
    if (filling) {
        drawBoatFilling(ctx, atlas, Boolean(topping), progress, release);
    } else {
        const frame = bakedBoatFrame(portion);
        const y = frame === 'boat.split' ? PLATE.y - 2 : PLATE.y;
        atlas.draw(ctx, frame, PLATE.x, y);
        if (topping) drawEgg(ctx, atlas, topping, progress);
    }
    if (!target) return;
    const { x, y, radiusX, radiusY } = PLATE_LAYOUTS[state.layout].zones[1];
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(x, y, radiusX, radiusY, 0, 0, Math.PI * 2);
    ctx.strokeStyle = PAL.choc;
    ctx.stroke();
    ctx.restore();
}

function drawCheeseBowl(ctx, atlas, x, y, angle = 0, amount = 1) {
    drawIngredientBowl(ctx, atlas, { x, y }, CHEESE_BOWL_WIDTH, (center, surface) => {
        if (amount <= 0) return;
        const w = CHEESE_PILE.w * Math.sqrt(amount);
        const h = CHEESE_PILE.h * Math.sqrt(amount);
        const offset = ingredientBowlFoodOffset(CHEESE_BOWL_WIDTH, w, angle);
        atlas.drawFrameBox(ctx, 'boat.cheese', { x: center + offset.x - w / 2, y: surface + offset.y - h * .65, w, h });
    }, angle);
}

function drawBoatFilling(ctx, atlas, placed, progress, release) {
    const { liftEnd, pourEnd } = CHEESE_POUR;
    const poured = Math.max(0, Math.min(1, (progress - liftEnd) / (pourEnd - liftEnd)));
    const landed = Math.max(0, (poured - CHEESE_FALL_FRACTION) / (1 - CHEESE_FALL_FRACTION));
    atlas.draw(ctx, placed && landed === 1 ? 'boat.filled' : 'boat.empty', PLATE.x, PLATE.y);
    if (!placed) return;
    if (landed > 0 && landed < 1) {
        drawDeposit(ctx, landed, CHEESE_DEPOSIT, () => atlas.draw(ctx, 'boat.filled', PLATE.x, PLATE.y));
    }
    const home = PLATE_LAYOUTS.khachapuri_fill.homes[1];
    if (progress === 1) {
        atlas.draw(ctx, 'serve.shadow', home.x, home.y + CHEESE_BOWL_FOOT);
        drawCheeseBowl(ctx, atlas, home.x, home.y, 0, 0);
        return;
    }
    const origin = release?.start && progress < liftEnd
        ? { x: release.point.x, y: release.point.y - HELD_BOWL_LIFT_PX } : home;
    const travel = Math.min(progress / liftEnd, 1, (1 - progress) / (1 - pourEnd));
    const x = origin.x + (CHEESE_POUR.x - origin.x) * travel;
    const y = origin.y + (CHEESE_POUR.y - origin.y) * travel;
    const tilt = CHEESE_POUR.angle * travel;
    const lastCrumb = (CHEESE_FALL_OFFSETS.length - 1) * CHEESE_FALL_SPACING;
    const emptied = Math.min(1, poured / lastCrumb);
    drawCheeseBowl(ctx, atlas, x, y, tilt, 1 - emptied);
    if (poured > 0 && poured < 1) drawFallingCheese(ctx, atlas, poured);
}

function drawFallingCheese(ctx, atlas, poured) {
    const { x, y, angle } = CHEESE_POUR;
    const lipX = x + CHEESE_BOWL_LIP.x * Math.cos(angle) - CHEESE_BOWL_LIP.y * Math.sin(angle);
    const lipY = y + CHEESE_BOWL_FOOT + CHEESE_BOWL_LIP.x * Math.sin(angle) + CHEESE_BOWL_LIP.y * Math.cos(angle);
    const { w, h } = CHEESE_CRUMB;
    for (const [index, offset] of CHEESE_FALL_OFFSETS.entries()) {
        const fall = (poured - index * CHEESE_FALL_SPACING) / CHEESE_FALL_FRACTION;
        if (fall <= 0 || fall >= 1) continue;
        const streamX = lipX + (PLATE.x + offset - lipX) * fall;
        const streamY = lipY + (CHEESE_Y - lipY) * fall ** 2;
        atlas.drawFrameBox(ctx, 'boat.cheese', { x: streamX - w / 2, y: streamY - h / 2, w, h });
    }
}

export function drawBoatSource(ctx, atlas, id, x, y) {
    if (id === 'egg') {
        atlas.draw(ctx, 'boat.egg', x, y);
        return;
    }
    drawCheeseBowl(ctx, atlas, x, y);
}
