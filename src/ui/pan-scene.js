import { fryingAtlas, hasSearedSide, panEdgeSmoking } from './pan-crust.js?v=0.13.2';
import { drawWok } from './wok.js?v=0.13.2';
import { BALANCE } from '../core/balance.js?v=0.13.2';
import { panBatterThickness, pancakeBubbles, panHasSparks, panSideResult, panWarning } from '../core/verbs/turn.js?v=0.13.2';
import { DISH_OUTCOMES } from '../data/dish-outcomes.js?v=0.13.2';
import { meatballPanFrame } from '../data/party-eleven-art.js?v=0.13.2';
import { drawGarnishes, friedEggToppedFrame } from './portions.js?v=0.13.2';
import { drawBreadOnPan, PAN_BREAD_SCALE } from './dish-art.js?v=0.13.2';
import { depthFrame } from './atlas.js?v=0.13.2';
import { snapToScenePixel } from './scene-canvas.js?v=0.13.2';
import { drawPourImpact, drawReleasingStream, vesselLevelFrame } from './pour-effects.js?v=0.13.2';

export const PAN = {
    x: 90, y: 168, hitWidth: 100, hitHeight: 48,
    panX: 102, panY: 188, flameY: 193, foodY: 176,
    holdLiftPx: 9, slideX: 34, slideY: 24,
};

const GRILL = { bottom: 190, skewerY: 145, hitWidth: 124, smokeRise: 16 };
const ZIRVAK = { bottomInset: 6, stirDistance: 2 };
const PANCAKE_DEPTH = { thin: 0.84, regular: 1, thick: 1.1 };
const PANCAKE_CONTACT_PX = 4;
export const PANCAKE_WIDTH_PX = 58;
const PAN_RIM = {
    flat: [[-44, -21], [-41, -14], [-33, -9], [-23, -6.5], [-12, -6], [1, -7], [11, -11], [17, -17], [20, -23]],
    tilt: [[-44, -22], [-41, -15], [-34, -10], [-23, -7], [-12, -6.5], [0, -7.5], [10, -11], [16, -18], [20, -24]],
};
const FOLLOW_RATE = 24;
const FLIGHT_HEIGHT_PX = 46;
const FLIGHT_TRAVEL_PX = 18;
const FLIGHT_PIVOT_PX = 11;
const LAND_AT = 0.73;
const SQUASH_FRACTION = 0.45;
const SQUASH_HEIGHT = 0.24;
const SQUASH_WIDTH = 0.06;
const BOUNCE_HEIGHT_PX = 4;
const PAN_KICK_FRACTION = 0.38;
const PAN_KICK_PX = 12;
const EDGE_SCALE = 0.23;
const BLINI_CONTACT_PX = 3;
const BLINI_FLIP_HEIGHT_PX = 14;
const BLINI_FLIP_TRAVEL_PX = 5;
const BITE_HEIGHT_PX = 61;
const BITE_TRAVEL_PX = 32;
const TOP_RAW_FRACTION = 0.2;
const SYRNIKI_FLIP_CENTER = { start: 0.3, end: 0.7 };
const MEAT_FLIP = { start: 0.22, middle: 0.5, end: 0.78, tilt: 0.16 };
const MEATBALL_PAN = { scale: 0.56, inset: 0, offsetX: -4, flightPx: 7 };
const SPRAT_COUNTER_FOOT = 191;
const TOAST_PAN = { scaleX: 0.77, scaleY: 0.52, inset: 7, flightPx: 15 };
const WORLD_PAN_FOOD = {
    taco_shells: { inset: 5, shadow: 19, edgeHeight: EDGE_SCALE },
    steak: { inset: 5, shadow: 19, edgeHeight: 0.62 },
    tacos: { inset: 5, shadow: 15 },
    steak_vegetables: { inset: 5, shadow: 17 },
};
const PAN_ROLL_TRAVEL_PX = 4;
const STEAK_CONTACT_EDGE = { start: 0.40, end: 0.60, scaleY: 0.67 };
const SERVING_PAN = { scale: 1.10, bottom: 12 };
const STEAK_SERVING_PAN_SCALE = .75;
const PAN_BREAD_LIFT_PX = 10;
const PAN_SEATING_DROP_PX = { plain_toast: 6, sandwich: 6, cutlet: 5 };
const POCKETS_ON_PAN = { scale: 0.81, offsetX: -13, offsetY: -13, flightTravelPx: 5 };
const EMBERS = [[-21, 20], [7, 28], [23, 18], [-5, 35]];
const STILL_SPARK_PROGRESS = 0.45;
const OIL_SPOTS = [
    [-30, -10], [28, -10], [15, 0], [-24, -2], [4, -23], [31, -15],
    [-26, -18], [-12, 0], [25, -5], [-11, -23], [18, -21], [1, 1],
];
const LANDING_SPRAY = [[-23, -10, -64, 119], [21, -6, 62, 94], [-22, -4, -42, 75], [26, -13, 35, 122]];
const LANDING_STEAM = [[-22, -14, -29], [24, -12, 24], [17, -19, 17]];
const RESTING_SLIDE = { y: PAN.slideY };
const EGG_POUR_SEC = 0.62;
const EGG_COLUMN_SEC = 0.47;
const EGG_SPREAD_SEC = 0.60;
const EGG_SETTLING_PX = 2.5;
const EGG_SLIDE_PX = { x: -3, y: 1.5 };
const EGG_SURFACE_X = PAN.x - PAN.panX;
const EGG_BOWL_RETURN_SEC = 0.43;
export const OMELETTE_STOVE_RISE_PX = 22;
const EGG_BOWL_HOME = { x: 28, y: 211 + OMELETTE_STOVE_RISE_PX };
const EGG_BOWL_REST_SCALE = .61;
const EGG_BOWL_UPRIGHT_RAD = -0.55;
const EGG_BOWL_FOOT_PX = 21;
const EGG_LIFT_PX = 23;
const EGG_POUR = { bowlX: -36, bowlY: -43, nozzleX: -14, nozzleY: -33, surfaceY: -14, bend: 2 };
const EGG_STREAM_COLORS = { edge: '#AE7334', body: '#E4AA4C', light: '#FFE5A1' };

