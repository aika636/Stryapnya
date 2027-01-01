import { clipVesselFood, drawSeatedFood, fillVesselBounds, fitFoodBounds, MIXING_BOWL_OPENING, CAESAR_BOWL_OPENING,
    SOURCE_WELL_SHARE, sourceFoodScale, vesselOpening, WOK_PAN_OPENING } from './dish-fit.js?v=0.13.0';
import { NOODLE_SOURCE_SCALE } from '../data/plate-layouts.js?v=0.13.0';
import { W } from './scene.js?v=0.13.0';

const TRAY_LAYOUTS = new Set(['waffles', 'pirozhki', 'cookies', 'cookies_iced', 'pizza']);
const PIROZHKI_TRAY_WIDTH_PX = 148;
const PIROZHKI_PAPER_INSET_PX = 9;
const TRAY_CLEARANCE_PX = 14;
const ADJUSTED_SOURCE_LAYOUTS = /^(?:wok|chebureki|doughnuts(?:_\d+)?|mashed_potatoes_\d+|meatballs_mash|vareniki|waffles|tacos|shawarma|home_bread|caesar|olivier|pilaf|pizza|steak|cupcakes_\d+)$/;
const ROOMY_SOURCE_LAYOUTS = /^(?:chebureki|doughnuts(?:_\d+)?|mashed_potatoes_\d+|vareniki|tacos|shawarma|pizza)$/;
const DINNER_SOURCE_WIDTH_PX = 65;
const STEAK_PAN_WELL_WIDTH_PX = 61;
const STEAK_MAIN_PAN_WELL_WIDTH_PX = 68;
const STEAK_MAIN_PAN_DEPTH = .52;
const STEAK_MAIN_PORTION_MIN_WIDTH_PX = 35;
const STEAK_PAN_FLOOR_SHARE = .47;
const BAKERY_TRAYS = new Set(['cookies', 'cookies_iced']);
const BOARD_LAYOUTS = new Set(['home_bread', 'shawarma']);
const PAN_LAYOUTS = new Set(['steak', 'fried_egg', 'dragon_egg']);
const CAESAR_BOWL = 'serve.caesar_bowl';
const PILAF_POT = 'depth.station.pot';
const NOODLE_BOWL = 'thirteen.noodles.bowl';
const NOODLE_BOWL_REST = { x: 51, y: 228 };
const PILAF_OPENING = { left: .17, right: .83, sides: .19, front: .35 };
const BOWL_SOURCES = {
    caesar: CAESAR_BOWL, olivier: 'depth.mix.bowl', salad: 'depth.mix.bowl',
    mash_bowl: 'depth.mix.bowl', pilaf: PILAF_POT, pasta_pot: PILAF_POT, noodle_bowl: NOODLE_BOWL,
};
const BOWL_RIMS = {
    [CAESAR_BOWL]: 'serve.caesar_bowl.front',
    [PILAF_POT]: 'depth.station.pot.front',
    [NOODLE_BOWL]: 'thirteen.noodles.bowl_front',
    'depth.mix.bowl': 'depth.mix.bowl.front_with_rim',
};
const MIXING_BOWL = 'depth.mix.bowl';
const RIM_INSET_PX = 7;
const SIDE_MARGIN_PX = 7;
const TABLE_EDGE_PX = 2;
const PLATE_DEPTH = 0.54;
const TALL_SOURCE_LAYOUTS = new Set(['burger', 'caesar', 'olivier', 'pilaf', 'tiramisu', 'home_bread']);
const PLATE_WELL = { width: .86, height: .76, y: .45 };
const TRAY_WELL = { width: .88, height: .73, y: .43 };
const PAN_WELL = { width: .88, height: .70, y: .42 };
const TRAY_DEPTHS = { 'oven.tray': .32, 'lasagna.layer.0': .52, 'wok.pan': .432, 'turn.pan': .39 };
const PAN_HANDLES_PX = { 'turn.pan': 24, 'mix.carbonara.pan': 24 };
const DEEP_OPENINGS = { [MIXING_BOWL]: MIXING_BOWL_OPENING, [CAESAR_BOWL]: CAESAR_BOWL_OPENING,
    [PILAF_POT]: PILAF_OPENING, 'wok.pan': WOK_PAN_OPENING };
