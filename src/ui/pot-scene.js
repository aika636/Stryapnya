import { drawLiquidTexture, ladleLiquid } from './serving-liquid.js?v=0.13.0';
import { COPPER_WELL, STEEL_WELL, drawBoilBubble, drawCookedMoonRice, drawOpenPot, drawPotLiquid, drawPotSurface } from './pot-opening.js?v=0.13.0';
import { drawThirteenPot } from './party-thirteen-scene.js?v=0.13.0';
import { drawTwelvePot } from './party-twelve-scene.js?v=0.13.0';
import { KHINKALI_SEAM_SUFFIXES } from '../core/verbs/shape.js?v=0.13.0';
import { POT, SKIM } from '../core/gesture.js?v=0.13.0';
import { canSkimPot, moonPhase, potFlame, potGlow, potHasFoam, potHasFoamCap, potIsCalm, potRise } from '../core/pot.js?v=0.13.0';
import { drawGarnishes } from './portions.js?v=0.13.0';
import { depthFrame, PAL } from './atlas.js?v=0.13.0';
import { drawSoupGlow } from './soup-glow.js?v=0.13.0';
import { ELEVEN_HEAT } from '../data/party-eleven-art.js?v=0.13.0';
import { drawElevenPot } from './party-eleven-scene.js?v=0.13.0';
import { drawNewYearHeat } from './new-year-scene.js?v=0.13.0';
import { drawVesselShadow } from './serving-support.js?v=0.13.0';
import { drawCompoteSurface } from './compote-scene.js?v=0.13.0';

const BROTH = { raw: PAL.sand, pale: PAL.tan, golden: PAL.gold, cloudy: PAL.sand, overdone: PAL.brown,
    burnt: PAL.dark, monolith: PAL.ink };
const BUBBLES = [[83, 157], [98, 158], [90, 154], [76, 157], [104, 157]];
const SMOKE_POSITIONS = [[90, 149], [81, 145], [99, 143], [88, 139]];
const SPAGHETTI_FOAM = [[75, 156, 3], [78, 159, 2], [81, 160, 3], [100, 152, 2], [104, 155, 3], [102, 158, 2]];
const FOAM_PULSE_PER_SEC = 4;
const CALM_BOIL_SCALE = 0.2;
const GRATE_BOTTOM_Y = 193;
export const POT_STOVE_RISE_PX = 53;
export const POT_SETTLE_SEC = 0.24;
const MOON_RIPPLE_SPEED = 1.15;
const MOON_SURFACE_Y = 159;
const MOON_RIPPLE_WIDTH = 18;
// Сечение находится за передним ободком и движется вместе с корпусом.
const PILAF_SURFACE_LIFT = 25;
const VARENIKI_POT_SIZE = { w: 40, h: 26 };
const VARENIKI_WATER = '#7b9ba8';
const TOM_YUM_SURFACE_INSET = { base: 23, mushroom: 23, raw: 23, pale: 23, golden: 23, overdone: 22, burnt: 22 };
const TOM_YUM_SERVING_POT = { scaleX: 1.95, scaleY: 1.95, bottom: 12 };
const SPAGHETTI_SOFTEN_AFTER = 0.18;
const SPAGHETTI_TIP_TOP_PX = 44;
const SPAGHETTI_SINK_PX = 13;
const SPAGHETTI_POT_DRAW_SIZE = { width: 60, height: 54 };
const GLOW_SURFACE = { x: POT.burner.x, y: POT.burner.y + STEEL_WELL.y, radiusX: 17, radiusY: 6 };
const PUNCH_SPICES = { x: 144, y: 269, width: 52, height: 24 };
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
const POT_CONTACT_SHADOW = { x: 0, radiusX: 19, radiusY: 2.5 };
const PAN_CONTACT_SHADOW = { x: -8, radiusX: 21, radiusY: 2.5 };
const POT_CONTACT_SHADOWS = {
    sprat_egg: { radiusX: 28 },
    mimosa_eggs: { radiusX: 28 },
    mimosa_vegetables: { radiusX: 28 },
    herring_coat: { radiusX: 26 },
    mulled_drink: { radiusX: 26 },
    meatball_stew: PAN_CONTACT_SHADOW,
    risotto_toast: PAN_CONTACT_SHADOW,
    risotto_broth: PAN_CONTACT_SHADOW,
    latte_coffee: { radiusX: 14 },
};
const CAULDRON_FEET = [-15, 15];

