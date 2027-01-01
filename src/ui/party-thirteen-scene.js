import { W } from './scene.js?v=0.13.0';
import { PAL } from './atlas.js?v=0.13.0';
import { clipPot, drawBoilBubble, drawSmallPotFlame } from './pot-opening.js?v=0.13.0';
import { drawSpoonInBatter, drawStirSpoon, drawWhiskInBatter } from './stir-spoon.js?v=0.13.0';
import { drawSeasoningFall, drawSeasoningSpread } from './noodle-seasoning.js?v=0.13.0';
import { drawNoodleSurfaceGuide, drawNoodleTray, drawNoodleToppings, SOFT_NOODLE_DROP } from './noodle-tray.js?v=0.13.0';
import { isThirteen, THIRTEEN_MIXES, thirteenDoses, thirteenFrame, thirteenHeatPortion,
    thirteenPortion, noodlesBeforeMix, noodlesState, cakeState, okroshkaState, okroshkaTexture, toastState,
    toastAvocadoFrame } from '../data/party-thirteen-art.js?v=0.13.0';
import { AVOCADO_BOARD, AVOCADO_BOARD_FOOD, CHEESECAKE_SERVING_RISE_PX, NOODLE_SOURCE_SCALE, PLATE, PLATE_LAYOUTS, servingPlateOffset } from '../data/plate-layouts.js?v=0.13.0';
import { acceptsPortion } from '../core/verbs/assemble.js?v=0.13.0';
import { BALANCE } from '../core/balance.js?v=0.13.0';
import { MIX_BOWL } from '../core/mix.js?v=0.13.0';
import { POT } from '../core/gesture.js?v=0.13.0';
import { drawDoseStream, drawLiquidStream, drawPourImpact, drawPourRipple,
    drawReleasingStream } from './pour-effects.js?v=0.13.0';
import { drawPortion } from './portions.js?v=0.13.0';
import { drawServingShadow, drawServingSupport } from './serving-support.js?v=0.13.0';
import { BUTTON_STIR_SEC } from './bowl-motion.js?v=0.13.0';
import { drawOkroshkaBowl, drawOkroshkaCuts, drawOkroshkaFallingCuts, drawOkroshkaPuddle,
    okroshkaSurface, KEFIR_LEVEL, OKROSHKA_LIP } from './okroshka-surface.js?v=0.13.0';

const SERVE = { x: PLATE.x, bottom: PLATE.y + 22 };
const OPEN_TARGETS = {
    avocado_toast_pit: { x: 74, y: 145, radiusX: 24, radiusY: 13 },
    avocado_toast_scoop: { x: 136, y: 174, radiusX: 21, radiusY: 11 },
    avocado_toast_spread: { x: 86, y: 146, radiusX: 26, radiusY: 14 },
    avocado_toast_place: { x: 84, y: 147, radiusX: 25, radiusY: 13 },
    avocado_toast_place_salmon: { x: 84, y: 147, radiusX: 25, radiusY: 13 },
    cheesecake_press: { y: 143, radiusX: 25, radiusY: 10 },
    okroshka_assemble: { y: 139, radiusX: 31, radiusY: 11 },
    noodles_season: { y: 135, radiusX: 35, radiusY: 13 },
    thirteen_okroshka_serve: { y: 141, radiusX: 36, radiusY: 15 },
    thirteen_okroshka_topped: { y: 141, radiusX: 36, radiusY: 15 },
};
const FILLED_TARGETS = {
    cheesecake_fill: { y: 143, radiusX: 25, radiusY: 10 },
    noodles_season: { y: 141, radiusX: 28, radiusY: 10 },
    okroshka_assemble: { y: 140, radiusX: 29, radiusY: 9 },
    thirteen_okroshka_topped: { y: 141, radiusX: 30, radiusY: 12 },
    thirteen_toast_topped: { y: 139, radiusX: 17, radiusY: 8 },
    avocado_toast_spread: { y: 144, radiusX: 19, radiusY: 9 },
    avocado_toast_place: { y: 144, radiusX: 19, radiusY: 9 },
    avocado_toast_place_salmon: { y: 142, radiusX: 17, radiusY: 8 },
};
const TOAST_SERVING_WIDTH_PX = 64;
const PLAIN_TOAST_PLATE = { x: SERVE.x, y: SERVE.bottom + 2, scale: .92 };
const CAKE_SAUCER = { width: 96, height: 45, footInset: 8 };
const CAKE_SLICE_SOURCE_SCALE = .75;
const CAKE_SAUCER_FOOD_RISE_PX = 4;
const SOUP = { x: PLATE.x, bottom: PLATE.y + 35 };
const SOUP_PORTION_SCALE = .90;
const SOUP_PORTION_OFFSET = servingPlateOffset('thirteen_okroshka_serve');
const SOUP_ASSEMBLY = { ...SOUP, bottom: SOUP.bottom - 13 };
const LIQUID_COLORS = {
    kvass: { body: '#8b5a28', light: '#d8a963', edge: '#513318' },
    kefir: { body: '#e9e1c8', light: '#fff9e6', edge: '#c4b799' },
    mineral_water: { body: '#a9c5cc', light: '#eefcfa', edge: '#759eaa' },
};
const DOSE_SPOUT = { kvass: [0, -39], kefir: [-7.5, -27], mineral_water: [-2, -40] };
const DOSE_TILT = 1.92;
const CARTON_TILT = -116 * Math.PI / 180;
const KEFIR_REACH_TILT = .18;
const KEFIR_MIN_TILT_SHARE = 100 / 116;
const KEFIR_TARGET_OFFSET_PX = 12;
const KEFIR_CARRY = { clearAt: .17, liftAt: .49, tiltAt: .88, left: 12, rise: 9, highY: 94 };
const KEFIR_RETURN_FRACTION = .72;
const DOSE_DRIP_RETURN = .30;
const KVASS_SCALE = 1.15;
const CARAMEL_JAR_SCALE = 1.45;
const POUR_HOME = { x: 43, y: 198 };
const POUR_POSITION = { x: 49, y: 133 };
const SOUP_TRANSFER = { tipAt: 0.22, landAt: 0.68, bowlLeft: 30, bowlLift: 44 };
const SOUP_OVERFLOW_LEVEL = 1.12;
const MIX_CONTACTS = {
    thirteen_noodles: { radiusX: 21, radiusY: 6, rise: 33 },
    thirteen_crumbs: { radiusX: 15, radiusY: 5, rise: 27 },
    thirteen_filling: { radiusX: 14, radiusY: 6, rise: 30 },
    thirteen_avocado: { radiusX: 13, radiusY: 2, rise: 17 },
};
const WHISK_TURNS_PER_SECOND = 2.2;
const FILLING_WHISK = { depth: 2, radius: 14, rise: 3, scale: 1.65, angle: -.88 };
const CRUMB_SPOON = { depth: 4, radius: 13, rise: 2 };
const CREAM_COLORS = { body: '#f8e6bd', light: '#fff7db', edge: '#e5cc98' };
const CRUMB_COLORS = { body: '#b28b60', light: '#ddbc92', edge: '#795337' };
const SAUCE_COLORS = {
    cheesecake_berry: { body: '#b41b2d', light: '#ee555e', edge: '#76132d' },
    salted_caramel: { body: '#be7025', light: '#fac06d', edge: '#8a4317' },
};
const SAUCE_JAR = { fullY: -16, emptyY: -4, radiusX: 11, footRadiusX: 8, radiusY: 3.6 };
const CARAMEL_EDGE_Y = { golden: -45, cracked: -37, burnt: -37, runny: -38.5 };
const CAKE_FACE_SLOPE = -.26;
const CARAMEL_SPREAD = { end: .58, radiusX: 48, radiusY: 35 };
const CARAMEL_FALL = { start: .49, end: .84, settled: .94 };
const SEASON_SOURCES = {
    chili_oil: { frame: 'raw.chili_oil', empty: 'noodles.chili_bowl_empty',
        lip: [10, -13], angle: .94, scale: 1.45 },
    cooking_cream: { frame: 'raw.cream_open', lip: [-6.4, -19.5], angle: CARTON_TILT, scale: 1 },
    grated_parmesan: { frame: 'noodles.cheese_bowl', empty: 'noodles.cheese_bowl_empty',
        lip: [14, -12], angle: .88, scale: 1.42 },
};
const TRANSFER_SECONDS = {
    noodles_drain: 2.25, noodles_season: 1.4, cheesecake_press: 1.75, cheesecake_fill: 1.4, cheesecake_cool: 2.4, cheesecake_release: 1.3,
    thirteen_cake_topped: 2, thirteen_okroshka_topped: 1.5, thirteen_okroshka_serve: 1.5,
    thirteen_toast_serve: 1.25, thirteen_toast_topped: 1.25, okroshka_assemble: 0.55,
    thirteen_noodles_serve: 1.45, avocado_toast_pit: 1.2,
    avocado_toast_scoop: 1.7, avocado_toast_spread: 2.45,
    avocado_toast_place: 0.65, avocado_toast_place_salmon: 0.76,
};

export function thirteenTransferSeconds(layout) {
    return TRANSFER_SECONDS[layout];
}

function phase(progress, start, end) {
    return Math.max(0, Math.min(1, (progress - start) / (end - start)));
}

function between(from, to, progress) {
    return { x: from.x + (to.x - from.x) * progress, y: from.y + (to.y - from.y) * progress };
}

function drawSettledMass(ctx, atlas, frame, x, bottom, amount) {
    if (amount <= 0) return;
    if (amount >= 1) {
        draw(ctx, atlas, frame, x, bottom);
        return;
    }
    ctx.save();
    ctx.translate(x, bottom);
    ctx.scale(0.35 + amount * 0.65, 0.27 + amount * 0.73);
    draw(ctx, atlas, frame, 0, 0);
    ctx.restore();
}

function pointOnVessel(position, [x, y], angle) {
    return { x: position.x + x * Math.cos(angle) - y * Math.sin(angle),
        y: position.y + x * Math.sin(angle) + y * Math.cos(angle) };
}

function scaledPoint(point, scale) {
    return point.map(coordinate => coordinate * scale);
}