export function hitsPan(point, product) {
    if (product === 'shashlik') {
        return Math.abs(point.x - PAN.x) <= GRILL.hitWidth / 2 && Math.abs(point.y - GRILL.skewerY) <= PAN.hitHeight / 2;
    }
    return Math.abs(point.x - PAN.panX) <= PAN.hitWidth / 2 && Math.abs(point.y - PAN.y) <= PAN.hitHeight / 2;
}

export function createPanMotion() {
    return { x: 0, y: 0, lift: 0, time: 0, windows: null };
}

function follow(value, target, ease) {
    if (Math.abs(value - target) < 0.25) return target;
    return value + (target - value) * ease;
}

function advancePanMotion(motion, state, x, y, lift, time) {
    if (motion.windows !== state.windows) {
        motion.windows = state.windows;
        motion.x = x;
        motion.y = y;
        motion.lift = lift;
        motion.time = time;
        return;
    }
    const ease = 1 - Math.exp(-FOLLOW_RATE * (time - motion.time));
    motion.x = follow(motion.x, x, ease);
    motion.y = follow(motion.y, y, ease);
    motion.lift = follow(motion.lift, lift, ease);
    motion.time = time;
}

function drawOil(ctx, atlas, state, x, y, reduce) {
    const heat = Math.min(1, state.elapsed / state.windows[state.side].end);
    const count = reduce ? 3 : 4 + Math.floor(heat * (OIL_SPOTS.length - 4));
    for (let index = 0; index < count; index++) {
        const [offsetX, offsetY] = OIL_SPOTS[index];
        const phase = reduce ? 0.18 : (state.elapsed * (1.25 + heat) + index * 0.618) % 1;
        if (phase > 0.48) continue;
        const left = snapToScenePixel(x + offsetX * 0.85);
        const floor = snapToScenePixel(y + offsetY);
        if (phase < 0.40) {
            atlas.draw(ctx, 'heat.oil_bubble', left, floor, phase);
        } else if (heat > 0.35) {
            const hop = (phase - 0.40) / 0.08;
            const top = floor - (3 + 6 * heat) * 4 * hop * (1 - hop);
            atlas.draw(ctx, 'heat.oil_drop', left + Math.sign(offsetX) * hop * 4, top, phase);
        }
    }
}

function drawEdgeSmoke(ctx, atlas, x, y, time, reduce) {
    ctx.save();
    ctx.globalAlpha *= .88;
    atlas.draw(ctx, 'smoke', x + 17, y - 10, reduce ? .15 : time);
    ctx.globalAlpha *= .68;
    atlas.draw(ctx, 'smoke', x - 8, y - 17, reduce ? .35 : time + .19);
    ctx.restore();
}

function drawSearedSmoke(ctx, atlas, x, y, time, reduce) {
    ctx.save();
    ctx.translate(x + 14, y - 7);
    ctx.scale(1.25, 1.55);
    const smoke = atlas.has('heat.sear_smoke.0') ? 'heat.sear_smoke' : 'smoke';
    atlas.draw(ctx, smoke, 0, 0, reduce ? .15 : time);
    ctx.globalAlpha *= .68;
    atlas.draw(ctx, smoke, -16, -1, reduce ? .25 : time + .37);
    ctx.restore();
}

function drawLanding(ctx, atlas, x, y, progress) {
    ctx.save();
    ctx.globalAlpha *= Math.sin(progress * Math.PI) * 0.64;
    for (const [offsetX, offsetY, speed] of LANDING_STEAM) {
        const left = x + offsetX + speed * progress * 0.35;
        const top = y + offsetY - progress * 9;
        atlas.draw(ctx, 'steam', left, top, progress);
    }
    for (const [offsetX, offsetY, vx, vy] of LANDING_SPRAY) {
        const left = x + offsetX + vx * progress * 0.23;
        const top = y + offsetY - vy * progress * 0.25 + 23 * progress ** 2;
        atlas.draw(ctx, 'heat.oil_drop', left, top, progress);
    }
    ctx.restore();
}