const BOWL_DEPTH = .54;
const SCOOP_OPENING = {
    caesar: CAESAR_BOWL_OPENING, olivier: MIXING_BOWL_OPENING, salad: MIXING_BOWL_OPENING,
    pilaf: PILAF_OPENING, pasta_pot: PILAF_OPENING, mash_bowl: MIXING_BOWL_OPENING,
    wok: WOK_PAN_OPENING, noodle_bowl: MIXING_BOWL_OPENING,
    carbonara: { left: .03, right: .75, sides: .40, front: .75 },
};
const SCOOP_OPENING_MARGIN_PX = 1;
const SCOOP_POT_MAX_WIDTH_PX = 106;
const SUPPORT_FOOT_LIMIT_PX = 233;
const WOK_SOURCE_WIDTH_PX = 151;
const SOURCE_FOOTPRINT_BELOW_CENTER = .39;
const PIZZA_FOOTPRINT_BELOW_CENTER = .51;
const CHEBUREKI_PLATE_DEPTH = .60;
const FOLDED_BLINI_SAUCER = { width: 112, depth: .45, foot: 233 };
const SHADOW_OVERLAP_PX = 6;
const SHADOW_HEIGHT_PX = 9;
const SHADOW_WIDTH_SHARE = .8;

export function drawServingShadow(ctx, atlas, x, foot, width) {
    atlas.drawFrameBox(ctx, 'serve.shadow', { x: x - width / 2, y: foot - SHADOW_OVERLAP_PX, w: width, h: SHADOW_HEIGHT_PX });
}

export function drawVesselShadow(ctx, atlas, frame, x, y, box) {
    const foot = atlas.frameFootprint?.(frame, x, y, box);
    if (foot) drawServingShadow(ctx, atlas, foot.x, foot.y, foot.width * SHADOW_WIDTH_SHARE);
}

function servingSupport(layout) {
    if (layout === 'lasagna') return 'lasagna.layer.0';
    if (layout === 'wok') return 'wok.pan';
    if (layout.startsWith('carbonara_')) return 'mix.carbonara.pan';
    if (layout === 'burger') return 'burger.assembly_board';
    if (layout === 'rolls') return 'serve.roll_mat';
    if (PAN_LAYOUTS.has(layout)) return 'turn.pan';
    if (TRAY_LAYOUTS.has(layout) || layout.startsWith('cupcakes_')) return 'oven.tray';
    if (BOWL_SOURCES[layout]) return BOWL_SOURCES[layout];
    if (BOARD_LAYOUTS.has(layout) || layout.startsWith('thirteen_toast_')) return 'serve.bread_board';
    return 'serve.plate';
}

function supportWell(frame, bounds, handle) {
    const { x, y, w, h } = bounds;
    let profile = PLATE_WELL;
    if (frame === 'oven.tray' || frame === 'serve.bread_board' || frame === 'burger.assembly_board') profile = TRAY_WELL;
    if (handle) profile = PAN_WELL;
    return { x: x + (w - handle) / 2, y: y + h * profile.y,
        w: (w - handle) * profile.width, h: h * profile.height };
}

function sourceFoot(frame, y, adjusted) {
    if (BOWL_RIMS[frame]) return 228;
    if (frame === 'oven.tray') return Math.min(225, y + RIM_INSET_PX);
    if (adjusted) return Math.min(SUPPORT_FOOT_LIMIT_PX, y + RIM_INSET_PX);
    return y + RIM_INSET_PX;
}

