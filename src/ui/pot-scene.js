import { drawThirteenPot } from './party-thirteen-scene.js?v=0.12.0';
import { drawTwelvePot } from './party-twelve-scene.js?v=0.12.0';
import { KHINKALI_SEAM_SUFFIXES } from '../core/verbs/shape.js?v=0.12.0';
import { POT, SKIM } from '../core/gesture.js?v=0.12.0';
import { canSkimPot, moonPhase, potFlame, potGlow, potHasFoam, potHasFoamCap, potIsCalm, potRise } from '../core/pot.js?v=0.12.0';
import { DISH_OUTCOMES } from '../data/dish-outcomes.js?v=0.12.0';
import { drawGarnishes } from './portions.js?v=0.12.0';
import { depthFrame, PAL } from './atlas.js?v=0.12.0';
import { drawSoupGlow } from './soup-glow.js?v=0.12.0';
import { ELEVEN_HEAT } from '../data/party-eleven-art.js?v=0.12.0';
import { drawElevenPot } from './party-eleven-scene.js?v=0.12.0';
import { drawNewYearHeat } from './new-year-scene.js?v=0.12.0';
import { drawVesselShadow } from './serving-support.js?v=0.12.0';

const BROTH_COLORS = { raw: PAL.sand, pale: PAL.tan, golden: PAL.gold, cloudy: PAL.sand, overdone: PAL.brown, burnt: PAL.dark, monolith: PAL.ink };
const BEET_BROTH_COLORS = { ...BROTH_COLORS, raw: PAL.pink, pale: PAL.pink, golden: PAL.red, overdone: PAL.wine };
const COMPOTE_COLORS = { ...BROTH_COLORS, raw: PAL.gold, pale: PAL.tan, golden: PAL.orange };
const BUBBLES = [[83, 157], [98, 158], [90, 154], [76, 157], [104, 157]];
const SMOKE_POSITIONS = [[90, 149], [81, 145], [99, 143], [88, 139]];
const SPAGHETTI_FOAM = [[75, 156, 3], [78, 159, 2], [81, 160, 3], [100, 152, 2], [104, 155, 3], [102, 158, 2]];
const FOAM_PULSE_PER_SEC = 4;
const CALM_BOIL_SCALE = 0.2;
const GRATE_BOTTOM_Y = 193;
const MOON_RIPPLE_SPEED = 1.15;
const MOON_SURFACE_Y = 159;
const MOON_RIPPLE_WIDTH = 18;
// Сечение находится за передним ободком и движется вместе с корпусом.
const PILAF_SURFACE_LIFT = 25;
const POT_FOOD_BOTTOM = 161;
const TOM_YUM_SURFACE_INSET = { base: 23, mushroom: 23, raw: 23, pale: 23, golden: 23, overdone: 22, burnt: 22 };
const TOM_YUM_SERVING_POT = { scaleX: 1.75, scaleY: 1.83, bottom: 12 };
const SPAGHETTI_SOFTEN_AFTER = 0.18;
const SPAGHETTI_TIP_TOP_PX = 44;
const SPAGHETTI_SINK_PX = 13;
const SPAGHETTI_POT_DRAW_SIZE = { width: 60, height: 54 };
const GLOW_SURFACE = { x: POT.burner.x, y: 155, radiusX: 22, radiusY: 7 };
const PUNCH_SPICES = { x: 147, y: 189 };
const COMPOTE_RIPPLES = [[78, 156], [99, 155], [90, 158], [85, 153], [103, 158]];
const COMPOTE_SIMMER_RATE = 1.65;

function drawCompoteRipples(ctx, state, time, reduce) {
    const heat = Math.min(1, state.t / state.ws);
    ctx.save();
    ctx.strokeStyle = '#FFE0A6';
    ctx.lineWidth = 0.5;
    for (const [index, [x, y]] of COMPOTE_RIPPLES.entries()) {
        const age = ((reduce ? 0 : time) * COMPOTE_SIMMER_RATE + index * 0.39) % 1;
        const radius = 0.5 + age * 2;
        ctx.globalAlpha = heat * (1 - age) * 0.7;
        ctx.beginPath();
        ctx.ellipse(x, y, radius, radius * 0.44, 0, 0, Math.PI * 2);
        ctx.stroke();
    }
    ctx.restore();
}

