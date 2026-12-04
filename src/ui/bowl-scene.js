import { BALANCE } from '../core/balance.js?v=0.10.0';
import { MIX_BOWL, mixTool } from '../core/mix.js?v=0.10.0';
import { mixClump } from '../core/verbs/mix.js?v=0.10.0';
import { drawGarnishes } from './portions.js?v=0.10.0';
import { depthFrame, PAL } from './atlas.js?v=0.10.0';
import { BUTTON_STIR_SEC, WAKE_SEC, createBowlMotion } from './bowl-motion.js?v=0.10.0';
import { snapToScenePixel } from './scene-canvas.js?v=0.10.0';

const TEXTURE_CHANGE = 0.45;
const LIQUID_BOTTOM = MIX_BOWL.y + 21;
const RESTING_TOOL = { x: MIX_BOWL.x + 26, y: MIX_BOWL.y + 14, pose: 'down' };
const CLUMP_CORNERS = [-1, 1];
const EGG_TEXTURE = { patches: 'mix.egg.patches', ribbons: 'mix.egg.ribbons', smooth: 'mix.egg.smooth' };
const RESTING_MIXTURE = createBowlMotion();
const CUCUMBER = ['#48634A', '#B4CF72', '#D8E786', '#F6F4BC'];
const TOMATO = ['#A64F36', '#E58449', '#F39A62', '#FFD67D'];
const DROPS = [
    [24, -7, 92, 111, 2.5], [29, -2, 111, 91, 2],
    [33, -9, 107, 76, 1.5], [26, 5, 80, 75, 2], [29, 4, 96, 62, 1],
];
const DROP_GRAVITY_PX_SEC2 = 510;
const PORRIDGE_POT_SCALE = 1.78;
const PORRIDGE_POT_BOTTOM = MIX_BOWL.y + 59;
const PORRIDGE_LIQUID_BOTTOM = MIX_BOWL.y + 12;
const MOON_GRAINS = [[-26, 4], [22, -1], [-11, -7], [9, 7], [0, -13], [30, 5]];
const GRAIN_RISE_PX = 12;
const ROCK_RADIANS_PER_PX = 0.017;
const EGG_LIQUID = { y: MIX_BOWL.y + 3, radiusX: 35, radiusY: 17 };

function drawMixture(ctx, atlas, product, progress, animated, outcome) {
    let texture = 'patches';
    if (progress >= 1 || animated && product === 'egg') texture = 'smooth';
    else if (progress >= TEXTURE_CHANGE) texture = 'ribbons';
    const frame = product === 'egg' ? EGG_TEXTURE[texture] : `mix.${product}.${outcome ?? texture}`;
    const recessed = depthFrame(atlas, frame);
    if (recessed !== frame) {
        atlas.draw(ctx, recessed, MIX_BOWL.x, product === 'porridge' ? MIX_BOWL.y : MIX_BOWL.bottom);
        return;
    }
    if (atlas.has(frame)) {
        atlas.draw(ctx, frame, MIX_BOWL.x, product === 'porridge' ? PORRIDGE_LIQUID_BOTTOM : LIQUID_BOTTOM);
        return;
    }
    ctx.fillStyle = PAL.sand;
    ctx.fillRect(MIX_BOWL.x - 34, MIX_BOWL.y - 10, 68, 20);
    ctx.fillRect(MIX_BOWL.x - 24, MIX_BOWL.y - 16, 48, 32);
}

