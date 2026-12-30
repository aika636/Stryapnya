import { drawSaladPiece, saladPiece } from './salad-pieces.js?v=0.11.0';
import { drawBarSpoon, drawImmersedSpoon, drawSpoonInBatter, drawStirSpoon, drawWhiskInBatter,
    drawWoodenSpoon, stirSpoonPoint } from './stir-spoon.js?v=0.11.0';
import { drawThirteenMix } from './party-thirteen-scene.js?v=0.11.0';
import { PAN } from './pan-scene.js?v=0.11.0';
import { BALANCE } from '../core/balance.js?v=0.11.0';
import { MIX_BOWL, mixSurface, mixTool, mixVessel } from '../core/mix.js?v=0.11.0';
import { drawGarnishes } from './portions.js?v=0.11.0';
import { depthFrame, PAL } from './atlas.js?v=0.11.0';
import { BUTTON_STIR_SEC, createBowlMotion } from './bowl-motion.js?v=0.11.0';
import { snapToScenePixel } from './scene-canvas.js?v=0.11.0';
import { drawLemonadeIce } from './lemonade-ice.js?v=0.11.0';
import { drawNewYearMix } from './new-year-scene.js?v=0.11.0';
import { drawFondantLatteMix } from './fondant-latte-scene.js?v=0.11.0';
import { mashOutcome } from '../core/verbs/mix.js?v=0.11.0';
import { drawBowlContact, drawBowlFill, drawMinceInclusions, drawMixFold, drawMixStages, drawScorchedPotato, MINCE_ADDITIONS, MIX_BOWL_FRONT_WITH_RIM,
    mixToolPoint, scorchedPotato, SCORCHED_MASH_FILTER } from './mix-art.js?v=0.11.0';

const MINCE_ADDITION_BOX = { w: 25, h: 12 };
const HOMOGENEOUS_MINCE_Y = 166;
const TEXTURE_CHANGE = 0.45;
const LIQUID_BOTTOM = MIX_BOWL.y + 21;
const TOM_YUM_SURFACE_PIVOT_PX = 1;
const TOM_YUM_TOOL_REST = { x: MIX_BOWL.x + 23, y: MIX_BOWL.y + 9, pose: 'down' };
const RESTING_TOOL = { x: MIX_BOWL.x + 26, y: MIX_BOWL.y + 14, pose: 'down' };
const MASH_TOOL_REST = { x: MIX_BOWL.x + 10, y: MIX_BOWL.y + 6, pose: 'down' };
const PORRIDGE_SURFACE_Y = MIX_BOWL.y - 5;
const PORRIDGE_SPOON = { x: MIX_BOWL.x + 16, y: PORRIDGE_SURFACE_Y, pose: 'up' };
const EGG_TEXTURE = { patches: 'mix.egg.patches', ribbons: 'mix.egg.ribbons', smooth: 'mix.egg.smooth' };
const RESTING_MIXTURE = createBowlMotion();
const SALAD_SPLASH = { shadow: '#E3694B', light: '#D8E786' };
const SALAD_TOOL = { x: MIX_BOWL.x + 13, y: MIX_BOWL.y + 6 };
const SALAD_SPOON_REACH = .65;
const SALAD_SPOON_ANGLE = -.89;
const SALAD_SPOON_SCALE = .86;
const SALAD_SPOON_DEPTH_PX = 3;
const SALAD_WIDTH = .88;
const SALAD_MAX_LIFT_PX = 8;
const SALAD_DEPTH = .7;
const SALAD_SEAT_PX = 8;
const BATTER_WHISK_REST = { x: MIX_BOWL.x + 8, y: MIX_BOWL.y - 2 };
const BATTER_WHISK_CONTACT = { x: MIX_BOWL.x, y: MIX_BOWL.y + 2, radiusX: 28, radiusY: 10 };
const BATTER_WHISK_REACH = .63;
const WIRE_WHISK = { depth: 6, radius: 13, rise: 1.5 };
const CREAM_RISE_PX = 9;
const WIRE_WHISK_MIXTURES = new Set(['blini_batter', 'pancake_batter', 'cupcake_batter', 'sponge_foam', 'cream']);
const BATTER_WHISKS = new Set(['blini_batter', 'pancake_batter', 'cupcake_batter']);
const SHORTCRUST_SPOON = { depth: 6, radius: 16, rise: 7, angle: -1 };
const BATTER_SPOON_REST = { x: MIX_BOWL.x + 7, y: MIX_BOWL.y + 2, pose: 'down' };
const BATTER_SPOON_REACH = .43;
const IMMERSED_SPOONS = {
    sponge_batter: { depth: 5, radius: 14, rise: 2, angle: -.94, reach: .43, rest: BATTER_SPOON_REST },
    dough: { depth: 4, radius: 13, rise: 2, angle: -1, reach: .32, rest: BATTER_SPOON_REST },
    pizza_dough: { depth: 4, radius: 10, rise: 3, angle: -.8, reach: .45, rest: BATTER_SPOON_REST },
    porridge: { depth: 4, radius: 10, rise: 2, angle: -.8, reach: .48, rest: PORRIDGE_SPOON },
};
const YOLK_WHISK_REST = { x: MIX_BOWL.x + 8, y: MIX_BOWL.y + 3 };
const YOLK_WHISK_REACH = .55;
const YOLK_WHISK = { ...WIRE_WHISK, depth: 4, radius: 11, rise: 2, scale: .7 };
const HEAP_MIXTURES = new Set(['taco_dough',
    'cutlet_mince', 'meatball_mince', 'mince', 'curd']);