export function servingSupportPlacement(atlas, layout, center, foodWidth, maximumWidth = 128, foodHeight = 0,
    fixedFood = false) {
    const preferred = servingSupport(layout);
    const frame = atlas.has(preferred) ? preferred : 'serve.plate';
    const deep = fixedFood ? SCOOP_OPENING[layout.startsWith('carbonara_') ? 'carbonara' : layout] : DEEP_OPENINGS[frame];
    const openingShare = deep ? deep.right - deep.left : 0;
    const handle = PAN_HANDLES_PX[frame] ?? 0;
    const foldedBlini = layout.startsWith('blini_serve_');
    const adjusted = foldedBlini || ADJUSTED_SOURCE_LAYOUTS.test(layout);
    const roomy = ROOMY_SOURCE_LAYOUTS.test(layout);
    const tall = TALL_SOURCE_LAYOUTS.has(layout) || layout.startsWith('pancakes') || layout.startsWith('cupcakes_');
    const tray = frame === 'oven.tray';
    const pastryTray = layout === 'pirozhki' && tray;
    const steakMain = layout === 'steak' && foodWidth >= STEAK_MAIN_PORTION_MIN_WIDTH_PX;
    let widthLimit = maximumWidth;
    if (layout.startsWith('mashed_potatoes_')) widthLimit = DINNER_SOURCE_WIDTH_PX;
    if (frame === 'wok.pan') widthLimit = WOK_SOURCE_WIDTH_PX;
    if (tray) widthLimit = Math.min(widthLimit, W - 2 * SIDE_MARGIN_PX);
    let requestedWidth = (adjusted ? foodWidth / PLATE_WELL.width : foodWidth) + 2 * SIDE_MARGIN_PX;
    if (roomy) requestedWidth = foodWidth / ((tray ? TRAY_WELL : PLATE_WELL).width * SOURCE_WELL_SHARE);
    if (foldedBlini) requestedWidth = FOLDED_BLINI_SAUCER.width;
    if (deep) requestedWidth = foodWidth / openingShare;
    if (frame === 'wok.pan') requestedWidth = Math.max(116, requestedWidth);
    if (BOWL_RIMS[frame]) {
        requestedWidth = { [CAESAR_BOWL]: 104, [PILAF_POT]: 116 }[frame] ?? 126;
    }
    if (frame === 'turn.pan') {
        widthLimit = layout === 'steak' ? STEAK_PAN_WELL_WIDTH_PX : 118;
        if (steakMain) widthLimit = STEAK_MAIN_PAN_WELL_WIDTH_PX;
        requestedWidth = Math.max(requestedWidth, 98);
    }
    if (fixedFood && deep) {
        requestedWidth = (foodWidth + SCOOP_OPENING_MARGIN_PX) / openingShare - handle;
        if (frame === PILAF_POT) widthLimit = SCOOP_POT_MAX_WIDTH_PX;
    }
    const width = pastryTray ? PIROZHKI_TRAY_WIDTH_PX :
        Math.min(widthLimit, requestedWidth, W - 2 * TABLE_EDGE_PX - handle) + handle;
    const traySize = pastryTray ? atlas.frameSize?.(frame) : null;
    let plateDepth = adjusted ? PLATE_DEPTH : .48;
    if (layout === 'chebureki') plateDepth = CHEBUREKI_PLATE_DEPTH;
    if (foldedBlini) plateDepth = FOLDED_BLINI_SAUCER.depth;
    let depth = TRAY_DEPTHS[frame] ?? (frame === MIXING_BOWL ? BOWL_DEPTH : plateDepth);
    const vesselSize = (BOWL_RIMS[frame] || frame === 'mix.carbonara.pan') && atlas.frameSize?.(frame);
    if (traySize) depth = traySize.height / traySize.width;
    if (vesselSize && frame !== MIXING_BOWL) depth = vesselSize.height / vesselSize.width;
    if (steakMain) depth = STEAK_MAIN_PAN_DEPTH;
    let minimumHeight = 0;
    if (layout === 'pizza') minimumHeight = foodHeight;
    if (BAKERY_TRAYS.has(layout)) minimumHeight = foodHeight + 12;
    if (adjusted && tray && !tall) minimumHeight = foodHeight + TRAY_CLEARANCE_PX;
    const height = Math.max(width * depth, minimumHeight);
    const centerShare = deep ? (deep.left + deep.right) / 2 : .5;
    const left = Math.max(TABLE_EDGE_PX, Math.min(center.x + handle / 2 - width * centerShare, W - TABLE_EDGE_PX - width));
    let foot = fixedFood ? Math.min(228, center.y + RIM_INSET_PX) : sourceFoot(frame, center.y, adjusted);
    if (foldedBlini) foot = FOLDED_BLINI_SAUCER.foot;
    let bounds = { x: left, y: foot - height, w: width, h: height };
    const noodleBowl = frame === NOODLE_BOWL && atlas.frameBounds?.(frame)?.frame;
    if (noodleBowl) {
        bounds = { x: NOODLE_BOWL_REST.x + noodleBowl.x * NOODLE_SOURCE_SCALE,
            y: NOODLE_BOWL_REST.y + noodleBowl.y * NOODLE_SOURCE_SCALE,
            w: noodleBowl.w * NOODLE_SOURCE_SCALE, h: noodleBowl.h * NOODLE_SOURCE_SCALE };
    }
    const food = { x: center.x - foodWidth / 2, y: center.y - foodHeight, w: foodWidth, h: foodHeight };
    const opening = deep && vesselOpening(bounds, deep);
    const well = supportWell(frame, bounds, handle);
    let fit = adjusted ? fitFoodBounds(food, well, tall) :
        { origin: center, seat: center, scale: 1 };
    if (opening) {
        fit = fillVesselBounds(food, opening);
        if (BOWL_RIMS[frame]) {
            fit.scale = layout === 'olivier' ? 1 : Math.min(.96, opening.w / foodWidth * .95);
            if (layout === 'pilaf') fit.seat.y += foodHeight * fit.scale * .12;
            if (layout === 'caesar') fit.seat.y -= foodHeight * fit.scale * .19;
        }
    }
    if (fixedFood && opening) {
        fit = { origin: center, scale: 1, seat: { x: opening.x, y: opening.front + foodHeight * .11 } };
    }
    if (layout === 'steak') {
        const floor = steakMain ? bounds.y + bounds.h * STEAK_PAN_FLOOR_SHARE : well.y;
        fit = { origin: center, scale: 1, seat: { x: well.x, y: floor + foodHeight / 2 } };
    }
    if (layout === 'waffles' || foldedBlini) {
        fit = { origin: center, scale: 1, seat: { x: well.x, y: well.y + foodHeight / 2 } };
    }
    if (roomy) {
        const scale = sourceFoodScale(food, well);
        const belowCenter = layout === 'pizza' ? PIZZA_FOOTPRINT_BELOW_CENTER : SOURCE_FOOTPRINT_BELOW_CENTER;
        fit = { origin: center, scale, seat: { x: well.x, y: well.y + foodHeight * scale * belowCenter } };
    }
    if (pastryTray) fit.seat = { x: center.x, y: center.y - PIROZHKI_PAPER_INSET_PX };
    const front = BOWL_RIMS[frame] ?? (frame === 'mix.carbonara.pan' ? 'mix.carbonara.pan.front' : null);
    return { frame, front, bounds, adjusted: adjusted || pastryTray, opening, ...fit };
}