function drawWake(ctx, motion) {
    for (const sample of motion.wake) {
        if (sample.age >= WAKE_SEC) continue;
        const progress = sample.age / WAKE_SEC;
        const drift = progress * 8;
        const length = 3 + progress * 6;
        ctx.globalAlpha = (1 - progress) * 0.68;
        for (let index = -2; index <= 2; index++) {
            const along = index * length / 4;
            const bend = index * index * (0.3 + progress * 0.35);
            const x = snapToScenePixel(sample.x + sample.dx * along - sample.dy * (drift + bend));
            const y = snapToScenePixel(sample.y + sample.dy * along + sample.dx * (drift + bend) * 0.65);
            const scaledX = (x - MIX_BOWL.x) / EGG_LIQUID.radiusX;
            const scaledY = (y - EGG_LIQUID.y) / EGG_LIQUID.radiusY;
            if (scaledX * scaledX + scaledY * scaledY >= 1) continue;
            ctx.fillStyle = PAL.orange;
            ctx.fillRect(x, y + 1, 2.5, 1.5);
            ctx.fillStyle = PAL.cream;
            ctx.fillRect(x, y, 2.5, 1);
        }
    }
    ctx.globalAlpha = 1;
}

function drawClump(ctx, x, y, size, stretch) {
    const width = snapToScenePixel(size * (1 + stretch * 0.65));
    const height = snapToScenePixel(size * (0.65 - stretch * 0.3));
    x = snapToScenePixel(x);
    y = snapToScenePixel(y);
    ctx.fillStyle = PAL.orange;
    ctx.fillRect(x - width, y - height / 2, width * 2, height + 1);
    ctx.fillRect(x - width * 0.65, y - height, width * 1.3, height * 2 + 1);
    ctx.fillStyle = PAL.gold;
    ctx.fillRect(x - width * 0.8, y - height / 2, width * 1.6, height);
    ctx.fillStyle = PAL.cream;
    ctx.fillRect(x - width / 2, y - height / 2, width, Math.max(0.5, height / 2));
}

function drawTarget(ctx, clump) {
    const { x, y } = clump;
    const radius = BALANCE.mix.clumpRadiusPx;
    for (const sideX of CLUMP_CORNERS) {
        for (const sideY of CLUMP_CORNERS) {
            const left = x + sideX * radius - (sideX > 0 ? 3 : 0);
            const top = y + sideY * radius - (sideY > 0 ? 3 : 0);
            ctx.fillStyle = PAL.choc;
            ctx.fillRect(left, top, 4, 4);
            ctx.fillStyle = PAL.cream;
            ctx.fillRect(left, top + (sideY > 0 ? 3 : 0), 4, 1);
            ctx.fillRect(left + (sideX > 0 ? 3 : 0), top, 1, 4);
        }
    }
}

function drawIngredientTarget(ctx, { x, y }) {
    const underline = y + BALANCE.mix.clumpRadiusPx - 2;
    ctx.fillStyle = PAL.choc;
    ctx.fillRect(x - 5, underline, 10, 2);
    ctx.fillStyle = PAL.cream;
    ctx.fillRect(x - 4, underline, 8, 1);
}

function drawSaladPiece(ctx, piece, palette, index) {
    const height = snapToScenePixel(4 - Math.min(piece.z * 0.32, 2));
    const width = index % 3 === 0 ? 4 : 5;
    const x = snapToScenePixel(piece.x);
    const y = snapToScenePixel(piece.y - piece.z);
    ctx.fillStyle = palette[0];
    ctx.fillRect(x - width, y - height + 2, width * 2, height * 2 - 3);
    ctx.fillRect(x - width + 2, y - height, width * 2 - 4, height * 2 + 1);
    ctx.fillRect(x - width + 1, y - height + 1, width * 2 - 2, height * 2 - 1);
    ctx.fillStyle = palette[1];
    ctx.fillRect(x - width + 1, y - height + 2, width * 2 - 2, height * 2 - 3);
    ctx.fillRect(x - width + 2, y - height + 1, width * 2 - 4, height * 2 - 1);
    ctx.fillStyle = palette[2];
    ctx.fillRect(x - width + 2, y - height + 1, width + 2, height);
    ctx.fillStyle = palette[3];
    ctx.fillRect(x - 2, y - 1, 1.5, 1);
    ctx.fillRect(x + 1, y, 1, 1);
}

function drawSalad(ctx, motion) {
    for (let index = 0; index < motion.salad.length; index++) {
        const piece = motion.salad[index];
        const tomato = piece.startX > MIX_BOWL.x;
        drawSaladPiece(ctx, piece, tomato ? TOMATO : CUCUMBER, index);
    }
}

