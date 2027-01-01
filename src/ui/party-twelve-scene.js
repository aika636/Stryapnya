import { drawSmallPotFlame } from './pot-opening.js?v=0.13.1';
import { TWELVE_DISHES, TWELVE_PLATES, noodleSauceFrame, noodleTossFrame, twelveFinal, twelvePortion, twelveStage } from '../data/party-twelve-art.js?v=0.13.1';
import { BROTH_PORTIONS, POPCORN_SHAKES, popcornFault, risottoFault, RISOTTO_LOADING_SEC, RISOTTO_STOCK_SEC, risottoStocked, TOOL_MOTION_SEC, usesWideStirPan } from '../core/party-twelve-heat.js?v=0.13.1';
import { WIDE_STIR_PAN } from '../core/gesture.js?v=0.13.1';
import { PLATE, PLATE_LAYOUTS, POPCORN_BOWL_OPENING, servingScale, tableSetting } from '../data/plate-layouts.js?v=0.13.1';
import { portionFrame } from './portions.js?v=0.13.1';
import { drawDoseStream, drawReleasingStream } from './pour-effects.js?v=0.13.1';
import { servingArtwork, withServingSize } from './serving-size.js?v=0.13.1';
import { drawServingShadow, drawVesselShadow } from './serving-support.js?v=0.13.1';
import { W } from './scene.js?v=0.13.1';

const PLATE_FOOT = 173;
const COUNTER_FOOT = 232;
const STOVE_STOCK_FOOT = 270;
const SAUCE_SOURCE_X = [128, 157];
const SAUCE_SOURCE_BOX = { w: 24, h: 31 };
const MUSSEL_STOCK_FOOT = 218;
const MUSSEL_LOADING_TRAY_FOOT = 157;
const MUSSEL_LIFT_PX = 12;
const MUSSEL_START_SEC = 0.06;
const MUSSEL_STEP_SEC = 0.15;
// Центры раковин относительно опорной точки противня, в масштабе атласа.
const MUSSEL_SHELL_OFFSETS = [
    [-25.5, -40], [-8.5, -40], [8, -40], [25, -40],
    [-25.5, -21], [-9, -21], [8, -21], [25, -21],
];
const MUSSEL_POSES = [
    [3.5, -2.5, 0.157], [1, -0.5, -0.122], [-1, 1.5, 0.105], [0.5, -3.5, -0.087],
    [1, 0.5, -0.105], [-1, 3, 0.122], [1, -1.5, -0.122], [-1, 0.5, 0.140],
];
const MUSSEL_LAST_LANDING_SEC = MUSSEL_START_SEC + MUSSEL_STEP_SEC * MUSSEL_SHELL_OFFSETS.length;
const MUSSEL_TRANSFER_SEC = MUSSEL_LAST_LANDING_SEC + 0.32;
const MUSSEL_GARNISH_SEC = 0.32;
const MUSSEL_CHEESE_SEC = 1.26;
const MUSSEL_CHEESE_LIFT_END = 0.24;
const MUSSEL_CHEESE_EMPTY_AT = 0.46;
const MUSSEL_CHEESE_RETURN_AT = 0.62;
const MUSSEL_CHEESE_SETTLED_AT = 0.8;
const MUSSEL_CHEESE_DEPOSIT_AT = 0.31;
const MUSSEL_CHEESE_EMPTY = 'twelve.parmesan.empty';
const PAN_INNER_RISE = 31;
const BROTH = { x: 155, y: STOVE_STOCK_FOOT, w: 30, h: 33 };
const BROTH_GLASS = 'twelve.risotto.broth.jug';
const BROTH_GLASS_SIZE = { w: 28, h: 30 };
const BROTH_GLASS_TEXTURE = { w: 109, h: 118 };
const BROTH_MOUTH = [106, 17];
// Внутренняя стенка принятого графина в пикселях атласа.
const BROTH_WALL = [[36, 16], [43, 9], [63, 6], [82, 8], [96, 12], BROTH_MOUTH,
    [97, 23], [91, 29], [87, 38], [86, 46], [89, 55], [94, 65], [99, 77],
    [101, 88], [98, 99], [91, 106], [80, 110], [65, 112], [51, 110], [40, 105],
    [33, 98], [30, 88], [30, 78], [33, 69], [38, 58], [43, 48], [45, 37], [42, 27]];
const BROTH_LEVEL_Y = [112, 90, 76, 62];
const BROTH_LEVEL_CENTER_X = 66;
const BROTH_TIP_RAD = [1.50, 1.30, 1.10];
const BROTH_APPROACH_SEC = 0.17;
const BROTH_CONTACT_WIDTH_PX = 21;
const BROTH_LIP_ABOVE_RICE_PX = 3;
const BROTH_LANDING_DEPTH_PX = 5;
const HEAT_SIZE = { w: 76, h: 63 };
const NOODLE_POT_SIZE = { w: 72, h: 63 };
const WIDE_PAN_SIZE = { w: WIDE_STIR_PAN.width, h: WIDE_STIR_PAN.height };
const SOURCE_SIZE = { w: 40, h: 35 };
const POPCORN_LID_SIZE = { w: 65, h: 41 };
const POPCORN_LID_CENTER_Y = PLATE_FOOT - 39;
const COOKED_NOODLE_SOURCE_SIZE = { w: 52, h: 43 };
const NOODLE_CHEESE_SOURCE_SIZE = { w: 25, h: 21 };
export const RISOTTO_BLEND_SEC = 0.68;
const RISOTTO_BUTTER_FOOT = 146;
const RISOTTO_BUTTER_SIZE = { w: 18, h: 13 };
const ASSEMBLY_SOURCE_FOOT_OFFSET = 13;
const MIX_SOURCE_X = [45, 136];
const RISOTTO_TOAST_SOURCES = [
    { x: 105, box: { w: 22, h: 31 } },
    { x: 132, box: { w: 27, h: 22 } },
    { x: 163, box: { w: 29, h: 23 } },
];
const RISOTTO_STOCK_LIFT_PX = 9;
const RISOTTO_EMPTY_STOCK = ['twelve.popcorn.oil.open', 'twelve.risotto.stock.onion.empty',
    'twelve.risotto.stock.rice.empty'];
const RISOTTO_STOCK_COLORS = [null,
    { edge: '#a59d76', body: '#ebe2bb', light: '#fff9dc' },
    { edge: '#b0976b', body: '#e8d2a7', light: '#fff4da' }];