const BOWL_CONTACT_MIXTURES = new Set([...HEAP_MIXTURES, 'dough', 'pizza_dough', 'shortcrust', 'olivier', 'salad']);
const HEAP_SPOON_REACH = .5;
const HEAP_SPOON_DEPTH_PX = 4;
const CAESAR_SPOON_SCALE = .68;
// Внутренняя кромка синей миски в пикселях атласа ×2, от левого верхнего угла кадра.
const BOWL_OPENING = [
    [9, 45], [13, 33], [28, 22], [54, 13], [78, 8], [112, 8], [139, 13],
    [162, 23], [176, 34], [182, 45], [177, 57], [166, 67], [150, 74],
    [128, 80], [111, 83], [81, 83], [60, 80], [43, 76], [24, 67], [14, 57],
];
const BOWL_PIVOT = { x: 48, y: 63 };
const CONTAINED_MIXTURES = new Set(['egg', 'dough', 'blini_batter', 'pancake_batter', 'potato_mash',
    'cutlet_mince', 'meatball_mince', 'cupcake_batter']);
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

function drawMinceAdditions(ctx, atlas, progress) {
    const distinct = 1 - Math.min(1, progress / TEXTURE_CHANGE);
    ctx.save();
    if (distinct) {
        ctx.globalAlpha = distinct;
        for (const { frame, x, y } of MINCE_ADDITIONS) {
            const w = MINCE_ADDITION_BOX.w * distinct;
            const h = MINCE_ADDITION_BOX.h * distinct;
            atlas.drawFrameBox(ctx, frame, { x: x - w / 2, y: y - h / 2, w, h });
        }
    }
    ctx.restore();
    drawMinceInclusions(ctx, atlas, { x: MIX_BOWL.x, y: HOMOGENEOUS_MINCE_Y }, 1, distinct);
}

function drawMash(ctx, atlas, state, progress) {
    const scorched = scorchedPotato(state.mashTags);
    const outcome = mashOutcome(state, true);
    if (scorched && outcome !== 'gluey') {
        const scale = 1 / mixVessel(state.product).scale;
        drawScorchedPotato(ctx, atlas, MIX_BOWL.x, MIX_BOWL.bottom, state.milkAmount, scale, Math.min(1, progress));
        return;
    }
    ctx.save();
    if (scorched) ctx.filter = SCORCHED_MASH_FILTER;
    if (state.result?.outcome === 'lumpy_mash') {
        drawMixture(ctx, atlas, state.product, progress, 'lumpy');
    } else if (outcome === 'lumpy_mash') {
        const frames = ['patches', 'lumpy', 'lumpy'].map(texture => depthFrame(atlas, `mix.potato_mash.${texture}`));
        if (frames.every(frame => atlas.has(frame))) {
            drawMixStages(ctx, atlas, frames, MIX_BOWL, progress, TEXTURE_CHANGE);
        } else drawMixture(ctx, atlas, state.product, progress);
    } else {
        const texture = outcome === 'gluey' ? outcome : undefined;
        drawMixture(ctx, atlas, state.product, progress, texture);
    }
    ctx.restore();
}