function drawSplash(ctx, atlas, product, splash, age, reduce) {
    const life = BALANCE.mix.splashSec;
    if (age >= life) return;
    if (reduce) {
        const prefix = product === 'salad' ? 'mix.salad.splash' : 'mix.splash';
        ctx.save();
        ctx.translate(MIX_BOWL.x + splash.direction * 47, MIX_BOWL.y);
        ctx.scale(splash.direction, 1);
        atlas.draw(ctx, `${prefix}.1`, 0, 5);
        ctx.restore();
        return;
    }
    ctx.globalAlpha = Math.min(1, (life - age) * 14);
    for (const [startX, startY, vx, vy, size] of DROPS) {
        const x = snapToScenePixel(MIX_BOWL.x + splash.direction * (startX + vx * age));
        const y = snapToScenePixel(MIX_BOWL.y + startY - vy * age + DROP_GRAVITY_PX_SEC2 * age * age / 2);
        ctx.fillStyle = product === 'salad' ? TOMATO[0] : PAL.orange;
        ctx.fillRect(x, y + 0.5, size + 1, size);
        ctx.fillStyle = product === 'salad' ? CUCUMBER[2] : PAL.yellow;
        ctx.fillRect(x + 0.5, y, size, size - 0.5);
    }
    ctx.globalAlpha = 1;
}

const LEMONADE_ORBIT = { radiusX: 23, radiusY: 9, angleStep: 2 * Math.PI / 4 };

function drawLemonade(ctx, atlas, progress, angle) {
    atlas.draw(ctx, 'mix.lemonade.pitcher', MIX_BOWL.x, MIX_BOWL.bottom);
    drawMixture(ctx, atlas, 'lemonade', progress, false);
    const pieces = Array.from({ length: 4 }, (_, index) => {
        const phase = angle + index * LEMONADE_ORBIT.angleStep;
        return { x: MIX_BOWL.x + LEMONADE_ORBIT.radiusX * Math.cos(phase),
            y: MIX_BOWL.y + 3 + LEMONADE_ORBIT.radiusY * Math.sin(phase), lemon: index === 0 };
    });
    for (const piece of pieces.sort((first, second) => first.y - second.y)) {
        atlas.draw(ctx, piece.lemon ? 'mix.lemonade.lemon' : 'mix.lemonade.ice', piece.x, piece.y);
    }
}

function drawMoonPorridge(ctx, atlas, state, progress, reduce, time) {
    const heat = state.moonTags?.find(tag => ['burnt', 'overdone', 'pale'].includes(tag));
    let texture = state.result?.outcome ?? heat;
    if (texture === 'overdone' && !state.result) texture = 'burnt';
    if (!texture) {
        texture = 'patches';
        if (progress >= 1) texture = 'smooth';
        else if (progress >= TEXTURE_CHANGE) texture = 'ribbons';
    }
    const frame = depthFrame(atlas, `mix.moon_porridge.${texture}`);
    atlas.draw(ctx, frame, MIX_BOWL.x, MIX_BOWL.y);
    if (!progress || texture === 'burnt' || texture === 'pale') return;
    ctx.fillStyle = '#F0F6FF';
    const grains = Math.ceil(progress * MOON_GRAINS.length);
    for (const [index, [dx, dy]] of MOON_GRAINS.slice(0, grains).entries()) {
        const lift = reduce ? 0 : Math.round((0.5 + 0.5 * Math.sin(time * 4 + index)) * GRAIN_RISE_PX * progress);
        const x = MIX_BOWL.x + dx;
        const y = MIX_BOWL.y + dy - lift;
        ctx.fillRect(x - 2, y, 5, 1);
        ctx.fillRect(x, y - 2, 1, 5);
    }
}