function drawTilted(ctx, atlas, frame, position, angle, scale = 1) {
    ctx.save();
    ctx.translate(position.x, position.y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    if (scale !== 1) ctx.imageSmoothingEnabled = true;
    atlas.draw(ctx, frame, 0, 0);
    ctx.restore();
}

function draw(ctx, atlas, key, x, y) {
    atlas.draw(ctx, thirteenFrame(key), x, y);
}

const POACH_LIFT = { duration: .70, reachEnd: .26, rise: 27 };
const POACH_PLATE = { x: 141, y: 271, scale: .54 };
const POACH_SPOON_REST = { x: POACH_PLATE.x - 3, y: POACH_PLATE.y - 8 };
export const POACH_TRAY_RESULT_SEC = .86;
const POT_WATER_BOTTOM = 22;
const BOILING_WATER_BOTTOM = 29;
const BOILING_FOOD_FOOT = 19;
const HANDOFF_EGG_SCALE = .62;
const SPREAD_EGG_FRAME = thirteenFrame('toast.poach_spread');
const SPREAD_EGG_WIDTH = 1.22;

function drawPotWater(ctx, atlas, frame, x, bottom) {
    ctx.save();
    ctx.translate(x, bottom);
    ctx.scale(.91, .65);
    draw(ctx, atlas, frame, 0, 0);
    ctx.restore();
}

export function drawThirteenPot(ctx, atlas, output, state, { x, y }, time, reduce, resultAge = 0, recipe, inputs = []) {
    const food = thirteenHeatPortion(output, state.zone);
    if (!food) return false;
    const poaching = output === 'thirteen_toast.poached';
    if (state.phase === 'frying' || poaching && state.phase === 'ready') {
        drawSmallPotFlame(ctx, atlas, reduce ? 0 : time);
    }
    const potatoes = output === 'thirteen_okroshka.potatoes';
    atlas.draw(ctx, 'depth.station.pot', x, y);
    const noodles = output === 'thirteen_noodles.boiled';
    const dry = !noodles && ['burnt', 'monolith'].includes(state.zone);
    const liquidY = y - (poaching ? POT_WATER_BOTTOM : BOILING_WATER_BOTTOM);
    const eggTags = poaching ? inputs.flatMap(portion => portion?.tags ?? []) : [];
    if (poaching && state.zone === 'pale') eggTags.push('avocado_toast_poach_pale');
    if (poaching) drawPoachLanding(ctx, atlas, state.phase === 'done');
    ctx.save();
    clipPot(ctx, x, y);
    if (poaching && state.phase !== 'done' && !dry) {
        const surface = state.phase === 'ready' ? 'vortex' : state.zone === 'raw' ? 'poach_raw' : 'poach_cooking';
        const set = surface === 'poach_cooking';
        drawPotWater(ctx, atlas, set ? 'pot.water' : 'pot.' + surface, x, liquidY);
        if (set) {
            const frame = toastEggFrame(toastVariant(recipe), eggTags);
            ctx.save();
            ctx.globalAlpha *= .9;
            drawPoachedWhite(ctx, atlas, frame, x, liquidY + 5, HANDOFF_EGG_SCALE);
            ctx.restore();
        }
    } else if (poaching) {
        if (!dry) drawPotWater(ctx, atlas, 'pot.water', x, liquidY);
        if (!reduce && resultAge < POACH_LIFT.duration * POACH_LIFT.reachEnd) {
            drawPoachedWhite(ctx, atlas, toastEggFrame(toastVariant(recipe), eggTags), x, liquidY + 5, HANDOFF_EGG_SCALE);
        }
    } else {
        if (!dry) drawPotWater(ctx, atlas, 'pot.water', x, liquidY);
        ctx.save();
        ctx.translate(x, y - (dry ? 3 : BOILING_FOOD_FOOT));
        const immersion = noodles ? 0.54 : 0.58;
        ctx.scale(immersion, immersion);
        atlas.draw(ctx, potatoes ? thirteenFrame(
            ['raw', 'pale'].includes(state.zone) ? 'okroshka.potatoes_raw' : 'okroshka.potatoes') : food, 0, 0);
        ctx.restore();
        if (!dry) {
            ctx.save();
            ctx.globalAlpha *= 0.12;
            drawPotWater(ctx, atlas, 'pot.water', x, liquidY);
            ctx.restore();
        }
    }
    if (state.phase === 'frying' && !dry) {
        const bubbleX = [-10, 7, 0];
        for (const [index, offset] of bubbleX.entries()) {
            drawBoilBubble(ctx, x + offset, y - 30, reduce ? 0 : time + index * .23);
        }
    }
    ctx.restore();
    atlas.draw(ctx, 'depth.station.pot.front', x, y);
    if (poaching && state.phase === 'done') {
        const lift = reduce ? 1 : Math.min(1, resultAge / POACH_LIFT.duration);
        const scoop = { x, y: liquidY + 8 };
        if (lift < POACH_LIFT.reachEnd) {
            const reach = lift / POACH_LIFT.reachEnd;
            const tool = between(POACH_SPOON_REST, scoop, reach);
            tool.y -= POACH_LIFT.rise * Math.sin(Math.PI * reach);
            drawPoachSpoon(ctx, atlas, null, tool.x, tool.y);
        } else {
            const travel = phase(lift, POACH_LIFT.reachEnd, 1);
            const tool = between(scoop, POACH_SPOON_REST, travel);
            tool.y -= POACH_LIFT.rise * Math.sin(Math.PI * travel);
            drawPoachSpoon(ctx, atlas, toastEggFrame(toastVariant(recipe), eggTags), tool.x, tool.y);
        }
    }
    return true;
}

function drawPoachLanding(ctx, atlas, lifting) {
    drawContactShadow(ctx, POACH_PLATE, 22, 3.5);
    ctx.save();
    ctx.translate(POACH_PLATE.x, POACH_PLATE.y);
    ctx.scale(POACH_PLATE.scale, POACH_PLATE.scale);
    atlas.draw(ctx, 'serve.plate.ivory', 0, 0);
    ctx.restore();
    if (!lifting) drawPoachSpoon(ctx, atlas, null, POACH_SPOON_REST.x, POACH_SPOON_REST.y);
}

function drawPoachedWhite(ctx, atlas, frame, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(frame === SPREAD_EGG_FRAME ? scale * SPREAD_EGG_WIDTH : scale, scale);
    atlas.draw(ctx, frame, 0, 0);
    ctx.restore();
}

function drawPoachSpoon(ctx, atlas, frame, x, y) {
    drawTilted(ctx, atlas, thirteenFrame('toast.slotted_spoon'), { x: x + 11, y }, 0, .74);
    if (frame) drawPoachedWhite(ctx, atlas, frame, x, y - 3, HANDOFF_EGG_SCALE);
}

export function drawThirteenMix(ctx, atlas, state, tip, sweep, reduce, time) {
    const frames = THIRTEEN_MIXES[state.product];
    if (!frames) return false;
    const progress = Math.min(1, state.uniformity / state.targetUniformity);
    const tags = state.thirteenTags ?? [];
    const vortex = state.product === 'thirteen_vortex';
    const avocado = state.product === 'thirteen_avocado';
    const noodles = state.product === 'thirteen_noodles';
    const cake = state.product === 'thirteen_crumbs' || state.product === 'thirteen_filling';
    const mixed = state.result?.outcome === 'lumpy' ? Math.min(.55, progress) : progress;
    let noodleCoating = 0;
    let drawCakeSurface;
    let cakeFront;
    if (noodles) {
        draw(ctx, atlas, 'noodles.bowl', SERVE.x, SERVE.bottom);
        const first = noodlesBeforeMix(tags);
        const sauceTags = state.result?.outcome === 'lumpy' ? [...tags, 'noodles_sauce_lumpy'] : tags;
        const last = 'noodles.' + noodlesState(sauceTags);
        const surface = { ...SERVE, bottom: SERVE.bottom - 13 };
        const shift = !state.result && tip ? (tip.x - MIX_BOWL.x) / MIX_BOWL.radiusX : 0;
        noodleCoating = state.result ? 1 : progress;
        ctx.save();
        ctx.translate(shift * 3, 0);
        const coated = noodleCoating >= .5;
        draw(ctx, atlas, coated ? last : first, surface.x, surface.bottom);
        if (!coated) {
            for (const id of Object.keys(SEASON_LANDINGS)) {
                drawSeasoningSpread(ctx, id, noodleSeasoningLanding(id, first), 1 - noodleCoating, true);
            }
        }
        ctx.restore();
    } else if (vortex) {
        const { x, y } = POT.burner;
        atlas.draw(ctx, 'flame', x, y + 9);
        atlas.draw(ctx, 'depth.station.pot', x, y);
        ctx.save();
        clipPot(ctx, x, y);
        drawPotWater(ctx, atlas, frames[Number(progress >= .5)], x, y - POT_WATER_BOTTOM);
        ctx.restore();
        const point = tip ?? { x, y };
        const bowlX = x + 12 * Math.max(-1, Math.min(1, (point.x - x) / MIX_BOWL.radiusX));
        const bowlY = y - 29 + 4 * Math.max(-1, Math.min(1, (point.y - y) / MIX_BOWL.radiusY));
        drawStirSpoon(ctx, atlas, { x: bowlX, y: bowlY }, { angle: -.96, scale: .92, visibleBelow: -2 });
        atlas.draw(ctx, 'depth.station.pot.front', x, y);
        return true;
    } else if (cake) {
        const kind = frames[1].split('.')[1];
        if (atlas.has(thirteenFrame(`cake.mix_mass.${kind}`))) {
            draw(ctx, atlas, `cake.${kind}_bowl`, SERVE.x, SERVE.bottom);
            drawCakeSurface = () => drawCakeMixMass(ctx, atlas, kind, mixed);
            cakeFront = frames[1] + '_rim';
        } else {
            const stage = mixed < .5 ? 0 : 1;
            drawCakeSurface = () => draw(ctx, atlas, frames[stage], SERVE.x, SERVE.bottom);
            cakeFront = frames[stage + 2];
        }
        drawCakeSurface();
    } else {
        const target = avocado && state.result?.outcome === 'lumpy' ? frames[2] : frames[1];
        draw(ctx, atlas, state.result || progress >= .5 ? target : frames[0], SERVE.x, SERVE.bottom);
    }
    const contact = MIX_CONTACTS[state.product];
    const whisking = state.product === 'thirteen_filling';
    const circle = whisking && !reduce && sweep && sweep.age < BUTTON_STIR_SEC;
    let point = tip ?? { x: MIX_BOWL.x + 12, y: MIX_BOWL.y - 7, pose: 'level' };
    if (circle) {
        const angle = sweep.direction * sweep.age / BUTTON_STIR_SEC * 2 * Math.PI;
        point = { x: MIX_BOWL.x + 25 * Math.cos(angle), y: MIX_BOWL.y + 12 * Math.sin(angle) };
    } else if (whisking && !reduce && tip) {
        const angle = WHISK_TURNS_PER_SECOND * time * 2 * Math.PI;
        point = { x: tip.x + 7 * Math.cos(angle), y: tip.y + 10 * Math.sin(angle) };
    }
    const x = SERVE.x + Math.max(-1, Math.min(1, (point.x - MIX_BOWL.x) / MIX_BOWL.radiusX)) * contact.radiusX;
    const depth = Math.max(-1, Math.min(1, (point.y - MIX_BOWL.y) / MIX_BOWL.radiusY));
    const y = SERVE.bottom - contact.rise + depth * contact.radiusY;
    if (avocado) {
        draw(ctx, atlas, 'toast.fork', x + 15 + 4 * mixed, y);
        draw(ctx, atlas, 'toast.avocado_bowl_front', SERVE.x, SERVE.bottom);
    } else if (whisking) {
        const surface = { x: SERVE.x, radiusX: contact.radiusX };
        drawWhiskInBatter(ctx, { x, y }, surface, FILLING_WHISK, drawCakeSurface);
    } else if (cake) {
        drawSpoonInBatter(ctx, atlas, { x, y }, { ...CRUMB_SPOON, angle: -.65 + .12 * depth }, drawCakeSurface);
    } else if (noodles) {
        drawContactShadow(ctx, { x: x - 2, y: y + 1 }, 9, 2);
        drawStirSpoon(ctx, atlas, { x, y }, { angle: -.65 + .09 * depth, visibleBelow: 1, noodleSurface: true, noodleCoating });
    }
    if (noodles) draw(ctx, atlas, 'noodles.bowl_front', SERVE.x, SERVE.bottom);
    else if (cakeFront) draw(ctx, atlas, cakeFront, SERVE.x, SERVE.bottom);
    return true;
}

function drawCakeMixMass(ctx, atlas, kind, progress) {
    const mass = progress < .5 ? `cake.mix_mass.${kind}` : `cake.${kind}_mass`;
    draw(ctx, atlas, mass, SERVE.x, SERVE.bottom);
}

function kefirLip(rest, target, reach) {
    const carry = KEFIR_CARRY;
    const clear = { x: rest.x - carry.left, y: rest.y - carry.rise };
    if (reach < carry.clearAt) return between(rest, clear, phase(reach, 0, carry.clearAt));
    const lifted = { x: clear.x, y: carry.highY };
    if (reach < carry.liftAt) return between(clear, lifted, phase(reach, carry.clearAt, carry.liftAt));
    const crossing = phase(reach, carry.liftAt, 1);
    // Над задним краем миски горловине нужно опуститься только в конце переноса.
    return { x: between(lifted, target, crossing).x, y: between(lifted, target, crossing ** 2).y };
}

export function drawThirteenDose(ctx, atlas, state, time, reduce) {
    if (!thirteenDoses.includes(state.source)) return;
    const { source, amount, tilt, phase: dosePhase } = state;
    const tags = state.thirteenTags ?? [];
    const liquid = source === 'kvass' ? 'kvass' : 'kefir';
    const stage = okroshkaState(tags);
    const overflow = amount >= BALANCE.dose.overFrom || stage === 'overflow';
    const fill = Math.min(1, amount / BALANCE.dose.lowBelow);
    const previousLevel = source === 'mineral_water' ? KEFIR_LEVEL : 0;
    const targetLevel = source === 'kefir' ? KEFIR_LEVEL : 1;
    const level = previousLevel + (targetLevel - previousLevel) * fill;
    const surfaceY = drawOkroshkaBowl(ctx, atlas, SOUP.x, SOUP.bottom, liquid, okroshkaTexture(tags),
        overflow ? SOUP_OVERFLOW_LEVEL : level, { withDryCuts: true, overflow,
            dilution: source === 'mineral_water' ? fill : 0 });
    const kefir = source === 'kefir';
    const remaining = dosePhase === 'dripping' ? state.drip / BALANCE.dose.dripSec : 1;
    const returnFraction = kefir ? KEFIR_RETURN_FRACTION : DOSE_DRIP_RETURN;
    const returning = dosePhase === 'dripping' ? Math.min(1, remaining / returnFraction) : 1;
    const aim = Math.min(1, kefir ? tilt / KEFIR_REACH_TILT : tilt * 2.4);
    const maxAngle = kefir ? CARTON_TILT : DOSE_TILT;
    const minTilt = kefir ? KEFIR_MIN_TILT_SHARE : 0;
    const angle = Math.max(minTilt, Math.min(1, tilt / BALANCE.dose.buttonTilt)) * maxAngle;
    const scale = source === 'kvass' ? KVASS_SCALE : 1;
    const rim = scaledPoint(DOSE_SPOUT[source], scale);
    const rest = pointOnVessel(POUR_HOME, rim, 0);
    const target = { x: SOUP.x + (kefir ? KEFIR_TARGET_OFFSET_PX : -17), y: POUR_POSITION.y };
    const reach = aim * returning;
    const lip = kefir ? kefirLip(rest, target, reach) : between(rest, target, reach);
    const tip = kefir ? phase(reach, KEFIR_CARRY.liftAt, KEFIR_CARRY.tiltAt) : returning;
    const pose = vesselAtLip(lip, rim, angle * tip);
    if (!reach) atlas.draw(ctx, 'serve.shadow', POUR_HOME.x, POUR_HOME.y);
    drawTilted(ctx, atlas, thirteenFrame(`raw.${source}`), pose.position, pose.angle, scale);
    if (dosePhase !== 'done' && (state.flow || state.drip)) {
        const strength = dosePhase === 'dripping' ? Math.max(.18, state.flow) : state.flow;
        const from = { ...pose.lip, arc: kefir || source === 'kvass', bend: SOUP.x - pose.lip.x };
        const animationTime = reduce ? 0 : time;
        if (kefir && dosePhase === 'dripping' && aim >= KEFIR_CARRY.tiltAt) {
            const released = kefirLip(rest, target, aim);
            from.released = { ...released, arc: true, bend: SOUP.x - released.x };
            drawReleasingStream(ctx, from, surfaceY, strength, animationTime, LIQUID_COLORS[source], remaining);
        } else if (!kefir || reach >= KEFIR_CARRY.tiltAt) {
            drawDoseStream(ctx, from, surfaceY, from.bend, strength, animationTime, LIQUID_COLORS[source], false, remaining);
        }
    }
    return { x: SOUP.x + 30, y: SOUP.bottom - 31 };
}

const NOODLE_PORTION_THRESHOLDS = [0.20, 0.45, 0.72, 1];

function noodleSeasoningLanding(id, frame) {
    const lower = frame.startsWith('noodles.mush') ? SOFT_NOODLE_DROP : 0;
    const offset = SEASON_LANDINGS[id];
    return { x: SERVE.x + offset.x, y: SEASON_LANDING_Y + offset.y + lower };
}

function drawNoodlePortion(ctx, atlas, frame, x, bottom, amount, outgoing) {
    if (amount <= 0) return;
    if (amount >= 1) {
        draw(ctx, atlas, frame, x, bottom);
        return;
    }
    const index = NOODLE_PORTION_THRESHOLDS.findIndex(level => amount <= level);
    if (/^noodles\.(firm|golden|mush|split|mush_split)$/.test(frame)) {
        const partial = index === NOODLE_PORTION_THRESHOLDS.length - 1 ? frame : `${frame}.portion.${index + 1}`;
        const offset = (1 - amount) * 7;
        draw(ctx, atlas, partial, x + (outgoing ? offset : -offset), bottom + offset);
        return;
    }
    const previous = index === 0 ? 0 : NOODLE_PORTION_THRESHOLDS[index - 1];
    const blend = phase(amount, previous, NOODLE_PORTION_THRESHOLDS[index]);
    const point = {
        x: x + (outgoing ? 1 : -1) * (1 - amount) * 13,
        bottom: bottom + 7 * (1 - amount),
    };
    const next = index === NOODLE_PORTION_THRESHOLDS.length - 1 ? frame : `${frame}.portion.${index + 1}`;
    ctx.save();
    if (index === 0) {
        ctx.globalAlpha *= blend;
        draw(ctx, atlas, next, point.x, point.bottom);
    } else {
        ctx.save();
        ctx.globalAlpha *= 1 - blend;
        draw(ctx, atlas, `${frame}.portion.${index}`, point.x, point.bottom);
        ctx.restore();
        ctx.globalAlpha *= blend;
        draw(ctx, atlas, next, point.x, point.bottom);
    }
    ctx.restore();
}

function drawNoodleBowl(ctx, atlas, x, y, frame, amount, outgoing = false) {
    draw(ctx, atlas, 'noodles.bowl', x, y);
    if (frame) drawNoodlePortion(ctx, atlas, frame, x, y - 13, amount, outgoing);
    draw(ctx, atlas, 'noodles.bowl_front', x, y);
}

function drawNoodles(ctx, atlas, portion, toppings, amount, motion) {
    draw(ctx, atlas, 'noodles.bowl', SERVE.x, SERVE.bottom);
    const frame = portion && 'noodles.' + noodlesState(portion.tags ?? []);
    if (frame) drawNoodlePortion(ctx, atlas, frame, SERVE.x, SERVE.bottom - 13, amount, false);
    if (toppings) drawNoodleToppings(ctx, atlas, toppings, motion?.release, motion?.time, frame);
    draw(ctx, atlas, 'noodles.bowl_front', SERVE.x, SERVE.bottom);
}

function drawCheesecake(ctx, atlas, portion, topping, onTable, progress) {
    const rise = onTable ? CHEESECAKE_SERVING_RISE_PX : 0;
    atlas.draw(ctx, 'serve.plate.ivory', SERVE.x, SERVE.bottom + 5 - rise);
    if (!portion) return;
    const stage = cakeState(portion.tags ?? []);
    const bottom = SERVE.bottom - 8 - rise;
    drawCakeSliceContact(ctx, SERVE.x, bottom);
    draw(ctx, atlas, `cake.slice.${stage}`, SERVE.x, bottom);
    if (!topping) return;
    const key = topping.id === 'cheesecake_berry' ? 'berry' : 'caramel';
    const glazed = stage === 'runny' ? `cake.runny_glaze.${key}` : `cake.glaze.${stage}.${key}`;
    const landing = cakeSauceLanding(topping, stage, rise);
    if (key === 'caramel') {
        drawCaramelGlaze(ctx, atlas, stage, glazed, landing, bottom, progress);
        return;
    }
    const spread = phase(progress, TOPPING_POUR.start, .75);
    if (spread > 0) drawBerryTopping(ctx, atlas, glazed, landing, bottom, spread);
}

function drawBerryTopping(ctx, atlas, frame, landing, bottom, spread) {
    if (spread < 1) {
        ctx.save();
        ctx.beginPath();
        // Keep the growing patch registered to the finished glaze as it reaches the cut face.
        ctx.ellipse(landing.x - 9 * spread, landing.y + 13 * spread,
            1 + 51 * spread, 1 + 50 * spread, -.29, 0, Math.PI * 2);
        ctx.clip();
    }
    draw(ctx, atlas, frame, SERVE.x, bottom);
    if (spread < 1) ctx.restore();
}


function drawCaramelGlaze(ctx, atlas, stage, glazed, landing, bottom, progress) {
    if (progress >= CARAMEL_FALL.settled) {
        draw(ctx, atlas, glazed, SERVE.x, bottom);
        return;
    }
    const spread = phase(progress, TOPPING_POUR.start, CARAMEL_SPREAD.end);
    if (!spread) return;
    const edgeY = CARAMEL_EDGE_Y[stage];
    ctx.save();
    ctx.translate(SERVE.x, bottom);
    ctx.beginPath();
    ctx.ellipse(landing.x - SERVE.x, landing.y - bottom,
        CARAMEL_SPREAD.radiusX * spread, CARAMEL_SPREAD.radiusY * spread, CAKE_FACE_SLOPE, 0, 2 * Math.PI);
    ctx.clip();
    const span = CARAMEL_SPREAD.radiusX;
    const rise = CAKE_FACE_SLOPE * span;
    const top = edgeY - 2 * CARAMEL_SPREAD.radiusY;
    ctx.beginPath();
    ctx.moveTo(-span, top);
    ctx.lineTo(span, top);
    ctx.lineTo(span, edgeY + rise);
    ctx.lineTo(-span, edgeY - rise);
    ctx.closePath();
    ctx.clip();
    draw(ctx, atlas, glazed, 0, 0);
    ctx.restore();

    const fall = phase(progress, CARAMEL_FALL.start, CARAMEL_FALL.end);
    if (fall > 0) {
        ctx.save();
        ctx.translate(SERVE.x, bottom);
        // Stretch the painted rivulets below the sloped lip, keeping their rounded ends.
        const fixedEdge = 1 - fall;
        ctx.transform(1, CAKE_FACE_SLOPE * fixedEdge, 0, fall, 0, edgeY * fixedEdge);
        draw(ctx, atlas, `cake.caramel_drips.${stage}`, 0, 0);
        ctx.restore();
    }
    if (progress > CARAMEL_FALL.end) {
        ctx.save();
        ctx.globalAlpha *= phase(progress, CARAMEL_FALL.end, CARAMEL_FALL.settled);
        draw(ctx, atlas, glazed, SERVE.x, bottom);
        ctx.restore();
    }
}

function soupPortionPoint(x, y) {
    return {
        x: PLATE.x + SOUP_PORTION_OFFSET.x + (x - PLATE.x) * SOUP_PORTION_SCALE,
        y: PLATE.y + SOUP_PORTION_OFFSET.y + (y - PLATE.y) * SOUP_PORTION_SCALE,
    };
}

function drawOkroshka(ctx, atlas, portion, topping, opened, progress, source, recipe, amount = 1, toppingMotion, onTable) {
    const liquid = portion?.id.endsWith('.kefir') ? 'kefir' : 'kvass';
    const tags = portion?.tags ?? [];
    const overfilled = okroshkaState(tags) === 'overflow';
    const level = amount * (overfilled ? SOUP_OVERFLOW_LEVEL : 1);
    ctx.save();
    if (onTable) {
        const center = soupPortionPoint(PLATE.x, PLATE.y);
        ctx.translate(center.x, center.y);
        ctx.scale(SOUP_PORTION_SCALE, SOUP_PORTION_SCALE);
        ctx.translate(-PLATE.x, -PLATE.y);
    }
    drawOkroshkaBowl(ctx, atlas, SOUP.x, SOUP.bottom, liquid, okroshkaTexture(tags), portion ? Math.min(1, level) : 0);
    if (topping) draw(ctx, atlas, 'okroshka.sour_cream', SOUR_CREAM_CONTACT.x, SOUR_CREAM_CONTACT.y);
    ctx.restore();
}

function toastVariant(recipe) {
    if (recipe?.ingredients.includes('salmon')) return 'salmon';
    if (recipe?.ingredients.includes('cherry_tomato')) return 'cherry';
    if (recipe?.ingredients.includes('sesame_chili')) return 'sesame_chili';
    return 'golden';
}

function drawToastBase(ctx, atlas, tags, variant) {
    drawSpreadToast(ctx, atlas, tags);
    if (variant === 'salmon') drawTilted(ctx, atlas, thirteenFrame('toast.salmon_for_toast'),
        { x: SERVE.x, y: TOAST_BOTTOM }, 0, SALMON_PORTION_SCALE);
}

function drawIntactToast(ctx, atlas, tags, variant) {
    drawToastBase(ctx, atlas, tags, variant);
    const landing = toastEggLanding(variant, tags);
    drawPoachedWhite(ctx, atlas, toastEggFrame(variant, tags), landing.x, landing.y, HANDOFF_EGG_SCALE);
}

const CHERRY_SEATS = [[-18, -12], [-23, -7], [-10, -5], [16, -24], [24, -18], [20, -11]];
const CHERRY_TRAY = [[-9, -16], [-13, -11], [-4, -9], [3, -17], [11, -14], [8, -9]];
const CHERRY_FLIGHT = { start: .04, duration: .22, stagger: .045 };
const FLAKE_SEATS = [[-13, -16], [6, -13], [12, -9], [-8, -6], [4, -3],
    [15, -20], [-15, -3], [3, -19], [-4, -11], [20, -12], [15, -2], [-19, -10],
    [1, -8], [-7, -16], [10, -5], [-12, -9], [17, -15], [-3, -3]];

function drawCherryHalf(ctx, atlas, index, point, scale = 1) {
    drawTilted(ctx, atlas, thirteenFrame('toast.cherry_half.' + index % 3), point,
        ((index % 4) - 1.5) * .18, scale);
}

function drawCherryServing(ctx, atlas, home, progress, showSource) {
    if (showSource) {
        drawTilted(ctx, atlas, 'serve.plate.ivory', { x: home.x, y: home.y }, 0, .48);
    }
    for (const [index, [dx, dy]] of CHERRY_SEATS.entries()) {
        const [trayX, trayY] = CHERRY_TRAY[index];
        const from = { x: home.x + trayX, y: home.y + trayY };
        const to = { x: SERVE.x + dx, y: TOAST_BOTTOM + dy };
        const start = CHERRY_FLIGHT.start + index * CHERRY_FLIGHT.stagger;
        const move = phase(progress, start, start + CHERRY_FLIGHT.duration);
        const point = between(from, to, move);
        point.y -= 15 * Math.sin(Math.PI * move);
        if (move === 0) drawContactShadow(ctx, { x: from.x, y: from.y - 1 }, 4, 1.4);
        if (move === 1) drawContactShadow(ctx, { x: to.x, y: to.y + 2 }, 7, 2);
        drawCherryHalf(ctx, atlas, index, point, .70);
    }
}

const SPICE_CUP_SCALE = 1.75;
const SPICE_CUP_LIP = [-7 * SPICE_CUP_SCALE, -7 * SPICE_CUP_SCALE];

function spicePose(home, progress) {
    const travel = phase(progress, 0, .24);
    const pouring = phase(progress, .15, .41) * (1 - phase(progress, .70, .96));
    const retreat = phase(progress, .73, 1);
    const start = pointOnVessel(home.start ?? home, SPICE_CUP_LIP, 0);
    const lip = between(between(start, { x: SERVE.x + 4, y: TOAST_BOTTOM - 62 }, travel), home, retreat);
    return vesselAtLip(lip, SPICE_CUP_LIP, -1.02 * pouring);
}

function drawSpiceCup(ctx, atlas, position, angle, amount) {
    withVessel(ctx, { position, angle }, () => {
        ctx.scale(SPICE_CUP_SCALE, SPICE_CUP_SCALE);
        drawTilted(ctx, atlas, thirteenFrame('noodles.cheese_bowl_empty'), { x: 0, y: 0 }, 0, .67);
        if (amount <= 0) return;
        ctx.beginPath();
        ctx.ellipse(0, -10, 9.5, 4.1, 0, 0, 2 * Math.PI);
        ctx.clip();
        drawTilted(ctx, atlas, thirteenFrame('toast.spice_heap'),
            { x: -3 * (1 - amount), y: -9 }, 0, .62 * Math.sqrt(amount));
    });
}

function drawToastSpice(ctx, atlas, home, tags, progress, showSource) {
    const egg = toastEggLanding('sesame_chili', tags);
    const pose = spicePose(home, progress);
    if (showSource) {
        drawSpiceCup(ctx, atlas, progress === 1 ? home : pose.position, pose.angle, 1 - phase(progress, .24, .60));
    }
    for (const [index, [dx, dy]] of FLAKE_SEATS.entries()) {
        const start = .24 + index * .022;
        const fall = phase(progress, start, start + .20 + index % 2 * .04);
        if (!fall) continue;
        const seat = { x: egg.x + dx, y: egg.y + dy };
        const point = between(pose.lip, seat, fall);
        point.y = pose.lip.y + (seat.y - pose.lip.y) * fall ** 1.5;
        drawSpiceGrain(ctx, point, index);
    }
}

function drawSpiceGrain(ctx, { x, y }, index) {
    const sesame = index % 2 === 0;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((index % 5 - 2) * .32);
    if (sesame) {
        ctx.beginPath();
        ctx.ellipse(0, 0, 1.45, .68, 0, 0, 2 * Math.PI);
        ctx.strokeStyle = '#915830';
        ctx.lineWidth = .55;
        ctx.stroke();
        ctx.fillStyle = '#ffe3a3';
        ctx.fill();
    } else {
        ctx.fillStyle = '#a8331d';
        ctx.fillRect(-1.3, -.65, 2.6, 1.3);
        ctx.fillStyle = '#e66636';
        ctx.fillRect(-1, -.65, 1.1, .6);
    }
    ctx.restore();
}

function drawToastTopping(ctx, atlas, topping, tags, from, progress, showSource) {
    if (topping.id === 'thirteen_toast.cherry') drawCherryServing(ctx, atlas, from, progress, showSource);
    else drawToastSpice(ctx, atlas, from, tags, progress, showSource);
}

function drawToast(ctx, atlas, portion, topping, opened, progress = 1, source, recipe, amount, movement = 1, showSource) {
    const variant = toastVariant(recipe);
    if (variant === 'golden') drawTilted(ctx, atlas, 'serve.plate.ivory', PLAIN_TOAST_PLATE, 0, PLAIN_TOAST_PLATE.scale);
    else atlas.draw(ctx, 'serve.plate.ivory', SERVE.x, SERVE.bottom + 5);
    if (!portion) {
        if (showSource) drawPoachFork(ctx, atlas, null, 0);
        return;
    }
    const tags = portion.tags ?? [];
    const landing = toastEggLanding(variant, tags);
    const frame = toastEggFrame(variant, tags);
    const cut = opened ? phase(progress, .40, .79) : 0;
    if (cut && frame !== SPREAD_EGG_FRAME) {
        drawToastBase(ctx, atlas, tags, variant);
        const hard = tags.some(tag => /^avocado_toast_poach_(overdone|burnt|monolith)$/.test(tag));
        const pool = toastState(tags) === 'golden' ? `toast.yolk.${variant}` : 'toast.yolk.pool';
        drawCutPoach(ctx, atlas, frame, landing, cut, hard, pool);
    } else drawIntactToast(ctx, atlas, tags, variant);
    if (topping) drawToastTopping(ctx, atlas, topping, tags, source, movement, showSource);
    if (showSource) drawPoachFork(ctx, atlas, landing, opened ? progress : 0);
}

const TOAST_FORK_REST = { x: 25, y: 198, angle: -.60 };

function drawPoachFork(ctx, atlas, egg, progress) {
    const approach = phase(progress, .25, .40) * (1 - phase(progress, .73, .94));
    if (!egg || !approach) {
        drawTilted(ctx, atlas, thirteenFrame('toast.fork'), TOAST_FORK_REST, TOAST_FORK_REST.angle);
        return;
    }
    const press = Math.sin(Math.PI * phase(progress, .40, .73));
    const contact = { x: egg.x + 5, y: egg.y - 37 + 22 * press };
    const angle = -.33;
    const pose = vesselAtLip(contact, [-26, -1], angle);
    const point = between(TOAST_FORK_REST, pose.position, approach);
    point.y -= 12 * Math.sin(Math.PI * approach);
    drawTilted(ctx, atlas, thirteenFrame('toast.fork'), point, TOAST_FORK_REST.angle + (angle - TOAST_FORK_REST.angle) * approach);
}

const DRAW_FINAL = {
    okroshka: drawOkroshka, avocado_toast: drawToast,
};

const SOUP_POUR_TAIL = .94;
const SEASON_POUR = { start: .23, end: .82, lift: 18 };
const SEASON_LANDINGS = {
    chili_oil: { x: -15, y: -3 },
    cooking_cream: { x: -4, y: 6 },
    grated_parmesan: { x: 16, y: 2 },
};
const SEASON_LANDING_Y = SERVE.bottom - 34;
const NOODLE_POT_RIM = [20, -32];
const DRAIN = {
    receiver: { x: 120, y: 200 }, lip: { x: 104, y: 151 }, angle: .66,
    start: .23, end: .54, dropsEnd: .64, clearAt: .68, offscreenAt: .96,
    carryDistance: 116, carryRise: 16,
    lidHome: { x: 77, y: 216 }, lidRestAt: .83,
    water: { body: '#d3c8aa', light: '#fff2d6', edge: '#a1947c' },
};
const DRAIN_POT_SCALE = 1.57;
const DRAIN_POT_REST_X = 44;
const DRAIN_RECEIVER_SCALE = .85;
const DRAIN_POT_RIM = NOODLE_POT_RIM.map(value => value * DRAIN_POT_SCALE);
const DRAIN_LANDING_OFFSET_X = -6;
const DRAIN_RIPPLE_HZ = 3;
const POT_TO_BOWL = {
    lip: { x: SERVE.x - 15, y: SERVE.bottom - 42 }, angle: 1.02,
    start: .23, end: .69,
};

function drawNoodlePot(ctx, atlas, pose, frame, noodles, water, scale = 1) {
    withVessel(ctx, pose, () => {
        ctx.scale(scale, scale);
        if (pose.angle) ctx.imageSmoothingEnabled = true;
        atlas.draw(ctx, 'depth.station.pot', 0, 0);
        ctx.save();
        clipPot(ctx, 0, 0);
        if (water > 0) {
            ctx.save();
            ctx.beginPath();
            ctx.ellipse(0, -34, 19, 8, 0, 0, 2 * Math.PI);
            ctx.clip();
            ctx.translate(water < 1 ? 2 : 0, -26 + (1 - water) * 4);
            ctx.rotate(-pose.angle);
            ctx.scale(.50 + water * .31, .23 + water * .24);
            draw(ctx, atlas, 'pot.water', 0, 0);
            ctx.restore();
        }
        ctx.save();
        ctx.translate((1 - noodles) * 12, -25 + (1 - water) * 3);
        ctx.scale(.52, .52);
        drawNoodlePortion(ctx, atlas, frame, 0, 0, noodles, true);
        ctx.restore();
        ctx.restore();
        atlas.draw(ctx, 'depth.station.pot.front', 0, 0);
    });
}

function drawDrainLid(ctx, atlas, pose, progress) {
    const seating = phase(pose.angle, .025, .32);
    const removal = phase(progress, DRAIN.dropsEnd, DRAIN.lidRestAt);
    const attachment = seating * (1 - removal);
    const lidSeat = [-5 * DRAIN_POT_SCALE, -29 * DRAIN_POT_SCALE];
    const contact = pointOnVessel(pose.position, lidSeat, pose.angle);
    const point = between(DRAIN.lidHome, contact, attachment);
    point.y -= 9 * Math.sin(Math.PI * attachment);
    if (attachment < .05) drawContactShadow(ctx, DRAIN.lidHome, 20, 2);
    drawTilted(ctx, atlas, 'twelve.popcorn.lid', point, (pose.angle - .16) * attachment, .52 * DRAIN_POT_SCALE);
}

function drawStarchyWater(ctx, x, y, radiusX, radiusY, progress) {
    const { water } = DRAIN;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(radiusX, radiusY);
    ctx.beginPath();
    ctx.ellipse(0, 0, 1, 1, 0, 0, Math.PI * 2);
    ctx.clip();
    const depth = ctx.createLinearGradient?.(0, -1, 0, 1);
    depth?.addColorStop(0, water.edge);
    depth?.addColorStop(.13, '#b0a38b');
    depth?.addColorStop(.40, water.body);
    depth?.addColorStop(.66, '#e8dcc0');
    depth?.addColorStop(.89, '#d6c6a9');
    depth?.addColorStop(1, '#b3a083');
    ctx.fillStyle = depth ?? water.body;
    ctx.fillRect(-1, -1, 2, 2);

    // The cloudy interior stays below the thin reflection at the ceramic wall.
    const cloud = ctx.createRadialGradient?.(-.30, .30, .08, -.22, .25, .71);
    cloud?.addColorStop(0, '#f3e7cc');
    cloud?.addColorStop(.6, '#e6d9bb');
    cloud?.addColorStop(1, '#e6d9bb00');
    if (cloud) {
        ctx.fillStyle = cloud;
        ctx.fillRect(-1, -1, 2, 2);
    }
    ctx.fillStyle = '#baaa8c';
    ctx.beginPath();
    ctx.moveTo(-.99, .14);
    ctx.bezierCurveTo(-.84, .89, -.33, .97, .35, .91);
    ctx.bezierCurveTo(.72, .82, .93, .61, .99, .10);
    ctx.bezierCurveTo(.94, .72, .52, 1, 0, 1);
    ctx.bezierCurveTo(-.56, 1, -.95, .65, -.99, .14);
    ctx.fill();

    ctx.fillStyle = '#e7dcbe';
    ctx.beginPath();
    ctx.moveTo(-.91, -.39);
    ctx.bezierCurveTo(-.71, -.76, -.43, -.87, -.16, -.86);
    ctx.bezierCurveTo(-.39, -.78, -.67, -.64, -.91, -.39);
    ctx.moveTo(.48, -.70);
    ctx.quadraticCurveTo(.75, -.61, .89, -.35);
    ctx.quadraticCurveTo(.74, -.51, .48, -.70);
    ctx.fill();
    ctx.fillStyle = '#f6e8ca';
    ctx.beginPath();
    ctx.moveTo(-.72, .51);
    ctx.bezierCurveTo(-.47, .73, -.28, .71, -.08, .74);
    ctx.bezierCurveTo(-.29, .79, -.52, .78, -.72, .51);
    ctx.moveTo(.07, .74);
    ctx.quadraticCurveTo(.40, .73, .55, .61);
    ctx.quadraticCurveTo(.42, .78, .07, .74);
    ctx.fill();

    ctx.scale(1 / radiusX, 1 / radiusY);
    const agitation = 1 - phase(progress, DRAIN.dropsEnd, DRAIN.clearAt);
    ctx.globalAlpha *= agitation;
    const elapsed = (progress - DRAIN.start) * TRANSFER_SECONDS.noodles_drain;
    const age = elapsed * DRAIN_RIPPLE_HZ % 1;
    drawPourRipple(ctx, DRAIN_LANDING_OFFSET_X, 0, age, radiusX * .70, water);
    drawPourRipple(ctx, DRAIN_LANDING_OFFSET_X, 0, (age + .5) % 1, radiusX * .70, water);
    ctx.restore();
}

function drawDrainReceiver(ctx, atlas, amount, clearing, progress) {
    const { x, y } = DRAIN.receiver;
    const position = x + clearing * DRAIN.carryDistance;
    const bottom = y - Math.sin(Math.PI * clearing / 2) * DRAIN.carryRise;
    const surface = -20 - 7 * amount;
    ctx.save();
    ctx.translate(position, bottom);
    ctx.scale(DRAIN_RECEIVER_SCALE, DRAIN_RECEIVER_SCALE);
    draw(ctx, atlas, 'noodles.bowl', 0, 0);
    if (amount > 0) drawStarchyWater(ctx, 0, surface, 22 + 15 * amount, 8 + 6 * amount, progress);
    draw(ctx, atlas, 'noodles.bowl_front', 0, 0);
    ctx.restore();
    return bottom + surface * DRAIN_RECEIVER_SCALE;
}

function drawNoodleDrain(ctx, atlas, state, portion, controls, progress, release) {
    const placed = state.placements[0];
    const held = controls?.carry?.portion === portion.id;
    const home = PLATE_LAYOUTS[state.layout].homes[0];
    const drag = placed ? release?.start && release.point : held && controls.carry;
    const rest = { ...home, x: DRAIN_POT_REST_X };
    const holdPose = drag && heldVessel(rest, drag, DRAIN_POT_RIM, DRAIN.lip);
    const pose = placed ? pouringVessel(rest, DRAIN_POT_RIM, DRAIN.lip, DRAIN.angle, progress,
        { start: DRAIN.start, end: DRAIN.dropsEnd }, holdPose)
        : holdPose || { position: rest, angle: 0 };
    const drained = placed ? phase(progress, DRAIN.start, DRAIN.end) : 0;
    const clearing = placed ? phase(progress, DRAIN.clearAt, DRAIN.offscreenAt) : 0;
    const surface = drawDrainReceiver(ctx, atlas, drained, clearing, progress);
    drawThirteenTarget(ctx, state, controls);
    const frame = thirteenPortion(portion.id, portion.tags).slice('thirteen.'.length);
    drawNoodlePot(ctx, atlas, pose, frame, 1, 1 - .86 * drained, DRAIN_POT_SCALE);
    drawDrainLid(ctx, atlas, pose, placed ? progress : 0);
    if (placed && progress > DRAIN.start && progress < DRAIN.dropsEnd) {
        const { lip } = pose;
        const landing = DRAIN.receiver.x + DRAIN_LANDING_OFFSET_X * DRAIN_RECEIVER_SCALE;
        const remaining = 1 - phase(progress, DRAIN.end, DRAIN.dropsEnd);
        const strength = phase(progress, DRAIN.start, DRAIN.start + .05);
        drawDoseStream(ctx, { ...lip, arc: true }, surface, landing - lip.x,
            strength, progress, DRAIN.water, false, remaining);
        if (remaining > .65) drawPourImpact(ctx, landing, surface, strength, progress, DRAIN.water, 11);
    }
}

function drawNoodlePotTransfer(ctx, atlas, portion, home, progress, point) {
    const { lip, angle } = POT_TO_BOWL;
    const held = point && heldVessel(home, point, NOODLE_POT_RIM, lip);
    const pose = progress === null ? held || { position: home, angle: 0 }
        : pouringVessel(home, NOODLE_POT_RIM, lip, angle, progress, POT_TO_BOWL, held);
    const moved = progress === null ? 0 : phase(progress, POT_TO_BOWL.start, POT_TO_BOWL.end);
    const frame = thirteenPortion(portion.id, portion.tags).slice('thirteen.'.length);
    drawNoodlePot(ctx, atlas, pose, frame, 1 - moved, .14 * (1 - moved));
    if (moved <= 0 || moved >= 1) return;
    const landing = { x: SERVE.x - 9 + moved * 10, y: SERVE.bottom - 13 - moved * 9 };
    const strength = Math.min(1, moved * 8, (1 - moved) * 9);
    ctx.save();
    drawNoodleFall(ctx, atlas, pose.lip, landing, progress, strength, frame);
    ctx.restore();
}

function drawBoardPortion(ctx, atlas, portion, x, y) {
    atlas.draw(ctx, 'serve.bread_board', x, y + 5);
    drawPortion(ctx, atlas, portion, x, y - 3);
}

function drawRingRelease(ctx, atlas, portion, progress) {
    const stage = cakeState(portion.tags ?? []);
    if (progress <= 0.12) {
        draw(ctx, atlas, 'cake.baked.' + stage, SERVE.x, SERVE.bottom);
        return;
    }
    draw(ctx, atlas, 'cake.whole.' + stage, SERVE.x, SERVE.bottom);
    const lift = phase(progress, .12, .48);
    const slide = phase(progress, .48, .77);
    const lower = phase(progress, .77, 1);
    const x = SERVE.x + 51 * slide;
    const y = SERVE.bottom - 62 * lift + 89 * lower;
    if (lower > 0) drawContactShadow(ctx, { x: x + 3, y: SERVE.bottom + 27 }, 30, 2 + 3 * lower);
    draw(ctx, atlas, 'cake.ring', x, y);
}

const TOAST_BOTTOM = SERVE.bottom - 8;
const EGG_LANDING = { x: SERVE.x - 3, y: TOAST_BOTTOM - 21 };
const SALMON_EGG_LANDING = { ...EGG_LANDING, y: TOAST_BOTTOM - 23 };
const EGG_SEAT_AT = .52;
const TOAST_PREP_SCALE = .78;
const TOAST_SOURCE_BOARD = { width: 76, depth: 44, foot: 7 };
const SALMON_PORTION_SCALE = .68;
const SALMON_SAUCER_SCALE = .45;
const AVOCADO_SPOON_REST = { x: 25, y: 174, angle: 1.45 };

function drawTransferBoard(ctx, atlas) {
    atlas.draw(ctx, 'serve.bread_board', SERVE.x, SERVE.bottom + 5);
}

function drawToastSourceBoard(ctx, atlas, home) {
    const { width, depth, foot } = TOAST_SOURCE_BOARD;
    const bottom = home.y + foot;
    drawContactShadow(ctx, { x: home.x, y: bottom }, width * .44, 3.5);
    atlas.drawFrameBox(ctx, 'serve.bread_board', { x: home.x - width / 2, y: bottom - depth, w: width, h: depth });
}

function drawAvocadoPit(ctx, atlas, progress) {
    const board = AVOCADO_BOARD_FOOD;
    const pickup = { x: board.x - 12, y: board.y - 24 };
    const reach = phase(progress, 0, .30);
    const lift = phase(progress, .30, .82);
    const withdraw = phase(progress, .82, 1);
    draw(ctx, atlas, progress < .30 ? 'toast.halves' : 'toast.pitted', board.x, board.y);
    if (progress === 0) return;
    const discard = { x: board.x + 38, y: board.y - 13 };
    const point = between(between(AVOCADO_SPOON_REST, pickup, reach), discard, lift);
    point.y -= 12 * Math.sin(Math.PI * reach);
    point.y -= 24 * Math.sin(Math.PI * lift);
    if (withdraw < 1) {
        const angle = AVOCADO_SPOON_REST.angle + (-.66 - AVOCADO_SPOON_REST.angle) * reach;
        drawTilted(ctx, atlas, 'mix.spoon.level', { x: point.x, y: point.y + 2 - 12 * withdraw }, angle);
    }
    if (progress >= .30) draw(ctx, atlas, 'toast.avocado_pit', point.x, point.y);
}

const AVOCADO_SCOOPS = [
    { side: 'left', start: .16, end: .45, offset: { x: -11, y: -9 }, seat: { x: -11, y: -12 } },
    { side: 'right', start: .51, end: .83, offset: { x: 10, y: -3 }, seat: { x: 11, y: -11 } },
];

function drawAvocadoScoop(ctx, atlas, progress, placed) {
    const source = AVOCADO_BOARD_FOOD;
    const bowl = { x: SERVE.x + 46, y: SERVE.bottom + 15 };
    const [first, second] = AVOCADO_SCOOPS;
    if (!placed || progress < first.start) draw(ctx, atlas, 'toast.pitted', source.x, source.y);
    else draw(ctx, atlas, 'toast.avocado_skins', source.x, source.y);
    draw(ctx, atlas, 'toast.avocado_bowl', bowl.x, bowl.y);
    if (progress < first.start) {
        const reach = phase(progress, 0, first.start);
        const pickup = { x: source.x + first.offset.x, y: source.y + first.offset.y };
        const point = between(AVOCADO_SPOON_REST, pickup, reach);
        point.y -= 12 * Math.sin(Math.PI * reach);
        const angle = AVOCADO_SPOON_REST.angle + (-.88 - AVOCADO_SPOON_REST.angle) * reach;
        drawTilted(ctx, atlas, 'mix.spoon.level', point, angle);
        return;
    }
    if (progress >= first.end && progress < second.start) {
        const seat = { x: bowl.x + first.seat.x, y: bowl.y + first.seat.y };
        const pickup = { x: source.x + second.offset.x, y: source.y + second.offset.y };
        const travel = phase(progress, first.end, second.start);
        const point = between(seat, pickup, travel);
        drawTilted(ctx, atlas, 'mix.spoon.level', { x: point.x, y: point.y - 4 - 9 * Math.sin(Math.PI * travel) }, -.88);
    }
    for (const { side, start, end, offset, seat } of AVOCADO_SCOOPS) {
        const slide = phase(progress, start, end);
        const from = { x: source.x + offset.x, y: source.y + offset.y };
        const goal = { x: bowl.x + seat.x, y: bowl.y + seat.y };
        const point = between(from, goal, slide);
        point.y -= 25 * Math.sin(Math.PI * slide);
        if (progress >= start && progress < end) {
            drawTilted(ctx, atlas, 'mix.spoon.level', { x: point.x, y: point.y + 1 }, -.88, 1.1);
        }
        ctx.save();
        ctx.translate(point.x, point.y);
        ctx.scale(.9, .9);
        draw(ctx, atlas, `toast.avocado_flesh_${side}`, 0, 0);
        ctx.restore();
    }
    draw(ctx, atlas, 'toast.avocado_bowl_front', bowl.x, bowl.y);
}

function drawToastSpread(ctx, atlas, portions, complete, progress) {
    const tags = portions.flatMap(portion => portion.tags ?? []);
    const bread = thirteenPortion(portions[0].id, tags).slice('thirteen.'.length);
    const avocado = toastAvocadoFrame(tags).slice('thirteen.'.length);
    const pass = Math.min(2, Math.floor(progress * 3));
    const scoop = phase(progress * 3 - pass, .06, .23);
    const spreadPass = phase(progress * 3 - pass, .46, .84);
    const coverage = complete ? (pass + spreadPass) / 3 : 0;
    ctx.save();
    ctx.translate(SERVE.x, TOAST_BOTTOM);
    ctx.scale(TOAST_PREP_SCALE, TOAST_PREP_SCALE);
    ctx.translate(-SERVE.x, -TOAST_BOTTOM);
    draw(ctx, atlas, bread, SERVE.x, TOAST_BOTTOM);
    if (coverage >= 1) draw(ctx, atlas, avocado, SERVE.x, TOAST_BOTTOM);
    else if (coverage > 0) {
        ctx.save();
        ctx.beginPath();
        const edge = SERVE.x - 39 + 89 * coverage;
        ctx.moveTo(SERVE.x - 42, TOAST_BOTTOM - 63);
        ctx.lineTo(edge - 10, TOAST_BOTTOM - 63);
        ctx.bezierCurveTo(edge + 6, TOAST_BOTTOM - 48, edge - 5, TOAST_BOTTOM - 36, edge + 2, TOAST_BOTTOM - 25);
        ctx.quadraticCurveTo(edge - 3, TOAST_BOTTOM - 13, edge - 20, TOAST_BOTTOM);
        ctx.lineTo(SERVE.x - 42, TOAST_BOTTOM);
        ctx.closePath();
        ctx.clip();
        draw(ctx, atlas, avocado, SERVE.x, TOAST_BOTTOM);
        ctx.restore();
    }
    ctx.restore();
    if (!complete) return;
    const home = PLATE_LAYOUTS.avocado_toast_spread.homes[1];
    const mashed = thirteenPortion(portions[1].id, tags).slice('thirteen.'.length);
    draw(ctx, atlas, 'toast.avocado_bowl', home.x, home.y);
    const left = 1 - (pass + scoop) / 3;
    drawSettledMass(ctx, atlas, mashed + '_mass', home.x + (1 - left) * 4, home.y - (1 - left) * 6, left);
    const travel = phase(progress * 3 - pass, .23, .46);
    const withdraw = phase(progress * 3 - pass, .84, 1);
    const contact = { x: SERVE.x - 26 + 51 * coverage, y: TOAST_BOTTOM - 21 - 6 * coverage };
    const pickup = { x: home.x + 1, y: home.y - 13 };
    const point = between(between(pickup, contact, travel), pickup, withdraw);
    point.y -= 10 * Math.sin(Math.PI * travel) + 10 * Math.sin(Math.PI * withdraw);
    const spoonful = scoop * (1 - spreadPass);
    drawAvocadoSpoon(ctx, atlas, mashed, point, spoonful);
    draw(ctx, atlas, 'toast.avocado_bowl_front', home.x, home.y);
}

function drawAvocadoSpoon(ctx, atlas, mashed, point, spoonful) {
    drawTilted(ctx, atlas, 'mix.spoon.level', point, -.48, 1.18);
    if (spoonful > 0) {
        ctx.save();
        ctx.translate(point.x + 2, point.y - 1);
        ctx.rotate(-.48);
        ctx.scale(.28 * Math.sqrt(spoonful), .23 * Math.sqrt(spoonful));
        draw(ctx, atlas, mashed + '_mass', 0, 5);
        ctx.restore();
    }
}

function drawSpreadToast(ctx, atlas, tags, point = { x: SERVE.x, y: TOAST_BOTTOM }) {
    const bread = thirteenPortion('thirteen_toast.toasted', tags);
    const avocado = toastAvocadoFrame(tags);
    drawTilted(ctx, atlas, bread, point, 0, TOAST_PREP_SCALE);
    drawTilted(ctx, atlas, avocado, point, 0, TOAST_PREP_SCALE);
}

const FIRM_YOLK_TEXTURE = { x: 35, y: 22, w: 4, h: 9 };

function drawFirmYolk(ctx, atlas, x, y, cut) {
    const radiusX = cut * 3;
    const radiusY = 8.5;
    ctx.save();
    ctx.translate(x + 1.5, y - 15);
    ctx.rotate(.51);
    ctx.beginPath();
    ctx.ellipse(0, 0, radiusX, radiusY, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = '#d89832';
    ctx.fillRect(-radiusX, -radiusY, radiusX * 2, radiusY * 2);
    // The yolk texture expands with the cut and stays inside its edge.
    const { w, h } = FIRM_YOLK_TEXTURE;
    ctx.scale(radiusX * 2 / w, radiusY * 2 / h);
    atlas.drawRegion(ctx, thirteenFrame('toast.final.hard'), FIRM_YOLK_TEXTURE, -w / 2, -h / 2);
    ctx.restore();
}

function drawCutPoach(ctx, atlas, frame, { x, y }, cut, hard, pool) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(HANDOFF_EGG_SCALE, HANDOFF_EGG_SCALE);
    atlas.draw(ctx, frame, 0, 0);
    if (hard) {
        drawFirmYolk(ctx, atlas, 0, 0, cut);
        ctx.restore();
        return;
    }

    ctx.beginPath();
    const flow = phase(cut, 0, .77);
    ctx.rect(-30, -31, 60, 53 * flow);
    ctx.clip();
    draw(ctx, atlas, pool, 0, 0);
    ctx.restore();
}

function toastEggFrame(variant, tags) {
    const spread = tags.includes('avocado_toast_poach_pale') || tags.includes('avocado_toast_vortex_lumpy');
    if (spread) return SPREAD_EGG_FRAME;
    if (variant === 'salmon') return thirteenFrame('toast.egg_for_salmon');
    return thirteenFrame('toast.egg.' + (variant === 'cherry' ? 'golden' : variant));
}

function toastEggLanding(variant, tags) {
    return variant === 'salmon' && toastState(tags) === 'golden' ? SALMON_EGG_LANDING : EGG_LANDING;
}

function drawToastPlacement(ctx, atlas, layout, portions, placed, movement, release, recipe) {
    if (!placed) return;
    if (placed === 1 && movement < 1 && release?.index === 0) {
        const from = release.point ?? PLATE_LAYOUTS[layout].homes[0];
        const point = between(from, { x: SERVE.x, y: TOAST_BOTTOM }, movement);
        point.y -= 8 * Math.sin(Math.PI * movement);
        drawSpreadToast(ctx, atlas, portions[0].tags ?? [], point);
        return;
    }
    const variant = toastVariant(recipe);
    const salmon = variant === 'salmon';
    const fishPlaced = salmon && placed >= 2;
    const eggIndex = salmon ? 2 : 1;
    const eggPlaced = placed > eggIndex;
    const completeTags = portions.slice(0, placed).flatMap(portion => portion.tags ?? []);
    if (fishPlaced && !eggPlaced && movement < 0.72) {
        drawSpreadToast(ctx, atlas, completeTags);
        const from = release?.point ?? PLATE_LAYOUTS[layout].homes[1];
        const move = movement / 0.72;
        const x = from.x + (SERVE.x - from.x) * move;
        const y = from.y + (TOAST_BOTTOM - from.y) * move - 9 * Math.sin(Math.PI * move);
        drawTilted(ctx, atlas, thirteenFrame('toast.salmon_for_toast'), { x, y }, 0, SALMON_PORTION_SCALE);
        return;
    }
    const finalEgg = toastEggLanding(variant, completeTags);
    const landing = finalEgg;
    drawToastBase(ctx, atlas, completeTags, fishPlaced ? variant : 'golden');
    if (!eggPlaced) return;
    const from = release?.point ?? PLATE_LAYOUTS[layout].homes[eggIndex];
    const move = phase(movement, 0, EGG_SEAT_AT);
    const point = between({ x: from.x, y: from.y - 3 }, landing, move);
    point.y -= 17 * Math.sin(Math.PI * move);
    const withdrawal = phase(movement, EGG_SEAT_AT, .78);
    const frame = toastEggFrame(variant, completeTags);
    if (withdrawal < 1) {
        drawTilted(ctx, atlas, thirteenFrame('toast.slotted_spoon'),
            { x: point.x + 11 + 25 * withdrawal, y: point.y + 3 - 10 * withdrawal }, 0, .74);
    }
    drawPoachedWhite(ctx, atlas, frame, point.x, point.y, HANDOFF_EGG_SCALE);
}

function drawCrumbPress(ctx, atlas, progress, placed) {
    const rest = { x: 146, y: 163, angle: 1.42 };
    const enter = placed ? phase(progress, CRUMB_SPOON_START, .61) : 0;
    const flattened = placed ? phase(progress, .61, .88) : 0;
    const withdrawal = placed ? phase(progress, .88, 1) : 0;
    if (!placed) {
        draw(ctx, atlas, 'cake.pan', SERVE.x, SERVE.bottom);
        drawTilted(ctx, atlas, 'mix.spoon.stir', rest, rest.angle);
        return;
    }
    const deposited = phase(progress, CRUMB_POUR.start, CRUMB_POUR.end);
    if (flattened >= 1) draw(ctx, atlas, 'cake.crust', SERVE.x, SERVE.bottom);
    else draw(ctx, atlas, 'cake.pan', SERVE.x, SERVE.bottom);
    if (deposited > 0 && flattened < 1) {
        const spread = Math.cbrt(deposited);
        const width = 43 * spread + 23 * flattened;
        const height = 22 * spread * (1 - .63 * flattened);
        const floor = SERVE.bottom - 20;
        ctx.save();
        ctx.globalAlpha *= 1 - phase(flattened, .72, 1);
        atlas.drawFrameBox(ctx, thirteenFrame('cake.crumb_heap'), {
            x: SERVE.x - width / 2, y: floor - height, w: width, h: height,
        });
        ctx.restore();
        if (flattened > .72) {
            ctx.save();
            ctx.globalAlpha *= phase(flattened, .72, 1);
            draw(ctx, atlas, 'cake.crust', SERVE.x, SERVE.bottom);
            ctx.restore();
        }
    }
    const working = { x: SERVE.x - 17 + 27 * flattened, y: SERVE.bottom - 28 };
    const point = between(between(rest, working, enter), rest, withdrawal);
    point.y -= 16 * (Math.sin(Math.PI * enter) + Math.sin(Math.PI * withdrawal));
    const reach = enter * (1 - withdrawal);
    drawTilted(ctx, atlas, 'mix.spoon.stir', point, rest.angle + (-.38 - rest.angle) * reach);
}

function drawCakeFilling(ctx, atlas, amount) {
    if (amount >= 1) {
        draw(ctx, atlas, 'cake.batter', SERVE.x, SERVE.bottom);
        return;
    }
    draw(ctx, atlas, 'cake.crust', SERVE.x, SERVE.bottom);
    if (amount <= 0) return;
    const spread = Math.sqrt(amount);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(SERVE.x, SERVE.bottom - 31 + 5 * (1 - amount),
        39 * spread, 23 * spread, 0, 0, Math.PI * 2);
    ctx.clip();
    draw(ctx, atlas, 'cake.batter', SERVE.x, SERVE.bottom);
    ctx.restore();
}

function drawIntermediate(ctx, atlas, state, portions, step, progress, movement, release, recipe) {
    const layout = PLATE_LAYOUTS[state.layout];
    const placed = state.placements.filter(Boolean).length;
    const complete = placed === portions.length;
    if (state.layout === 'cheesecake_press') {
        drawCrumbPress(ctx, atlas, progress, placed);
        return;
    }
    if (state.layout === 'cheesecake_fill') {
        drawTransferBoard(ctx, atlas);
        if (!placed) return;
        const filling = complete ? phase(progress, BOWL_POUR.start, BOWL_POUR.end) : 0;
        drawCakeFilling(ctx, atlas, filling);
        return;
    }
    if (state.layout === 'cheesecake_cool' || state.layout === 'cheesecake_release') {
        drawTransferBoard(ctx, atlas);
        if (!placed) return;
        if (state.layout === 'cheesecake_release') drawRingRelease(ctx, atlas, portions[0], progress);
        else drawPortion(ctx, atlas, portions[0], SERVE.x, SERVE.bottom);
        return;
    }
    if (state.layout === 'avocado_toast_spread' || state.layout.startsWith('avocado_toast_place')) {
        drawTransferBoard(ctx, atlas);
        if (!placed) drawToastSourceBoard(ctx, atlas, layout.homes[0]);
        if (state.layout === 'avocado_toast_spread' && placed) drawToastSpread(ctx, atlas, portions, complete, progress);
        if (state.layout.startsWith('avocado_toast_place')) {
            const eggHome = layout.homes.at(-1);
            drawContactShadow(ctx, { x: eggHome.x, y: eggHome.y + 7 }, 24, 4);
            drawTilted(ctx, atlas, 'serve.plate.ivory', { x: eggHome.x, y: eggHome.y + 3 }, 0, .64);
            if (state.layout === 'avocado_toast_place_salmon') {
                const fishHome = layout.homes[1];
                drawContactShadow(ctx, { x: fishHome.x, y: fishHome.y + 3 }, 23, 3.5);
                drawTilted(ctx, atlas, 'serve.plate.ivory', fishHome, 0, SALMON_SAUCER_SCALE);
            }
            drawToastPlacement(ctx, atlas, state.layout, portions, placed, movement, release, recipe);
        }
        return;
    }
    if (state.layout === 'avocado_toast_pit' || state.layout === 'avocado_toast_scoop') {
        atlas.draw(ctx, AVOCADO_BOARD.frame, AVOCADO_BOARD.x, AVOCADO_BOARD.y);
        if (state.layout === 'avocado_toast_scoop') drawAvocadoScoop(ctx, atlas, placed ? progress : 0, placed);
        else if (placed) drawAvocadoPit(ctx, atlas, progress);
        else drawTilted(ctx, atlas, 'mix.spoon.level', AVOCADO_SPOON_REST, AVOCADO_SPOON_REST.angle);
        return;
    }
    if (state.layout === 'noodles_season') {
        draw(ctx, atlas, 'noodles.bowl', SERVE.x, SERVE.bottom);
        if (placed) {
            const tags = portions[0]?.tags ?? [];
            const raw = thirteenPortion(portions[0].id, tags).slice('thirteen.'.length);
            const unmixed = noodlesBeforeMix(tags);
            const filling = placed === 1 ? phase(movement, POT_TO_BOWL.start, POT_TO_BOWL.end) : 1;
            if (filling < 1) drawNoodlePortion(ctx, atlas, raw, SERVE.x, SERVE.bottom - 13, filling, false);
            else if (placed === 1) draw(ctx, atlas, raw, SERVE.x, SERVE.bottom - 13);
            else draw(ctx, atlas, unmixed, SERVE.x, SERVE.bottom - 13);
            for (const [index, portion] of portions.slice(1, placed).entries()) {
                const id = portion.id;
                drawSeasoningSpread(ctx, id, noodleSeasoningLanding(id, unmixed), index + 2 === placed ? movement : 1);
            }
        }
        draw(ctx, atlas, 'noodles.bowl_front', SERVE.x, SERVE.bottom);
        return;
    }
    const tags = portions.slice(0, placed).flatMap(portion => portion?.tags ?? []);
    if (state.layout === 'okroshka_assemble') {
        const inBowl = Math.max(0, placed - 1);
        const addition = placed ? phase(movement, SOUP_TRANSFER.tipAt, SOUP_TRANSFER.landAt) : 0;
        drawOkroshkaCuts(ctx, atlas, SOUP_ASSEMBLY.x, SOUP_ASSEMBLY.bottom, inBowl, okroshkaTexture(tags), addition);
        return;
    }
    if (complete) {
        drawBoardPortion(ctx, atlas, { id: step.output, tags }, SERVE.x, SERVE.bottom);
        return;
    }
    atlas.draw(ctx, layout.frame, SERVE.x, SERVE.bottom);
    for (const portion of portions.slice(0, placed)) drawPortion(ctx, atlas, portion, SERVE.x, SERVE.bottom - 9);
}

const BOWL_POUR = { start: 0.19, end: 0.70 };
const SOUP_DRAIN_TILT = .22;
const SOUP_TRANSFER_LIP = { x: SOUP.x - 3, y: SOUP.bottom - 88 };
const SOUP_LIFT_SCALE = .82;
const SOUP_LIP_CLEARANCE = 56;
const TOPPING_POUR = { start: 0.18, end: 0.65 };
const CARAMEL_POUR = { taperAt: .57, releaseAt: .64, end: .91 };
const CRUMB_POUR = { start: 0.14, end: 0.49 };
export const CRUMB_SPOON_START = .54;
const VESSEL_LIPS = {
    soup: OKROSHKA_LIP, filling: [-32, -40], crumbs: [32, -34], sauce: [-12, -20],
};

function vesselAtLip(lip, rim, angle) {
    const offset = pointOnVessel({ x: 0, y: 0 }, rim, angle);
    return { position: { x: lip.x - offset.x, y: lip.y - offset.y }, lip, angle };
}

function heldVessel(home, point, rim, target) {
    const approach = phase(home.y - point.y, 0, Math.max(12, home.y - PLATE.y));
    return vesselAtLip(between(pointOnVessel(home, rim, 0), target, approach), rim, 0);
}

function pouringVessel(home, rim, target, tilt, progress, timing, held) {
    const approach = phase(progress, 0, timing.start);
    const retreat = phase(progress, timing.end, 1);
    const start = held ?? { lip: pointOnVessel(home, rim, 0), angle: 0 };
    const upright = pointOnVessel(home, rim, 0);
    const lip = between(between(start.lip, target, approach), upright, retreat);
    const angle = (start.angle + (tilt - start.angle) * approach) * (1 - retreat);
    return vesselAtLip(lip, rim, angle);
}

function withVessel(ctx, { position, angle }, paint) {
    ctx.save();
    ctx.translate(position.x, position.y);
    ctx.rotate(angle);
    paint();
    ctx.restore();
}

function drawNoodleFall(ctx, atlas, lip, target, progress, amount, portion) {
    const soft = /^noodles\.(soft|mush|mush_split)$/.test(portion);
    if (soft) {
        const mass = portion + '.portion.';
        for (const [index, length] of [.33, .63, .99].entries()) {
            const fall = length * Math.min(1, amount * 3);
            const point = between(lip, target, fall);
            point.x += Math.sin(progress * 12 + index * 2.1) * 5 * fall;
            const size = (.68 - index * .12) * Math.sqrt(amount);
            drawTilted(ctx, atlas, thirteenFrame(mass + (index === 0 ? 2 : 1)),
                point, .83 - index * .38, size);
        }
        return;
    }
    const tip = between(lip, target, Math.min(1, amount * 2.45));
    const swaying = Math.sin(progress * 19) * 2.2 * amount;
    const length = Math.hypot(tip.x - lip.x + swaying, tip.y - lip.y);
    const tilt = Math.atan2(lip.x - tip.x - swaying, tip.y - lip.y);
    const stage = portion.split('.')[1];
    const coated = ['firm', 'golden', 'split'].includes(stage);
    const width = coated ? 13 + amount * 10 : 17 + amount * 12;
    const frame = thirteenFrame(coated ? `noodles.fall.${stage}` : 'noodles.fall.strands');
    ctx.translate(lip.x, lip.y);
    ctx.rotate(tilt);
    if (!coated) ctx.globalAlpha *= Math.min(1, amount * 5);
    atlas.drawFrameBox(ctx, frame, { x: -width / 2, y: -4, w: width, h: length + 7 });
}


const NOODLE_SOURCE_RIM = [39, -43];
const NOODLE_SERVE_POUR = { start: .21, end: .66 };
const NOODLE_POUR_LIP = { x: SERVE.x - 8, y: SERVE.bottom - 59 };
const NOODLE_POUR_TILT = .86;
const NOODLE_LIP_CLEARANCE_PX = 75;
const NOODLE_EMPTY_BOWL_REST = { x: 51, y: 228 };

function drawNoodleServingBowl(ctx, atlas, portion, home, progress, point, viewTop) {
    const rim = scaledPoint(NOODLE_SOURCE_RIM, NOODLE_SOURCE_SCALE);
    // На низком экране миска льёт ниже, чтобы не уйти за верхний край.
    const lip = { x: NOODLE_POUR_LIP.x, y: Math.max(NOODLE_POUR_LIP.y, viewTop + NOODLE_LIP_CLEARANCE_PX) };
    const held = point && heldVessel(home, point, rim, lip);
    const pose = progress === null ? held || { position: home, angle: 0 }
        : pouringVessel(home, rim, lip, NOODLE_POUR_TILT, progress, NOODLE_SERVE_POUR, held);
    const amount = progress === null ? 0 : phase(progress, NOODLE_SERVE_POUR.start, NOODLE_SERVE_POUR.end);
    const retreat = progress === null ? 0 : phase(progress, NOODLE_SERVE_POUR.end, 1);
    pose.position = between(pose.position, NOODLE_EMPTY_BOWL_REST, retreat ** 2);
    const bounds = atlas.frameBounds?.(thirteenFrame('noodles.bowl'));
    if (bounds) {
        const { x, y, w, h } = bounds;
        const corners = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]];
        const edges = corners.map(corner => pointOnVessel(pose.position, scaledPoint(corner, NOODLE_SOURCE_SCALE), pose.angle).x);
        const shift = Math.max(0, -Math.min(...edges)) - Math.max(0, Math.max(...edges) - W);
        pose.position.x += shift;
        if (pose.lip) pose.lip.x += shift;
    }
    const frame = thirteenPortion(portion.id, portion.tags).slice('thirteen.'.length);
    withVessel(ctx, pose, () => {
        ctx.scale(NOODLE_SOURCE_SCALE, NOODLE_SOURCE_SCALE);
        drawNoodleBowl(ctx, atlas, 0, 0, frame, 1 - amount, true);
    });
    if (amount <= 0 || amount >= 1) return;
    const landing = { x: SERVE.x - 11 + amount * 7, y: SERVE.bottom - 19 - amount * 6 };
    const strength = Math.min(1, amount * 9, (1 - amount) * 9);
    ctx.save();
    drawNoodleFall(ctx, atlas, pose.lip, landing, progress, strength, frame);
    ctx.restore();
}

