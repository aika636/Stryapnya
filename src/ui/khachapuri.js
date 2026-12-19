import { BALANCE } from '../core/balance.js?v=0.11.0';
import { PLATE, PLATE_LAYOUTS } from '../data/plate-layouts.js?v=0.11.0';
import { PAL } from './atlas.js?v=0.11.0';

const BAKING_STAGES = ['pale', 'golden', 'overdone', 'burnt'];
const CHEESE_Y = PLATE.y - 3;
const BOARD = { x: 21, y: 120, w: 138, h: 76 };
const YOLK_OFFSET = 12;
const SHELL_HEIGHT = 31;
const SHELL_SPREAD = 23;
const YOLK_FALL = 18;
const LANDING = 0.65;
const CHEESE_PILE = { w: 38, h: 22 };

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

export function drawBoat(ctx, atlas, state, portion, target, progress = 1) {
    const filling = state.layout === 'khachapuri_fill';
    const topping = state.placements[1];
    atlas.drawFrameBox(ctx, 'serve.pizza_board', BOARD);
    if (!portion) return;
    if (filling) {
        atlas.draw(ctx, topping ? 'boat.filled' : 'boat.empty', PLATE.x, PLATE.y);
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

export function drawBoatSource(ctx, atlas, id, x, y) {
    if (id === 'egg') {
        atlas.draw(ctx, 'boat.egg', x, y);
        return;
    }
    const { w, h } = CHEESE_PILE;
    atlas.drawFrameBox(ctx, 'boat.cheese', { x: x - w / 2, y: y - h / 2, w, h });
}
