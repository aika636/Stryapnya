import { PAN } from './pan-scene.js?v=0.11.0';
import { BALANCE } from '../core/balance.js?v=0.11.0';
import { MIX_BOWL, mixTool } from '../core/mix.js?v=0.11.0';
import { mixClump } from '../core/verbs/mix.js?v=0.11.0';
import { drawGarnishes } from './portions.js?v=0.11.0';
import { depthFrame, PAL } from './atlas.js?v=0.11.0';
import { BUTTON_STIR_SEC, WAKE_SEC, createBowlMotion } from './bowl-motion.js?v=0.11.0';
import { snapToScenePixel } from './scene-canvas.js?v=0.11.0';
import { drawLemonadeIce } from './lemonade-ice.js?v=0.11.0';

const TEXTURE_CHANGE = 0.45;
const MASH_CHUNKS_END = 0.2;
const LIQUID_BOTTOM = MIX_BOWL.y + 21;
const TOM_YUM_LIQUID = { x: MIX_BOWL.x, y: MIX_BOWL.y + 2, radiusX: 39, radiusY: 15 };
const TOM_YUM_TOOL_CONTACT = { radiusX: 29, radiusY: 9 };
const TOM_YUM_SURFACE_PIVOT_PX = 1;
const TOM_YUM_TOOL_REST = { x: MIX_BOWL.x + 23, y: MIX_BOWL.y + 9, pose: 'down' };
const RESTING_TOOL = { x: MIX_BOWL.x + 26, y: MIX_BOWL.y + 14, pose: 'down' };
const PORRIDGE_SURFACE_Y = MIX_BOWL.y - 5;
const PORRIDGE_SPOON = { x: MIX_BOWL.x + 16, y: PORRIDGE_SURFACE_Y, pose: 'up' };
const CLUMP_CORNERS = [-1, 1];
const EGG_TEXTURE = { patches: 'mix.egg.patches', ribbons: 'mix.egg.ribbons', smooth: 'mix.egg.smooth' };
const RESTING_MIXTURE = createBowlMotion();
const SALAD_SPLASH = { shadow: '#E3694B', light: '#D8E786' };
const SALAD_TOOL = { x: MIX_BOWL.x + 19, y: MIX_BOWL.y + 9, pose: 'down' };
const SALAD_BASE_BOTTOM = MIX_BOWL.y + 20;
const SALAD_PIECES = [
    'cucumber', 'leaf', 'tomato', 'leaf', 'tomato', 'cucumber',
    'cucumber', 'tomato', 'leaf', 'tomato', 'cucumber',
];
// Стороны совпадают с раскладкой недомешанного салата при подаче.
const SALAD_GROUPS = { cucumber: -17, tomato: 17, leaf: 0 };
// Внутренняя кромка синей миски в пикселях атласа ×2, от левого верхнего угла кадра.
const BOWL_OPENING = [
    [9, 45], [13, 33], [28, 22], [54, 13], [78, 8], [112, 8], [139, 13],
    [162, 23], [176, 34], [182, 45], [177, 57], [166, 67], [150, 74],
    [128, 80], [111, 83], [81, 83], [60, 80], [43, 76], [24, 67], [14, 57],
];
const BOWL_PIVOT = { x: 48, y: 63 };
const CONTAINED_MIXTURES = new Set(['egg', 'dough', 'blini_batter', 'potato_mash', 'cutlet_mince', 'cupcake_batter']);
const CONTAINED_SPLASH_X_PX = 21;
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
const MIXTURES_WITHOUT_TARGET = new Set(['shortcrust', 'dough', 'curd', 'taco_dough', 'tom_yum_base']);
const SHORTCRUST_STOCK = [
    { frame: 'big.flour', x: 23, y: 199 },
    { frame: 'big.butter', x: 147, y: 216 },
    { frame: 'big.sugar', x: 157, y: 172 },
];
const ICE_BUCKET = { x: 37, y: 199 };

function drawBowlSupplies(ctx, atlas, product) {
    if (product === 'shortcrust') {
        for (const { frame, x, y } of SHORTCRUST_STOCK) {
            if (atlas.has(frame)) atlas.draw(ctx, frame, x, y);
        }
    } else if (product === 'lemonade' && atlas.has('big.ice_bucket')) {
        atlas.draw(ctx, 'big.ice_bucket', ICE_BUCKET.x, ICE_BUCKET.y);
    }
}

function mixTexture(progress) {
    if (progress >= 1) return 'smooth';
    return progress >= TEXTURE_CHANGE ? 'ribbons' : 'patches';
}