const NOODLE_TOSS_SOURCES = {
    load: { x: 119, foot: STOVE_STOCK_FOOT, box: COOKED_NOODLE_SOURCE_SIZE, shadowWidth: 30,
        empty: 'twelve.noodles.drain.empty', mouth: { x: -0.23, y: 0.06 }, angle: -0.98 },
    cheese: { x: 161, foot: STOVE_STOCK_FOOT, box: NOODLE_CHEESE_SOURCE_SIZE, shadowWidth: 20,
        empty: 'twelve.parmesan.empty', mouth: { x: -0.38, y: 0.05 }, angle: -0.88 },
};
const TRANSFER_LAND = 0.56;
const RISOTTO_CHEESE_SOURCE = { empty: 'twelve.parmesan.empty', mouth: { x: -0.38, y: 0.05 }, angle: -0.88 };
const PAN_SOURCE = { x: 90, y: 190 };
const PAN_TARGET = { x: PAN_SOURCE.x, y: PAN_SOURCE.y - PAN_INNER_RISE, radiusX: 29, radiusY: 23 };
const STIR_SPOON_BOX = { w: 38, h: 38 };
const BROTH_COLORS = { edge: '#c6a66f', body: '#efd49d', light: '#fff1cb' };
const HEAT_TRANSFERS = ['cream', 'chili', 'load', 'cheese'];
const HEAT_LIQUIDS = {
    cream: { edge: '#c9a478', body: '#f5ddaf', light: '#fff4da' },
    chili: { edge: '#8f2f1e', body: '#ce5c30', light: '#f89552' },
};
const SHAKE_LIMIT_X = 20;
const SHAKE_LIMIT_Y = 6;
const SHAKE_RATE_HZ = 6;
const PLATE_APPROACH = { ...PLATE, radiusX: 44, radiusY: 28 };
const SHELL_SAUCE = { edge: '#c4ae7b', body: '#efdbac', light: '#fff4d8' };
const NOODLE_LIPS = { cream: { x: -0.18, y: -0.30 }, chili: { x: -0.06, y: -0.43 } };
const OIL_COLORS = { edge: '#c6a755', body: '#f3d577', light: '#fff3bb' };
const CHEESE_COLORS = { edge: '#d3ac69', body: '#f5d894', light: '#fff2c7' };
export const potTransferDuration = layout => POT_TRANSFERS[layout]?.duration;
export function stationTransferDuration(layout) {
    if (layout === 'mussels_tray') return MUSSEL_TRANSFER_SEC;
    if (layout === 'mussels_cheese') return MUSSEL_CHEESE_SEC;
    if (layout === 'risotto_finish') return RISOTTO_BLEND_SEC;
    if (layout === 'mussels_serve') return MUSSEL_GARNISH_SEC;
    return potTransferDuration(layout);
}
const POT_SETTLED_AT = 0.7;
const POT_CARRY_SIZE = { w: 120, h: 86 };
// Свободная кромка в долях кадра кастрюли.
const POT_LIP = { x: .36, y: -.16 };
const POT_TIP_RAD = 0.73;
const POPCORN_HANDLE_TURN_RAD = .22;
const POT_SCENE_MARGIN_PX = 2;
const POPCORN_MIN_LIP_CLEARANCE = 12;
// Внешняя огибающая спрайтов кастрюли с ручками в долях кадра.
const POT_OUTLINE = [
    { x: -.48, y: -.22 }, { x: -.44, y: -.28 }, { x: -.22, y: -.44 }, { x: -.07, y: -.48 },
    { x: .07, y: -.48 }, { x: .24, y: -.43 }, { x: .46, y: -.27 }, { x: .48, y: -.20 },
    { x: .48, y: -.08 }, { x: .39, y: .33 }, { x: .32, y: .41 }, { x: .22, y: .46 },
    { x: .12, y: .48 }, { x: -.10, y: .48 }, { x: -.25, y: .44 }, { x: -.37, y: .33 },
    { x: -.48, y: -.08 },
];
const POPCORN_TAP_LIFT = .28;
const POPCORN_DRAG_TILT = .14;
const POT_TRANSFERS = {
    popcorn_serve: { x: 75, y: 132, lift: 30, empty: 'twelve.popcorn.pot.empty', duration: 1.3 },
};
const POPCORN_FALL = 0.24;
const POPCORN_SCATTER_START = .60;
const POPCORN_LAST_LAUNCH = POT_SETTLED_AT - POPCORN_FALL;
const POPCORN_PARTICLE_INTERVAL = 0.022;
const UNDERPOPPED_FLAKE_INTERVAL = 10;
const POPCORN_GRAIN_SIZE = 4;
const POPCORN_POT_SHADOW_SIZE = { w: 91, h: 12 };
const POPCORN_CONTENTS_EDGE = { left: -0.37, right: 0.37 };
const POPCORN_CONTENTS_CONTOUR = [0, -3, 1, -6, -2, 4, -2, 1, 0];
const POPCORN_FULL_POT = 'twelve.popcorn.pot.golden';
const POPCORN_POT_ART_SIZE = { w: 166, h: 117 };
// Последними скатываются хлопья у правой кромки, откуда начинается струя.
const POPCORN_POT_FLAKES = [
    { x: 129, y: 38 }, { x: 123, y: 47 }, { x: 115, y: 54 }, { x: 132, y: 46 },
    { x: 128, y: 56 }, { x: 115, y: 62 }, { x: 97, y: 66 },
    { x: 124, y: 32 }, { x: 112, y: 26 }, { x: 104, y: 60 }, { x: 108, y: 51 }, { x: 103, y: 45 },
    { x: 114, y: 38 }, { x: 97, y: 53 }, { x: 95, y: 23 }, { x: 105, y: 18 },
    { x: 95, y: 34 }, { x: 88, y: 38 }, { x: 87, y: 62 }, { x: 84, y: 47 }, { x: 84, y: 27 },
    { x: 83, y: 13 }, { x: 78, y: 17 }, { x: 77, y: 57 }, { x: 75, y: 66 }, { x: 77, y: 37 }, { x: 67, y: 46 },
    { x: 67, y: 31 }, { x: 66, y: 23 }, { x: 66, y: 58 }, { x: 61, y: 64 }, { x: 55, y: 55 }, { x: 55, y: 33 },
    { x: 53, y: 21 }, { x: 55, y: 45 }, { x: 44, y: 46 }, { x: 44, y: 34 },
    { x: 47, y: 57 }, { x: 48, y: 52 }, { x: 36, y: 40 }, { x: 40, y: 52 },
].map((point, index) => ({ ...point, index })).sort((first, second) => first.y - second.y);
const POPCORN_POT_FLAKE_SIZES = [28, 29, 27, 28];
// Ближний ободок скрывает нижний ряд хлопьев до наклона.
const POPCORN_FRONT_RIM = [
    [24, 41], [30, 52], [38, 58], [50, 64], [64, 68], [83, 70],
    [102, 68], [117, 64], [131, 57], [140, 50], [143, 40],
];
const POPCORN_LANDING = { x: 93, y: 144 };
const POPCORN_SCATTER_X = [0, -9, 6, -4, 12, -14, 4];
const POPCORN_SCATTER_Y = [0, -2, -5, 1, -4, -6, -1];
const POPCORN_FLAKE_SIZE = [7, 9, 8];
const POPCORN_GOLDEN_FLAKE_SIZE = [15, 16, 15, 16];
const POPCORN_GOLDEN_LAUNCH_INTERVAL = POPCORN_LAST_LAUNCH / POPCORN_POT_FLAKES.length;
const POPCORN_PILE_CENTERS = [
    { x: 93, y: 144, delay: 0 },
    { x: 80, y: 136, delay: .13 },
    { x: 104, y: 132, delay: .25 },
];
const SHELL_CENTERS = MUSSEL_SHELL_OFFSETS.map(([x, y], index) => ({
    x: PLATE.x + x + MUSSEL_POSES[index][0], y: PLATE_FOOT + y + MUSSEL_POSES[index][1],
}));
const MUSSEL_PAIR_STAGES = ['raw', 'one', 'two', 'three', 'sauce'];
const OIL_SURFACE_Y = 147;
const ASSEMBLY_POURS = {
    mussels_sauce: { frame: 'twelve.mussels.spoon', mouth: { x: -0.44, y: 0.27 }, angle: 0.75, colors: SHELL_SAUCE },
    popcorn_oil: { frame: 'twelve.popcorn.oil.open', mouth: { x: 0, y: -0.45 }, angle: -1.95, colors: OIL_COLORS },
    mussels_cheese: { frame: 'twelve.raw.grated_parmesan', mouth: { x: -0.44, y: -0.12 }, angle: -0.85,
        colors: CHEESE_COLORS, grains: true },
};

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const lerp = (from, to, amount) => from + (to - from) * amount;

const draw = (ctx, atlas, frame, x, y) => atlas.draw(ctx, `twelve.${frame}`, x, y);

function fittedSize(atlas, frame, box) {
    const size = atlas.frameSize?.(frame);
    if (!size) return box;
    const scale = Math.min(box.w / size.width, box.h / size.height);
    return { w: size.width * scale, h: size.height * scale };
}

function small(ctx, atlas, frame, x, bottom, box = SOURCE_SIZE) {
    const { w, h } = fittedSize(atlas, frame, box);
    atlas.drawFrameBox(ctx, frame, { x: x - w / 2, y: bottom - h, w, h });
}

function drawTilted(ctx, atlas, frame, pose, box, mouth) {
    const { x, y, angle } = pose;
    const { w, h } = fittedSize(atlas, frame, box);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    atlas.drawFrameBox(ctx, frame, { x: -w / 2, y: -h / 2, w, h });
    ctx.restore();
    if (!mouth) return;
    const lip = rotatedMouth(mouth, { w, h }, angle);
    return { x: x + lip.x, y: y + lip.y };
}

function rotatedMouth(mouth, { w, h }, angle) {
    const x = mouth.x * w, y = mouth.y * h;
    const cos = Math.cos(angle), sin = Math.sin(angle);
    return { x: x * cos - y * sin, y: x * sin + y * cos };
}

export function drawTwelveServingSprite(ctx, atlas, frame) {
    drawVesselShadow(ctx, atlas, frame, PLATE.x, PLATE_FOOT);
    atlas.draw(ctx, frame, PLATE.x, PLATE_FOOT);
}