function drawBowlTransfer(ctx, atlas, portion, home, progress, point, viewTop) {
    const rim = VESSEL_LIPS.soup;
    const outlet = soupPortionPoint(SOUP_TRANSFER_LIP.x, SOUP_TRANSFER_LIP.y);
    const lip = { x: outlet.x, y: Math.max(outlet.y, viewTop + SOUP_LIP_CLEARANCE) };
    const tilt = .47;
    const tags = portion.tags ?? [];
    const liquid = portion.id.endsWith('.kvass') ? 'kvass' : 'kefir';
    const stage = okroshkaTexture(tags);
    const overfilled = okroshkaState(tags) === 'overflow';
    const fullLevel = overfilled ? SOUP_OVERFLOW_LEVEL : 1;
    const held = point && heldVessel(home, point, rim, lip);
    const amount = progress === null ? 0 : phase(progress, BOWL_POUR.start, BOWL_POUR.end);
    const timing = { start: BOWL_POUR.start, end: SOUP_POUR_TAIL };
    const pose = progress === null ? held ?? { position: home, angle: 0 }
        : pouringVessel(home, rim, lip, tilt + amount * SOUP_DRAIN_TILT, progress, timing, held);
    const moved = pose.position.x !== home.x || pose.position.y !== home.y;
    if (overfilled && (moved || amount > 0)) drawOkroshkaPuddle(ctx, atlas, home.x, home.y, liquid);
    ctx.save();
    if (pose.angle) {
        const scale = 1 - (1 - SOUP_LIFT_SCALE) * phase(pose.angle, 0, tilt);
        ctx.translate(pose.lip.x, pose.lip.y);
        ctx.scale(scale, scale);
        ctx.translate(-pose.lip.x, -pose.lip.y);
    }
    drawOkroshkaBowl(ctx, atlas, pose.position.x, pose.position.y, liquid, stage, (1 - amount) * fullLevel,
        { angle: pose.angle, overflow: overfilled, spillOnTable: !moved && amount === 0 });
    ctx.restore();
    if (progress === null || progress <= BOWL_POUR.start || progress >= SOUP_POUR_TAIL) return;
    const remaining = 1 - phase(progress, BOWL_POUR.end, SOUP_POUR_TAIL);
    const strength = Math.min(1, amount * 8);
    const level = Math.min(1, amount * fullLevel);
    const landing = soupPortionPoint(SOUP.x + 5, okroshkaSurface(SOUP.bottom, level));
    const colors = LIQUID_COLORS[liquid];
    const bend = landing.x - pose.lip.x;
    const tailBend = landing.x - lip.x;
    const mouth = { ...pose.lip, bend, arc: true, widthScale: 1.65, ripple: 1.1, looseFlow: true,
        released: { ...lip, bend: tailBend, arc: true } };
    const taper = 1 - .86 * phase(progress, .56, BOWL_POUR.end);
    ctx.save();
    ctx.globalAlpha *= strength;
    drawReleasingStream(ctx, mouth, landing.y, strength * taper, progress * 2, colors, remaining);
    if (amount > .08) drawPourImpact(ctx, landing.x, landing.y, strength, progress, colors, 9);
    ctx.restore();
    if (amount >= 1) return;
    const vegetable = stage === 'raw' ? 0 : stage === 'coarse' ? 3 : 2;
    drawOkroshkaFallingCuts(ctx, atlas, vegetable, pose.lip, landing, amount, stage, 4);
    drawOkroshkaFallingCuts(ctx, atlas, 4, pose.lip, landing, amount, stage, 4);
}