function mashTexture(atlas, state, progress) {
    if (state.work >= state.passes + BALANCE.mashedPotatoes.glueyPasses) return 'gluey';
    if (progress >= 1 && state.result?.outcome === 'lumpy_mash') {
        const frame = 'mix.potato_mash.lumpy';
        return depthFrame(atlas, frame) !== frame ? 'lumpy' : 'patches';
    }
    const frame = 'mix.potato_mash.chunks';
    if (progress < MASH_CHUNKS_END && depthFrame(atlas, frame) !== frame) return 'chunks';
    return mixTexture(progress);
}

function drawTomYumMixture(ctx, atlas, progress, motion) {
    const first = progress < TEXTURE_CHANGE;
    const bottom = MIX_BOWL.bottom + TOM_YUM_SURFACE_PIVOT_PX;
    const blend = first ? progress / TEXTURE_CHANGE : (progress - TEXTURE_CHANGE) / (1 - TEXTURE_CHANGE);
    ctx.save();
    clipBowlOpening(ctx);
    atlas.draw(ctx, first ? 'mix.tom_yum_base.patches' : 'mix.tom_yum_base.ribbons', MIX_BOWL.x, bottom);
    ctx.globalAlpha = Math.min(1, Math.max(0, blend));
    atlas.draw(ctx, first ? 'mix.tom_yum_base.ribbons' : 'mix.tom_yum_base.smooth', MIX_BOWL.x, bottom);
    ctx.globalAlpha = 1;
    if (motion) drawWake(ctx, motion, TOM_YUM_LIQUID);
    ctx.restore();
}

function tomYumContact({ x, y, pose }) {
    const dx = x - TOM_YUM_LIQUID.x;
    const dy = y - TOM_YUM_LIQUID.y;
    const radius = Math.max(1, Math.hypot(dx / TOM_YUM_TOOL_CONTACT.radiusX, dy / TOM_YUM_TOOL_CONTACT.radiusY));
    return { x: TOM_YUM_LIQUID.x + dx / radius, y: TOM_YUM_LIQUID.y + dy / radius, pose };
}