function assemblyFrame(layout, placed, tags) {
    const portion = id => twelvePortion({ id, tags });
    const first = Boolean(placed[0]);
    const second = Boolean(placed[1]);
    const all = placed.every(Boolean);
    switch (layout) {
        case 'mussels_sauce': {
            const count = placed.slice(1).filter(Boolean).length;
            const frame = count % 2 ? `fill_${count}` : MUSSEL_PAIR_STAGES[count / 2];
            return `twelve.mussels.tray.${frame}`;
        }
        case 'mussels_cheese': return portion(second ? 'mussels.cheese' : 'mussels.sauced');
        case 'noodles_serve':
            if (second && first) return twelveFinal('spicy_cream_noodles', tags);
            if (first) return `twelve.noodles.bowl.${twelveStage('spicy_cream_noodles', tags)}`;
            break;
        case 'mussels_serve':
            if (second && first) return twelveFinal('baked_mussels', tags);
            if (first) return `twelve.mussels.plate.${twelveStage('baked_mussels', tags)}`;
            break;
        case 'risotto_finish':
            if (all) return portion('risotto.finished');
            if (second) return `twelve.risotto.cheese.${twelveStage('risotto', tags)}`;
            return `twelve.risotto.finish_pan.${twelveStage('risotto', tags)}`;
        case 'risotto_serve':
            if (first) return twelveFinal('risotto', tags);
            break;
        case 'popcorn_oil':
            if (first) return 'twelve.popcorn.pot.oil';
            break;
        case 'popcorn_kernels':
            if (all) return 'twelve.popcorn.pot.closed';
            if (second) return 'twelve.popcorn.pot.kernels_raw';
            break;
        case 'popcorn_salt': return portion('popcorn.popped');
        case 'popcorn_serve':
            if (first) return twelveFinal('popcorn', tags);
            break;
    }
    return PLATE_LAYOUTS[layout].frame;
}

function plateCarryPose(home, gesture, height, tilt, angle) {
    return {
        x: home.x + gesture.last.x - gesture.start.x,
        y: home.y + ASSEMBLY_SOURCE_FOOT_OFFSET - height / 2 + gesture.last.y - gesture.start.y - 7 * tilt,
        angle: angle * tilt,
    };
}

function keepPotInScene(pose, { w, h }, viewTop) {
    const outline = POT_OUTLINE.map(point => rotatedMouth(point, { w, h }, pose.angle));
    const left = Math.min(...outline.map(point => point.x));
    const right = Math.max(...outline.map(point => point.x));
    const top = Math.min(...outline.map(point => point.y));
    const bottom = Math.max(...outline.map(point => point.y));
    pose.x = clamp(pose.x, POT_SCENE_MARGIN_PX - left, W - right - POT_SCENE_MARGIN_PX);
    pose.y = clamp(pose.y, viewTop - top + POT_SCENE_MARGIN_PX, COUNTER_FOOT - bottom);
    return pose;
}

function potCarryPose(atlas, frame, target, home, gesture, tilt, viewTop) {
    const size = fittedSize(atlas, frame, POT_CARRY_SIZE);
    const carry = plateCarryPose(home, gesture, size.h, tilt, POT_TIP_RAD);
    const lipAtFullSize = rotatedMouth(POT_LIP, size, carry.angle);
    const top = Math.min(...POT_OUTLINE.map(point => rotatedMouth(point, size, carry.angle).y));
    const headroom = target.y - viewTop - POT_SCENE_MARGIN_PX - POPCORN_MIN_LIP_CLEARANCE;
    const scale = lerp(1, clamp(headroom / (lipAtFullSize.y - top), .5, 1), tilt);
    const fitted = { w: size.w * scale, h: size.h * scale };
    const lip = rotatedMouth(POT_LIP, fitted, carry.angle);
    return keepPotInScene({
        x: lerp(carry.x, target.x - lip.x, tilt),
        y: lerp(carry.y, target.y - target.lift - lip.y, tilt),
        angle: carry.angle, size: fitted,
    }, fitted, viewTop);
}

function potTransferTarget(layout) {
    const target = POT_TRANSFERS[layout];
    const scale = servingScale(layout) * tableSetting(layout).scale;
    const offset = tableSetting(layout);
    return {
        ...target,
        x: PLATE.x + offset.x + (target.x - PLATE.x) * scale,
        y: PLATE.y + offset.y + (target.y - PLATE.y) * scale,
        lift: target.lift * scale,
    };
}

function drawPopcornPotShadow(ctx, atlas, x, foot, scale = 1) {
    const w = POPCORN_POT_SHADOW_SIZE.w * scale;
    const h = POPCORN_POT_SHADOW_SIZE.h * scale;
    atlas.drawFrameBox(ctx, 'serve.shadow', { x: x - w / 2, y: foot - h * 0.68, w, h });
}

function drawFallingPopcorn(ctx, atlas, lip, progress, stage) {
    const { x, y, radiusX, radiusY } = POPCORN_BOWL_OPENING;
    const burnt = stage.startsWith('burnt');
    const underpopped = stage.endsWith('kernels');
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x + radiusX, 0);
    ctx.lineTo(x + radiusX, y);
    ctx.ellipse(x, y, radiusX, radiusY, 0, 0, Math.PI);
    ctx.lineTo(x - radiusX, 0);
    ctx.closePath();
    ctx.clip();
    const golden = stage === 'golden';
    const interval = golden ? POPCORN_GOLDEN_LAUNCH_INTERVAL : POPCORN_PARTICLE_INTERVAL;
    const count = golden ? POPCORN_POT_FLAKES.length : Math.floor(POPCORN_LAST_LAUNCH / interval) + 1;
    for (let index = 0; index < count; index++) {
        const fall = (progress - index * interval) / POPCORN_FALL;
        if (fall < 0 || fall > 1) continue;
        const grain = underpopped && index % UNDERPOPPED_FLAKE_INTERVAL !== 0;
        const charred = burnt && (grain ? index % 4 === 1 : !underpopped && index % 3 === 1);
        const flakeIndex = golden ? count - 1 - index : index;
        const flake = flakeIndex % POPCORN_GOLDEN_FLAKE_SIZE.length;
        const frame = golden ? `twelve.popcorn.flake.golden.${flake}` :
            `twelve.popcorn.${grain ? 'grain' : 'flake'}${charred ? '.burnt' : ''}`;
        const scatter = index % POPCORN_SCATTER_X.length;
        const spread = POPCORN_SCATTER_X[scatter];
        // Через кромку хлопья сначала уходят вбок, пока падение ещё не набрало скорость.
        const reach = 1 - (1 - fall) ** 3;
        const scatterProgress = clamp((fall - POPCORN_SCATTER_START) / (1 - POPCORN_SCATTER_START), 0, 1);
        const particleX = lerp(lip.x, POPCORN_LANDING.x, reach) + spread * scatterProgress;
        const particleY = lerp(lip.y, POPCORN_LANDING.y + POPCORN_SCATTER_Y[scatter], fall ** 2);
        const flakeSize = golden ? POPCORN_GOLDEN_FLAKE_SIZE[flake] :
            POPCORN_FLAKE_SIZE[index % POPCORN_FLAKE_SIZE.length];
        const size = grain ? POPCORN_GRAIN_SIZE : flakeSize;
        small(ctx, atlas, frame, particleX, particleY + size / 2, { w: size, h: size });
    }
    ctx.restore();
}

function drawRemainingFlakes(ctx, atlas, box, remaining) {
    const count = Math.floor(POPCORN_POT_FLAKES.length * remaining);
    const scale = box.w / POPCORN_POT_ART_SIZE.w;
    const heightScale = box.h / POPCORN_POT_ART_SIZE.h;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(box.x, box.y);
    for (const [x, y] of POPCORN_FRONT_RIM) ctx.lineTo(box.x + x * scale, box.y + y * heightScale);
    ctx.lineTo(box.x + box.w, box.y);
    ctx.closePath();
    ctx.clip();
    for (const { x, y, index } of POPCORN_POT_FLAKES) {
        if (index >= count) continue;
        const size = POPCORN_POT_FLAKE_SIZES[index % POPCORN_POT_FLAKE_SIZES.length] * scale;
        const centerX = box.x + x * scale;
        const centerY = box.y + y * heightScale;
        ctx.save();
        ctx.translate(centerX, centerY);
        if (index % 2) ctx.scale(-1, 1);
        const flake = index % POPCORN_GOLDEN_FLAKE_SIZE.length;
        small(ctx, atlas, `twelve.popcorn.flake.golden.${flake}`, 0, size / 2, { w: size, h: size });
        ctx.restore();
    }
    ctx.restore();
}