function drawTomYumMixture(ctx, atlas, progress) {
    const first = progress < TEXTURE_CHANGE;
    const bottom = MIX_BOWL.bottom + TOM_YUM_SURFACE_PIVOT_PX;
    const blend = first ? progress / TEXTURE_CHANGE : (progress - TEXTURE_CHANGE) / (1 - TEXTURE_CHANGE);
    ctx.save();
    clipBowlOpening(ctx);
    atlas.draw(ctx, first ? 'mix.tom_yum_base.patches' : 'mix.tom_yum_base.ribbons', MIX_BOWL.x, bottom);
    ctx.globalAlpha = Math.min(1, Math.max(0, blend));
    atlas.draw(ctx, first ? 'mix.tom_yum_base.ribbons' : 'mix.tom_yum_base.smooth', MIX_BOWL.x, bottom);
    ctx.globalAlpha = 1;
    ctx.restore();
}

function drawMixture(ctx, atlas, product, progress, outcome) {
    if (drawBowlFill(ctx, atlas, product, MIX_BOWL, progress)) return;
    const texture = mixTexture(progress);
    const frame = product === 'egg' ? EGG_TEXTURE[texture] : `mix.${product}.${outcome ?? texture}`;
    const recessed = product === 'meatball_mince' ? frame : depthFrame(atlas, frame);
    if (!outcome && product !== 'porridge') {
        const frames = ['patches', 'ribbons', 'smooth'].map(stage => {
            const name = `mix.${product}.${stage}`;
            return product === 'meatball_mince' ? name : depthFrame(atlas, name);
        });
        if (frames.every(name => atlas.has(name))) {
            const bottom = recessed === frame ? LIQUID_BOTTOM : MIX_BOWL.bottom;
            drawMixStages(ctx, atlas, frames, { x: MIX_BOWL.x, bottom }, Math.min(1, progress), TEXTURE_CHANGE);
            return;
        }
    }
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

function drawSalad(ctx, atlas, motion, progress, contact, ingredients, uneven) {
    const mixed = Math.min(1, progress) ** 2;
    const pieces = motion.salad.map(({ x, y, z }, index) => {
        const depth = compactSaladDepth(y);
        const piece = saladPiece(index, MIX_BOWL.x, depth - Math.min(z, SALAD_MAX_LIFT_PX),
            (x - MIX_BOWL.x) * SALAD_WIDTH, mixed, ingredients, uneven);
        return piece && { ...piece, x: MIX_BOWL.x + (piece.x - MIX_BOWL.x) * SALAD_WIDTH, depth };
    }).filter(Boolean);
    if (contact) pieces.push({ ...contact, depth: contact.y, spoon: true });
    pieces.sort((first, second) => first.depth - second.depth);
    for (const piece of pieces) {
        if (piece.spoon) {
            drawWoodenSpoon(ctx, atlas, piece.x, piece.y + SALAD_SPOON_DEPTH_PX, SALAD_SPOON_ANGLE, SALAD_SPOON_SCALE);
        } else drawSaladPiece(ctx, atlas, piece);
    }
}

function compactSaladDepth(y) {
    return MIX_BOWL.y + SALAD_SEAT_PX + (y - MIX_BOWL.y) * SALAD_DEPTH;
}

function drawYolks(ctx, atlas, progress, tool, surface) {
    const frame = `mix.carbonara_yolks.${mixTexture(progress)}`;
    const drawSurface = () => atlas.draw(ctx, frame, MIX_BOWL.x, MIX_BOWL.bottom);
    drawSurface();
    if (!tool) return;
    const contact = stirSpoonPoint(mixToolPoint(tool, surface), surface, YOLK_WHISK_REACH);
    drawWhiskInBatter(ctx, contact, surface, YOLK_WHISK, drawSurface);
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
const LEMONADE_SPOON = { x: MIX_BOWL.x - 6, y: MIX_BOWL.y - 5, pose: 'down' };
const COCOA_SPOON_SCALE = .62;
const MILKSHAKE_SPOON_SCALE = .84;

function drawDrink(ctx, atlas, state, progress, tip, reduce) {
    const frames = ['patches', 'ribbons', 'smooth'].map(stage => `${state.product}.mix.${stage}`);
    const surface = mixSurface(state.product);
    const toolPoint = mixToolPoint(tip ?? DRINK_SPOON, surface);
    const drawSurface = () => {
        drawMixStages(ctx, atlas, frames, DRINK_VESSEL, Math.min(1, progress), TEXTURE_CHANGE);
        if (tip && !reduce && state.phase !== 'done') {
            drawMixFold(ctx, atlas, `${state.product}.mix.${mixTexture(progress)}`, DRINK_VESSEL, surface, toolPoint);
        }
    };
    drawSurface();
    if (state.phase === 'done') return;
    const milkshake = state.product === 'milkshake';
    const scale = milkshake ? MILKSHAKE_SPOON_SCALE : COCOA_SPOON_SCALE;
    drawBarSpoon(ctx, atlas, toolPoint, surface, { scale, drawSurface });
    if (milkshake) atlas.draw(ctx, 'milkshake.mix.front', DRINK_VESSEL.x, DRINK_VESSEL.bottom);
}

export function drawBowl(ctx, atlas, state, tip, transition, reduce, ingredients, motion = RESTING_MIXTURE, time = 0, uneven) {
    drawBowlSupplies(ctx, atlas, state.product);
    const { x, bottom, scale } = mixVessel(state.product);
    ctx.save();
    ctx.translate(x, bottom);
    ctx.scale(scale, scale);
    ctx.translate(-x, -bottom);
    drawBowlContents(ctx, atlas, state, tip, transition, reduce, ingredients, motion, time, uneven);
    ctx.restore();
}

function drawBowlContents(ctx, atlas, state, tip, transition, reduce, ingredients, motion, time, uneven) {
    const holidaySweep = motion?.sweep.age < BUTTON_STIR_SEC ? motion.sweep : null;
    const activeTool = tip ?? holidaySweep;
    if (drawThirteenMix(ctx, atlas, state, activeTool, motion?.sweep, reduce, time)) return;
    if (drawNewYearMix(ctx, atlas, state, activeTool, reduce) ||
        drawFondantLatteMix(ctx, atlas, state, activeTool, reduce)) return;
    const progress = state.uniformity / state.targetUniformity;
    if (state.product === 'cocoa' || state.product === 'milkshake') {
        drawDrink(ctx, atlas, state, progress, activeTool, reduce);
        return;
    }
    if (state.product === 'lemonade') {
        const surface = mixSurface(state.product);
        const tool = state.phase === 'done' ? null : mixToolPoint(activeTool ?? LEMONADE_SPOON, surface);
        drawLemonadeIce(ctx, atlas, progress, motion?.ice, reduce, tool, surface);
        if (state.splash) drawSplash(ctx, atlas, state.product, state.splash, state.splash.age + (transition?.age ?? 0), reduce, false);
        return;
    }
    const porridge = state.product === 'porridge';
    const animated = motion && !reduce && (state.product === 'egg' || state.product === 'salad');
    const rock = animated ? snapToScenePixel(motion.rock) : 0;
    const salad = state.product === 'salad';
    const carbonara = state.product === 'carbonara';
    const caesar = state.product === 'caesar';
    const yolks = state.product === 'carbonara_yolks';
    const recessedBowl = depthFrame(atlas, 'mix.bowl') !== 'mix.bowl';
    const contained = recessedBowl && CONTAINED_MIXTURES.has(state.product);
    const layeredSalad = salad && depthFrame(atlas, 'mix.salad.base') !== 'mix.salad.base';
    const wireWhisk = WIRE_WHISK_MIXTURES.has(state.product);
    const shortcrust = state.product === 'shortcrust';
    const immersedSpoon = IMMERSED_SPOONS[state.product];
    const surface = mixSurface(state.product);
    const sweep = reduce ? null : holidaySweep;
    const toolInBowl = tip ?? sweep;
    ctx.save();
    if (rock) {
        ctx.translate(MIX_BOWL.x + rock, MIX_BOWL.bottom - Math.abs(rock) / 2);
        ctx.rotate(rock * ROCK_RADIANS_PER_PX);
        ctx.translate(-MIX_BOWL.x, -MIX_BOWL.bottom);
    }
    if (porridge && depthFrame(atlas, 'mix.porridge.patches') === 'mix.porridge.patches') {
        ctx.save();
        ctx.translate(MIX_BOWL.x, PORRIDGE_POT_BOTTOM);
        ctx.scale(PORRIDGE_POT_SCALE, PORRIDGE_POT_SCALE);
        atlas.draw(ctx, 'station.pot', 0, 0);
        ctx.restore();
    } else if (carbonara) {
        if (state.fire) atlas.draw(ctx, 'flame', PAN.x, PAN.flameY, reduce ? 0 : time);
        atlas.draw(ctx, 'mix.carbonara.pan', PAN.panX, PAN.panY);
    } else if (!caesar && !yolks && state.product !== 'moon_porridge' && !porridge) {
        atlas.draw(ctx, depthFrame(atlas, 'mix.bowl'), MIX_BOWL.x, MIX_BOWL.bottom);
    }
    const hasContact = BOWL_CONTACT_MIXTURES.has(state.product);
    if (recessedBowl && hasContact) drawBowlContact(ctx, MIX_BOWL);
    if (state.product === 'moon_porridge') {
        drawMoonPorridge(ctx, atlas, state, progress, reduce, time);
    } else if (salad) {
        if (layeredSalad) {
            const tool = state.phase === 'done' ? null : mixToolPoint(toolInBowl ?? SALAD_TOOL, surface);
            const contact = tool && stirSpoonPoint(tool, surface, SALAD_SPOON_REACH);
            const blend = animated && tool ? motion.progress : progress;
            drawSalad(ctx, atlas, animated ? motion : RESTING_MIXTURE, blend, contact, ingredients, uneven);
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
        drawTomYumMixture(ctx, atlas, progress);
    } else if (yolks) {
        drawYolks(ctx, atlas, progress, state.phase === 'done' ? null : toolInBowl ?? YOLK_WHISK_REST, surface);
    } else if (carbonara) {
        const outcome = state.hotSec >= BALANCE.carbonara.curdleAtSec ? 'curdled' : state.result?.outcome ?? mixTexture(progress);
        atlas.draw(ctx, `mix.carbonara.${outcome}`, PAN.x, PAN.foodY);
    } else if (state.product === 'potato_mash') {
        drawMash(ctx, atlas, state, progress);
    } else {
        const outcome = porridge ? state.result?.outcome : undefined;
        drawMixture(ctx, atlas, state.product, progress, outcome);
        if (state.product === 'meatball_mince') drawMinceAdditions(ctx, atlas, progress);
        if (animated) {
            ctx.save();
            if (contained) clipBowlOpening(ctx);
            const blend = motion === RESTING_MIXTURE ? Math.min(progress, 1) : motion.progress;
            const size = 3.5 * (1 - blend);
            if (state.clumps && state.product !== 'meatball_mince' && progress > 0 && size >= 0.65) {
                for (const piece of motion.clumps) drawClump(ctx, piece.x, piece.y, size, piece.stretch);
            }
            ctx.restore();
        }
    }
    if (salad && !layeredSalad && ingredients?.includes('herbs')) {
        atlas.draw(ctx, 'plated.salad.herbs', MIX_BOWL.x, MIX_BOWL.y);
    }
    if (immersedSpoon && state.phase !== 'done') {
        const point = mixToolPoint(toolInBowl ?? immersedSpoon.rest, surface);
        const contact = stirSpoonPoint(point, surface, immersedSpoon.reach);
        drawImmersedSpoon(ctx, atlas, contact, immersedSpoon);
    }
    if (state.phase !== 'done' && (wireWhisk || shortcrust)) {
        const resting = wireWhisk ? BATTER_WHISK_REST : BATTER_SPOON_REST;
        const whiskSurface = BATTER_WHISKS.has(state.product) ? BATTER_WHISK_CONTACT : surface;
        const point = mixToolPoint(toolInBowl ?? resting, whiskSurface);
        const reach = wireWhisk ? BATTER_WHISK_REACH : BATTER_SPOON_REACH;
        const contact = stirSpoonPoint(point, whiskSurface, reach);
        const drawSurface = () => drawMixture(ctx, atlas, state.product, progress);
        if (wireWhisk) {
            if (state.product === 'cream') contact.y -= Math.min(1, progress) * CREAM_RISE_PX;
            drawWhiskInBatter(ctx, contact, whiskSurface, WIRE_WHISK, drawSurface);
        } else drawSpoonInBatter(ctx, atlas, contact, SHORTCRUST_SPOON, drawSurface);
    }
    const splashAge = state.splash?.age + (transition?.age ?? 0);
    if (contained && state.splash) {
        ctx.save();
        clipBowlOpening(ctx);
        drawSplash(ctx, atlas, state.product, state.splash, splashAge, reduce, contained);
        ctx.restore();
    }
    if (carbonara) atlas.draw(ctx, 'mix.carbonara.pan.front', PAN.panX, PAN.panY);
    if (!carbonara && !caesar && !yolks && !porridge && state.product !== 'moon_porridge' &&
        depthFrame(atlas, 'mix.bowl.front') !== 'mix.bowl.front') {
        const front = (wireWhisk || hasContact || immersedSpoon || state.product === 'potato_mash')
            ? MIX_BOWL_FRONT_WITH_RIM : 'depth.mix.bowl.front';
        atlas.draw(ctx, front, MIX_BOWL.x, MIX_BOWL.bottom);
    }
    ctx.restore();

    if (state.phase !== 'done' && !wireWhisk && !shortcrust && !immersedSpoon && !layeredSalad && !yolks) {
        const tomYum = state.product === 'tom_yum_base';
        let resting = RESTING_TOOL;
        if (salad) resting = SALAD_TOOL;
        else if (tomYum) resting = TOM_YUM_TOOL_REST;
        else if (state.product === 'potato_mash') resting = MASH_TOOL_REST;
        const tool = mixToolPoint(tip ?? sweep ?? resting, surface);
        const utensil = mixTool(state.product);
        if (utensil === 'whisk') {
            const contact = stirSpoonPoint(tool, surface, BATTER_WHISK_REACH);
            drawWhiskInBatter(ctx, contact, surface, WIRE_WHISK, () => drawMixture(ctx, atlas, state.product, progress));
        } else if (utensil === 'masher') {
            atlas.draw(ctx, `mix.masher.${tool.pose}`, tool.x, tool.y);
        } else {
            const heap = HEAP_MIXTURES.has(state.product);
            const spoonSurface = heap ? { ...surface, y: surface.y + HEAP_SPOON_DEPTH_PX } : surface;
            const contact = stirSpoonPoint(tool, spoonSurface, heap ? HEAP_SPOON_REACH : undefined);
            drawStirSpoon(ctx, atlas, contact, { scale: caesar ? CAESAR_SPOON_SCALE : 1 });
        }
    }
    if (porridge && atlas.has('depth.mix.porridge.front')) {
        atlas.draw(ctx, 'depth.mix.porridge.front', MIX_BOWL.x, MIX_BOWL.y);
    }
    if (!contained && state.splash) drawSplash(ctx, atlas, state.product, state.splash, splashAge, reduce, contained);
}