function drawPanFood(ctx, atlas, product, frame, outcome, ingredients, x, y) {
    if (drawBreadOnPan(ctx, atlas, product, outcome, ingredients, x, y - PAN_BREAD_LIFT_PX, PAN_BREAD_SCALE)) return;
    const original = depthFrame(atlas, frame);
    if (product === 'fried_egg') {
        atlas.draw(ctx, friedEggToppedFrame(atlas, original, ingredients), x, y);
        return;
    }
    if (product === 'gnome_pockets') {
        drawPocketsOnPan(ctx, atlas, original, x, y);
        return;
    }
    atlas.draw(ctx, original, x, y);
    if (outcome !== 'burnt') drawGarnishes(ctx, atlas, `${product}.fried`, ingredients, x, y - 8, 2);
}

function drawPancake(ctx, atlas, frame, thickness, x, y) {
    const art = depthFrame(atlas, frame);
    const width = atlas.frameBounds?.(art)?.w || atlas.frameSize?.(art)?.width || PANCAKE_WIDTH_PX;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(PANCAKE_WIDTH_PX / width, PANCAKE_DEPTH[thickness]);
    atlas.draw(ctx, art, 0, 0);
    ctx.restore();
}

export function drawTurnPanRim(ctx, atlas, tilt, x, y) {
    const rim = tilt ? PAN_RIM.tilt : PAN_RIM.flat;
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.moveTo(...rim[0]);
    for (const point of rim.slice(1)) ctx.lineTo(...point);
    ctx.lineTo(rim.at(-1)[0], 2);
    ctx.lineTo(rim[0][0], 2);
    ctx.clip();
    atlas.draw(ctx, tilt ? 'turn.pan.tilt' : 'turn.pan', 0, 0);
    ctx.restore();
}

export function drawPancakeBatter(ctx, atlas, amount, x, y) {
    const { lowBelow, exactThrough } = BALANCE.dose;
    const thickness = amount < lowBelow ? 'thin' : amount > exactThrough ? 'thick' : 'regular';
    const spread = Math.min(1, amount / lowBelow);
    ctx.save();
    ctx.translate(x, y + PANCAKE_CONTACT_PX);
    ctx.scale(spread, spread);
    drawPancake(ctx, atlas, 'turn.pancakes.raw', thickness, 0, 0);
    ctx.restore();
}

function drawPocketsOnPan(ctx, atlas, frame, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(POCKETS_ON_PAN.scale, POCKETS_ON_PAN.scale);
    atlas.draw(ctx, frame, 0, 0);
    ctx.restore();
}

function drawPanFront(ctx, atlas, tilt, x, y, product) {
    const bread = product === 'plain_toast' || product === 'sandwich';
    const rim = bread ? 'turn.plain_toast.pan.front' : 'turn.dinner_pan.front';
    atlas.draw(ctx, tilt ? rim + '.tilt' : rim, x, y);
}

function panFrameRoot(state) {
    return `turn.${state.product}${state.splitSeam ? '.split' : ''}`;
}

function rollOnPan(state, reduce) {
    if (!state.flight || reduce) return 1;
    const progress = Math.min(1, state.flight.age / BALANCE.turn.flightSec);
    return progress * progress * (3 - 2 * progress);
}

function drawSeatedFood(ctx, atlas, product, outcome, x, y, roll = 1, previous = outcome) {
    const contact = WORLD_PAN_FOOD[product];
    const arc = Math.sin(Math.PI * roll);
    const face = roll < 0.5 ? previous : outcome;
    const showSteakEdge = product === 'steak' && roll >= STEAK_CONTACT_EDGE.start && roll <= STEAK_CONTACT_EDGE.end
        && (face === 'raw' || face === 'golden');
    const edge = face === 'raw' ? 'edge.0' : 'edge.1';
    ctx.save();
    ctx.translate(snapToScenePixel(x + arc * (roll - 0.5) * PAN_ROLL_TRAVEL_PX), y);
    ctx.fillStyle = '#17121b72';
    ctx.beginPath();
    ctx.ellipse(0, -4, contact.shadow * (1 - 0.35 * arc), 3, 0, 0, Math.PI * 2);
    ctx.fill();
    if (showSteakEdge) {
        ctx.scale(1, STEAK_CONTACT_EDGE.scaleY);
    } else if (contact.edgeHeight) {
        // Нижняя кромка остаётся в одной точке при смене видимой стороны.
        const height = contact.edgeHeight + (1 - contact.edgeHeight) * Math.abs(Math.cos(Math.PI * roll));
        ctx.scale(1 - 0.10 * arc, height);
    }
    atlas.draw(ctx, `turn.${product}.${showSteakEdge ? edge : face}`, 0, 0);
    ctx.restore();
}

