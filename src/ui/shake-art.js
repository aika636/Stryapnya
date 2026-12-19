import { PLATE, SHAKE_TOPPINGS, TOPPING_Y } from '../data/plate-layouts.js?v=0.11.0';

const RIM_Y = PLATE.y - 20;
const STICK_CLIP_SIZE = 30;
const CREAM_OVERLAP_Y = RIM_Y - 3;
const RIM_STICK = { angle: Math.PI / 8, offset: 6 };
const INSIDE_STICK = { angle: Math.PI / 24, offset: 5 };
const SAUCER_RADIUS = 14;
const GLASS_BASE_SCALE = 0.46;
const MINT_OFFSET = 9;
const BERRY_OFFSET = 11;
const CHIPS_OFFSET = 3;

function drawStick(ctx, atlas, id, side, { angle, offset }) {
    ctx.save();
    // Нижний кончик не должен выглядывать из-под сливок на переднем ободке.
    ctx.beginPath();
    ctx.rect(PLATE.x - STICK_CLIP_SIZE, CREAM_OVERLAP_Y - STICK_CLIP_SIZE, STICK_CLIP_SIZE * 2, STICK_CLIP_SIZE);
    ctx.clip();
    ctx.translate(PLATE.x + side * offset, RIM_Y + 2);
    ctx.rotate(side * angle);
    atlas.draw(ctx, `shake.${id}`, 0, 0);
    ctx.restore();
}

export function drawDecorations(ctx, atlas, decorations, messy = false, stick = RIM_STICK) {
    const { straw, wafer, berry, mint, chips } = decorations;
    if (straw) drawStick(ctx, atlas, 'straw', straw, stick);
    if (wafer) drawStick(ctx, atlas, 'wafer', wafer, stick);
    if (messy) atlas.draw(ctx, 'milkshake.bad', PLATE.x, PLATE.y);
    else atlas.draw(ctx, 'shake.cream', PLATE.x, RIM_Y);
    if (mint) atlas.draw(ctx, 'shake.mint', PLATE.x + mint * MINT_OFFSET, RIM_Y);
    if (berry) atlas.draw(ctx, 'shake.berry', PLATE.x + berry * BERRY_OFFSET, RIM_Y + 2);
    if (chips) atlas.draw(ctx, 'shake.chips', PLATE.x + chips * CHIPS_OFFSET, RIM_Y);
}

export function drawLowDecorations(ctx, atlas, decorations, level, amount) {
    // К ножке бокал сужается, а сливки лежат на поверхности напитка.
    const scale = GLASS_BASE_SCALE + (1 - GLASS_BASE_SCALE) * amount;
    ctx.save();
    ctx.translate(PLATE.x, level + 1);
    ctx.scale(scale, scale);
    ctx.translate(-PLATE.x, -RIM_Y);
    drawDecorations(ctx, atlas, decorations, false, INSIDE_STICK);
    ctx.restore();
}

export function drawToppingTray(ctx, atlas, decorations, carry) {
    ctx.save();
    for (const { id, x } of SHAKE_TOPPINGS) {
        ctx.beginPath();
        ctx.arc(x, TOPPING_Y, SAUCER_RADIUS, 0, Math.PI * 2);
        ctx.fillStyle = decorations[id] ? '#cbefb3' : '#fff3d4';
        ctx.fill();
        ctx.strokeStyle = decorations[id] ? '#457443' : '#835f55';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        const tall = id === 'straw' || id === 'wafer';
        if (carry?.topping !== id) atlas.draw(ctx, `shake.${id}`, x, TOPPING_Y + (tall ? 10 : 7));
    }
    if (carry) atlas.draw(ctx, `shake.${carry.topping}`, carry.x, carry.y);
    ctx.restore();
}
