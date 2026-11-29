import { BALANCE } from '../core/balance.js?v=0.10.0';
import { MIX_BOWL } from '../core/mix.js?v=0.10.0';
import { mixClump } from '../core/verbs/mix.js?v=0.10.0';
import { drawGarnishes } from './portions.js?v=0.10.0';
import { PAL } from './atlas.js?v=0.10.0';

const TEXTURE_CHANGE = 0.45;
const LIQUID_BOTTOM = MIX_BOWL.y + 21;
const RESTING_WHISK = { x: MIX_BOWL.x + 26, y: MIX_BOWL.y + 14, pose: 'down' };
const SPLASH_FRAMES = 3;
const SPLASH_OFFSET = 47;

function drawMixture(ctx, atlas, state) {
    const progress = state.uniformity / state.targetUniformity;
    let texture = 'patches';
    if (progress >= 1) texture = 'smooth';
    else if (progress >= TEXTURE_CHANGE) texture = 'ribbons';
    const frame = `mix.${state.product}.${texture}`;
    if (atlas.has(frame)) {
        atlas.draw(ctx, frame, MIX_BOWL.x, LIQUID_BOTTOM);
        return;
    }
    ctx.fillStyle = PAL.sand;
    ctx.fillRect(MIX_BOWL.x - 34, MIX_BOWL.y - 10, 68, 20);
    ctx.fillRect(MIX_BOWL.x - 24, MIX_BOWL.y - 16, 48, 32);
}

function drawClump(ctx, clump) {
    const { x, y } = clump;
    const radius = BALANCE.mix.clumpRadiusPx;
    ctx.fillStyle = PAL.orange;
    ctx.fillRect(x - 5, y - 3, 10, 6);
    ctx.fillRect(x - 3, y - 5, 6, 10);
    ctx.fillStyle = PAL.yellow;
    ctx.fillRect(x - 4, y - 2, 5, 2);
    // Углы отмечают область движения и оставляют пятно видимым под венчиком.
    for (const sideX of [-1, 1]) {
        for (const sideY of [-1, 1]) {
            const left = x + sideX * radius - (sideX > 0 ? 4 : 0);
            const top = y + sideY * radius - (sideY > 0 ? 4 : 0);
            ctx.fillStyle = PAL.ink;
            ctx.fillRect(left, top, 5, 5);
            ctx.fillStyle = PAL.white;
            ctx.fillRect(left, top + (sideY > 0 ? 4 : 0), 5, 1);
            ctx.fillRect(left + (sideX > 0 ? 4 : 0), top, 1, 5);
        }
    }
}

function drawSplash(ctx, atlas, product, splash, age, reduce) {
    if (age >= BALANCE.mix.splashSec) return;
    const frame = reduce ? 1 : Math.floor(age / BALANCE.mix.splashSec * SPLASH_FRAMES);
    ctx.save();
    ctx.translate(MIX_BOWL.x + splash.direction * SPLASH_OFFSET, MIX_BOWL.y);
    ctx.scale(splash.direction, 1);
    const prefix = product === 'salad' ? 'mix.salad.splash' : 'mix.splash';
    atlas.draw(ctx, `${prefix}.${frame}`, 0, 5);
    ctx.restore();
}

export function drawBowl(ctx, atlas, state, tip, transition, reduce, ingredients) {
    atlas.draw(ctx, 'mix.bowl', MIX_BOWL.x, MIX_BOWL.bottom);
    drawMixture(ctx, atlas, state);
    if (state.product === 'salad') {
        drawGarnishes(ctx, atlas, 'salad.mixed', ingredients, MIX_BOWL.x, MIX_BOWL.y + 8, 3);
    }
    const clump = mixClump(state);
    if (state.phase !== 'done') {
        if (clump) drawClump(ctx, clump);
        const whisk = tip ?? RESTING_WHISK;
        const tool = state.product === 'salad' ? 'spoon' : 'whisk';
        atlas.draw(ctx, `mix.${tool}.${whisk.pose}`, whisk.x, whisk.y);
    }
    if (state.splash) drawSplash(ctx, atlas, state.product, state.splash, state.splash.age + (transition?.age ?? 0), reduce);
}