export function drawPanSource(ctx, atlas, portion, { x, y }, empty = false) {
    const stage = ['burnt', 'overdone', 'pale'].find(outcome =>
        portion.outcome === outcome || portion.tags?.includes(outcome)) ?? 'golden';
    const product = portion.id === 'steak.vegetables_fried' ? 'steak_vegetables' : portion.id.split('.')[0];
    const steak = product === 'steak' || product === 'steak_vegetables';
    const scale = steak ? STEAK_SERVING_PAN_SCALE : SERVING_PAN.scale;
    ctx.save();
    ctx.translate(steak ? x : Math.min(113, x), y + SERVING_PAN.bottom);
    ctx.scale(scale, scale);
    const panX = PAN.panX - PAN.x;
    atlas.draw(ctx, 'turn.pan', panX, 0);
    if (!empty && WORLD_PAN_FOOD[product]) {
        const inset = WORLD_PAN_FOOD[product].inset;
        if (product === 'steak_vegetables') {
            ctx.save();
            ctx.scale(1 / scale, 1 / scale);
            drawSeatedFood(ctx, atlas, product, stage, 0, -inset);
            ctx.restore();
        } else drawSeatedFood(ctx, atlas, product, stage, 0, -inset);
    } else if (!empty) {
        drawPanFood(ctx, atlas, product, `turn.${product}.${stage}`, stage, portion.ingredients ?? [], 0, PAN.foodY - PAN.panY);
    }
    if (steak) drawPanFront(ctx, atlas, false, panX, 0);
    ctx.restore();
}

export function steakVegetableFrame(stage) {
    return `turn.steak_vegetables.${stage}`;
}

export function drawToastServingPan(ctx, atlas, x, foot, front = false) {
    const panX = x + PAN.panX - PAN.x;
    const frame = front ? 'turn.plain_toast.pan.front' : 'turn.pan';
    if (atlas.has(frame)) atlas.draw(ctx, frame, panX, foot);
}

function drawMeatFlip(ctx, atlas, product, flight, face, flipped) {
    // У кусочков есть объём даже в середине переворота.
    let pose = face;
    if (flight >= MEAT_FLIP.start && flight < MEAT_FLIP.middle) pose = 'edge.0';
    if (flight >= MEAT_FLIP.middle && flight < MEAT_FLIP.end && flipped === 'golden') pose = 'edge.1';
    ctx.rotate(Math.sin(flight * Math.PI * 2) * MEAT_FLIP.tilt);
    atlas.draw(ctx, `turn.${product}.${pose}`, 0, FLIGHT_PIVOT_PX);
}

function drawFlight(ctx, atlas, state, reduce, ingredients, x, y, floorY) {
    const root = panFrameRoot(state);
    const lastSide = state.sides.at(-1).outcome;
    const flipped = panUpperFace(state, lastSide);
    const pockets = state.product === 'gnome_pockets';
    if (reduce) {
        if (state.product === 'pancakes') {
            drawPancake(ctx, atlas, `${root}.${flipped}`, panBatterThickness(state), x, y);
            return;
        }
        if (pockets) {
            drawPocketsOnPan(ctx, atlas, depthFrame(atlas, `${root}.${flipped}`), x, y);
            return;
        }
        if (drawBreadOnPan(ctx, atlas, state.product, flipped, ingredients, x, floorY - PAN_BREAD_LIFT_PX, PAN_BREAD_SCALE)) return;
        atlas.draw(ctx, depthFrame(atlas, `${root}.${flipped}`), x, floorY);
        drawGarnishes(ctx, atlas, `${state.product}.fried`, ingredients, x, floorY - 8, 2);
        return;
    }

    const progress = state.flight.age / BALANCE.turn.flightSec;
    const flight = Math.min(1, progress / LAND_AT);
    const arc = 4 * flight * (1 - flight);
    const landing = Math.max(0, (progress - LAND_AT) / (1 - LAND_AT));
    const squash = landing < SQUASH_FRACTION ? Math.sin(landing / SQUASH_FRACTION * Math.PI) : 0;
    const bounce = landing > SQUASH_FRACTION
        ? Math.sin((landing - SQUASH_FRACTION) / (1 - SQUASH_FRACTION) * Math.PI) : 0;
    const oldFace = state.sides.at(-2)?.outcome ?? 'raw';
    const face = flight < 0.5 && !TOSSED_BATCHES.has(state.product) ? oldFace : flipped;
    const scaleY = EDGE_SCALE + (1 - EDGE_SCALE) * Math.abs(Math.cos(flight * Math.PI)) - squash * SQUASH_HEIGHT;
    const travel = pockets ? POCKETS_ON_PAN.flightTravelPx : FLIGHT_TRAVEL_PX;
    const centerX = snapToScenePixel(x + arc * travel * (flight - 0.75));
    const centerY = snapToScenePixel(y - arc * FLIGHT_HEIGHT_PX - bounce * BOUNCE_HEIGHT_PX);
    // В воздухе поворот идёт вокруг середины продукта, при ударе сжимается верх.
    const pivotDepth = pockets ? FLIGHT_PIVOT_PX * POCKETS_ON_PAN.scale : FLIGHT_PIVOT_PX;
    const pivot = landing > 0 ? 0 : -pivotDepth;
    const syrnikiFlip = state.product === 'syrniki' && flipped === 'golden'
        && flight >= SYRNIKI_FLIP_CENTER.start && flight <= SYRNIKI_FLIP_CENTER.end
        && atlas.has(`${root}.flip`);
    if (state.flight.tossed && landing === 0 && !pockets && state.product !== 'plain_toast' && atlas.has(`${root}.bite`)) {
        atlas.draw(ctx, `${root}.bite`, x + arc * BITE_TRAVEL_PX, floorY - arc * BITE_HEIGHT_PX - FLIGHT_PIVOT_PX);
    }
    ctx.save();
    ctx.translate(centerX, centerY + pivot);
    if (state.product === 'meat' && !landing) {
        drawMeatFlip(ctx, atlas, state.product, flight, face, flipped);
        ctx.restore();
        return;
    }
    const width = state.product === 'pancakes' ? 1 : 1 + squash * SQUASH_WIDTH;
    ctx.scale(width, syrnikiFlip ? 1 : scaleY);
    const frame = syrnikiFlip ? `${root}.flip` : depthFrame(atlas, `${root}.${face}`);
    if (pockets) {
        drawPocketsOnPan(ctx, atlas, frame, 0, -pivot);
    } else if (state.product === 'pancakes') {
        drawPancake(ctx, atlas, frame, panBatterThickness(state), 0, -pivot);
    } else if (!drawBreadOnPan(ctx, atlas, state.product, face, ingredients, 0, -PAN_BREAD_LIFT_PX - pivot, PAN_BREAD_SCALE)) {
        atlas.draw(ctx, frame, 0, -pivot);
        if (face !== 'burnt') drawGarnishes(ctx, atlas, `${state.product}.fried`, ingredients, 0, -pivot - 8, 2);
    }
    ctx.restore();
    if (landing > 0) drawLanding(ctx, atlas, x, y, landing);
}