const CAKE_VESSELS = {
    crumbs: { rim: VESSEL_LIPS.crumbs, lip: { x: SERVE.x - 10, y: SERVE.bottom - 69 },
        surface: SERVE.bottom - 26, clearance: 60, angle: 0.91, colors: CRUMB_COLORS, timing: CRUMB_POUR },
    filling: { rim: VESSEL_LIPS.filling, lip: { x: SERVE.x + 11, y: SERVE.bottom - 74 },
        surface: SERVE.bottom - 32, clearance: 64, angle: -0.91, colors: CREAM_COLORS, timing: BOWL_POUR },
};
const CAKE_WELL = { x: 0, y: -35, radiusX: 34.5, radiusY: 19 };
const CRUMB_TRAIL = [[-3, 5], [-8, 3], [-11, -1], [-13, 8], [-16, 5], [-19, -3],
    [-21, 4], [-24, -2], [-26, -5], [-26, 6], [-29, 0], [-32, -4], [-37, 2]];
const TIPPED_CRUMBS = [
    { frame: 'cake.tipped_crumbs.full', before: .32, width: 58, height: 31, fromLip: 21 },
    { frame: 'cake.tipped_crumbs.half', before: .69, width: 47, height: 23, fromLip: 16 },
    { frame: 'cake.tipped_crumbs.rest', before: 1, width: 34, height: 12, fromLip: 10 },
];
const TIPPED_CREAM = { frame: 'cake.tipped_cream', width: 55, height: 27, fromLip: 18 };
const TIPPED_MASS_FOOT_PX = 5;
const CREAM_LIP_OVERLAP = { inside: 7, rise: 6 };