function drawEmptyingPopcornPot(ctx, atlas, source, empty, pose, progress) {
    const remaining = clamp(1 - progress / POPCORN_LAST_LAUNCH, 0, 1);
    const { w, h } = pose.size ?? fittedSize(atlas, source, POT_CARRY_SIZE);
    const box = { x: -w / 2, y: -h / 2, w, h };
    ctx.save();
    ctx.translate(pose.x, pose.y);
    ctx.rotate(pose.angle);
    const golden = source === POPCORN_FULL_POT;
    const turned = pose.angle >= POPCORN_HANDLE_TURN_RAD && atlas.has?.(empty + '.pour');
    const suffix = turned ? '.pour' : '';
    const original = remaining === 1 ? source : empty;
    if (turned) atlas.drawFrameBox(ctx, 'pour.popcorn.rear', box);
    atlas.drawFrameBox(ctx, original + suffix, box);
    if (golden && remaining > 0 && remaining < 1) {
        drawRemainingFlakes(ctx, atlas, box, remaining);
    } else if (remaining > 0 && remaining < 1) {
        ctx.save();
        const edge = w * lerp(POPCORN_CONTENTS_EDGE.right, POPCORN_CONTENTS_EDGE.left, remaining);
        ctx.beginPath();
        ctx.moveTo(w / 2, box.y);
        for (const [index, scallop] of POPCORN_CONTENTS_CONTOUR.entries()) {
            const fraction = index / (POPCORN_CONTENTS_CONTOUR.length - 1);
            ctx.lineTo(edge + scallop, box.y + fraction * h);
        }
        ctx.lineTo(w / 2, h / 2);
        ctx.closePath();
        ctx.clip();
        atlas.drawFrameBox(ctx, source + suffix, box);
        ctx.restore();
    }
    if (turned) atlas.drawFrameBox(ctx, 'pour.popcorn.handle', box);
    ctx.restore();
    const lip = rotatedMouth(POT_LIP, { w, h }, pose.angle);
    return { x: pose.x + lip.x, y: pose.y + lip.y };
}

function drawPotTransfer(ctx, atlas, layout, portion, recipe, home, motion, progress) {
    const target = potTransferTarget(layout);
    const source = portionFrame(portion, recipe);
    const { release, viewTop = 0 } = motion ?? {};
    const tapped = release && !release.start;
    const lead = tapped ? POPCORN_TAP_LIFT : release?.start ? POPCORN_DRAG_TILT : 0;
    const gesture = { start: release?.start ?? home, last: release?.point ?? PLATE };
    if (progress < lead) {
        const lift = clamp(progress / lead, 0, 1);
        if (tapped) gesture.last = { x: lerp(home.x, target.x, lift), y: lerp(home.y, target.y, lift) };
        const pose = potCarryPose(atlas, source, target, home, gesture, lift, viewTop);
        drawEmptyingPopcornPot(ctx, atlas, source, target.empty, pose, 0);
        return;
    }
    progress = (progress - lead) / (1 - lead);
    const pose = potCarryPose(atlas, source, target, home, gesture, 1, viewTop);
    const clearing = clamp((progress - POT_SETTLED_AT) / (1 - POT_SETTLED_AT), 0, 1);
    const fullSize = fittedSize(atlas, source, POT_CARRY_SIZE);
    const emptyHeight = fittedSize(atlas, target.empty, POT_CARRY_SIZE).h;
    pose.x = lerp(pose.x, home.x, clearing);
    pose.y = lerp(pose.y, home.y + 13 - emptyHeight / 2, clearing);
    pose.angle *= 1 - clearing;
    pose.size = { w: lerp(pose.size.w, fullSize.w, clearing), h: lerp(pose.size.h, fullSize.h, clearing) };
    keepPotInScene(pose, pose.size, viewTop);
    const lip = drawEmptyingPopcornPot(ctx, atlas, source, target.empty, pose, progress);
    if (!clearing) {
        const scale = servingScale(layout) * tableSetting(layout).scale;
        const offset = tableSetting(layout);
        const opening = {
            x: PLATE.x + (lip.x - PLATE.x - offset.x) / scale,
            y: PLATE.y + (lip.y - PLATE.y - offset.y) / scale,
        };
        ctx.save();
        ctx.translate(offset.x, offset.y);
        withServingSize(ctx, layout, () => {
            drawFallingPopcorn(ctx, atlas, opening, progress, twelveStage('popcorn', portion.tags));
        });
        ctx.restore();
    }
}

function drawFillingPopcornBowl(ctx, atlas, frame, fill) {
    ctx.save();
    ctx.beginPath();
    withServingSize(ctx, atlas.servingLayout, () => {
        for (const { x, y, delay } of POPCORN_PILE_CENTERS) {
            const growth = (fill - delay) / (1 - delay);
            if (growth <= 0) continue;
            const width = 49 * Math.sqrt(growth);
            const height = 37 * growth;
            ctx.moveTo(x + width, y);
            ctx.ellipse(x, y, width, height, 0, 0, Math.PI * 2);
        }
    });
    ctx.clip();
    atlas.draw(ctx, frame, PLATE.x, PLATE_FOOT);
    ctx.restore();
}

function platePourLanding(layout, slot) {
    if (layout === 'mussels_sauce') return SHELL_CENTERS[slot - 1];
    return { x: PLATE.x, y: layout === 'popcorn_oil' ? OIL_SURFACE_Y : PLATE.y - 5 };
}

function platePourPose(atlas, layout, slot, home, gesture, tilt) {
    const pour = ASSEMBLY_POURS[layout];
    const size = fittedSize(atlas, pour.frame, SOURCE_SIZE);
    const pose = plateCarryPose(home, gesture, size.h, tilt, pour.angle);
    const landing = platePourLanding(layout, slot);
    const lip = rotatedMouth(pour.mouth, size, pose.angle);
    return {
        x: lerp(pose.x, landing.x + 2 - lip.x, tilt),
        y: lerp(pose.y, landing.y - 12 - lip.y, tilt),
        angle: pose.angle,
    };
}

function drawPlatePour(ctx, atlas, layout, release, time) {
    const pour = ASSEMBLY_POURS[layout];
    if (!pour) return;
    const landing = platePourLanding(layout, release.index);
    const remaining = 1 - (time - release.at) / TOOL_MOTION_SEC;
    const home = PLATE_LAYOUTS[layout].homes[release.index];
    const gesture = { start: release.start ?? home, last: release.point };
    const pose = platePourPose(atlas, layout, release.index, home, gesture, targetLean(release.point, PLATE_APPROACH, 1.3));
    const mouth = drawTilted(ctx, atlas, pour.frame, pose, SOURCE_SIZE, pour.mouth);
    const bend = clamp(landing.x - mouth.x, -17, 17);
    drawDoseStream(ctx, mouth, landing.y, bend, 0.55, time, pour.colors, pour.grains, remaining);
}

function drawMusselCheese(ctx, atlas, release, progress, time) {
    const layout = 'mussels_cheese';
    const { frame, homes } = PLATE_LAYOUTS[layout];
    const coated = 'twelve.mussels.tray.cheese';
    const amount = clamp((progress - MUSSEL_CHEESE_DEPOSIT_AT) /
        (MUSSEL_CHEESE_RETURN_AT - MUSSEL_CHEESE_DEPOSIT_AT), 0, 1);
    atlas.draw(ctx, amount === 1 ? coated : frame, PLATE.x, PLATE_FOOT);
    if (amount > 0 && amount < 1) {
        ctx.save();
        ctx.globalAlpha *= amount;
        atlas.draw(ctx, coated, PLATE.x, PLATE_FOOT);
        ctx.restore();
    }

    const home = homes[1];
    const foot = home.y + ASSEMBLY_SOURCE_FOOT_OFFSET;
    if (progress >= MUSSEL_CHEESE_SETTLED_AT) {
        small(ctx, atlas, MUSSEL_CHEESE_EMPTY, home.x, foot, SOURCE_SIZE);
        return;
    }
    const pour = ASSEMBLY_POURS[layout];
    const size = fittedSize(atlas, pour.frame, SOURCE_SIZE);
    const rested = { x: home.x, y: foot - size.h / 2, angle: 0 };
    const aim = PLATE_LAYOUTS[layout].zones[1];
    const target = release?.start ? release.point : aim;
    const gesture = { start: release?.start ?? home, last: target };
    const tip = release?.start ? targetLean(target, PLATE_APPROACH, 1.3) : 1;
    const lifted = platePourPose(atlas, layout, 1, home, gesture, tip);
    const from = release?.start ? lifted : rested;
    const reach = clamp(progress / MUSSEL_CHEESE_LIFT_END, 0, 1);
    const returning = clamp((progress - MUSSEL_CHEESE_RETURN_AT) /
        (MUSSEL_CHEESE_SETTLED_AT - MUSSEL_CHEESE_RETURN_AT), 0, 1);
    const pose = {
        x: lerp(lerp(from.x, lifted.x, reach), rested.x, returning),
        y: lerp(lerp(from.y, lifted.y, reach), rested.y, returning),
        angle: lerp(lerp(from.angle, lifted.angle, reach), 0, returning),
    };
    const dish = progress < MUSSEL_CHEESE_EMPTY_AT ? pour.frame : MUSSEL_CHEESE_EMPTY;
    const mouth = drawTilted(ctx, atlas, dish, pose, SOURCE_SIZE, pour.mouth);
    if (progress >= MUSSEL_CHEESE_LIFT_END && progress < MUSSEL_CHEESE_RETURN_AT) {
        const landing = platePourLanding(layout, 1);
        const remaining = clamp(1 - (progress - MUSSEL_CHEESE_EMPTY_AT) /
            (MUSSEL_CHEESE_RETURN_AT - MUSSEL_CHEESE_EMPTY_AT), 0, 1);
        drawDoseStream(ctx, mouth, landing.y, landing.x - mouth.x, 0.7, time, pour.colors, true, remaining);
    }
}