export function drawBowl(ctx, atlas, state, tip, transition, reduce, ingredients, motion = RESTING_MIXTURE, time = 0) {
    const progress = state.uniformity / state.targetUniformity;
    const lemonade = state.product === 'lemonade';
    const animated = motion && !reduce && (state.product === 'egg' || state.product === 'salad');
    const rock = animated ? snapToScenePixel(motion.rock) : 0;
    const salad = state.product === 'salad';
    const clump = mixClump(state);
    const recessedBowl = depthFrame(atlas, 'mix.bowl') !== 'mix.bowl';
    ctx.save();
    if (rock) {
        ctx.translate(MIX_BOWL.x + rock, MIX_BOWL.bottom - Math.abs(rock) / 2);
        ctx.rotate(rock * ROCK_RADIANS_PER_PX);
        ctx.translate(-MIX_BOWL.x, -MIX_BOWL.bottom);
    }
    if (lemonade) {
        drawLemonade(ctx, atlas, progress, reduce ? 0 : motion?.ice?.angle ?? 0);
    } else if (state.product === 'porridge' && depthFrame(atlas, 'mix.porridge.patches') === 'mix.porridge.patches') {
        ctx.save();
        ctx.translate(MIX_BOWL.x, PORRIDGE_POT_BOTTOM);
        ctx.scale(PORRIDGE_POT_SCALE, PORRIDGE_POT_SCALE);
        atlas.draw(ctx, 'station.pot', 0, 0);
        ctx.restore();
    } else if (state.product !== 'moon_porridge' && state.product !== 'porridge') {
        atlas.draw(ctx, depthFrame(atlas, 'mix.bowl'), MIX_BOWL.x, MIX_BOWL.bottom);
    }
    if (state.product === 'moon_porridge') {
        drawMoonPorridge(ctx, atlas, state, progress, reduce, time);
    } else if (salad && animated) {
        drawSalad(ctx, motion);
    } else if (!lemonade) {
        drawMixture(ctx, atlas, state.product, progress, animated,
            state.product === 'porridge' ? state.result?.outcome : undefined);
        if (animated) {
            const blend = motion === RESTING_MIXTURE ? Math.min(progress, 1) : motion.progress;
            ctx.globalAlpha = Math.sin(blend * Math.PI) * 0.38;
            if (ctx.globalAlpha > 0) {
                const ribbons = depthFrame(atlas, EGG_TEXTURE.ribbons);
                const y = ribbons === EGG_TEXTURE.ribbons ? LIQUID_BOTTOM : MIX_BOWL.bottom;
                atlas.draw(ctx, ribbons, MIX_BOWL.x, y);
            }
            ctx.globalAlpha = 1;
            drawWake(ctx, motion);
            const size = 5 * (1 - blend);
            if (state.clumps && size >= 0.65) {
                for (const piece of motion.clumps) drawClump(ctx, piece.x, piece.y, size, piece.stretch);
            }
        }
    }
    if (salad) drawGarnishes(ctx, atlas, 'salad.mixed', ingredients, MIX_BOWL.x, MIX_BOWL.y + 8, 3);
    if (depthFrame(atlas, 'mix.bowl.front') !== 'mix.bowl.front' && !lemonade && !['moon_porridge', 'porridge'].includes(state.product)) {
        atlas.draw(ctx, 'depth.mix.bowl.front', MIX_BOWL.x, MIX_BOWL.bottom);
    }
    if (state.phase !== 'done' && clump) {
        if (recessedBowl && state.product !== 'egg') drawIngredientTarget(ctx, clump);
        else {
            if (!animated) drawClump(ctx, clump.x, clump.y, 5, 0);
            drawTarget(ctx, clump);
        }
    }
    ctx.restore();

    if (state.phase !== 'done') {
        const sweep = (animated || lemonade && !reduce && motion) && motion.sweep.age < BUTTON_STIR_SEC ? motion.sweep : null;
        const tool = tip ?? sweep ?? RESTING_TOOL;
        atlas.draw(ctx, `mix.${mixTool(state.product)}.${tool.pose}`, tool.x, tool.y);
    }
    if (state.splash) drawSplash(ctx, atlas, state.product, state.splash, state.splash.age + (transition?.age ?? 0), reduce);
}