function drawCreamFlow(ctx, lip, landing, sourceWidth, tailWidth) {
    if (sourceWidth <= 0) return;
    const curve = between(lip, landing, .45);
    const inside = lip.x + Math.min(CREAM_LIP_OVERLAP.inside, 3 + sourceWidth * .65);
    const crest = lip.y - Math.min(CREAM_LIP_OVERLAP.rise, 2 + sourceWidth * .65);
    ctx.fillStyle = CREAM_COLORS.edge;
    ctx.beginPath();
    ctx.moveTo(inside - sourceWidth * .45, crest);
    ctx.quadraticCurveTo(lip.x - sourceWidth * .58, crest + 2, lip.x - sourceWidth * .66, lip.y + 2);
    ctx.bezierCurveTo(lip.x - sourceWidth * .70, curve.y, curve.x - tailWidth, curve.y,
        landing.x - tailWidth, landing.y);
    ctx.quadraticCurveTo(landing.x, landing.y + tailWidth * .62, landing.x + tailWidth, landing.y);
    ctx.bezierCurveTo(curve.x + tailWidth * .62, curve.y, lip.x + sourceWidth * .76, curve.y,
        lip.x + sourceWidth * .69, lip.y + 2);
    ctx.quadraticCurveTo(lip.x + sourceWidth * .74, crest + 1, inside + sourceWidth * .48, crest);
    ctx.quadraticCurveTo(inside, crest - sourceWidth * .64, inside - sourceWidth * .45, crest);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(inside - sourceWidth * .27, crest);
    ctx.quadraticCurveTo(lip.x - sourceWidth * .4, crest + 2, lip.x - sourceWidth * .5, lip.y + 2);
    ctx.bezierCurveTo(lip.x - sourceWidth * .45, curve.y, curve.x - tailWidth * .56, curve.y,
        landing.x - tailWidth * .62, landing.y);
    ctx.quadraticCurveTo(landing.x, landing.y + tailWidth * .42, landing.x + tailWidth * .75, landing.y);
    ctx.bezierCurveTo(curve.x + tailWidth * .36, curve.y, lip.x + sourceWidth * .52, curve.y,
        lip.x + sourceWidth * .43, lip.y + 2);
    ctx.quadraticCurveTo(lip.x + sourceWidth * .48, crest + 1, inside + sourceWidth * .31, crest);
    ctx.quadraticCurveTo(inside, crest - sourceWidth * .38, inside - sourceWidth * .27, crest);
    ctx.fillStyle = CREAM_COLORS.body;
    ctx.fill();
}