const KHINKALI_RIPPLES = [[76, 158], [104, 158], [90, 160]];
const KHINKALI_LOW_WATER_RIPPLES = [[79, 162], [101, 162], [90, 163]];
const KHINKALI_RIPPLE_RATE = 1.8;

// У depth.station.pot нижняя кромка дна заканчивается на уровне точки привязки.
const POT_CONTACT_SHADOW = { radiusX: 14, radiusY: 3, offsetY: 0.5 };

function drawPotContactShadow(ctx, x, y) {
    const { radiusX, radiusY, offsetY } = POT_CONTACT_SHADOW;
    ctx.save();
    ctx.translate(x, y + offsetY);
    ctx.scale(radiusX, radiusY);
    const shade = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    shade.addColorStop(0, '#35261CC0');
    shade.addColorStop(0.45, '#35261C85');
    shade.addColorStop(1, '#35261C00');
    ctx.fillStyle = shade;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
}

function drawKhinkaliRipples(ctx, stage, strength, time) {
    const positions = stage === 'overdone' ? KHINKALI_LOW_WATER_RIPPLES : KHINKALI_RIPPLES;
    ctx.save();
    ctx.strokeStyle = '#E5EDE2';
    ctx.lineWidth = 0.5;
    for (const [index, [x, y]] of positions.entries()) {
        const age = (time * KHINKALI_RIPPLE_RATE + index / positions.length) % 1;
        const radius = 0.6 + age * 2;
        ctx.globalAlpha = strength * (1 - age);
        ctx.beginPath();
        ctx.ellipse(x, y, radius, radius * 0.45, 0, 0, Math.PI * 2);
        ctx.stroke();
    }
    ctx.restore();
}

function drawFoam(ctx, time) {
    const drip = Math.floor(time * 6) % 4;
    ctx.fillStyle = PAL.sand;
    ctx.fillRect(72, 156, 36, 5);
    ctx.fillRect(72, 161, 5, 6 + drip);
    ctx.fillRect(103, 160, 5, 9 - drip);
    ctx.fillStyle = PAL.cream;
    ctx.fillRect(74, 155, 10, 4);
    ctx.fillRect(86, 154, 9, 5);
    ctx.fillRect(97, 155, 9, 4);
    ctx.fillRect(73, 160, 2, 5 + drip);
    ctx.fillRect(104, 160, 2, 8 - drip);
}

function drawSpaghettiFoam(ctx, time) {
    ctx.save();
    const pulse = Math.floor(time * FOAM_PULSE_PER_SEC);
    for (const [index, [x, y, width]] of SPAGHETTI_FOAM.entries()) {
        ctx.globalAlpha = (pulse + index) % 3 === 0 ? 0.6 : 0.42;
        ctx.fillStyle = PAL.sand;
        ctx.fillRect(x, y, width, 1);
        ctx.fillStyle = PAL.cream;
        ctx.fillRect(x + 1, y - 1, 1, 1);
        if (width > 2) ctx.fillRect(x + 1, y + 1, 1, 1);
    }
    ctx.restore();
}

function drawBoil(ctx, atlas, state, time, { burnt, reduce, paintedSurface }) {
    const progress = Math.min(1, state.t / state.ws);
    const strength = potIsCalm(state) ? progress * CALM_BOIL_SCALE : progress;
    const animation = reduce ? 0 : time;
    if (!paintedSurface) {
        for (const [index, [x, y]] of BUBBLES.entries()) {
            if (index >= BUBBLES.length * strength) break;
            atlas.draw(ctx, 'bubble', x, y, animation * (0.45 + strength) + index * 0.13);
        }
    }
    if (!burnt) return;
    for (const [index, [x, y]] of SMOKE_POSITIONS.entries()) {
        if (index >= SMOKE_POSITIONS.length * strength) break;
        atlas.draw(ctx, 'smoke', x, y, animation + index * 0.19);
    }
}

const MILK_BUBBLES = [
    [77, 156], [79, 154], [81, 153], [84, 152], [88, 152], [96, 153],
    [99, 153], [101, 154], [104, 156], [82, 158], [98, 157], [90, 155],
];
const MILK_LEVEL = { pale: 3, golden: 9, overdone: MILK_BUBBLES.length };
const MILK_FOAM = { x: 90, y: 156, radiusX: 17, radiusY: 6 };