export function drawServingSupport(ctx, atlas, layout, center, foodWidth, maximumWidth, drawFood, foodHeight) {
    const { frame, bounds, adjusted, opening, origin, seat, scale } =
        servingSupportPlacement(atlas, layout, center, foodWidth, maximumWidth, foodHeight);
    if (adjusted && layout === 'chebureki') {
        drawServingShadow(ctx, atlas, bounds.x + bounds.w / 2, bounds.y + bounds.h, bounds.w * .76);
    } else if (adjusted && layout !== 'pirozhki') drawVesselShadow(ctx, atlas, frame, center.x, center.y, bounds);
    atlas.drawFrameBox(ctx, frame, bounds);
    if (drawFood) {
        const draw = adjusted ? () => drawSeatedFood(ctx, origin, seat, scale, drawFood) : drawFood;
        if (opening) clipVesselFood(ctx, opening, draw);
        else draw();
    }
    return () => {
        if (frame === 'oven.tray') atlas.drawFrameBox(ctx, 'oven.tray.front', bounds);
        if (frame === 'mix.carbonara.pan') atlas.drawFrameBox(ctx, 'mix.carbonara.pan.front', bounds);
        if (layout === 'steak' && frame === 'turn.pan') atlas.drawFrameBox(ctx, 'turn.dinner_pan.front', bounds);
        const front = BOWL_RIMS[frame];
        if (front && atlas.has(front)) atlas.drawFrameBox(ctx, front, bounds);
    };
}