function drawTippedCakeMass(ctx, atlas, rim, angle, amount, filling) {
    const lip = pointOnVessel({ x: 0, y: 0 }, rim, angle);
    const art = filling ? TIPPED_CREAM : TIPPED_CRUMBS.find(stage => amount < stage.before);
    const remaining = 1 - amount;
    const width = filling ? art.width * remaining ** .35 : art.width;
    const height = filling ? art.height * remaining ** .67 : art.height;
    const x = lip.x + (filling ? art.fromLip - (art.width - width) * .28 : -art.fromLip);
    const bottom = lip.y + TIPPED_MASS_FOOT_PX;
    ctx.save();
    ctx.rotate(-angle);
    atlas.drawFrameBox(ctx, thirteenFrame(art.frame), { x: x - width / 2, y: bottom - height, w: width, h: height });
    ctx.restore();
}

function drawCakeVesselMass(ctx, atlas, kind, rim, amount, sliding, angle, lumpy) {
    const filling = kind === 'filling';
    const [rimX, rimY] = rim;
    const side = Math.sign(rimX);
    const remaining = 1 - amount;
    ctx.save();
    if (sliding || amount) {
        const { x, y, radiusX, radiusY } = CAKE_WELL;
        const wellY = y - Number(filling) * 4;
        ctx.beginPath();
        ctx.ellipse(x, wellY, radiusX - .5, radiusY, 0, 0, Math.PI * 2);
        ctx.clip();
        if (!filling) {
            ctx.save();
            ctx.globalAlpha *= (.25 + .75 * sliding) * Math.min(.78, amount * 2 + .12);
            for (const [index, [dx, dy]] of CRUMB_TRAIL.entries()) {
                ctx.fillStyle = index % 3 ? CRUMB_COLORS.body : CRUMB_COLORS.edge;
                ctx.fillRect(rimX + dx, rimY + dy, index % 3 ? .8 : 1.25, .75);
            }
            ctx.restore();
        }
    }
    const tipped = sliding > (filling ? .45 : .35);
    if (remaining > 0 && tipped) {
        drawTippedCakeMass(ctx, atlas, rim, angle, amount, filling);
    } else if (remaining > 0) {
        const width = 1 - sliding * (.05 + .86 * amount);
        const depth = 1 - sliding * ((filling ? .21 : .08) + .66 * amount);
        const x = sliding * (rimX + side * (2 - 33 * width));
        const y = sliding * (rimY + 25 * depth + (filling ? 2 : 1));
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(width, depth);
        // Остаток крема переходит в тонкий след вдоль сливной стенки.
        if (filling) ctx.globalAlpha *= 1 - phase(amount, .42, .92);
        draw(ctx, atlas, `cake.${kind}_mass`, 0, 0);
        if (lumpy) {
            ctx.globalAlpha *= .45;
            draw(ctx, atlas, `cake.mix_mass.${kind}`, 0, 0);
        }
        ctx.restore();
    }
    ctx.restore();
}