function drawBliniOnPan(ctx, atlas, state, x, bottom, reduce) {
    const root = panFrameRoot(state);
    const thickness = panBatterThickness(state);
    let outcome = state.result?.outcome ?? panUpperFace(state, 'raw');
    let progress = 1;
    if (state.flight && !reduce) {
        progress = Math.min(1, state.flight.age / (BALANCE.turn.flightSec * LAND_AT));
        if (progress < 0.5) outcome = state.sides.at(-2)?.outcome ?? 'raw';
    }
    const arc = 4 * progress * (1 - progress);
    const height = EDGE_SCALE + (1 - EDGE_SCALE) * Math.abs(Math.cos(progress * Math.PI));
    const y = bottom + PAN.foodY - PAN.panY + BLINI_CONTACT_PX;
    let frame = `${root}.${outcome}`;
    if (thickness !== 'regular' && ['raw', 'golden'].includes(outcome) && !state.result) {
        frame = `${root}.${thickness}.${outcome}`;
    }
    ctx.save();
    ctx.fillStyle = '#2119238C';
    ctx.beginPath();
    ctx.ellipse(x, y - 3, 24 - 5 * arc, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.translate(snapToScenePixel(x + BLINI_FLIP_TRAVEL_PX * arc * (progress - 0.5)),
        snapToScenePixel(y - BLINI_FLIP_HEIGHT_PX * arc));
    ctx.scale(0.94, height);
    atlas.draw(ctx, depthFrame(atlas, frame), 0, 0);
    ctx.restore();
}

function drawSparks(ctx, atlas, state, x, y, reduce) {
    const progress = reduce ? STILL_SPARK_PROGRESS : state.sparkAge / BALANCE.turn.sparkSec;
    for (const [spread, height] of EMBERS) {
        const sparkX = x + spread * (0.4 + progress);
        const sparkY = y - height * (0.35 + progress);
        atlas.draw(ctx, 'spark', sparkX, sparkY, reduce ? 0 : state.sparkAge + height / 100);
    }
}

function drawEggBowl(ctx, atlas, x, y, amount, angle = 0, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    atlas.draw(ctx, vesselLevelFrame('depth.turn.egg.jug', amount), 0, 0);
    ctx.restore();
}

function eggSetProgress(state) {
    const elapsed = Math.max(0, state.elapsed - EGG_POUR_SEC);
    return Math.min(1, elapsed / (state.windows[0].center - EGG_POUR_SEC));
}

function drawEggSurface(ctx, atlas, state, x, y, tilt, reduce = false) {
    const spread = reduce ? 1 : Math.min(1, state.elapsed / EGG_SPREAD_SEC);
    const reach = 0.16 + 0.84 * Math.sqrt(spread);
    const setting = eggSetProgress(state);
    const slide = tilt * (1 - 0.65 * setting);
    ctx.save();
    ctx.translate(x + EGG_SURFACE_X + EGG_SLIDE_PX.x * slide, y + EGG_POUR.surfaceY + EGG_SLIDE_PX.y * slide);
    ctx.scale(reach, 0.22 + 0.78 * spread);
    const frame = 'depth.turn.egg.raw.flat';
    const offsetY = EGG_SETTLING_PX - EGG_POUR.surfaceY;
    atlas.draw(ctx, frame, -EGG_SURFACE_X, offsetY);
    if (setting && atlas.has('depth.turn.egg.set')) {
        ctx.globalAlpha *= setting;
        atlas.draw(ctx, 'depth.turn.egg.set', -EGG_SURFACE_X, offsetY);
    }
    ctx.restore();
}

function drawEggPour(ctx, atlas, state, x, y) {
    const filled = Math.min(1, state.elapsed / EGG_COLUMN_SEC);
    drawEggSurface(ctx, atlas, state, x, y, 0);
    drawTurnPanRim(ctx, atlas, false, x, y);
    drawEggBowl(ctx, atlas, x + EGG_POUR.bowlX, y + EGG_POUR.bowlY, 1 - filled);
    const lip = { x: x + EGG_POUR.nozzleX, y: y + EGG_POUR.nozzleY, bend: EGG_POUR.bend };
    const surfaceY = y + EGG_POUR.surfaceY;
    const strength = 0.75 - 0.5 * filled;
    const tail = Math.max(0, state.elapsed - EGG_COLUMN_SEC) / (EGG_POUR_SEC - EGG_COLUMN_SEC);
    if (!tail) drawPourImpact(ctx, lip.x + lip.bend, surfaceY, strength, state.elapsed, EGG_STREAM_COLORS, 5);
    drawReleasingStream(ctx, { ...lip, released: lip }, surfaceY, strength, state.elapsed, EGG_STREAM_COLORS, 1 - tail);
}

function drawEggBowlReturn(ctx, atlas, elapsed, x, y) {
    const fraction = Math.min(1, Math.max(0, elapsed - EGG_POUR_SEC) / EGG_BOWL_RETURN_SEC);
    const progress = fraction ** 2 * (3 - 2 * fraction);
    const tipX = x + EGG_POUR.bowlX;
    const tipY = y + EGG_POUR.bowlY;
    const bowlX = tipX + (EGG_BOWL_HOME.x - tipX) * progress;
    const bowlY = tipY + (EGG_BOWL_HOME.y - tipY) * progress;
    const scale = 1 + (EGG_BOWL_REST_SCALE - 1) * progress;
    if (fraction === 1) {
        ctx.fillStyle = '#21141780';
        ctx.beginPath();
        ctx.ellipse(bowlX, bowlY + EGG_BOWL_FOOT_PX * scale, 11, 3, 0, 0, Math.PI * 2);
        ctx.fill();
    }
    drawEggBowl(ctx, atlas, bowlX, bowlY, 0, EGG_BOWL_UPRIGHT_RAD * progress, scale);
}

const STRETCH_ON_TURN = 0.24;
const BROWNING = ['raw', 'pale', 'golden', 'overdone', 'burnt'];
const TOSSED_BATCHES = new Set(['fried_potatoes', 'pilaf_zirvak', 'tacos', 'steak_vegetables', 'wok']);

function brownedSurface(state, current) {
    return state.sides.reduce((surface, side) =>
        BROWNING.indexOf(side.outcome) > BROWNING.indexOf(surface) ? side.outcome : surface, current);
}

export function panUpperFace(state, firstFace) {
    if (state.result) return state.result.outcome;
    if (state.windows.length > 1 && !TOSSED_BATCHES.has(state.product)) {
        return state.sides.at(-1)?.outcome ?? 'raw';
    }
    const upper = state.sides.at(-1)?.outcome;
    if (!upper) return firstFace;
    if (TOSSED_BATCHES.has(state.product)) {
        return brownedSurface(state, firstFace);
    }
    return upper;
}

function drawGrill(ctx, atlas, state, x, y, time, reduce) {
    const done = state.phase === 'done';
    const current = done ? state.result.outcome : panSideResult(state).outcome;
    const progress = state.flight && !reduce ? state.flight.age / BALANCE.turn.flightSec : 0;
    const face = state.flight && !reduce && progress < .5
        ? state.sides.at(-2)?.outcome ?? 'raw' : panUpperFace(state, current);
    const roll = Math.sin(progress * Math.PI);
    atlas.draw(ctx, 'station.mangal', PAN.x, GRILL.bottom);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, 1 - roll * STRETCH_ON_TURN);
    atlas.draw(ctx, `turn.shashlik.${face}`, 0, 0);
    ctx.restore();
    atlas.draw(ctx, 'station.mangal.front', PAN.x, GRILL.bottom);
    if (!done && panHasSparks(state)) drawSparks(ctx, atlas, state, x, y, reduce);
    if (!done || current === 'burnt') {
        const hot = panEdgeSmoking(state) || current === 'burnt' || current === 'overdone';
        atlas.draw(ctx, hot ? 'smoke' : 'steam', x, y - GRILL.smokeRise, reduce ? 0 : time);
    }
}