function drawMusselShell(ctx, atlas, { frame, x, y, angle }) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    atlas.draw(ctx, frame, 0, 0);
    ctx.restore();
}

function drawMusselLoading(ctx, atlas, state, controls, progress, release) {
    const { frame, homes } = PLATE_LAYOUTS.mussels_tray;
    const home = homes[0];
    const placed = Boolean(state.placements[0]);
    const carry = controls?.carry;
    const shift = !placed && carry?.origin
        ? { x: carry.x - carry.origin.x, y: carry.y - carry.origin.y } : { x: 0, y: 0 };
    const sourceX = home.x + shift.x;
    const sourceFoot = MUSSEL_STOCK_FOOT + shift.y;
    const releaseX = release?.start ? home.x + release.point.x - release.start.x : sourceX;
    const releaseFoot = release?.start ? MUSSEL_STOCK_FOOT + release.point.y - release.start.y : sourceFoot;
    const elapsed = placed ? progress * MUSSEL_TRANSFER_SEC : 0;
    const complete = elapsed >= MUSSEL_LAST_LANDING_SEC;
    const tray = complete ? 'twelve.mussels.tray.raw' : frame;
    atlas.draw(ctx, 'serve.shadow', PLATE.x, MUSSEL_LOADING_TRAY_FOOT + 1);
    atlas.draw(ctx, tray, PLATE.x, MUSSEL_LOADING_TRAY_FOOT);
    atlas.draw(ctx, 'serve.shadow', sourceX, sourceFoot + 1);
    atlas.draw(ctx, 'twelve.mussels.plate.empty', sourceX, sourceFoot);
    if (complete) return;

    let activeShell;
    for (const [index, [dx, dy]] of MUSSEL_SHELL_OFFSETS.entries()) {
        const time = elapsed - MUSSEL_START_SEC - index * MUSSEL_STEP_SEC;
        const travel = clamp(time / MUSSEL_STEP_SEC, 0, 1);
        const [offsetX, offsetY, angle] = MUSSEL_POSES[index];
        const restX = lerp(releaseX, PLATE.x, travel) + dx + offsetX;
        const foot = lerp(releaseFoot, MUSSEL_LOADING_TRAY_FOOT, travel);
        const hop = Math.sin(Math.PI * travel) * MUSSEL_LIFT_PX;
        const frame = `twelve.mussels.transfer.${index}`;
        const pose = { frame, x: restX, y: foot + dy + offsetY - hop, angle };
        if (travel > 0 && travel < 1) activeShell = pose;
        else drawMusselShell(ctx, atlas, pose);
    }
    if (activeShell) drawMusselShell(ctx, atlas, activeShell);
    if (!placed && controls?.targetPortion) {
        const target = PLATE_LAYOUTS.mussels_tray.zones[0];
        ctx.save();
        ctx.strokeStyle = '#fff1cb';
        ctx.beginPath();
        ctx.ellipse(target.x, target.y, target.radiusX, target.radiusY, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    }
}

function drawRisottoFinish(ctx, atlas, tags, slot, progress) {
    const stage = twelveStage('risotto', tags);
    const base = `twelve.risotto.finish_pan.${stage}`;
    const finished = `twelve.risotto.finish.${stage}`;
    if (slot === 1) {
        atlas.draw(ctx, base, PLATE.x, PLATE_FOOT);
        if (progress < TRANSFER_LAND) return;
        const cheese = `twelve.risotto.cheese.${stage}`;
        atlas.draw(ctx, cheese, PLATE.x, PLATE_FOOT);
    } else {
        atlas.draw(ctx, `twelve.risotto.cheese.${stage}`, PLATE.x, PLATE_FOOT);
        ctx.save();
        ctx.globalAlpha *= progress;
        atlas.draw(ctx, finished, PLATE.x, PLATE_FOOT);
        ctx.restore();
        const melting = 1 - progress;
        const butter = { w: RISOTTO_BUTTER_SIZE.w * melting, h: RISOTTO_BUTTER_SIZE.h * melting };
        small(ctx, atlas, 'big.butter', PLATE.x - 12 + 5 * progress, RISOTTO_BUTTER_FOOT + 3, butter);
    }
    small(ctx, atlas, 'twelve.risotto.spatula', PLATE.x + 18 + 7 * Math.sin(progress * Math.PI * 2),
        RISOTTO_BUTTER_FOOT - 3, STIR_SPOON_BOX);
}

function drawIngredientTransfer(ctx, atlas, source, full, home, target, progress, time, noodles = false) {
    const height = fittedSize(atlas, full, source.box).h;
    const pouring = progress < TRANSFER_LAND;
    const returnProgress = clamp((progress - TRANSFER_LAND) / (1 - TRANSFER_LAND), 0, 1);
    const reach = 1 - returnProgress;
    const angle = source.angle * reach;
    const mouth = rotatedMouth(source.mouth, fittedSize(atlas, full, source.box), source.angle);
    const pose = {
        x: lerp(home.x, target.x + 4 - mouth.x, reach),
        y: lerp(home.y - height / 2, target.y - 12 - mouth.y, reach),
        angle,
    };
    const lip = drawTilted(ctx, atlas, source.empty, pose, source.box, source.mouth);
    if (!pouring) return;
    const fall = progress / TRANSFER_LAND;
    if (noodles) {
        const width = lerp(29, 22, fall);
        atlas.drawFrameBox(ctx, 'twelve.noodles.transfer', {
            x: lerp(lip.x, target.x, fall) - width / 2,
            y: lerp(lip.y, target.y, fall ** 2) - 7,
            w: width, h: 14,
        });
    } else {
        drawDoseStream(ctx, lip, target.y, target.x - lip.x, 0.62, time, CHEESE_COLORS, true, 1 - fall);
    }
}

const TWELVE_GUIDES = {
    popcorn_oil: { x: PLATE.x, y: 145, radiusX: 23, radiusY: 8 },
    popcorn_kernels: { x: PLATE.x, y: 145, radiusX: 23, radiusY: 8 },
    popcorn_salt: { x: PLATE.x, y: 132, radiusX: 22, radiusY: 8 },
    popcorn_serve: POPCORN_BOWL_OPENING,
    risotto_finish: { x: PLATE.x - 4, y: 151, radiusX: 16, radiusY: 7 },
    mussels_cheese: { x: PLATE.x, y: 137, radiusX: 24, radiusY: 15 },
};

function drawTwelveGuide(ctx, state, controls) {
    if (!controls?.targetPortion || state.phase !== 'plating') return;
    let guide = TWELVE_GUIDES[state.layout];
    if (state.layout === 'mussels_sauce') {
        const offset = MUSSEL_SHELL_OFFSETS[state.placements.indexOf(null) - 1];
        if (offset) guide = { x: PLATE.x + offset[0], y: PLATE_FOOT + offset[1] - 5, radiusX: 6, radiusY: 4 };
    }
    if (!guide) return;
    ctx.save();
    ctx.beginPath();
    withServingSize(ctx, state.layout, () =>
        ctx.ellipse(guide.x, guide.y, guide.radiusX, guide.radiusY, 0, 0, Math.PI * 2));
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#38271A70';
    ctx.stroke();
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#FFF1D2';
    ctx.stroke();
    ctx.restore();
}

export function drawTwelvePlate(ctx, atlas, state, portions, recipe, controls, progress = 1, motion) {
    const { layout, placements } = state;
    if (!Object.hasOwn(TWELVE_PLATES, layout)) return false;
    if (layout === 'mussels_tray') {
        drawMusselLoading(ctx, atlas, state, controls, progress, motion?.release);
        return true;
    }
    if (layout === 'mussels_cheese' && placements[1]) {
        drawMusselCheese(ctx, atlas, motion?.release, progress, motion?.time);
        return true;
    }
    const tags = portions.flatMap(portion => portion?.tags ?? []);
    const frame = assemblyFrame(layout, placements, tags);
    const { frame: empty, homes, layers } = PLATE_LAYOUTS[layout];
    const cheeseAdded = layout === 'risotto_finish' && placements[1];
    const cheeseRelease = cheeseAdded && motion?.release?.index === 1;
    const pouring = motion?.release && !motion.grip && motion.time - motion.release.at < TOOL_MOTION_SEC;
    const potTarget = POT_TRANSFERS[layout];
    const transferring = potTarget && placements[0] && progress < 1;
    const fillStart = POPCORN_FALL;
    const tapped = motion?.release && !motion.release.start;
    const lead = tapped ? POPCORN_TAP_LIFT : motion?.release?.start ? POPCORN_DRAG_TILT : 0;
    const fallProgress = (progress - lead) / (1 - lead);
    const filling = transferring ? clamp((fallProgress - fillStart) / (POT_SETTLED_AT - fillStart), 0, 1) : 1;
    const artwork = PLATE_LAYOUTS[layout].zone === 'serve' ? servingArtwork(atlas, recipe.id, layout) : atlas;
    if (potTarget && controls && !transferring && !motion?.grip) {
        const home = homes[0];
        drawPopcornPotShadow(ctx, atlas, home.x, home.y + ASSEMBLY_SOURCE_FOOT_OFFSET);
    }
    if (potTarget && placements[0]) {
        const home = homes[0];
        if (transferring && filling === 1) drawPotTransfer(ctx, atlas, layout, portions[0], recipe, home, motion, progress);
        else if (!transferring && controls) small(ctx, atlas, potTarget.empty, home.x, home.y + ASSEMBLY_SOURCE_FOOT_OFFSET, POT_CARRY_SIZE);
    }
    const drawServing = () => {
        if (layout === 'risotto_finish' && motion?.release?.index > 0) {
            const blended = clamp((motion.time - motion.release.at) / RISOTTO_BLEND_SEC, 0, 1);
            if (blended < 1) {
                drawRisottoFinish(ctx, atlas, tags, motion.release.index, blended);
                return;
            }
        }
        const plate = filling < 1 ? empty : frame;
        if (layout.startsWith('popcorn_') && !potTarget) {
            drawPopcornPotShadow(ctx, atlas, PLATE.x, PLATE_FOOT, 0.7);
        }
        drawTwelveServingSprite(ctx, artwork, plate);
        if (filling > 0 && filling < 1) {
            drawFillingPopcornBowl(ctx, artwork, frame, filling);
        }
    };
    const shifted = potTarget && (controls || transferring);
    const offset = tableSetting(layout);
    if (shifted) {
        ctx.save();
        ctx.translate(PLATE.x + offset.x, PLATE.y + offset.y);
        ctx.scale(offset.scale, offset.scale);
        ctx.translate(-PLATE.x, -PLATE.y);
    }
    if (artwork.servingLayout) drawServing();
    else withServingSize(ctx, layout, drawServing);
    drawTwelveGuide(ctx, state, controls);
    if (shifted) ctx.restore();
    if (layout === 'popcorn_oil' && !motion?.release && placements[0] && progress < 0.75) {
        atlas.drawFrameBox(ctx, 'twelve.popcorn.oil.pour', { x: 92, y: 76, w: 38, h: 65 });
    }
    const next = placements.indexOf(null);
    const sourceSlots = layers ?? portions.map((_, index) => index);
    sourceSlots.forEach((source, slot) => {
        const portion = portions[source];
        if (!homes[slot] || placements[slot] || layers && slot !== next || !portion || !controls) return;
        if (controls.hiddenSources?.has(slot) || controls.hideCarry && controls.carry?.portion === portion.id) return;
        if (layout === 'mussels_sauce' && pouring) return;
        const gesture = slot === next && controls.grabbed === portion.id ? motion?.grip : null;
        const pour = ASSEMBLY_POURS[layout];
        const risottoButter = layout === 'risotto_finish' && portion.id === 'butter';
        let frame = risottoButter ? 'big.butter' : portionFrame(portion, recipe);
        const lid = layout === 'popcorn_kernels' && slot === 2;
        if (lid) frame = 'twelve.popcorn.lid';
        if (layout === 'mussels_sauce') frame = pour.frame;
        let box = risottoButter ? RISOTTO_BUTTER_SIZE : SOURCE_SIZE;
        if (lid) box = POPCORN_LID_SIZE;
        if (potTarget) box = POT_CARRY_SIZE;
        const bottom = homes[slot].y + ASSEMBLY_SOURCE_FOOT_OFFSET;
        if (!gesture) {
            if (!potTarget && frame.startsWith('twelve.popcorn.pot.')) {
                drawPopcornPotShadow(ctx, atlas, homes[slot].x, bottom, box.w / POT_CARRY_SIZE.w);
            }
            if (potTarget && frame === POPCORN_FULL_POT) {
                const { h } = fittedSize(atlas, frame, box);
                const pose = { x: homes[slot].x, y: bottom - h / 2, angle: 0 };
                drawEmptyingPopcornPot(ctx, atlas, frame, potTarget.empty, pose, 0);
            } else small(ctx, atlas, frame, homes[slot].x, bottom, box);
            return;
        }
        const approach = potTarget ? {
            ...PLATE_APPROACH, x: PLATE.x + offset.x,
            y: PLATE.y + offset.y + (POPCORN_BOWL_OPENING.y - PLATE.y) * servingScale(layout),
        } : PLATE_APPROACH;
        const tilt = targetLean(gesture.last, approach, pour ? 1.3 : 2);
        const size = fittedSize(atlas, frame, box);
        const home = { ...homes[slot], y: bottom - ASSEMBLY_SOURCE_FOOT_OFFSET };
        const pose = plateCarryPose(home, gesture, size.h, potTarget ? 0 : tilt, 0);
        if (lid) {
            pose.x = lerp(pose.x, PLATE.x, tilt);
            pose.y = lerp(pose.y, POPCORN_LID_CENTER_Y, tilt);
        }
        if (potTarget) keepPotInScene(pose, size, motion?.viewTop ?? 0);
        if (potTarget && frame === POPCORN_FULL_POT) {
            drawEmptyingPopcornPot(ctx, atlas, frame, potTarget.empty, pose, 0);
        } else drawTilted(ctx, atlas, frame, pose, pose.size ?? box);
    });
    if (pouring) drawPlatePour(ctx, atlas, layout, motion.release, motion.time);
    if (cheeseAdded) {
        const home = { x: homes[1].x, y: homes[1].y + ASSEMBLY_SOURCE_FOOT_OFFSET };
        const age = cheeseRelease ? (motion.time - motion.release.at) / RISOTTO_BLEND_SEC : 1;
        if (age < 1) {
            const source = { ...RISOTTO_CHEESE_SOURCE, box: SOURCE_SIZE };
            const surface = { x: PLATE.x - 11, y: RISOTTO_BUTTER_FOOT + 3 };
            drawIngredientTransfer(ctx, atlas, source, 'twelve.raw.grated_parmesan', home, surface, age, motion.time);
        } else small(ctx, atlas, RISOTTO_CHEESE_SOURCE.empty, home.x, home.y);
    }
    if (transferring && filling < 1) drawPotTransfer(ctx, atlas, layout, portions[0], recipe, homes[0], motion, progress);
    return true;
}

function noodlesFrame(state) {
    const { twelveProduct, zone, phase, actions, foodTags, result } = state;
    const cold = phase === 'ready';
    const hot = ['overdone', 'burnt', 'monolith'].includes(zone);
    if (twelveProduct === 'noodles_boil') {
        if (cold) return 'noodles.pot.empty';
        if (hot) return 'noodles.pot.soft';
        return `noodles.pot.${zone === 'golden' ? 'golden' : 'pale'}`;
    }
    if (twelveProduct === 'noodles_sauce') return noodleSauceFrame(actions, hot);
    return noodleTossFrame({ actions, foodTags, outcome: result?.outcome ?? zone });
}

function risottoFrame(state) {
    const { zone, phase, twelveProduct, result, pouredAt, t } = state;
    if (twelveProduct === 'risotto_toast') {
        if (phase === 'ready') return 'risotto.pan.empty';
        if (['overdone', 'burnt', 'monolith'].includes(zone)) return 'risotto.pan.stuck';
        const stocked = risottoStocked(t);
        const stage = phase === 'done' ? 'toast' : ['empty', 'oil', 'onion', 'toast'][stocked];
        return `risotto.pan.${stage}`;
    }
    const outcome = TWELVE_DISHES.risotto.includes(result?.outcome) ? result.outcome : risottoFault(state);
    if (pouredAt === null && outcome === 'wet') return 'risotto.pan.toast';
    return `risotto.pan.${outcome}`;
}

function popcornFrame(state, shaking) {
    if (state.result) {
        const outcome = state.result.outcome;
        return `popcorn.pot.${TWELVE_DISHES.popcorn.includes(outcome) ? outcome : popcornFault(state)}`;
    }
    if (state.phase === 'ready' || !shaking && state.zone === 'raw' && state.t < 1) return 'popcorn.pot.closed';
    if (['overdone', 'burnt'].includes(state.zone)) return `popcorn.pot.${popcornFault(state)}`;
    if (state.actions >= POPCORN_SHAKES) return 'popcorn.pot.popping';
    return 'popcorn.pot.first';
}

function targetLean(point, target, reach = 2) {
    const approach = Math.hypot((point.x - target.x) / target.radiusX, (point.y - target.y) / target.radiusY);
    return clamp((reach - approach) / 1.15, 0, 1);
}

function brothPoint([x, y], size, angle) {
    const offset = { x: x / BROTH_GLASS_TEXTURE.w - 0.5, y: y / BROTH_GLASS_TEXTURE.h - 0.5 };
    return rotatedMouth(offset, size, angle);
}

function drawBrothLiquid(ctx, size, angle, tilt, portions, lipY) {
    if (!portions) return;
    const lowerPortion = Math.floor(portions);
    const depth = lerp(BROTH_LEVEL_Y[lowerPortion], BROTH_LEVEL_Y[Math.ceil(portions)], portions - lowerPortion);
    const restLevel = brothPoint([BROTH_LEVEL_CENTER_X, depth], size, angle).y;
    const level = lerp(restLevel, lipY, tilt ** 2);
    const wall = BROTH_WALL.map(point => brothPoint(point, size, angle));
    const surface = [];
    for (let index = 0; index < wall.length; index++) {
        const from = wall[index];
        const to = wall[(index + 1) % wall.length];
        if ((from.y > level) === (to.y > level)) continue;
        surface.push(lerp(from.x, to.x, (level - from.y) / (to.y - from.y)));
    }
    if (surface.length < 2) return;
    const left = Math.min(...surface);
    const right = Math.max(...surface);
    const radius = (right - left) / 2;
    const center = left + radius;
    const surfaceDepth = Math.min(radius * 0.29, size.h / 13);
    if (surfaceDepth <= 0) return;

    ctx.save();
    ctx.beginPath();
    for (const point of wall) ctx.lineTo(point.x, point.y);
    ctx.closePath();
    ctx.clip();
    const body = ctx.createRadialGradient(center, level, 0, center, level, size.h / 2);
    body.addColorStop(0, '#efb34d99');
    body.addColorStop(0.65, '#d897347f');
    body.addColorStop(1, '#be751b77');
    ctx.fillStyle = body;
    ctx.fillRect(-size.h, level, size.h * 2, size.h);
    ctx.beginPath();
    ctx.ellipse(center, level, radius, surfaceDepth, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd57870';
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(center, level, radius, surfaceDepth, 0, Math.PI * 0.22, Math.PI * 0.84);
    ctx.lineWidth = 0.5;
    ctx.strokeStyle = '#fff0bdad';
    ctx.stroke();
    ctx.restore();
}

function drawBroth(ctx, atlas, state, target, reduce, grip, release) {
    if (!atlas.has(BROTH_GLASS)) return;
    const age = state.t - state.toolAt;
    const approachSec = release ? 0 : BROTH_APPROACH_SEC;
    const pourAge = age - approachSec;
    const returning = clamp((pourAge - TOOL_MOTION_SEC) / BROTH_APPROACH_SEC, 0, 1);
    const pouring = !reduce && state.lastTool === 'pour' && returning < 1;
    const gesture = grip?.twelveTool === 'pour' ? grip : pouring ? release : null;
    const remaining = BROTH_PORTIONS - state.brothPortions;
    const stream = pouring && pourAge >= 0 ? clamp(1 - pourAge / TOOL_MOTION_SEC, 0, 1) : 0;
    const size = fittedSize(atlas, BROTH_GLASS, BROTH_GLASS_SIZE);
    const rest = { x: BROTH.x, y: BROTH.y - size.h / 2 };
    const heldTilt = gesture ? targetLean(gesture.last, target) : 0;
    let tilt = remaining ? heldTilt : 0;
    if (pouring) tilt = lerp(heldTilt, 1, clamp(age / BROTH_APPROACH_SEC, 0, 1));
    const tiltShown = tilt * (1 - (pouring ? returning : 0));
    const previousPortions = remaining + Number(pouring);
    const liquid = remaining + (pouring && pourAge < 0 ? 1 : stream);
    const angle = tiltShown * (BROTH_TIP_RAD[previousPortions - 1] ?? 0);
    const lip = brothPoint(BROTH_MOUTH, size, angle);
    const x = gesture ? rest.x + gesture.last.x - gesture.start.x : rest.x;
    const y = gesture ? rest.y + gesture.last.y - gesture.start.y : rest.y;
    const retreat = pouring ? returning : 0;
    const centerX = lerp(lerp(x, target.x + 4 + lip.x, tilt), rest.x, retreat);
    const centerY = lerp(lerp(y, target.y - BROTH_LIP_ABOVE_RICE_PX - lip.y, tilt), rest.y, retreat);
    if (!gesture && !pouring) drawServingShadow(ctx, atlas, BROTH.x, BROTH.y, BROTH_CONTACT_WIDTH_PX);
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.scale(-1, 1);
    drawTilted(ctx, atlas, BROTH_GLASS, { x: 0, y: 0, angle }, BROTH_GLASS_SIZE);
    drawBrothLiquid(ctx, size, angle, Math.min(tiltShown, liquid), liquid, lip.y);
    ctx.restore();
    const mouth = { x: centerX - lip.x, y: centerY + lip.y, bend: -4 };
    if (stream) {
        drawReleasingStream(ctx, { ...mouth, released: mouth }, target.y + BROTH_LANDING_DEPTH_PX,
            0.52, state.t, BROTH_COLORS, stream);
    }
}

function shakePosition(grip, release, age, shaking) {
    if (grip?.twelveTool === 'shake') {
        return {
            x: clamp(grip.last.x - grip.start.x, -SHAKE_LIMIT_X, SHAKE_LIMIT_X),
            y: clamp(grip.last.y - grip.start.y, -SHAKE_LIMIT_Y, SHAKE_LIMIT_Y),
        };
    }
    if (!shaking) return { x: 0, y: 0 };
    const settle = 1 - age / TOOL_MOTION_SEC;
    const bounce = Math.sin(age * SHAKE_RATE_HZ * 2 * Math.PI);
    const offsetX = release ? clamp(release.last.x - release.start.x, -SHAKE_LIMIT_X, SHAKE_LIMIT_X) : 0;
    return { x: (offsetX + bounce * 8) * settle, y: -Math.abs(bounce) * 3 * settle };
}

function drawPoppingKernels(ctx, atlas, x, y, time, frame) {
    const opening = y - 25;
    // У приоткрытой крышки слева больше места для зёрен.
    const kernels = [
        { x: -15, delay: 0.04, jump: 8, frame: 'grain' },
        { x: -9, delay: 0.14, jump: 6, frame: 'flake' },
        { x: -3, delay: 0.23, jump: 4, frame: frame === 'popcorn.pot.first' ? 'grain' : 'flake' },
        { x: 6, delay: 0.33, jump: 3, frame: 'grain' },
    ];
    for (const kernel of kernels) {
        const progress = (time * 3 + kernel.delay) % 1;
        const hop = Math.sin(progress * Math.PI) * kernel.jump;
        if (hop < 2) continue;
        small(ctx, atlas, `twelve.popcorn.${kernel.frame}`, x + kernel.x, opening - hop, { w: 5, h: 5 });
    }
}

function drawRisottoStock(ctx, atlas, state, inputs, target, reduce) {
    for (const [index, input] of inputs.entries()) {
        const { x, box } = RISOTTO_TOAST_SOURCES[index];
        const foot = STOVE_STOCK_FOOT;
        const age = state.t / RISOTTO_STOCK_SEC - index;
        const transferred = age >= (index ? 0.74 : 0.22);
        const frame = transferred ? RISOTTO_EMPTY_STOCK[index] : portionFrame(input);
        if (state.phase !== 'frying' || reduce || age <= 0 || age >= 1) {
            drawServingShadow(ctx, atlas, x, foot, fittedSize(atlas, frame, box).w * .85);
            small(ctx, atlas, frame, x, foot, box);
            continue;
        }
        const approach = Math.min(1, age / 0.30, (1 - age) / 0.24);
        const height = fittedSize(atlas, frame, box).h;
        const pose = {
            x: lerp(x, target.x + 21, approach),
            y: lerp(foot - height / 2, target.y - RISOTTO_STOCK_LIFT_PX, approach),
            angle: approach * (index ? -0.93 : -1.60),
        };
        const mouth = index ? { x: -0.39, y: -0.12 } : { x: -0.04, y: -0.45 };
        const lip = drawTilted(ctx, atlas, frame, pose, box, mouth);
        if (age < 0.30 || age >= 0.76) continue;
        drawDoseStream(ctx, lip, target.y + 6, -1, 0.48, state.t, RISOTTO_STOCK_COLORS[index] ?? OIL_COLORS,
            index > 0, (0.76 - age) / 0.46);
    }
}

function drawHeatSources(ctx, atlas, state, inputs, grip, release, reduce, target) {
    const sources = inputs.filter(input => !['water', 'noodles.sauce'].includes(input.id));
    const { twelveProduct, actions, t, toolAt, lastTool } = state;
    sources.forEach((input, index) => {
        const activeTool = twelveProduct === 'noodles_sauce' ? HEAT_TRANSFERS[index] : HEAT_TRANSFERS[index + 2];
        const age = t - toolAt;
        const pouring = !reduce && Boolean(HEAT_LIQUIDS[activeTool] && lastTool === activeTool && age < TOOL_MOTION_SEC);
        const tossSource = twelveProduct === 'noodles_toss' ? NOODLE_TOSS_SOURCES[activeTool] : null;
        let sourceX = SAUCE_SOURCE_X[index];
        if (tossSource) sourceX = tossSource.x;
        const bottom = tossSource?.foot ?? STOVE_STOCK_FOOT;
        const box = tossSource?.box ?? (HEAT_LIQUIDS[activeTool] ? SAUCE_SOURCE_BOX : SOURCE_SIZE);
        const frame = activeTool === 'cream' && (pouring || actions > index) ? 'twelve.cream.open' : portionFrame(input);
        const emptied = tossSource && actions > index;
        if (emptied && !reduce && lastTool === activeTool && age < TOOL_MOTION_SEC) {
            drawIngredientTransfer(ctx, atlas, tossSource, frame, { x: sourceX, y: bottom }, target,
                age / TOOL_MOTION_SEC, t, activeTool === 'load');
            return;
        }
        const gesture = grip?.twelveTool === activeTool ? grip
            : pouring ? release ?? { start: { x: sourceX, y: bottom - 16 }, last: target } : null;
        if (!gesture) {
            drawServingShadow(ctx, atlas, sourceX, bottom, tossSource?.shadowWidth ?? 20);
            small(ctx, atlas, emptied ? tossSource.empty : frame, sourceX, bottom, box);
            return;
        }
        const tilt = targetLean(gesture.last, target);
        const height = fittedSize(atlas, frame, box).h;
        const liquid = HEAT_LIQUIDS[activeTool];
        const pose = {
            x: lerp(sourceX + gesture.last.x - gesture.start.x, gesture.last.x + 10, tilt),
            y: lerp(bottom - height / 2 + gesture.last.y - gesture.start.y, target.y - (liquid ? 24 : 12), tilt),
            angle: -tilt * (liquid ? 1.12 : 0.85),
        };
        const lip = drawTilted(ctx, atlas, frame, pose, box, NOODLE_LIPS[activeTool]);
        if (pouring && liquid) {
            drawDoseStream(ctx, lip, target.y, -1, 0.52, t, liquid, false, 1 - age / TOOL_MOTION_SEC);
        }
    });
}

export function drawTwelvePot(ctx, atlas, state, position, time, reduce, inputs, grip, release) {
    const { twelveProduct, phase, t, lastTool, toolAt } = state;
    if (!twelveProduct) return false;
    const { x, y } = position;
    if (phase === 'frying') {
        if (twelveProduct === 'noodles_boil') drawSmallPotFlame(ctx, atlas, reduce ? 0 : time);
        else atlas.draw(ctx, 'flame', 90, 193, reduce ? 0 : time);
    }
    let frame;
    const pendingLoad = !reduce && twelveProduct === 'noodles_toss' && NOODLE_TOSS_SOURCES[lastTool] &&
        t - toolAt < TOOL_MOTION_SEC * TRANSFER_LAND;
    if (twelveProduct.startsWith('noodles_')) {
        frame = noodlesFrame(pendingLoad ? { ...state, actions: state.actions - 1 } : state);
    }
    if (twelveProduct.startsWith('risotto_')) frame = risottoFrame(state);
    const age = t - toolAt;
    const shaking = !reduce && lastTool === 'shake' && age < TOOL_MOTION_SEC;
    const shake = shakePosition(grip, release, age, shaking);
    const shakenPot = twelveProduct === 'popcorn_pop';
    if (shakenPot) frame = popcornFrame(state, shaking || grip?.twelveTool === 'shake');
    if (shakenPot && phase === 'frying') {
        drawPopcornPotShadow(ctx, atlas, PAN_SOURCE.x, PAN_SOURCE.y, HEAT_SIZE.w / POT_CARRY_SIZE.w);
    }
    const wide = usesWideStirPan(twelveProduct);
    if (twelveProduct === 'noodles_boil') {
        const { w, h } = NOODLE_POT_SIZE;
        atlas.drawFrameBox(ctx, `twelve.${frame}`, { x: x - w / 2, y: y - h, w, h });
    } else small(ctx, atlas, `twelve.${frame}`, x + shake.x, y + shake.y, wide ? WIDE_PAN_SIZE : HEAT_SIZE);
    if (shakenPot && !reduce && (grip?.twelveTool === 'shake' || shaking) && ['popcorn.pot.first', 'popcorn.pot.popping'].includes(frame)) {
        drawPoppingKernels(ctx, atlas, x + shake.x, y + shake.y, time, frame);
    }
    const surface = wide ? WIDE_STIR_PAN.surface : { ...PAN_TARGET, rise: PAN_INNER_RISE };
    const target = { x, y: y - surface.rise, radiusX: surface.radiusX, radiusY: surface.radiusY };
    if (twelveProduct === 'risotto_broth') drawBroth(ctx, atlas, state, target, reduce, grip, release);
    const stirringTools = ['stir', 'absorb', 'blend', 'toss', 'toast'];
    const loadingRisotto = twelveProduct === 'risotto_toast' && t < RISOTTO_LOADING_SEC;
    const stir = !loadingRisotto && !reduce && phase === 'frying' && stirringTools.includes(lastTool) &&
        t - toolAt < TOOL_MOTION_SEC;
    if (!loadingRisotto && stirringTools.includes(grip?.twelveTool)) {
        const dx = grip.last.x - target.x;
        const dy = grip.last.y - target.y;
        const reach = Math.max(1, Math.hypot(dx / target.radiusX, dy / target.radiusY));
        small(ctx, atlas, 'twelve.risotto.spatula', target.x + dx / reach + 9, target.y + dy / reach + 6, STIR_SPOON_BOX);
    } else if (stir) {
        small(ctx, atlas, 'twelve.risotto.spatula', x + 12 * Math.sin((t - toolAt) * 10) + 10, target.y + 3, STIR_SPOON_BOX);
    }
    if (twelveProduct === 'risotto_toast') drawRisottoStock(ctx, atlas, state, inputs, target, reduce);
    const showSources = phase === 'ready' && ['noodles_boil', 'noodles_sauce', 'noodles_toss'].includes(twelveProduct) ||
        phase === 'done' && twelveProduct === 'noodles_toss' && state.actions === 0;
    if (showSources || phase === 'frying' && ['noodles_sauce', 'noodles_toss'].includes(twelveProduct)) {
        drawHeatSources(ctx, atlas, state, inputs, grip, release, reduce, target);
    }
    return true;
}

export function twelveToolAt(point, action) {
    const near = (x, y, width, height) => Math.abs(point.x - x) <= width && Math.abs(point.y - y) <= height;
    const tossSource = NOODLE_TOSS_SOURCES[action];
    if (tossSource) return near(tossSource.x, tossSource.foot - tossSource.box.h / 2, tossSource.box.w / 2, tossSource.box.h / 2);
    if (HEAT_LIQUIDS[action]) return near(SAUCE_SOURCE_X[Number(action === 'chili')], STOVE_STOCK_FOOT - SAUCE_SOURCE_BOX.h / 2, SAUCE_SOURCE_BOX.w / 2, SAUCE_SOURCE_BOX.h / 2);
    if (action === 'pour') return near(BROTH.x, BROTH.y - BROTH.h / 2, BROTH.w / 2, BROTH.h / 2);
    if (action === 'shake') return near(PAN_SOURCE.x, PAN_SOURCE.y - 40, 35, 18);
    return false;
}

export function twelveToolDrop(point, action, state) {
    if (action === 'shake') return true;
    const wide = usesWideStirPan(state?.twelveProduct);
    const { radiusX, radiusY } = wide ? WIDE_STIR_PAN.surface : PAN_TARGET;
    const y = wide ? PAN_SOURCE.y - WIDE_STIR_PAN.surface.rise : PAN_TARGET.y;
    return Math.hypot((point.x - PAN_TARGET.x) / radiusX, (point.y - y) / radiusY) <= 1;
}