function drawCakeFillingStream(ctx, pose, amount, surface) {
    if (amount <= 0 || amount >= 1) return;
    const coating = Math.sqrt(1 - amount);
    const width = 8 * Math.min(1, amount * 12) * coating;
    const landing = { x: SERVE.x, y: surface };
    drawCreamFlow(ctx, pose.lip, landing, width, width * .54);
}

function drawCakeSource(ctx, atlas, kind, home, progress, point, viewTop, portion) {
    const { rim, lip: target, surface, clearance, angle, colors, timing } = CAKE_VESSELS[kind];
    const lip = { x: target.x, y: Math.max(target.y, viewTop + clearance) };
    const held = point && heldVessel(home, point, rim, lip);
    const retreat = kind === 'crumbs' && progress > timing.end
        ? timing.end + phase(progress, timing.end, .60) * (1 - timing.end) : progress;
    const pose = progress === null ? held ?? { position: home, angle: 0 }
        : pouringVessel(home, rim, lip, angle, retreat, timing, held);
    const amount = progress === null ? 0 : phase(progress, timing.start, timing.end);
    const lumpy = portion.outcome === 'lumpy' || portion.tags?.includes('lumpy');
    const sliding = phase(Math.abs(pose.angle), 0, Math.abs(angle));
    withVessel(ctx, pose, () => {
        draw(ctx, atlas, `cake.${kind}_bowl`, 0, 0);
        drawCakeVesselMass(ctx, atlas, kind, rim, amount, sliding, pose.angle, lumpy);
        draw(ctx, atlas, `cake.${kind}_rim`, 0, 0);
    });
    if (kind === 'filling') {
        drawCakeFillingStream(ctx, pose, amount, surface);
        return;
    }
    if (amount <= 0 || amount >= 1) return;
    const strength = Math.min(1, amount * 10, (1 - amount) * 9);
    const from = { ...pose.lip, arc: true };
    const pileTop = surface + 4 - 15 * Math.cbrt(amount);
    drawDoseStream(ctx, from, pileTop, SERVE.x - from.x, strength, progress * 2, colors, true, 1);
}

function seasoningReturnLip(lip, upright, retreat, rimClearance, returnX) {
    const aboveRim = { x: returnX, y: lip.y - rimClearance };
    const besideRim = { x: aboveRim.x, y: upright.y - 34 };
    if (retreat < .5) {
        const crossing = phase(retreat, 0, .5);
        const point = between(lip, aboveRim, crossing);
        point.y -= 9 * Math.sin(crossing * Math.PI);
        return point;
    }
    if (retreat < .74) return between(aboveRim, besideRim, phase(retreat, .5, .74));
    const landing = phase(retreat, .74, 1);
    return {
        x: between(besideRim, upright, landing).x,
        y: between(besideRim, upright, landing ** 1.65).y,
    };
}

const SEASON_RETURN_CLEARANCE = { cooking_cream: 17, grated_parmesan: 24 };
const CREAM_POUR_OFFSET_PX = 12;
const CREAM_RETURN_X = 148;

function drawPourTransfer(ctx, atlas, id, source, home, point, progress) {
    const rim = scaledPoint(source.lip, source.scale);
    const offset = id === 'cooking_cream' ? CREAM_POUR_OFFSET_PX : -22;
    const lip = { x: SERVE.x + offset, y: SERVE.bottom - 51 };
    const held = point && heldVessel(home, point, rim, lip);
    if (progress === null) {
        const pose = held ?? { position: home, angle: 0 };
        drawTilted(ctx, atlas, thirteenFrame(source.frame), pose.position, pose.angle, source.scale);
        return;
    }
    const approach = phase(progress, 0, SEASON_POUR.start);
    const retreat = phase(progress, SEASON_POUR.end, 1);
    const lift = SEASON_POUR.lift * (Math.sin(Math.PI * approach) + Math.sin(Math.PI * retreat));
    const pouring = pouringVessel(home, rim, lip, source.angle, progress, SEASON_POUR, held);
    const rimClearance = SEASON_RETURN_CLEARANCE[id];
    const retreatPose = rimClearance && retreat > 0;
    const upright = pointOnVessel(home, rim, 0);
    const returnX = id === 'grated_parmesan' ? upright.x : CREAM_RETURN_X;
    const returnLip = retreatPose ? seasoningReturnLip(lip, upright, retreat, rimClearance, returnX) : pouring.lip;
    const pose = vesselAtLip({ ...returnLip, y: returnLip.y - (retreatPose ? 0 : lift) }, rim, pouring.angle);
    const emptied = source.empty ? phase(progress, .49, .81) : 0;
    if (emptied) drawTilted(ctx, atlas, thirteenFrame(source.empty), pose.position, pose.angle, source.scale);
    if (emptied < 1) {
        ctx.save();
        ctx.globalAlpha *= 1 - emptied;
        drawTilted(ctx, atlas, thirteenFrame(source.frame), pose.position, pose.angle, source.scale);
        ctx.restore();
    }
    if (progress <= SEASON_POUR.start || progress >= SEASON_POUR.end) return;
    drawSeasoningFall(ctx, id, pose.lip, noodleSeasoningLanding(id, ''), progress);
}

function drawSoupTransfer(ctx, atlas, portion, index, home, progress, point) {
    const bowl = 'thirteen.noodles.cheese_bowl_empty';
    if (!point || progress >= 1) {
        drawContactShadow(ctx, { x: home.x, y: home.y + 3 }, 17);
        atlas.draw(ctx, bowl, home.x, home.y + 3);
        return;
    }
    const { tipAt, landAt, bowlLeft, bowlLift } = SOUP_TRANSFER;
    const approach = Math.min(1, progress / tipAt);
    const returnHome = Math.max(0, (progress - landAt) / (1 - landAt));
    const lip = { x: SOUP_ASSEMBLY.x - bowlLeft, y: SOUP_ASSEMBLY.bottom - bowlLift };
    const position = {
        x: (point.x + (lip.x - point.x) * approach) * (1 - returnHome) + home.x * returnHome,
        y: (point.y + (lip.y - point.y) * approach) * (1 - returnHome) + (home.y + 3) * returnHome,
    };
    const tilt = 0.9 * approach * (1 - returnHome);
    drawTilted(ctx, atlas, bowl, position, tilt);
    if (progress >= landAt) return;
    const fall = Math.max(0, (progress - tipAt) / (landAt - tipAt));
    const mouth = pointOnVessel(position, [9, -8], tilt);
    if (!fall) {
        ctx.save();
        ctx.translate(mouth.x - 6, mouth.y);
        ctx.scale(.57, .57);
        if (index === 5) draw(ctx, atlas, 'okroshka.cut_dill', 0, 0);
        else if (index === 6) draw(ctx, atlas, 'okroshka.onion_pile', 0, 0);
        else drawPortion(ctx, atlas, portion, 0, 0);
        ctx.restore();
        return;
    }
    drawOkroshkaFallingCuts(ctx, atlas, index, mouth, { x: SOUP_ASSEMBLY.x, y: SOUP_ASSEMBLY.bottom - 34 },
        fall, okroshkaTexture(portion.tags ?? []));
}

const BERRY_LANDINGS = { golden: [7, -65], cracked: [16, -60], burnt: [16, -60], runny: [16, -60] };

function cakeSauceLanding(topping, stage, rise) {
    const [x, y] = topping.id === 'cheesecake_berry' ? BERRY_LANDINGS[stage] : [7, -61];
    return { x: SERVE.x + x, y: SERVE.bottom + y - rise };
}

function drawJarMeniscus(ctx, colors, level, width, depth) {
    ctx.beginPath();
    ctx.ellipse(0, level, width, depth, 0, Math.PI, 2 * Math.PI);
    ctx.quadraticCurveTo(0, level + depth * 1.65, -width, level);
    const sheen = ctx.createLinearGradient?.(0, level - depth, 0, level + depth);
    sheen?.addColorStop(0, colors.edge);
    sheen?.addColorStop(.52, colors.body);
    sheen?.addColorStop(1, colors.edge);
    ctx.fillStyle = sheen ?? colors.body;
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-width * .20, level - depth * .36, width * .33, .45, -.03, 0, 2 * Math.PI);
    ctx.fillStyle = colors.light;
    ctx.fill();
}

function drawSauceCoating(ctx, colors, [lipX, lipY], level, width, active) {
    const thickness = active * 2.5;
    const wall = -width + 1;
    ctx.fillStyle = colors.body;
    ctx.beginPath();
    ctx.moveTo(lipX + .4, lipY + .2);
    ctx.quadraticCurveTo(lipX + thickness, level - 2, wall, level);
    ctx.quadraticCurveTo(wall + thickness * 1.4, level + .3, wall + thickness, level - 2);
    ctx.quadraticCurveTo(lipX + thickness * 1.5, lipY + 2, lipX + .4, lipY + .2);
    ctx.fill();
}

function drawSauceJar(ctx, atlas, id, amount, colors, rim) {
    const full = 'raw.' + id;
    const { fullY, emptyY, radiusX, footRadiusX, radiusY } = SAUCE_JAR;
    const level = fullY + (emptyY - fullY) * amount;
    const width = radiusX + (footRadiusX - radiusX) * amount;
    const depth = radiusY * (1 - .5 * amount);
    draw(ctx, atlas, `cake.${id}_glass`, 0, 0);
    if (amount === 0) {
        draw(ctx, atlas, full, 0, 0);
        return;
    }
    if (amount >= 1) return;

    ctx.save();
    ctx.globalAlpha *= 1 - phase(amount, .87, 1);
    drawSauceCoating(ctx, colors, rim, level, width, 1 - phase(amount, .78, 1));
    ctx.beginPath();
    ctx.moveTo(-width, level);
    ctx.ellipse(0, level, width, depth, 0, Math.PI, 2 * Math.PI);
    ctx.bezierCurveTo(width - .4, level + 4, footRadiusX + 1, emptyY - 1, footRadiusX, emptyY);
    ctx.quadraticCurveTo(0, emptyY + 3, -footRadiusX, emptyY);
    ctx.bezierCurveTo(-footRadiusX - 1, emptyY - 1, -width + .4, level + 4, -width, level);
    ctx.clip();
    draw(ctx, atlas, full, 0, 0);
    ctx.globalAlpha *= phase(amount, 0, .14);
    drawJarMeniscus(ctx, colors, level, width, depth);
    ctx.restore();
}

function drawCakeSauce(ctx, atlas, topping, home, progress, point, stage) {
    const landing = cakeSauceLanding(topping, stage, CHEESECAKE_SERVING_RISE_PX);
    const scale = topping.id === 'salted_caramel' ? CARAMEL_JAR_SCALE : 1;
    const caramel = topping.id === 'salted_caramel';
    const mouthOffset = caramel ? [-13, -18] : VESSEL_LIPS.sauce;
    const rim = scaledPoint(mouthOffset, scale);
    const lip = { x: landing.x + 8, y: landing.y - 25 };
    const tilt = -1.02;
    const held = point && heldVessel(home, point, rim, lip);
    let pose = progress === null ? held ?? { position: home, angle: 0 }
        : pouringVessel(home, rim, lip, tilt, progress,
            caramel ? { ...TOPPING_POUR, end: CARAMEL_POUR.end } : TOPPING_POUR, held);
    if (!caramel && progress > TOPPING_POUR.end) {
        const retreat = phase(progress, TOPPING_POUR.end, 1);
        const upright = pointOnVessel(home, rim, 0);
        const point = { x: lip.x + (upright.x - lip.x) * phase(retreat, 0, 0.68),
            y: lip.y + (upright.y - lip.y) * phase(retreat, 0.34, 1) };
        pose = vesselAtLip(point, rim, tilt * (1 - retreat));
    }
    const amount = progress === null ? 0 : phase(progress, TOPPING_POUR.start, TOPPING_POUR.end);
    const colors = SAUCE_COLORS[topping.id];
    withVessel(ctx, pose, () => {
        ctx.scale(scale, scale);
        if (scale !== 1) ctx.imageSmoothingEnabled = true;
        drawSauceJar(ctx, atlas, topping.id, amount, colors, mouthOffset);
    });
    if (amount <= 0 || (!caramel && amount >= 1) || progress >= CARAMEL_POUR.end) return;
    const surface = landing.y;
    const mouth = { ...pose.lip, exitDepth: 14 };
    const bend = landing.x - mouth.x;
    if (caramel) {
        const remaining = 1 - phase(progress, CARAMEL_POUR.releaseAt, CARAMEL_POUR.end);
        const taper = 1 - .78 * phase(progress, CARAMEL_POUR.taperAt, CARAMEL_POUR.releaseAt);
        const strength = Math.min(taper, amount * 10);
        drawReleasingStream(ctx, { ...mouth, bend, released: { ...mouth, bend } },
            surface, strength, progress, colors, remaining);
    } else {
        const strength = Math.min(1, amount * 10, (1 - amount) * 9);
        drawLiquidStream(ctx, mouth, surface, bend, strength, progress, colors);
    }
}