export function drawPan(ctx, atlas, state, slide, transition, time, reduce, ingredients, motion) {
    const done = state.phase === 'done';
    const edgeSmoking = panEdgeSmoking(state);
    atlas = fryingAtlas(atlas, state);
    const ready = state.phase === 'ready';
    const target = done ? transition?.slide ?? RESTING_SLIDE : ready ? null : slide;
    const targetX = Math.max(-PAN.slideX, Math.min(PAN.slideX, target?.x ?? 0));
    const targetY = Math.min(PAN.slideY, target?.y ?? 0);
    const targetLift = state.held ? PAN.holdLiftPx : 0;
    if (motion && !reduce) advancePanMotion(motion, state, targetX, targetY, targetLift, time);
    const dx = snapToScenePixel(motion?.x ?? targetX);
    const dy = snapToScenePixel(motion?.y ?? targetY);
    const lift = snapToScenePixel(motion?.lift ?? targetLift);
    const contact = WORLD_PAN_FOOD[state.product];
    const kickPhase = state.flight && !reduce && !contact?.edgeHeight
        ? Math.min(1, state.flight.age / (BALANCE.turn.flightSec * PAN_KICK_FRACTION)) : 1;
    const blini = state.product === 'blini';
    const kick = snapToScenePixel(Math.sin(kickPhase * Math.PI) * (blini ? PAN_KICK_PX / 3 : PAN_KICK_PX));

    if (state.product === 'shashlik') {
        drawGrill(ctx, atlas, state, PAN.x, GRILL.skewerY, time, reduce);
        return;
    }
    if (!done && !ready) atlas.draw(ctx, 'flame', PAN.x, PAN.flameY, reduce ? 0 : time);
    const tilt = state.held || kickPhase < 1;
    const toastOnCounter = done && state.product === 'sprat_toast';
    const restingBottom = toastOnCounter ? SPRAT_COUNTER_FOOT : PAN.panY;
    const panBottom = toastOnCounter ? restingBottom : restingBottom + dy - Math.max(lift, kick);
    const panX = PAN.panX + dx;
    if (state.product === 'wok') {
        drawWok(ctx, atlas, state, PAN.x + dx, panBottom, time, reduce);
        return;
    }
    const eggBowl = state.product === 'egg' && atlas.has?.('depth.turn.egg.raw.flat')
        && depthFrame(atlas, 'turn.egg.jug') !== 'turn.egg.jug';
    const eggPour = eggBowl && state.side === 0 && !done && !ready && !reduce && !tilt && state.elapsed < EGG_POUR_SEC;
    if (eggBowl && !ready && !eggPour) {
        const elapsed = state.side > 0 || done || reduce ? Infinity : state.elapsed;
        drawEggBowlReturn(ctx, atlas, elapsed, PAN.panX + dx, PAN.panY + dy);
    }
    if (toastOnCounter) atlas.draw(ctx, 'serve.shadow', panX - 10, panBottom + 1);
    atlas.draw(ctx, tilt ? 'turn.pan.tilt' : 'turn.pan', panX, panBottom);
    if (state.product === 'sprat_toast' || state.product === 'meatballs') {
        const hot = state.held || state.elapsed >= state.windows[state.side].start;
        const progress = state.flight && !reduce ? state.flight.age / BALANCE.turn.flightSec : 0;
        const stage = state.flight && !reduce && progress < .5
            ? state.sides.at(-2)?.outcome ?? 'raw' : panUpperFace(state, hot ? panSideResult(state).outcome : 'raw');
        const flight = Math.sin(Math.PI * progress);
        if (state.product === 'meatballs') {
            const frame = meatballPanFrame(stage, state.brokenMeatballs);
            const bottom = panBottom - MEATBALL_PAN.inset - Math.round(flight * MEATBALL_PAN.flightPx);
            ctx.save();
            ctx.translate(PAN.x + dx + MEATBALL_PAN.offsetX, bottom);
            ctx.scale(MEATBALL_PAN.scale, MEATBALL_PAN.scale);
            atlas.draw(ctx, frame, 0, 0);
            ctx.restore();
            drawPanFront(ctx, atlas, tilt, panX, panBottom);
        } else {
            const bottom = panBottom - TOAST_PAN.inset - Math.round(flight * TOAST_PAN.flightPx);
            ctx.save();
            ctx.translate(PAN.x + dx, bottom);
            ctx.scale(TOAST_PAN.scaleX, TOAST_PAN.scaleY);
            atlas.draw(ctx, `turn.sprat_toast.${stage}`, 0, 0);
            ctx.restore();
        }
        if (edgeSmoking) drawEdgeSmoke(ctx, atlas, PAN.x + dx, panBottom - 12, time, reduce);
        return;
    }
    const pockets = state.product === 'gnome_pockets';
    const stirred = ['pilaf_zirvak', 'tacos', 'steak_vegetables'].includes(state.product);
    const dryPan = state.product === 'taco_shells';
    const stir = stirred && state.flight && !reduce
        ? Math.sin(Math.PI * 2 * state.flight.age / BALANCE.turn.flightSec) * ZIRVAK.stirDistance : 0;
    const foodX = pockets ? panX + POCKETS_ON_PAN.offsetX : PAN.x + dx + snapToScenePixel(stir);
    let foodY = PAN.foodY + dy - lift;
    const seatingDrop = PAN_SEATING_DROP_PX[state.product] ?? 0;
    foodY += seatingDrop;
    if (state.product === 'pancakes') foodY = panBottom + PAN.foodY - PAN.panY + PANCAKE_CONTACT_PX;
    if (stirred) foodY = panBottom - ZIRVAK.bottomInset;
    if (pockets) foodY = panBottom + POCKETS_ON_PAN.offsetY;
    if (contact) foodY = panBottom - contact.inset;
    if (blini) {
        if (!done && !ready && !state.held) drawOil(ctx, atlas, state, foodX, foodY, reduce);
        drawBliniOnPan(ctx, atlas, state, foodX, panBottom, reduce);
        if (edgeSmoking) drawEdgeSmoke(ctx, atlas, foodX, foodY, time, reduce);
        else if (state.result?.outcome === 'burnt') {
            atlas.draw(ctx, 'smoke', foodX + 23, foodY - 13, reduce ? 0 : time);
        }
        return;
    }
    if (ready) {
        const dragon = state.product === 'dragon_egg';
        if (dragon) atlas.draw(ctx, 'big.dragon_egg', foodX, foodY);
        else atlas.draw(ctx, 'turn.fried_egg.shell', foodX, foodY - EGG_LIFT_PX);
        return;
    }
    if (state.flight && contact?.edgeHeight) {
        const flipped = state.sides.at(-1).outcome;
        const previous = state.sides.at(-2)?.outcome ?? 'raw';
        drawSeatedFood(ctx, atlas, state.product, flipped, foodX, foodY,
            rollOnPan(state, reduce), previous);
        drawPanFront(ctx, atlas, tilt, panX, panBottom);
        return;
    }
    if (state.flight && !stirred) {
        drawFlight(ctx, atlas, state, reduce, ingredients, foodX, foodY, PAN.foodY + dy + seatingDrop);
        if (state.product === 'egg' || state.product === 'pancakes') drawTurnPanRim(ctx, atlas, tilt, panX, panBottom);
        if (pockets || seatingDrop) drawPanFront(ctx, atlas, tilt, panX, panBottom, state.product);
        return;
    }
    if (eggPour) {
        drawEggPour(ctx, atlas, state, PAN.panX + dx, PAN.panY + dy);
        return;
    }

    const lower = panSideResult(state).outcome;
    let outcome = done ? state.result.outcome : state.held ? lower : 'raw';
    const showTop = DISH_OUTCOMES.pan[state.product];
    if (!done && (state.product === 'plain_toast' || showTop)) {
        const raw = state.elapsed < state.windows[state.side].start * TOP_RAW_FRACTION;
        outcome = raw ? 'raw' : lower;
    }
    if (state.product === 'egg' && state.held && state.side === 0
        && state.elapsed < state.windows[0].start * TOP_RAW_FRACTION
        && depthFrame(atlas, 'turn.egg.raw') !== 'turn.egg.raw') outcome = 'raw';
    if (!reduce && !done && state.product === 'dragon_egg' && state.elapsed < BALANCE.turn.shellFlashSec) outcome = 'crack';
    if (!done && lower === 'burnt') outcome = 'burnt';
    if (!done) outcome = panUpperFace(state, outcome);
    if (done && outcome === 'burnt' && state.product === 'meat') outcome = 'puck';
    let frame = `${panFrameRoot(state)}.${outcome}`;
    const thickness = panBatterThickness(state);
    if (!done && pancakeBubbles(state) && outcome !== 'burnt') frame = 'turn.pancakes.bubbles';
    const rawEgg = frame === 'turn.egg.raw' && eggBowl;
    if (rawEgg) {
        const slide = reduce ? Number(tilt) : Math.max(lift, kick) / PAN.holdLiftPx;
        drawEggSurface(ctx, atlas, state, panX, panBottom, Math.min(1, slide), reduce);
        drawGarnishes(ctx, atlas, `${state.product}.fried`, ingredients, foodX, foodY - 8, 2);
    } else if (state.product === 'pancakes') {
        drawPancake(ctx, atlas, frame, thickness, foodX, foodY);
    } else if (contact) {
        drawSeatedFood(ctx, atlas, state.product, outcome, foodX, foodY);
    } else {
        const eggSlide = state.product === 'egg' ? EGG_SLIDE_PX.x * lift / PAN.holdLiftPx : 0;
        drawPanFood(ctx, atlas, state.product, frame, outcome, ingredients, foodX + eggSlide, foodY);
    }
    if (state.product === 'egg' || state.product === 'pancakes') drawTurnPanRim(ctx, atlas, tilt, panX, panBottom);
    if (seatingDrop || ['bacon', 'shawarma_chicken', 'caesar_chicken', 'caesar_shrimp', 'croutons', 'fried_potatoes', 'chebureki', 'gnome_pockets', 'pilaf_zirvak', 'tacos', 'steak', 'steak_vegetables', 'taco_shells'].includes(state.product)) {
        drawPanFront(ctx, atlas, tilt, panX, panBottom, state.product);
    }
    if (!dryPan && !done && !state.held) drawOil(ctx, atlas, state, foodX, foodY, reduce);
    if (panHasSparks(state) && !done) drawSparks(ctx, atlas, state, foodX, foodY - 9, reduce);
    if (edgeSmoking && !state.held) {
        const smoke = hasSearedSide(state.product) ? drawSearedSmoke : drawEdgeSmoke;
        smoke(ctx, atlas, foodX, foodY, time, reduce);
    }
    else if (!done && !state.held || state.result?.outcome === 'burnt') {
        ctx.save();
        const smoky = state.windows.length === 1 && panWarning(state) || outcome === 'burnt';
        ctx.globalAlpha *= smoky ? 0.82 : Math.min(0.52, state.elapsed / state.windows[state.side].end);
        atlas.draw(ctx, smoky ? 'smoke' : 'steam', foodX + 17, foodY - 8, reduce ? 0 : time);
        ctx.restore();
    }
}