function drawMilkSurface(ctx, zone, time) {
    const count = MILK_LEVEL[zone];
    if (!count) return;
    if (zone === 'overdone') {
        const { x, y, radiusX, radiusY } = MILK_FOAM;
        ctx.fillStyle = '#FFFBE8';
        ctx.beginPath();
        ctx.ellipse(x, y, radiusX, radiusY, 0, 0, Math.PI * 2);
        ctx.fill();
    }
    for (const [index, [x, y]] of MILK_BUBBLES.slice(0, count).entries()) {
        const wave = Math.sin(time * 5 + index);
        const size = zone === 'overdone' ? 3 : 1.5;
        const radius = size * (0.8 + wave * 0.2);
        ctx.fillStyle = '#D8C399';
        ctx.beginPath();
        ctx.ellipse(x, y, radius, radius * 0.72, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFF4';
        ctx.beginPath();
        ctx.ellipse(x, y - 0.5, radius * 0.86, radius * 0.62, 0, 0, Math.PI * 2);
        ctx.fill();
    }
}

function drawCocoaMilkOverflow(ctx, time) {
    const drip = 1 + Math.sin(time * FOAM_PULSE_PER_SEC);
    ctx.save();
    ctx.translate(MILK_FOAM.x, MILK_FOAM.y);
    const shade = ctx.createLinearGradient(0, -4, 0, 15);
    shade?.addColorStop(0, '#fffbe8');
    shade?.addColorStop(.54, '#f4e4c4');
    shade?.addColorStop(1, '#c6af8e');
    ctx.fillStyle = shade ?? '#f4e4c4';
    ctx.beginPath();
    ctx.moveTo(-17, 0);
    ctx.bezierCurveTo(-15, -3, -11, -1.5, -8, -3);
    ctx.bezierCurveTo(-4, -5, -1, -3, 2, -3);
    ctx.bezierCurveTo(6, -4, 9, -1, 13, -2);
    ctx.bezierCurveTo(18, -2, 19, 3, 17, 6);
    ctx.bezierCurveTo(15, 8, 15.5, 11, 14.5, 12 + drip);
    ctx.bezierCurveTo(13, 14 + drip, 11.5, 12, 12, 9);
    ctx.bezierCurveTo(12, 7, 10.5, 7, 8, 8);
    ctx.bezierCurveTo(5, 9, 2, 9, -1, 8);
    ctx.bezierCurveTo(-5, 9, -9, 6, -12, 7);
    ctx.bezierCurveTo(-14.5, 9, -14, 14, -16.5, 14.5 - drip);
    ctx.bezierCurveTo(-19, 14, -17.5, 11, -18, 8);
    ctx.bezierCurveTo(-19, 5, -19, 2, -17, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fff6db';
    ctx.lineWidth = 1;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-15.5, 3);
    ctx.quadraticCurveTo(-17, 5.5, -16.5, 9.5 - drip / 2);
    ctx.moveTo(15, 3);
    ctx.quadraticCurveTo(14, 5, 14, 9 + drip);
    ctx.stroke();
    ctx.restore();
}

function drawSkimFoam(ctx, atlas, state, time) {
    if (potHasFoamCap(state)) {
        atlas.draw(ctx, 'skim.spill', POT.burner.x, POT.burner.y - POT.surface.rise, time);
        return;
    }
    for (const slot of state.skim.islands) {
        const { x, y } = SKIM.islands[slot];
        atlas.draw(ctx, `skim.island.${slot}`, x, y);
    }
}

const PELMENI_WATER = '#C2C5C6';
const PELMENI_SUBMERGED_PX = 4;
const PELMENI_SURFACE_BOTTOM = 160;
const PELMENI_VISIBLE_RISE = 0.5;

function potFrame(atlas, frame, phase, state) {
    if (state.floats && phase === 'pale' && potRise(state) >= PELMENI_VISIBLE_RISE) {
        const rising = `${frame}.rising`;
        const containedRise = depthFrame(atlas, rising);
        if (containedRise !== rising) return containedRise;
    }
    return depthFrame(atlas, frame);
}

function cloudyPotFrame(atlas, product, phase, state) {
    if (phase !== 'cloudy' && !potHasFoamCap(state) && !state.result?.labels?.includes('cloudy')) return null;
    const frame = `pot.${product}.cloudy`;
    const recessed = depthFrame(atlas, frame);
    return recessed !== frame ? recessed : null;
}

function drawPelmeni(ctx, atlas, state, frame, x) {
    const lift = potRise(state);
    ctx.save();
    ctx.globalAlpha *= 0.42 + 0.58 * lift;
    const depth = Math.round((1 - lift) * PELMENI_SUBMERGED_PX);
    atlas.draw(ctx, frame, x, PELMENI_SURFACE_BOTTOM + depth);
    ctx.restore();
}

function drawSofteningSpaghetti(ctx, atlas, state, raw, x, y) {
    const pale = depthFrame(atlas, 'pot.spaghetti.pale');
    const rawEnd = state.ws * state.p.rawUntil;
    const softenAt = rawEnd * SPAGHETTI_SOFTEN_AFTER;
    const progress = Math.min(1, (state.t - softenAt) / (rawEnd - softenAt));
    if (progress <= 0 || pale === 'pot.spaghetti.pale') {
        atlas.draw(ctx, raw, x, y);
        return;
    }

    atlas.draw(ctx, pale, x, y);
    const { width, height } = SPAGHETTI_POT_DRAW_SIZE;
    const submerged = Math.round(progress * SPAGHETTI_SINK_PX);
    ctx.save();
    // Убираем сухие кончики сверху вниз, сохраняя ободок в том же положении.
    ctx.beginPath();
    ctx.rect(x - width / 2, y - SPAGHETTI_TIP_TOP_PX + submerged, width, height);
    ctx.clip();
    ctx.globalAlpha *= 1 - progress;
    atlas.draw(ctx, raw, x, y);
    ctx.restore();
}

function drawMoonRipples(ctx, state, x) {
    if (state.phase !== 'frying' || state.zone === 'burnt' || state.zone === 'overdone') return;
    const wave = (state.t * MOON_RIPPLE_SPEED) % 1;
    const width = Math.round(MOON_RIPPLE_WIDTH * wave);
    ctx.save();
    ctx.globalAlpha *= (1 - wave) * 0.6;
    ctx.fillStyle = '#E5EBFF';
    ctx.fillRect(x - width, MOON_SURFACE_Y - 2, width, 1);
    ctx.fillRect(x + 2, MOON_SURFACE_Y + 2, width, 1);
    ctx.restore();
}

export function drawTomYumPot(ctx, atlas, stage, x, y, amount = 1) {
    atlas.draw(ctx, depthFrame(atlas, 'station.pot'), x, y);
    if (stage && amount > 0) {
        ctx.save();
        if (amount < 1) {
            const surface = y - TOM_YUM_SURFACE_INSET[stage];
            const radius = 22;
            ctx.beginPath();
            ctx.rect(x + radius - 2 * radius * amount, surface - 22, 2 * radius * amount, 24);
            ctx.clip();
        }
        atlas.draw(ctx, `pot.tom_yum.${stage}`, x, y - TOM_YUM_SURFACE_INSET[stage]);
        ctx.restore();
    }
    atlas.draw(ctx, 'depth.station.pot.front', x, y);
}

export function drawTomYumSource(ctx, atlas, stage, { x, y }, amount, resting = false) {
    ctx.save();
    ctx.translate(x, y + TOM_YUM_SERVING_POT.bottom);
    ctx.scale(TOM_YUM_SERVING_POT.scaleX, TOM_YUM_SERVING_POT.scaleY);
    if (resting) drawVesselShadow(ctx, atlas, depthFrame(atlas, 'station.pot'), 0, 0);
    drawTomYumPot(ctx, atlas, stage, 0, 0, amount);
    ctx.restore();
}

export function drawRestingPotShadow(ctx, state, position, grip) {
    const stoveRest = position.x === POT.stoveRest.x && position.y === POT.stoveRest.y;
    if (stoveRest && state.phase !== 'frying' && grip?.mode !== 'drag') {
        drawPotContactShadow(ctx, position.x, position.y);
    }
}

export function drawPot(ctx, atlas, state, position, time, reduce, output, ingredients, grip, inputs = [], twelveGrip, twelveRelease, recipeId, resultAge, recipe) {
    if (drawThirteenPot(ctx, atlas, output, state, position, time, reduce, resultAge, recipe, inputs)) return;
    if (drawTwelvePot(ctx, atlas, state, position, time, reduce, inputs, twelveGrip, twelveRelease)) return;
    const meatballRice = state.elevenProduct === 'meatball_rice';
    const elevenFrames = meatballRice ? null : ELEVEN_HEAT[state.elevenProduct];
    if (drawElevenPot(ctx, atlas, elevenFrames, state, position, time, reduce) ||
        drawNewYearHeat(ctx, atlas, output, state, position, time, reduce)) return;
    const { x, y } = POT.burner;
    if (state.flares && atlas.has('punch.spices')) atlas.draw(ctx, 'punch.spices', PUNCH_SPICES.x, PUNCH_SPICES.y);
    if (state.phase === 'frying') atlas.draw(ctx, 'flame', x, GRATE_BOTTOM_Y, reduce ? 0 : time);
    ctx.save();
    ctx.translate(Math.round(position.x - x), Math.round(position.y - y));
    if (output === 'tom_yum.boiled') {
        const stage = state.zone === 'monolith' ? 'burnt' : state.zone;
        drawTomYumPot(ctx, atlas, stage, x, y);
        if (state.phase === 'frying') drawBoil(ctx, atlas, state, time, {
            burnt: stage === 'burnt', reduce, paintedSurface: true,
        });
        ctx.restore();
        return;
    }
    if (output === 'khinkali.boiled') {
        const stage = state.zone === 'monolith' ? 'burnt' : state.zone;
        const seam = KHINKALI_SEAM_SUFFIXES[state.khinkaliOpenSeams];
        atlas.draw(ctx, depthFrame(atlas, 'station.pot'), x, y);
        atlas.draw(ctx, `pot.khinkali.${stage}${seam}`, x, y);
        if (state.phase === 'frying') {
            if (stage !== 'burnt' && !reduce) drawKhinkaliRipples(ctx, stage, Math.min(1, state.t / state.ws), time);
            drawBoil(ctx, atlas, state, time, { burnt: stage === 'burnt', reduce, paintedSurface: true });
        }
        atlas.draw(ctx, 'depth.station.pot.front', x, y);
        ctx.restore();
        return;
    }
    const compote = output === 'compote.boiled';
    let colors = BROTH_COLORS;
    if (compote) colors = COMPOTE_COLORS;
    else if (output === 'beet_soup.boiled') colors = BEET_BROTH_COLORS;
    let vessel = 'station.pot';
    if (compote) vessel = 'station.compote';
    if (state.flares) vessel = 'station.cauldron';
    let potOutput = output;
    if (output === 'cocoa_milk.heated') potOutput = 'milk.heated';
    if (meatballRice) potOutput = 'sushi_rice.boiled';
    const product = potOutput === 'beet_soup.boiled' && ingredients && !ingredients.includes('beet')
        ? 'soup' : potOutput?.split('.')[0];
    const phase = state.moon ? moonPhase(state) : state.zone;
    const burnt = state.zone === 'burnt' || state.zone === 'monolith';
    const soup = product === 'chicken_broth' || product === 'soup';
    const drySoup = soup && burnt;
    const vareniki = product === 'vareniki';
    const layeredBatch = ['mash_potato', 'vareniki_potato', 'spaghetti', 'sushi_rice'].includes(product);
    const burntBatch = (layeredBatch || vareniki || product === 'pilaf') && burnt;
    const stage = drySoup || burntBatch ? 'burnt' : phase;
    const cherry = vareniki && ingredients?.includes('sour_cherry') ? '.cherry' : '';
    const frameStage = compote && burnt ? 'burnt' : stage;
    const frame = `pot.${product}.${frameStage}${cherry}`;
    const rising = vareniki && stage === 'pale' && potRise(state) >= PELMENI_VISIBLE_RISE;
    const varenikiSurface = rising ? `${frame}.rising` : frame;
    const paintedVareniki = vareniki && atlas.has(varenikiSurface);
    const paintedCompote = compote && atlas.has(frame);
    const paintedSurface = ['olivier_veg', 'pilaf', 'ramen_noodles'].includes(product) && atlas.has(frame);
    const cloudy = soup && !burnt ? cloudyPotFrame(atlas, product, phase, state) : null;
    const meatballPotatoes = recipeId === 'meatballs_mash' && product === 'mash_potato';
    const potatoFrame = `depth.pot.meatball_potato.${phase}`;
    const recessed = paintedVareniki ? varenikiSurface : cloudy ??
        (meatballPotatoes && !burnt && atlas.has(potatoFrame) ? potatoFrame : potFrame(atlas, frame, phase, state));
    const paintedBatch = layeredBatch && recessed !== frame;
    const contained = paintedSurface || paintedVareniki || recessed !== frame;
    const punchFrame = `station.cauldron.${phase}`;
    const paintedPunch = state.flares && atlas.has(punchFrame);
    if (paintedPunch) vessel = punchFrame;
    const separateFood = layeredBatch || vareniki || paintedSurface;
    if (separateFood) vessel = depthFrame(atlas, vessel);
    const hasSoupArt = Boolean(DISH_OUTCOMES.pot[product] && atlas.has(frame));
    const paintedContents = paintedSurface || paintedVareniki;
    if (product === 'spaghetti' && paintedBatch && phase === 'raw' && state.phase === 'frying') {
        drawSofteningSpaghetti(ctx, atlas, state, recessed, x, y);
    } else atlas.draw(ctx, contained && !paintedContents ? recessed : vessel, x, y);
    if (paintedContents) atlas.draw(ctx, recessed, x, product === 'pilaf' ? y - PILAF_SURFACE_LIFT : y);
    if (paintedCompote) atlas.draw(ctx, frame, x, y);
    else if (!contained && !paintedPunch && (!hasSoupArt || !state.glows && !state.flares && !state.moon && product !== 'milk')) {
        ctx.fillStyle = state.floats ? PELMENI_WATER : colors[state.zone];
        ctx.fillRect(77, 151, 26, 10);
        ctx.fillRect(73, 153, 34, 6);
    }
    if (hasSoupArt && !contained && !paintedPunch) {
        if (state.floats) drawPelmeni(ctx, atlas, state, frame, x);
        else atlas.draw(ctx, frame, x, separateFood ? POT_FOOD_BOTTOM : 159);
    }
    if (output === 'cocoa_milk.heated') drawMilkSurface(ctx, stage, reduce ? 0 : time);
    if (state.moon && !reduce) drawMoonRipples(ctx, state, x);
    if (!burnt && !paintedCompote) drawGarnishes(ctx, atlas, output, ingredients, x, 159);
    if (state.phase === 'frying' && !state.flares) {
        if (paintedCompote && !burnt) drawCompoteRipples(ctx, state, time, reduce);
        drawBoil(ctx, atlas, state, time, {
            burnt: burnt && !state.glows && !state.floats,
            reduce,
            paintedSurface: paintedCompote || paintedSurface || paintedVareniki || paintedBatch ||
                contained && product === 'buckwheat' && (phase === 'golden' || phase === 'overdone'),
        });
    }
    if (!paintedBatch && (contained || separateFood)) {
        const moonFront = 'pot.moon_rice.front';
        const front = state.moon && atlas.has(moonFront) ? moonFront : 'depth.station.pot.front';
        atlas.draw(ctx, front, x, y);
    }
    if (!compote && product !== 'buckwheat' && !(product === 'sushi_rice' && paintedBatch) && potHasFoam(state)) {
        const foamTime = reduce ? 0 : time;
        if (meatballPotatoes) atlas.draw(ctx, 'depth.pot.mash_potato.foam', x, y);
        else if (output === 'cocoa_milk.heated') drawCocoaMilkOverflow(ctx, foamTime);
        else if (!['spaghetti', 'ramen_noodles'].includes(product)) drawFoam(ctx, foamTime);
        else if (!burnt) drawSpaghettiFoam(ctx, foamTime);
    }
    if (state.skim && !drySoup) drawSkimFoam(ctx, atlas, state, reduce ? 0 : time);
    drawSoupGlow(ctx, GLOW_SURFACE, potGlow(state), reduce ? undefined : time);
    // В уменьшенном движении отметка остаётся видимой в течение всего окна готовности.
    const flame = reduce && state.flares && state.zone === 'golden' ? 1 : potFlame(state);
    if (flame) {
        if (!paintedPunch && !reduce) ctx.globalAlpha *= 0.45 + flame * 0.55;
        atlas.draw(ctx, 'punch.flare', x, 156);
    }
    ctx.restore();
    if (canSkimPot(state) && grip?.mode !== 'drag') {
        const point = grip?.mode === 'skim' ? grip.point : SKIM.rest;
        atlas.draw(ctx, 'skim.spoon', point.x, point.y);
    }
}