const SOUR_CREAM_CONTACT = { x: SOUP.x - 12, y: SOUP.bottom - 42 };

function drawContactShadow(ctx, point, radiusX, radiusY = 3) {
    const shadow = ctx.createRadialGradient(point.x, point.y, 0, point.x, point.y, radiusX);
    shadow.addColorStop(0, '#4d302985');
    shadow.addColorStop(1, '#4d302900');
    ctx.save();
    ctx.translate(point.x, point.y);
    ctx.scale(1, radiusY / radiusX);
    ctx.translate(-point.x, -point.y);
    ctx.fillStyle = shadow;
    ctx.fillRect(point.x - radiusX, point.y - radiusX, radiusX * 2, radiusX * 2);
    ctx.restore();
}

export function drawCakeSliceContact(ctx, x, bottom, scale = 1) {
    ctx.save();
    ctx.translate(x, bottom);
    ctx.scale(scale, scale);
    ctx.translate(0, -9);
    ctx.rotate(CAKE_FACE_SLOPE);
    drawContactShadow(ctx, { x: 0, y: 0 }, 43, 3.8);
    drawContactShadow(ctx, { x: 23, y: 0 }, 20, 2.4);
    ctx.restore();
}

function sourceSupportWidth(layout) {
    if (layout.startsWith('thirteen_toast_')) return TOAST_SERVING_WIDTH_PX;
    return 0;
}

function drawCakeSaucer(ctx, atlas, home) {
    const { width, height, footInset } = CAKE_SAUCER;
    const foot = home.y + footInset;
    drawServingShadow(ctx, atlas, home.x, foot, width * .76);
    atlas.drawFrameBox(ctx, 'serve.plate', { x: home.x - width / 2, y: foot - height, w: width, h: height });
}

function drawServingSource(ctx, atlas, layout, portion, index, position, home, held, recipe, viewTop, stage) {
    const resting = position.x === home.x && position.y === home.y;
    if (index === 0 && layout.startsWith('thirteen_toast_')) {
        ctx.save();
        ctx.translate(position.x - SERVE.x, position.y - TOAST_BOTTOM);
        drawIntactToast(ctx, atlas, portion.tags ?? [], toastVariant(recipe));
        ctx.restore();
        return;
    }
    if (layout === 'thirteen_toast_topped' && index === 1) {
        if (portion.id === 'thirteen_toast.cherry') drawCherryServing(ctx, atlas, position, 0, true);
        else drawSpiceCup(ctx, atlas, position, 0, 1);
        return;
    }
    const drag = held ? position : null;
    if (layout === 'thirteen_cake_topped' && index === 1) {
        drawCakeSauce(ctx, atlas, portion, home, null, drag, stage);
        return;
    }
    if (layout === 'cheesecake_press' || layout === 'cheesecake_fill' && index === 1) {
        drawCakeSource(ctx, atlas, layout === 'cheesecake_press' ? 'crumbs' : 'filling', home, null, drag, viewTop, portion);
        return;
    }
    if (index === 0 && layout === 'noodles_season') {
        drawNoodlePotTransfer(ctx, atlas, portion, home, null, drag);
        return;
    }
    if (index === 0 && layout === 'thirteen_noodles_serve') {
        drawNoodleServingBowl(ctx, atlas, portion, home, null, drag, viewTop);
        return;
    }
    if (index === 0 && layout.startsWith('thirteen_okroshka_')) {
        drawBowlTransfer(ctx, atlas, portion, home, null, drag, viewTop);
        return;
    }
    if (layout === 'avocado_toast_spread' && index === 1) {
        const mashed = thirteenPortion(portion.id, portion.tags).slice('thirteen.'.length);
        draw(ctx, atlas, mashed, home.x, home.y);
        drawAvocadoSpoon(ctx, atlas, mashed, { x: position.x, y: position.y - 13 }, held ? 1 : 0);
        return;
    }
    const season = layout === 'noodles_season' && SEASON_SOURCES[portion.id];
    if (season) {
        drawPourTransfer(ctx, atlas, portion.id, season, home, drag, null);
    } else if (layout === 'avocado_toast_pit') {
        const point = held ? position : AVOCADO_BOARD_FOOD;
        drawPortion(ctx, atlas, portion, point.x, point.y);
    } else if (layout.startsWith('avocado_toast_place') && index === 0) {
        if (resting) drawContactShadow(ctx, { x: position.x, y: position.y - 2 }, 23, 3.5);
        drawSpreadToast(ctx, atlas, portion.tags ?? [], position);
    } else if (layout.startsWith('avocado_toast_place') && portion.id === 'salmon') {
        drawTilted(ctx, atlas, thirteenFrame('toast.salmon_for_toast'), position, 0, SALMON_PORTION_SCALE);
    } else if (layout.startsWith('avocado_toast_place') && portion.id === 'thirteen_toast.poached') {
        const frame = toastEggFrame(toastVariant(recipe), portion.tags ?? []);
        drawPoachSpoon(ctx, atlas, frame, position.x, position.y);
    } else if (layout === 'avocado_toast_spread' && index === 0) {
        if (resting) drawContactShadow(ctx, { x: position.x, y: position.y - 2 }, 23, 3.5);
        drawTilted(ctx, atlas, thirteenPortion(portion.id, portion.tags), position, 0, TOAST_PREP_SCALE);
    } else {
        if (layout === 'okroshka_assemble') {
            if (!held) drawContactShadow(ctx, { x: position.x, y: position.y + 3 }, 17);
            draw(ctx, atlas, 'noodles.cheese_bowl_empty', position.x, position.y + 3);
            if (index === 5) {
                drawTilted(ctx, atlas, thirteenFrame('okroshka.cut_dill'), { x: position.x, y: position.y - 4 }, 0, .59);
                return;
            }
            if (index === 6) {
                drawTilted(ctx, atlas, thirteenFrame('okroshka.onion_pile'),
                    { x: position.x, y: position.y - 7 }, 0, .59);
                return;
            }
        }
        let scale = 1;
        if (layout.startsWith('thirteen_cake_') && index === 0) {
            scale = CAKE_SLICE_SOURCE_SCALE;
            position = { ...position, y: position.y - CAKE_SAUCER_FOOD_RISE_PX };
            if (resting) drawCakeSliceContact(ctx, position.x, position.y, scale);
        }
        if (layout === 'okroshka_assemble') scale = .57;
        ctx.save();
        ctx.translate(position.x, position.y);
        ctx.scale(scale, scale);
        drawPortion(ctx, atlas, portion, 0, 0, recipe);
        ctx.restore();
    }
}

export function drawThirteenTarget(ctx, state, controls) {
    const { layout, phase, placements, portions } = state;
    if (phase !== 'plating' || !controls || !('targetPortion' in controls)) return;
    const { showTarget, zones } = PLATE_LAYOUTS[layout];
    const index = portions.findIndex((portion, slot) => portion === controls.targetPortion && acceptsPortion(state, slot));
    const active = index < 0 && showTarget ? placements.indexOf(null) : index;
    if (!acceptsPortion(state, active)) return;
    const filled = active > 0;
    let surface = filled ? FILLED_TARGETS[layout] : OPEN_TARGETS[layout];
    if (filled && layout === 'thirteen_cake_topped') surface = { x: 98, y: SERVE.bottom - CHEESECAKE_SERVING_RISE_PX - 55, radiusX: 15, radiusY: 7 };
    if (filled && layout === 'thirteen_toast_topped' && portions[active] === 'thirteen_toast.cherry') {
        surface = { x: 130, y: 164, radiusX: 12, radiusY: 7 };
    }
    const zone = { ...zones[active], ...surface };
    const soup = layout.startsWith('thirteen_okroshka_');
    const { x, y } = soup ? soupPortionPoint(zone.x, zone.y) : zone;
    const scale = soup ? SOUP_PORTION_SCALE : 1;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(x, y, zone.radiusX * scale, zone.radiusY * scale, 0, 0, 2 * Math.PI);
    if (showTarget) {
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#38271A70';
        ctx.stroke();
        ctx.lineWidth = 1;
    }
    ctx.strokeStyle = PAL.cream;
    ctx.stroke();
    ctx.restore();
}

export function drawThirteenPlate(ctx, atlas, state, portions, recipe, controls, progress = 1, motion) {
    if (!isThirteen(recipe)) return false;
    const step = recipe.steps.find(step => step.params?.layout === state.layout);
    if (!step) return false;
    if (step.id === 'noodles_drain') {
        drawNoodleDrain(ctx, atlas, state, portions[0], controls, progress, motion?.release);
        return true;
    }
    const { layout } = state;
    const { homes } = PLATE_LAYOUTS[layout];
    const placing = state.placements.findLastIndex(Boolean);
    const release = motion?.release;
    const viewTop = motion?.viewTop ?? 0;
    const duration = thirteenTransferSeconds(layout);
    const releaseProgress = release && duration ? Math.min(1, (motion.time - release.at) / duration) : 1;
    const movement = state.phase === 'done' ? progress : releaseProgress;
    const soupSource = layout.startsWith('thirteen_okroshka_') && state.placements[0];
    const soupReturn = placing === 0 && release?.index === 0 ? movement : 1;
    const emptySoupBowl = controls && soupSource && soupReturn >= SOUP_POUR_TAIL;
    if (emptySoupBowl) {
        const drag = release?.index === 0 && release.start ? release.point : null;
        drawBowlTransfer(ctx, atlas, portions[0], homes[0], soupReturn, drag, viewTop);
    }
    const supportWidth = controls && sourceSupportWidth(layout);
    if (supportWidth && state.placements[0]) drawServingSupport(ctx, atlas, layout, homes[0], supportWidth)();
    if (controls && layout.startsWith('thirteen_cake_')) drawCakeSaucer(ctx, atlas, homes[0]);
    if (step.zone === 'serve') {
        const [main, topping] = portions.map((portion, index) => state.placements[index] && portion);
        const opened = state.phase === 'done' ? progress > 0.25 : state.phase === undefined;
        let source = release?.index === 1 ? release.point : homes[1];
        if (recipe.id === 'avocado_toast') {
            source = homes[1];
            if (topping?.id === 'thirteen_toast.cherry' && release?.index === 1 && release.start) source = release.point;
            if (topping?.id === 'sesame_chili' && release?.index === 1 && release.start) {
                source = { ...source, start: release.point };
            }
        }
        const soup = recipe.id === 'okroshka';
        const servingNoodles = recipe.id === 'spicy_cream_noodles';
        const movingBowl = (soup || servingNoodles) && controls && placing === 0 && release?.index === 0 && !release.garnish;
        const transfer = movingBowl ? movement : 1;
        if (servingNoodles) {
            const amount = phase(transfer, NOODLE_SERVE_POUR.start, NOODLE_SERVE_POUR.end);
            if (controls && main && transfer === 1 && state.phase !== 'decorating') {
                drawNoodleServingBowl(ctx, atlas, main, homes[0], 1, null, viewTop);
            }
            drawNoodles(ctx, atlas, main, state.toppings, amount, motion);
            if (state.toppings && state.phase === 'decorating' && transfer >= NOODLE_SERVE_POUR.end) {
                drawNoodleSurfaceGuide(ctx, state.toppings);
                drawNoodleTray(ctx, atlas, state.toppings, controls?.carry, recipe.noodleHints, transfer);
            }
        } else {
            const amount = phase(transfer, BOWL_POUR.start, BOWL_POUR.end);
            const toppingReleased = controls && placing === 1 && release?.index === 1;
            let toppingMotion = toppingReleased ? movement : 1;
            if (toppingReleased && recipe.id === 'avocado_toast') {
                toppingMotion = topping?.id === 'thirteen_toast.cherry' ? releaseProgress : state.phase === 'done' ? 1 : movement;
            }
            if (recipe.id === 'cheesecake') drawCheesecake(ctx, atlas, main, topping, Boolean(controls), toppingMotion);
            else DRAW_FINAL[recipe.id](ctx, atlas, main, topping, opened, progress, source, recipe, amount, toppingMotion, Boolean(controls));
        }
    } else drawIntermediate(ctx, atlas, state, portions, step, progress,
        layout === 'okroshka_assemble' && !release?.point ? 1 : movement, release, recipe);
    if (!controls) return true;
    drawThirteenTarget(ctx, state, controls);
    const { carry } = controls;
    const stage = cakeState(portions[0]?.tags ?? []);
    for (const [index, portion] of portions.entries()) {
        if (!portion) continue;
        if (layout === 'thirteen_okroshka_topped' && index === 1) continue;
        const home = homes[index];
        if (index === 0 && supportWidth && !state.placements[index]) drawServingSupport(ctx, atlas, layout, home, supportWidth)();
        if (state.placements[index]) {
            const drag = release?.index === index && release.start ? release.point : null;
            if (layout === 'cheesecake_press' || layout === 'cheesecake_fill' && index === 1) {
                drawCakeSource(ctx, atlas, layout === 'cheesecake_press' ? 'crumbs' : 'filling', home, movement, drag, viewTop, portion);
            }
            if (index === 0 && layout === 'noodles_season') {
                drawNoodlePotTransfer(ctx, atlas, portion, home, placing === 0 ? movement : 1, drag);
            }
            if (index === 0 && layout === 'thirteen_noodles_serve' && placing === 0 && !release?.garnish && movement < 1) {
                drawNoodleServingBowl(ctx, atlas, portion, home, movement, drag, viewTop);
            }
            if (index === 0 && soupSource && !emptySoupBowl) {
                drawBowlTransfer(ctx, atlas, portion, home, soupReturn, drag, viewTop);
            }
            if (layout === 'okroshka_assemble') {
                const moving = index === placing && release?.point;
                drawSoupTransfer(ctx, atlas, portion, index, home, moving ? movement : 1, moving);
            }
            if (layout === 'noodles_season' && SEASON_SOURCES[portion.id]) {
                const source = SEASON_SOURCES[portion.id];
                const moving = index === placing ? movement : 1;
                drawPourTransfer(ctx, atlas, portion.id, source, home, drag, moving);
            }
            if (layout === 'thirteen_cake_topped' && index === 1) {
                drawCakeSauce(ctx, atlas, portion, home, progress, drag, stage);
            }
            continue;
        }
        const held = carry?.portion === portion.id;
        if (layout === 'avocado_toast_scoop') continue;
        drawServingSource(ctx, atlas, layout, portion, index, held ? carry : home, home, held, recipe, viewTop, stage);
    }
    return true;
}