function drawPotContactShadow(ctx, position, shadow) {
    ctx.save();
    ctx.translate(position.x + shadow.x, position.y);
    ctx.scale(shadow.radiusX, shadow.radiusY);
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

const FOAM_CROWNS = [[76, 158, 5], [83, 156, 5], [90, 156, 6], [97, 157, 5], [104, 158, 4]];

function drawFoam(ctx, time) {
    ctx.fillStyle = '#EFDDBF';
    ctx.beginPath();
    for (const [x, y, radius] of FOAM_CROWNS) {
        ctx.moveTo(x + radius, y);
        ctx.ellipse(x, y, radius, radius * .57, 0, 0, Math.PI * 2);
    }
    const fall = (time * 1.6) % 1;
    ctx.moveTo(75, 161);
    ctx.ellipse(73.5, 161, 1.5, 3 + 3 * fall, 0, 0, Math.PI * 2);
    ctx.moveTo(106, 161);
    ctx.ellipse(104.5, 161, 1.5, 6 - 3 * fall, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFF3D7';
    ctx.beginPath();
    for (const [x, y, radius] of FOAM_CROWNS) {
        ctx.moveTo(x + radius * .64, y - 1);
        ctx.ellipse(x - .5, y - 1, radius * .64, radius * .29, 0, 0, Math.PI * 2);
    }
    ctx.fill();
}

function drawSpaghettiFoam(ctx, atlas, time) {
    for (const [index, [x, y]] of SPAGHETTI_FOAM.entries()) {
        atlas.draw(ctx, 'bubble', x, y, time + index / FOAM_PULSE_PER_SEC);
    }
}

function drawBoil(ctx, atlas, state, time, { burnt, reduce, paintedSurface }) {
    const progress = Math.min(1, state.t / state.ws);
    const strength = potIsCalm(state) ? progress * CALM_BOIL_SCALE : progress;
    const animation = reduce ? 0 : time;
    if (!paintedSurface) {
        for (const [index, [x, y]] of BUBBLES.entries()) {
            if (index >= BUBBLES.length * strength) break;
            drawBoilBubble(ctx, x, y + 2, animation * (0.45 + strength) + index * 0.23);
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

const PELMENI_VISIBLE_RISE = 0.5;

function potFrame(atlas, frame, phase, state) {
    if (state.floats && phase === 'pale' && potRise(state) >= PELMENI_VISIBLE_RISE) {
        const rising = `${frame}.rising`;
        const containedRise = depthFrame(atlas, rising);
        if (containedRise !== rising) return containedRise;
    }
    return depthFrame(atlas, frame);
}

function drawSwellingRice(ctx, atlas, x, bottom, state) {
    const progress = Math.max(0, Math.min(1, state.t / state.ws));
    const { y, radiusX, radiusY } = STEEL_WELL;
    const width = radiusX * (1.3 + .7 * progress);
    const height = radiusY * (1.1 + .9 * progress);
    ctx.save();
    ctx.globalAlpha *= .7 + .3 * progress;
    atlas.drawFrameBox(ctx, 'pot.sushi_rice.golden',
        { x: x - width / 2, y: bottom + y + 3 - height / 2, w: width, h: height });
    ctx.restore();
}

function cloudyPotFrame(atlas, product, phase, state) {
    if (phase !== 'cloudy' && !potHasFoamCap(state) && !state.result?.labels?.includes('cloudy')) return null;
    const frame = `pot.${product}.cloudy`;
    const recessed = depthFrame(atlas, frame);
    return recessed !== frame ? recessed : null;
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
    ctx.fillStyle = '#FFF8EA';
    ctx.fillRect(x - width, MOON_SURFACE_Y - 2, width, 1);
    ctx.fillRect(x + 2, MOON_SURFACE_Y + 2, width, 1);
    ctx.restore();
}

export function drawTomYumPot(ctx, atlas, stage, x, y, amount = 1) {
    drawOpenPot(ctx, atlas, x, y, () => {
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
    });

}

export function drawTomYumSource(ctx, atlas, stage, { x, y }, amount, resting = false) {
    ctx.save();
    ctx.translate(x, y + TOM_YUM_SERVING_POT.bottom);
    ctx.scale(TOM_YUM_SERVING_POT.scaleX, TOM_YUM_SERVING_POT.scaleY);
    if (resting) drawVesselShadow(ctx, atlas, depthFrame(atlas, 'station.pot'), 0, 0);
    drawTomYumPot(ctx, atlas, stage, 0, 0, amount);
    ctx.restore();
}

export function drawRestingPotShadow(ctx, position, product) {
    if (position !== POT.stoveRest) return;
    if (product === 'dragon_punch') {
        for (const x of CAULDRON_FEET) drawPotContactShadow(ctx, position, { x, radiusX: 8, radiusY: 2.5 });
        return;
    }
    drawPotContactShadow(ctx, position, { ...POT_CONTACT_SHADOW, ...POT_CONTACT_SHADOWS[product] });
}

export function settlePotPosition(from, to, elapsed, reduce) {
    if (!from || reduce || elapsed >= POT_SETTLE_SEC) return to;
    const progress = Math.max(0, elapsed / POT_SETTLE_SEC);
    const eased = progress * progress * (3 - 2 * progress);
    return { x: from.x + (to.x - from.x) * eased, y: from.y + (to.y - from.y) * eased };
}

export function drawBurnerTarget(ctx, overBurner) {
    ctx.save();
    ctx.strokeStyle = overBurner ? '#ffe4a3' : '#f3c479b0';
    ctx.lineWidth = overBurner ? 2 : 1;
    ctx.beginPath();
    ctx.ellipse(POT.burner.x, POT.burner.y - 5, 37, 13, 0, 0, 2 * Math.PI);
    ctx.stroke();
    ctx.restore();
}

export function drawPot(ctx, atlas, state, position, time, reduce, output, ingredients, grip, inputs = [], twelveGrip, twelveRelease, recipeId, resultAge, recipe) {
    if (drawThirteenPot(ctx, atlas, output, state, position, time, reduce, resultAge, recipe, inputs)) return;
    if (drawTwelvePot(ctx, atlas, state, position, time, reduce, inputs, twelveGrip, twelveRelease)) return;
    const meatballRice = state.elevenProduct === 'meatball_rice';
    const elevenFrames = meatballRice ? null : ELEVEN_HEAT[state.elevenProduct];
    if (drawElevenPot(ctx, atlas, elevenFrames, state, position, time, reduce) ||
        drawNewYearHeat(ctx, atlas, output, state, position, time, reduce)) return;
    const { x, y } = POT.burner;
    if (state.flares && atlas.has('punch.spices')) {
        const { x, y, width, height } = PUNCH_SPICES;
        const plate = { x: x - width / 2, y: y - height, w: width, h: height };
        drawPotContactShadow(ctx, { x, y }, { x: 0, radiusX: width * .42, radiusY: 3 });
        atlas.drawFrameBox(ctx, 'serve.plate', plate);
        atlas.drawFrameBox(ctx, 'punch.spices', { x: x - 20, y: y - 31, w: 40, h: 23 });
    }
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
        drawOpenPot(ctx, atlas, x, y, () => {
            atlas.draw(ctx, `pot.khinkali.${stage}${seam}`, x, y + 4);
            if (state.phase === 'frying') {
                if (stage !== 'burnt' && !reduce) drawKhinkaliRipples(ctx, stage, Math.min(1, state.t / state.ws), time);
                drawBoil(ctx, atlas, state, time, { burnt: stage === 'burnt', reduce, paintedSurface: true });
            }
        });

        ctx.restore();
        return;
    }
    const compote = output === 'compote.boiled';
    let potOutput = output;
    if (output === 'cocoa_milk.heated') potOutput = 'milk.heated';
    if (meatballRice) potOutput = 'sushi_rice.boiled';
    const product = potOutput === 'beet_soup.boiled' && ingredients && !ingredients.includes('beet')
        ? 'soup' : potOutput?.split('.')[0];
    const phase = state.moon ? moonPhase(state) : state.zone;
    const burnt = state.zone === 'burnt' || state.zone === 'monolith';
    const soup = ['chicken_broth', 'soup', 'beet_soup'].includes(product);
    const drySoup = soup && burnt;
    const vareniki = product === 'vareniki';
    const layeredBatch = ['mash_potato', 'vareniki_potato', 'spaghetti', 'sushi_rice'].includes(product);
    const burntBatch = (layeredBatch || vareniki || product === 'pilaf') && burnt;
    const stage = drySoup || burntBatch ? 'burnt' : phase;
    const cherry = vareniki && ingredients?.includes('sour_cherry') ? '.cherry' : '';
    const frameStage = compote && burnt ? 'burnt' : stage;
    const frame = `pot.${product}.${frameStage}${cherry}`;
    const rising = vareniki && stage === 'pale' && potRise(state) >= PELMENI_VISIBLE_RISE;
    const cloudy = soup && product !== 'beet_soup' && !burnt ? cloudyPotFrame(atlas, product, phase, state) : null;
    const meatballPotatoes = recipeId === 'meatballs_mash' && product === 'mash_potato';
    const potatoFrame = `depth.pot.meatball_potato.${phase}`;
    let recessed = frame;
    if (cloudy) recessed = cloudy;
    else if (meatballPotatoes && !burnt && atlas.has(potatoFrame)) recessed = potatoFrame;
    else if (!vareniki) recessed = potFrame(atlas, frame, phase, state);
    const paintedBatch = layeredBatch && recessed !== frame;
    const punchFrame = `station.cauldron.${phase}`;
    const paintedPunch = state.flares && atlas.has(punchFrame);
    const well = state.flares ? COPPER_WELL : STEEL_WELL;
    const simmering = state.phase === 'frying' && !state.flares;
    const glowcap = product === 'glowcap_soup';
    const finishedSoup = state.phase === 'done' && ['pale', 'golden', 'overdone'].includes(stage)
        && (product === 'beet_soup' || product === 'soup');
    const residue = { cocoa: 'pot.residue.cocoa', semolina_porridge: 'pot.residue.porridge',
        beet_soup: product === 'beet_soup' ? 'pot.residue.beet' : 'pot.residue.soup' }[recipeId];
    drawOpenPot(ctx, atlas, x, y, () => {
        if (!recessed.startsWith('depth.') && !paintedPunch && !atlas.drawFrameBox && !atlas.has) {
            ctx.fillStyle = BROTH[state.zone];
            ctx.fillRect(x - 13, y - 39, 26, 15);
            return;
        }
        if (burnt && residue && atlas.has(residue)) {
            atlas.draw(ctx, residue, x, y + STEEL_WELL.y + 3);
        } else if (burnt && product === 'soup' && atlas.has('pot.residue.soup')) {
            atlas.draw(ctx, 'pot.residue.soup', x, y + STEEL_WELL.y + 4);
        } else if (glowcap) {
            const level = y + well.y + 1.5;
            const outcome = burnt ? 'burnt' : stage;
            const { colors } = ladleLiquid({ id: output }, outcome === 'raw' ? 'pale' : outcome);
            const surface = { x, y: level, radiusX: well.radiusX - .5, radiusY: well.radiusY - .5 };
            drawPotLiquid(ctx, surface, colors.body, () => {
                atlas.draw(ctx, `pot.glowcap_soup.${outcome}`, x, level);
            });
        } else if (finishedSoup) {
            const { texture, colors } = ladleLiquid({ id: `${product}.boiled`, tags: state.result?.labels }, stage);
            drawLiquidTexture(ctx, atlas, { ...well, x, y: y + well.y + 1.5 }, texture, colors);
        } else if (paintedPunch) atlas.draw(ctx, punchFrame, x, y);
        else if (product === 'spaghetti' && paintedBatch && phase === 'raw' && simmering) {
            drawSofteningSpaghetti(ctx, atlas, state, recessed, x, y);
        } else if (compote) drawCompoteSurface(ctx, atlas, x, y, frameStage);
        else if (product === 'moon_rice' && phase === 'golden') drawCookedMoonRice(ctx, atlas, x, y);
        else if (product === 'sushi_rice' && recipeId === 'rolls' && ['raw', 'pale'].includes(phase)) {
            atlas.draw(ctx, recessed, x, y);
            drawSwellingRice(ctx, atlas, x, y, state);
        } else if (recessed !== frame) atlas.draw(ctx, recessed, x, y);
        else if (vareniki) {
            const filling = cherry ? 'cherry' : 'potato';
            const food = `serve.layer.vareniki.${filling}.${stage === 'raw' ? 'pale' : stage}`;
            const surface = { ...well, x, y: y + well.y + 1 };
            const { w, h } = VARENIKI_POT_SIZE;
            const float = stage === 'golden' || rising;
            if (!burnt) drawPotLiquid(ctx, surface, VARENIKI_WATER, () => {});
            ctx.save();
            if (!burnt && !float) ctx.globalAlpha *= .7;
            atlas.drawFrameBox(ctx, food, { x: x - w / 2, y: surface.y - h / 2 + (float ? -4 : 0), w, h });
            ctx.restore();
        }
        else if (product === 'pilaf') atlas.draw(ctx, frame, x, y - PILAF_SURFACE_LIFT);
        else if (product === 'olivier_veg') atlas.draw(ctx, frame, x, y);
        else drawPotSurface(ctx, atlas, frame, x, y);

        if (output === 'cocoa_milk.heated') drawMilkSurface(ctx, stage, reduce ? 0 : time);
        if (state.moon && !reduce) drawMoonRipples(ctx, state, x);
        if (!burnt && !compote) drawGarnishes(ctx, atlas, output, ingredients, x, y + STEEL_WELL.y, .78);
        drawSoupGlow(ctx, GLOW_SURFACE, potGlow(state), reduce ? undefined : time);
        if (simmering) {
            if (compote && !burnt) drawCompoteRipples(ctx, state, time, reduce);
            const dry = burnt && !state.glows && !state.floats;
            drawBoil(ctx, atlas, state, time, {
                burnt: false, reduce, paintedSurface: dry || paintedBatch || product === 'pilaf',
            });
        }
    }, well, compote || glowcap);
    if (simmering && !burnt && state.t > state.ws * .30) {
        atlas.draw(ctx, 'steam', x + 5, y + STEEL_WELL.y - 5, reduce ? 0 : time);
    }
    if (simmering && burnt && !state.glows && !state.floats) {
        drawBoil(ctx, atlas, state, time, { burnt: true, reduce, paintedSurface: true });
    }
    if (!compote && !drySoup && product !== 'buckwheat' && !(product === 'sushi_rice' && paintedBatch) && potHasFoam(state)) {
        const foamTime = reduce ? 0 : time;
        if (meatballPotatoes) atlas.draw(ctx, 'depth.pot.mash_potato.foam', x, y);
        else if (output === 'cocoa_milk.heated') drawCocoaMilkOverflow(ctx, foamTime);
        else if (!['spaghetti', 'ramen_noodles'].includes(product)) drawFoam(ctx, foamTime);
        else if (!burnt) drawSpaghettiFoam(ctx, atlas, foamTime);
    }
    if (state.skim && !drySoup) drawSkimFoam(ctx, atlas, state, reduce ? 0 : time);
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