function drawMixture(ctx, atlas, product, progress, outcome) {
    const texture = mixTexture(progress);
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

function clipBowlOpening(ctx) {
    ctx.beginPath();
    for (const [index, [x, y]] of BOWL_OPENING.entries()) {
        const sceneX = MIX_BOWL.x - BOWL_PIVOT.x + x / 2;
        const sceneY = MIX_BOWL.bottom - BOWL_PIVOT.y + y / 2;
        if (index === 0) ctx.moveTo(sceneX, sceneY);
        else ctx.lineTo(sceneX, sceneY);
    }
    ctx.closePath();
    ctx.clip();
}

function drawWake(ctx, motion, liquid = { ...EGG_LIQUID, x: MIX_BOWL.x }) {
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
            const scaledX = (x - liquid.x) / liquid.radiusX;
            const scaledY = (y - liquid.y) / liquid.radiusY;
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

function drawIngredientTarget(ctx, { x, y }, product) {
    // У манки передний борт закрывает нижнюю часть зоны перемешивания.
    const underline = product === 'porridge' ? Math.min(y, MIX_BOWL.y) : y + BALANCE.mix.clumpRadiusPx - 2;
    ctx.fillStyle = PAL.choc;
    ctx.fillRect(x - 5, underline, 10, 2);
    ctx.fillStyle = PAL.cream;
    ctx.fillRect(x - 4, underline, 8, 1);
}

function drawSalad(ctx, atlas, motion, progress) {
    atlas.draw(ctx, 'depth.mix.salad.base', MIX_BOWL.x, SALAD_BASE_BOTTOM);
    const mixed = Math.min(1, progress) ** 2;
    const pieces = motion.salad.map(({ x, y, z, startX }, index) => {
        const food = SALAD_PIECES[index];
        const group = MIX_BOWL.x + SALAD_GROUPS[food];
        const rest = group + (startX - MIX_BOWL.x) * 0.28;
        return { x: rest + (x - rest) * mixed, y: y - z, food };
    });
    pieces.sort((first, second) => first.y - second.y);
    for (const { x, y, food } of pieces) {
        atlas.draw(ctx, `depth.mix.salad.${food}`, snapToScenePixel(x), snapToScenePixel(y));
    }
}

function drawSplash(ctx, atlas, product, splash, age, reduce, contained) {
    const life = BALANCE.mix.splashSec;
    if (age >= life) return;
    if (reduce) {
        const prefix = product === 'salad' ? 'mix.salad.splash' : 'mix.splash';
        ctx.save();
        const offset = contained ? CONTAINED_SPLASH_X_PX : 47;
        ctx.translate(MIX_BOWL.x + splash.direction * offset, MIX_BOWL.y);
        ctx.scale(splash.direction, 1);
        atlas.draw(ctx, `${prefix}.1`, 0, 5);
        ctx.restore();
        return;
    }
    ctx.globalAlpha = Math.min(1, (life - age) * 14);
    for (const [startX, startY, vx, vy, size] of DROPS) {
        const x = snapToScenePixel(MIX_BOWL.x + splash.direction * (startX + vx * age));
        const y = snapToScenePixel(MIX_BOWL.y + startY - vy * age + DROP_GRAVITY_PX_SEC2 * age * age / 2);
        ctx.fillStyle = product === 'salad' ? SALAD_SPLASH.shadow : PAL.orange;
        ctx.fillRect(x, y + 0.5, size + 1, size);
        ctx.fillStyle = product === 'salad' ? SALAD_SPLASH.light : PAL.yellow;
        ctx.fillRect(x + 0.5, y, size, size - 0.5);
    }
    ctx.globalAlpha = 1;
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

const DRINK_VESSEL = { x: MIX_BOWL.x + 6.5, bottom: MIX_BOWL.y + 39 };
const DRINK_SPOON = { x: MIX_BOWL.x + 12, y: MIX_BOWL.y + 4, pose: 'down' };

const SHAKE_OPENING = { x: 95, y: 167, radiusX: 16, radiusY: 4 };
const SPOON_ANGLE = -1.5;

function drawShakeSpoon(ctx, atlas, tip) {
    const { x, y, radiusX, radiusY } = SHAKE_OPENING;
    const reach = Math.max(-1, Math.min(1, (tip.x - x) / MIX_BOWL.radiusX));
    const depth = Math.max(-1, Math.min(1, (tip.y - y) / MIX_BOWL.radiusY));
    ctx.save();
    ctx.translate(x + reach * radiusX, y + depth * radiusY);
    // В молоке видна только верхняя часть ложки.
    ctx.beginPath();
    ctx.rect(-40, -48, 80, 48);
    ctx.clip();
    ctx.rotate(SPOON_ANGLE);
    atlas.draw(ctx, 'mix.spoon.level', 0, 0);
    ctx.restore();
}

function drawDrink(ctx, atlas, state, progress, tip) {
    atlas.draw(ctx, `${state.product}.mix.${mixTexture(progress)}`, DRINK_VESSEL.x, DRINK_VESSEL.bottom);
    if (state.phase === 'done') return;
    const tool = tip ?? DRINK_SPOON;
    if (state.product === 'milkshake') {
        drawShakeSpoon(ctx, atlas, tool);
        return;
    }
    atlas.draw(ctx, `mix.spoon.${tool.pose}`, tool.x, tool.y);
}

export function drawBowl(ctx, atlas, state, tip, transition, reduce, ingredients, motion = RESTING_MIXTURE, time = 0) {
    const progress = state.uniformity / state.targetUniformity;
    if (state.product === 'cocoa' || state.product === 'milkshake') {
        drawDrink(ctx, atlas, state, progress, tip);
        return;
    }
    const lemonade = state.product === 'lemonade';
    const animated = motion && !reduce && (state.product === 'egg' || state.product === 'salad');
    const rock = animated ? snapToScenePixel(motion.rock) : 0;
    const salad = state.product === 'salad';
    const carbonara = state.product === 'carbonara';
    const caesar = state.product === 'caesar';
    const yolks = state.product === 'carbonara_yolks';
    const clump = mixClump(state);
    const recessedBowl = depthFrame(atlas, 'mix.bowl') !== 'mix.bowl';
    const contained = recessedBowl && CONTAINED_MIXTURES.has(state.product);
    drawBowlSupplies(ctx, atlas, state.product);
    ctx.save();
    if (rock) {
        ctx.translate(MIX_BOWL.x + rock, MIX_BOWL.bottom - Math.abs(rock) / 2);
        ctx.rotate(rock * ROCK_RADIANS_PER_PX);
        ctx.translate(-MIX_BOWL.x, -MIX_BOWL.bottom);
    }
    if (lemonade) {
        drawLemonadeIce(ctx, atlas, progress, motion?.ice, reduce);
    } else if (state.product === 'porridge' && depthFrame(atlas, 'mix.porridge.patches') === 'mix.porridge.patches') {
        ctx.save();
        ctx.translate(MIX_BOWL.x, PORRIDGE_POT_BOTTOM);
        ctx.scale(PORRIDGE_POT_SCALE, PORRIDGE_POT_SCALE);
        atlas.draw(ctx, 'station.pot', 0, 0);
        ctx.restore();
    } else if (carbonara) {
        if (state.fire) atlas.draw(ctx, 'flame', PAN.x, PAN.flameY, reduce ? 0 : time);
        atlas.draw(ctx, 'mix.carbonara.pan', PAN.panX, PAN.panY);
    } else if (!caesar && !yolks && state.product !== 'moon_porridge' && state.product !== 'porridge') {
        atlas.draw(ctx, depthFrame(atlas, 'mix.bowl'), MIX_BOWL.x, MIX_BOWL.bottom);
    }
    if (state.product === 'moon_porridge') {
        drawMoonPorridge(ctx, atlas, state, progress, reduce, time);
    } else if (salad) {
        if (depthFrame(atlas, 'mix.salad.base') !== 'mix.salad.base') {
            drawSalad(ctx, atlas, animated ? motion : RESTING_MIXTURE, animated ? motion.progress : progress);
        } else {
            drawMixture(ctx, atlas, state.product, progress);
        }
    } else if (caesar) {
        const texture = state.result?.outcome ?? mixTexture(progress);
        const shrimp = ingredients?.includes('shrimp') ? '.shrimp' : '';
        const frame = `mix.caesar.${texture}`;
        atlas.draw(ctx, frame + shrimp, MIX_BOWL.x, MIX_BOWL.bottom);
        if (ingredients?.includes('cherry_tomato')) {
            atlas.draw(ctx, 'mix.caesar.cherry_tomato', MIX_BOWL.x, MIX_BOWL.bottom);
        }
    } else if (state.product === 'tom_yum_base') {
        drawTomYumMixture(ctx, atlas, progress, reduce ? null : motion);
    } else if (yolks) {
        const texture = mixTexture(progress);
        atlas.draw(ctx, `mix.carbonara_yolks.${texture}`, MIX_BOWL.x, MIX_BOWL.bottom);
    } else if (carbonara) {
        const outcome = state.hotSec >= BALANCE.carbonara.curdleAtSec ? 'curdled' : state.result?.outcome ?? mixTexture(progress);
        atlas.draw(ctx, `mix.carbonara.${outcome}`, PAN.x, PAN.foodY);
    } else if (!lemonade) {
        let outcome = state.product === 'porridge' ? state.result?.outcome : undefined;
        if (state.product === 'potato_mash') outcome = mashTexture(atlas, state, progress);
        drawMixture(ctx, atlas, state.product, progress, outcome);
        if (animated) {
            ctx.save();
            if (contained) clipBowlOpening(ctx);
            const blend = motion === RESTING_MIXTURE ? Math.min(progress, 1) : motion.progress;
            drawWake(ctx, motion);
            const size = 3.5 * (1 - blend);
            if (state.clumps && progress > 0 && size >= 0.65) {
                for (const piece of motion.clumps) drawClump(ctx, piece.x, piece.y, size, piece.stretch);
            }
            ctx.restore();
        }
    }
    if (salad) drawGarnishes(ctx, atlas, 'salad.mixed', ingredients, MIX_BOWL.x, MIX_BOWL.y + 8, 3);
    const splashAge = state.splash?.age + (transition?.age ?? 0);
    if (contained && state.splash) {
        ctx.save();
        clipBowlOpening(ctx);
        drawSplash(ctx, atlas, state.product, state.splash, splashAge, reduce, contained);
        ctx.restore();
    }
    if (carbonara) atlas.draw(ctx, 'mix.carbonara.pan.front', PAN.panX, PAN.panY);
    if (!carbonara && !caesar && !yolks && depthFrame(atlas, 'mix.bowl.front') !== 'mix.bowl.front' && !lemonade && !['moon_porridge', 'porridge'].includes(state.product)) {
        atlas.draw(ctx, 'depth.mix.bowl.front', MIX_BOWL.x, MIX_BOWL.bottom);
    }
    if (state.phase !== 'done' && clump && !MIXTURES_WITHOUT_TARGET.has(state.product)) {
        if (recessedBowl && state.product !== 'egg') drawIngredientTarget(ctx, clump, state.product);
        else {
            if (!animated) drawClump(ctx, clump.x, clump.y, 5, 0);
            drawTarget(ctx, clump);
        }
    }
    ctx.restore();

    if (state.phase !== 'done') {
        const porridge = state.product === 'porridge';
        const tomYum = state.product === 'tom_yum_base';
        const showSweep = !reduce && motion && (animated || lemonade || porridge || tomYum);
        const sweep = showSweep && motion.sweep.age < BUTTON_STIR_SEC ? motion.sweep : null;
        let resting = RESTING_TOOL;
        if (salad) resting = SALAD_TOOL;
        else if (tomYum) resting = TOM_YUM_TOOL_REST;
        let tool = tip ?? sweep ?? (porridge ? PORRIDGE_SPOON : resting);
        if (porridge && sweep && !tip) tool = { ...sweep, y: PORRIDGE_SURFACE_Y };
        if (tomYum) tool = tomYumContact(tool);
        const frame = salad && depthFrame(atlas, 'mix.salad.base') !== 'mix.salad.base'
            ? `depth.mix.salad.spoon.${tool.pose}`
            : `mix.${mixTool(state.product)}.${tool.pose}`;
        atlas.draw(ctx, frame, tool.x, tool.y);
    }
    if (!contained && state.splash) drawSplash(ctx, atlas, state.product, state.splash, splashAge, reduce, contained);
}
