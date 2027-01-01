import { MIX_BOWL } from '../core/mix.js?v=0.13.0';
import { drawGlassLayer, drawGlassLiquid, drawGlassRim, drawGlassSlice, LEMONADE_COLORS } from './pour-glass.js?v=0.13.0';
import { drawPourRipple } from './pour-effects.js?v=0.13.0';
import { snapToScenePixel } from './scene-canvas.js?v=0.13.0';
import { drawBarSpoon } from './stir-spoon.js?v=0.13.0';

const GLASS = { x: MIX_BOWL.x, y: MIX_BOWL.bottom, scale: 1 };
const SURFACE_Y = MIX_BOWL.y - 5;
const ENTRY_Y = -8;
const GRAVITY_PX_SEC2 = 1080;
const SPRAY_GRAVITY_PX_SEC2 = 490;
const CUBE_HALF_HEIGHT_PX = 5;
const MAX_SINK_PX = 10;
const FLOAT_HEIGHT_PX = 2;
const SINK_SEC = 0.13;
const RISE_SEC = 0.31;
const SPLASH_SEC = 0.36;
export const ICE_ENTRY_SEC = 2.2;
const CUBES = [
    { x: -12, depth: -2, delay: 0, angle: -0.22 },
    { x: 10, depth: 0, delay: 0.11, angle: 0.21 },
    { x: -1, depth: 3, delay: 0.22, angle: -0.35 },
];
const SPRAY = [[-25, 79], [31, 86], [-42, 53], [45, 61], [13, 100]];
const RIPPLE = { edge: '#B9864C', light: '#FFF8C6' };

function icePosition(cube, age, stir) {
    const surface = SURFACE_Y + cube.depth;
    const elapsed = age - cube.delay;
    const contactY = surface - CUBE_HALF_HEIGHT_PX;
    const fallTime = Math.sqrt(2 * (contactY - ENTRY_Y) / GRAVITY_PX_SEC2);
    const contactAge = elapsed - fallTime;
    if (contactAge < 0) {
        const distance = GRAVITY_PX_SEC2 * elapsed ** 2 / 2;
        return { x: GLASS.x + cube.x, y: ENTRY_Y + distance,
            angle: cube.angle * (1 - 0.7 * elapsed / fallTime), surface, contactAge };
    }

    const sink = Math.min(1, contactAge / SINK_SEC);
    const rise = Math.min(1, Math.max(0, contactAge - SINK_SEC) / RISE_SEC);
    const buoyancy = MAX_SINK_PX - (MAX_SINK_PX + FLOAT_HEIGHT_PX) * rise ** 2 * (3 - 2 * rise);
    const plunge = (MAX_SINK_PX + CUBE_HALF_HEIGHT_PX) * (1 - sink) ** 2;
    const bobAge = Math.max(0, contactAge - SINK_SEC - RISE_SEC);
    const bob = 1.4 * Math.exp(-2.2 * bobAge) * Math.sin(bobAge * 15);
    const rocking = stir * Math.cos(cube.x * 0.28 + age * 7);
    return { x: GLASS.x + cube.x + 2.2 * rocking * rise, y: surface + buoyancy - plunge + bob + rocking * rise,
        angle: cube.angle * (0.65 + rise * 0.35) + 0.09 * (bob + rocking), surface, contactAge };
}

function drawIceSplash(ctx, atlas, piece) {
    const { x, surface, contactAge } = piece;
    if (contactAge < 0 || contactAge >= SPLASH_SEC) return;
    const progress = contactAge / SPLASH_SEC;
    drawPourRipple(ctx, x, surface, progress, 9, RIPPLE);
    if (progress >= 0.75) return;
    ctx.save();
    ctx.globalAlpha *= 1 - progress;
    if (progress < 0.5) {
        const spread = 2 + 5 * progress;
        const crest = Math.sin(progress * Math.PI) * 5;
        for (const side of [-1, 1]) {
            const left = snapToScenePixel(x + side * spread);
            ctx.fillStyle = '#F9E8A6';
            ctx.fillRect(left, snapToScenePixel(surface - crest), 1, 2);
            ctx.fillStyle = RIPPLE.light;
            ctx.fillRect(left + side, snapToScenePixel(surface - crest - 1), 0.5, 1.5);
        }
    }
    for (const [speedX, speedY] of SPRAY) {
        const reach = 2 * Math.sign(speedX) + speedX * contactAge;
        const rise = speedY * contactAge - SPRAY_GRAVITY_PX_SEC2 * contactAge ** 2 / 2;
        if (rise < 0) continue;
        const left = snapToScenePixel(x + reach);
        const top = snapToScenePixel(surface - rise - 1);
        atlas.draw(ctx, 'heat.oil_drop', left, top, contactAge);
    }
    ctx.restore();
}

function drawCube(ctx, atlas, piece) {
    ctx.save();
    ctx.translate(snapToScenePixel(piece.x), snapToScenePixel(piece.y));
    ctx.rotate(piece.angle);
    if (atlas.has('pour.ice')) atlas.draw(ctx, 'pour.ice', 0, 0);
    else atlas.draw(ctx, 'mix.lemonade.ice', 0, CUBE_HALF_HEIGHT_PX);
    ctx.restore();
}

export function drawLemonadeIce(ctx, atlas, progress, motion, reduce, tool, surface) {
    const settled = reduce || !motion;
    const age = settled ? ICE_ENTRY_SEC : motion.age;
    const layered = atlas.has('pour.glass.back');
    if (layered) drawGlassLayer(ctx, atlas, GLASS, 'back');
    else atlas.draw(ctx, 'mix.lemonade.pitcher', MIX_BOWL.x, MIX_BOWL.bottom);
    drawGlassLiquid(ctx, GLASS, SURFACE_Y, LEMONADE_COLORS);
    drawGlassSlice(ctx, atlas, GLASS, SURFACE_Y);
    if (tool) drawBarSpoon(ctx, atlas, tool, surface);
    const stir = settled ? 0 : motion.stir * progress;
    const pieces = CUBES.filter(cube => age >= cube.delay).map(cube => icePosition(cube, age, stir));
    pieces.sort((first, second) => first.y - second.y);
    for (const piece of pieces) {
        drawCube(ctx, atlas, piece);
        drawIceSplash(ctx, atlas, piece);
    }
    if (layered) drawGlassLayer(ctx, atlas, GLASS, 'front');
    if (atlas.has('dose.lemon.rim')) drawGlassRim(ctx, atlas, GLASS);
}

export function drawServedLemonade(ctx, atlas, x, foot, mint = false) {
    ctx.save();
    ctx.translate(x - GLASS.x, foot - GLASS.y);
    drawLemonadeIce(ctx, atlas, 1, null, true);
    if (mint) atlas.draw(ctx, 'mint.raw', GLASS.x - 7, SURFACE_Y + 2);
    ctx.restore();
}
