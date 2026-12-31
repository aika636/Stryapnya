import { acceptsPortion } from '../core/verbs/assemble.js?v=0.12.1';
import { hasRawBeet } from '../data/new-year-art.js?v=0.12.1';
import { PRODUCT_SIZES, SIZE_POWER } from '../data/product-sizes.js?v=0.12.1';
import { PLATE, PLATE_LAYOUTS } from '../data/plate-layouts.js?v=0.12.1';
import { drawIngredientBowl, ingredientBowlFoodOffset, ingredientBowlLip, SOURCE_BOWL_FOOT_Y, SOURCE_BOWL_FRAME_WIDTH } from './mix-art.js?v=0.12.1';
import { drawPortion, portionFrame } from './portions.js?v=0.12.1';
import { drawDeposit } from './pour-effects.js?v=0.12.1';
import { TRIFLE_LAYER_BOTTOM, TRIFLE_LAYER_PX } from './trifle-scene.js?v=0.12.1';
import { drawRoastPiece, roastPieceProgress, ROAST_CHICKEN, ROAST_FORM_BOTTOM_PX, ROAST_WEDGES } from './roast-form.js?v=0.12.1';

export const FILLING_POUR_SEC = .95;
const LIFT_END = .28;
const POUR_END = .72;
const FALL_DURATION = .46;
const TIP_ANGLE = Math.PI / 3;
const BOWL_LIFT_PX = 12;
const LIP_CLEARANCE_PX = 16;
const LIP_SIDE_PX = 7;
const FALL_OFFSETS = [-6, 3, -11, 8, 0, 10];
const PIECE_WIDTH_PX = 7;
const PIECE_HEIGHT_PX = 5;
const SHADOW_Y_PX = 9;
const ROLL_FOOD_DEPTH_PX = 4;
const READY_SOURCE_STROKE = '#f6dda4';

const BOWL_DIAMETER_CM = 18;
const BOWL_OPENING_SHARE = .88;
const SCALED_FOOD = {
    'tacos.fried': 'taco_beef', 'tacos.tomato': 'tomato', 'shelf.lettuce': 'lettuce',
    'herring.cut': 18, 'herring.onion': 'onion', 'herring.potato': 'potato',
    'herring.carrot': 'carrot', 'herring.beet': 'beet', 'herring.beet.raw': 'beet',
    'mimosa.onion': 'onion', 'mimosa.potato': 'potato', 'mimosa.carrot': 'carrot', 'mimosa.white': 6,
    'sushi_rice.boiled': 'sushi_rice', 'rolls.cucumber.cut': 'cucumber',
    'avocado.cut': 'avocado', 'salmon.cut': 'salmon',
};
const TACO_FOOD = { depth: 4 };
const ROLL_FOOD = { depth: ROLL_FOOD_DEPTH_PX };
const BLINI_FOOD = { w: 42, h: 31, depth: 7 };
const HERRING_FOOD = { depth: 5 };
const MIMOSA_FOOD = { depth: 4 };
const TRIFLE_FOOD = { w: 31, h: 22, depth: 6 };
const TRIFLE_CREAM_DROP = { w: 20, h: 12, landStart: .42, landEnd: .54 };
const CREAM_FOOD = { w: 34, h: 18, depth: 4 };
const CRUMB_FOOD = { w: 24, h: 16, depth: 5 };
const LASAGNA_FOOD = { w: 27, h: 15, depth: 4 };
const SHEET_CONTACT_AT = .58;
const SHEET_TRAVEL_RISE_PX = 29;
const SHEET_SAUCER = { w: 32, h: 15, bottom: 10 };
const SHEET_STACK = { w: 29, h: 18, bottom: 4 };
const POUCH = { frame: 'mayonnaise.pouch.open', w: 27, h: 34 };
const HERRING_POUCH_FOOT_PX = 4;
const TOPPINGS = {
    trifle_layers: { width: 52, food: TRIFLE_FOOD,
        frames: { biscuit: 'table.biscuit.raw', 'cream.whipped': 'cream.whipped' } },
    tacos_fill: { width: 42, surfaceY: 151, food: TACO_FOOD,
        frames: { 1: 'tacos.fried', 2: 'tacos.tomato', 3: 'shelf.lettuce' } },
    rolls: { width: 35, surfaceY: 154, food: ROLL_FOOD, frames: {
        'sushi_rice.boiled': 'sushi_rice.boiled', 'cucumber.cut': 'rolls.cucumber.cut',
        'avocado.cut': 'avocado.cut', 'salmon.cut': 'salmon.cut',
    } },
    blini_fill_sour_cream: { width: 44, surfaceY: 153, food: CREAM_FOOD, cream: [1],
        frames: { 1: 'transfer.sour_cream' } },
    medovik_stack: { width: 43, surfaceY: 162, food: CREAM_FOOD, cream: [1, 3, 5], sequential: true,
        shared: ['medovik.cream'], frames: { 'medovik.cream': 'transfer.medovik.cream' } },
    medovik_crumb: { width: 42, surfaceY: 149, food: CRUMB_FOOD, frames: { 0: 'transfer.medovik.crumbs' } },
    roast_chicken_arrange: { width: 51, surfaceY: 156, roastPieces: [ROAST_CHICKEN, ROAST_WEDGES],
        frames: { 0: 'transfer.chicken_drumsticks', 1: 'roast_chicken.cut' } },
    lasagna_layers: { width: 35, surfaceY: 142, food: LASAGNA_FOOD, sequential: true,
        shared: ['lasagna_sheets', 'meat_sauce'],
        frames: { lasagna_sheets: 'table.lasagna_sheets.raw', meat_sauce: 'lasagna.sauce', cheese: 'lasagna.cheese' } },
    blini_fill_jam: { width: 44, surfaceY: 153, food: CREAM_FOOD, cream: [1],
        frames: { 1: 'transfer.jam' } },
    blini_fill_condensed_milk: { width: 43, surfaceY: 153, food: CREAM_FOOD, cream: [1],
        frames: { 1: 'transfer.condensed_milk' } },
    blini_fill_curd: { width: 44, surfaceY: 153, food: BLINI_FOOD, frames: { 1: 'curd.raw' } },
    blini_fill_ham_cheese: { width: 44, surfaceY: 153, food: BLINI_FOOD, frames: { 1: 'ham_cheese.raw' } },
    herring_layers: { width: 32, surfaceY: 142, food: HERRING_FOOD, sequential: true,
        pouch: [3, 5, 7], shared: ['mayonnaise'],
        frames: { 0: 'herring.cut', 1: 'herring.onion', 2: 'herring.potato', 3: 'transfer.sour_cream', 4: 'herring.carrot', 5: 'transfer.sour_cream', 6: 'herring.beet', 7: 'transfer.sour_cream' } },
    mimosa_layers: { width: 32, surfaceY: 139, food: MIMOSA_FOOD, sequential: true,
        pouch: [2, 5], can: [0], shared: ['mayonnaise'],
        frames: { 0: 'transfer.mimosa.fish', 1: 'mimosa.onion', 2: 'transfer.sour_cream', 3: 'mimosa.potato',
            4: 'mimosa.carrot', 5: 'transfer.sour_cream', 6: 'mimosa.white' } },
};

const DEPOSIT_EXTENTS = {
    tacos_fill: { radiusX: 60, radiusY: 31 },
    rolls: { radiusX: 54, radiusY: 26, grain: 1.35 },
    herring_layers: { radiusX: 46, radiusY: 30, grain: 1.6 },
    mimosa_layers: { radiusX: 46, radiusY: 29, grain: 1.5 },
    medovik_crumb: { radiusX: 51, radiusY: 38, grain: 1.25 },
    lasagna_layers: { radiusX: 40, radiusY: 23 },
};
const SOURCE_GUIDES = new Set(['herring_layers', 'mimosa_layers', 'tacos_fill', 'roast_chicken_arrange', 'lasagna_layers']);

function bowlLayout(layout) {
    return TOPPINGS[layout?.startsWith('rolls_build_') ? 'rolls' : layout];
}

export function isFillingBowl(layout, index, portion) {
    const { frames } = bowlLayout(layout) ?? {};
    return Boolean(frames && (frames[index] || frames[portion]));
}

const fraction = value => Math.max(0, Math.min(1, value));
const ease = value => value * value * (3 - 2 * value);
const interpolate = (from, to, amount) => from + (to - from) * amount;

export function fillingPour(state, motion) {
    const release = motion?.release;
    if (!release || !isFillingBowl(state.layout, release.index, state.portions[release.index])) return null;
    const age = motion.time - release.at;
    if (age >= FILLING_POUR_SEC) return null;
    const progress = fraction(age / FILLING_POUR_SEC);
    const poured = fraction((progress - LIFT_END) / (POUR_END - LIFT_END));
    const cream = bowlLayout(state.layout)?.cream?.includes(release.index) ||
        state.layout === 'trifle_layers' && state.portions[release.index] === 'cream.whipped';
    const landStart = cream ? TRIFLE_CREAM_DROP.landStart : FALL_DURATION;
    const landEnd = cream ? TRIFLE_CREAM_DROP.landEnd : 1;
    const layout = state.layout.startsWith('rolls_build_') ? 'rolls' : state.layout;
    const extent = DEPOSIT_EXTENTS[layout];
    const granular = !bowlLayout(layout)?.pouch?.includes(release.index);
    const area = extent && { x: PLATE.x, y: bowlLayout(layout).surfaceY, ...extent,
        grain: granular ? extent.grain : undefined };
    const sheet = layout === 'lasagna_layers' && state.portions[release.index] === 'lasagna_sheets';
    const landed = sheet ? Number(progress >= SHEET_CONTACT_AT) : fraction((poured - landStart) / (landEnd - landStart));
    return { release, index: release.index, progress, poured, landed, area };
}

export function drawFillingLayer(ctx, filling, drawPrevious, drawCurrent) {
    if (!filling || filling.landed === 1) {
        drawCurrent();
        return;
    }
    drawPrevious?.();
    drawDeposit(ctx, filling.landed, filling.area, drawCurrent);
}

export function drawFillingBlend(ctx, filling, drawPrevious, drawCurrent) {
    if (!filling || filling.landed === 1) {
        drawCurrent();
        return;
    }
    drawPrevious?.();
    if (filling.landed <= 0) return;
    ctx.save();
    ctx.globalAlpha *= filling.landed;
    drawCurrent();
    ctx.restore();
}

function fillingFrame(bowl, index, portion, recipe) {
    const frame = bowl.frames[index] ?? bowl.frames[portion.id];
    if (frame === 'transfer.medovik.crumbs') return frame + crumbSuffix(portion);
    if (frame === 'herring.beet' && hasRawBeet(portion.tags)) return 'herring.beet.raw';
    if (frame === 'cream.whipped') return `table.${portionFrame(portion, recipe)}`;
    return frame === portion.id ? portionFrame(portion, recipe) : frame;
}

function crumbSuffix(portion) {
    const stage = ['pale', 'overdone', 'burnt'].find(value => portion.tags?.includes(`medovik_bake_${value}`));
    return stage ? `.${stage}` : '';
}

export function fillingFoodCm(frame) {
    const stock = frame.replace(/\.(golden|pale|overdone|burnt)$/, '');
    const product = frame.startsWith('turn.tacos.') ? 'taco_beef' : SCALED_FOOD[stock];
    if (!product) return null;
    return typeof product === 'number' ? product : Math.max(...PRODUCT_SIZES[product]);
}

function bowlFoodZoom(atlas, frame, food, bowlWidth) {
    const size = atlas.frameSize(frame);
    if (!size) return 0;
    const cm = fillingFoodCm(frame);
    const bounds = cm && atlas.frameBounds?.(frame);
    if (bounds?.w && bounds.h && bowlWidth) {
        const diameter = bowlWidth * (cm / BOWL_DIAMETER_CM) ** SIZE_POWER;
        const fit = bowlWidth * BOWL_OPENING_SHARE;
        return Math.min(diameter / Math.max(bounds.w, bounds.h), fit / bounds.w);
    }
    return Math.min((food.w ?? bowlWidth) / size.width, (food.h ?? bowlWidth) / size.height);
}

function drawBowlFood(ctx, atlas, frame, food, x, y, amount, bowlWidth = 0, angle = 0) {
    const size = atlas.frameSize(frame);
    if (!size) return;
    const scale = bowlFoodZoom(atlas, frame, food, bowlWidth) * Math.sqrt(amount);
    const w = size.width * scale;
    const h = size.height * scale;
    const offset = ingredientBowlFoodOffset(bowlWidth, w, angle);
    atlas.drawFrameBox(ctx, frame, { x: x + offset.x - w / 2, y: y + offset.y + food.depth - h, w, h });
}

const STOCK_FILLINGS = {
    biscuit: 'big.biscuit',
    curd: 'curd.raw',
    ham_cheese: 'ham_cheese.raw',
    parmesan: 'big.parmesan',
    ramen_noodles: 'big.ramen_noodles',
};
export const STOCK_BOWL_MAX_WIDTH_PX = 44;

export function stockFillingFrame(atlas, product) {
    const frame = product === 'curd' && atlas.has?.('stock.curd') ? 'stock.curd' : STOCK_FILLINGS[product];
    return frame && atlas.has?.(frame) && atlas.has?.('depth.mix.bowl') ? frame : null;
}

/** Габарит миски с припасом при её наибольшей ширине. */
export function stockBowlBounds(atlas) {
    const bowl = atlas.frameBounds?.('depth.mix.bowl');
    if (!bowl) return null;
    const scale = STOCK_BOWL_MAX_WIDTH_PX / SOURCE_BOWL_FRAME_WIDTH;
    return { x: bowl.x * scale, y: bowl.y * scale, w: bowl.w * scale, h: bowl.h * scale };
}

export function drawStockFillingBowl(ctx, atlas, product, x, foot, maxWidth) {
    const frame = stockFillingFrame(atlas, product);
    if (!frame) return false;
    const width = Math.min(maxWidth, STOCK_BOWL_MAX_WIDTH_PX);
    const scale = width / STOCK_BOWL_MAX_WIDTH_PX;
    ctx.save();
    ctx.translate(x, foot);
    ctx.scale(scale, scale);
    drawIngredientBowl(ctx, atlas, { x: 0, y: -SOURCE_BOWL_FOOT_Y }, STOCK_BOWL_MAX_WIDTH_PX,
        (foodX, foodY) => drawBowlFood(ctx, atlas, frame, BLINI_FOOD, foodX, foodY, 1));
    ctx.restore();
    return true;
}

function drawContainer(ctx, atlas, bowl, frame, portion, recipe, point, angle = 0, amount = 1, poured = 0) {
    if (bowl.sheet) {
        drawLasagnaSaucer(ctx, atlas, frame, point, amount);
        return;
    }
    if (bowl.pouch) {
        ctx.save();
        ctx.translate(point.x, point.y + SHADOW_Y_PX + bowl.pouchFoot);
        ctx.rotate(angle);
        ctx.scale(.84 + .16 * amount, 1);
        atlas.drawFrameBox(ctx, POUCH.frame, { x: -POUCH.w / 2, y: -POUCH.h, w: POUCH.w, h: POUCH.h });
        ctx.restore();
        return;
    }
    if (bowl.can) {
        const { width } = bowl;
        ctx.save();
        ctx.translate(point.x, point.y);
        ctx.rotate(angle);
        atlas.drawFrameBox(ctx, amount > 0 ? 'mimosa.mashed_can' : 'mimosa.can.empty',
            { x: -width / 2, y: -width * .53, w: width, h: width * .81 });
        ctx.restore();
        return;
    }
    drawIngredientBowl(ctx, atlas, point, bowl.width, (x, y) => {
        if (amount <= 0) return;
        if (bowl.roastPieces) {
            const pieces = bowl.roastPieces;
            for (const [index, piece] of pieces.entries()) {
                if (roastPieceProgress(index, pieces.length, poured) > 0) continue;
                drawRoastPiece(ctx, atlas, piece, x + piece.bowl.x, y + piece.bowl.y);
            }
            return;
        }
        if (bowl.food) {
            drawBowlFood(ctx, atlas, frame, bowl.food, x, y, amount, bowl.width, angle);
            return;
        }
        const scale = Math.sqrt(amount);
        const width = atlas.frameSize(frame)?.width ?? bowl.width;
        const offset = ingredientBowlFoodOffset(bowl.width, width * scale, angle);
        ctx.save();
        ctx.translate(x + offset.x, y + offset.y + ROLL_FOOD_DEPTH_PX);
        ctx.scale(scale, scale);
        drawPortion(ctx, atlas, portion, 0, 0, recipe);
        ctx.restore();
    }, angle);
}

function drawLasagnaSaucer(ctx, atlas, frame, { x, y }, amount) {
    const { w, h, bottom } = SHEET_SAUCER;
    atlas.drawFrameBox(ctx, 'serve.plate.ivory', { x: x - w / 2, y: y + bottom - h, w, h });
    if (amount > 0) drawLasagnaSheets(ctx, atlas, frame, { x, y }, amount);
}

function drawLasagnaSheets(ctx, atlas, frame, { x, y }, amount) {
    const { w, bottom } = SHEET_STACK;
    const h = SHEET_STACK.h * (.74 + .26 * amount);
    atlas.drawFrameBox(ctx, frame, { x: x - w / 2, y: y + bottom - h, w, h });
}

function drawSheetTransfer(ctx, atlas, frame, home, fill, amountAfter) {
    atlas.draw(ctx, 'serve.shadow', home.x, home.y + SHADOW_Y_PX);
    drawLasagnaSaucer(ctx, atlas, frame, home, amountAfter);
    if (fill.landed) return;
    const start = fill.release.start ? fill.release.point : home;
    const travel = ease(fill.progress / SHEET_CONTACT_AT);
    drawLasagnaSheets(ctx, atlas, frame, {
        x: interpolate(start.x, PLATE.x, travel),
        y: interpolate(start.y, PLATE.y - SHEET_STACK.bottom, travel) - SHEET_TRAVEL_RISE_PX * Math.sin(Math.PI * travel),
    }, .5);
}

function drawFallingFilling(ctx, atlas, frame, lip, target, progress) {
    const emissionSpacing = (1 - FALL_DURATION) / (FALL_OFFSETS.length - 1);
    const staysOnLayer = frame === 'herring.beet.raw' && progress < 1;
    for (const [index, offset] of FALL_OFFSETS.entries()) {
        const fall = fraction((progress - index * emissionSpacing) / FALL_DURATION);
        if (fall === 0 || fall === 1 && !staysOnLayer) continue;
        const x = interpolate(lip.x, target.x + offset, fall);
        const y = interpolate(lip.y, target.y, fall ** 2);
        atlas.drawFrameBox(ctx, frame, {
            x: x - PIECE_WIDTH_PX / 2, y: y - PIECE_HEIGHT_PX / 2, w: PIECE_WIDTH_PX, h: PIECE_HEIGHT_PX,
        });
    }
}

function drawCreamDrop(ctx, atlas, frame, lip, target, { poured, landed }) {
    const fall = fraction(poured / TRIFLE_CREAM_DROP.landEnd);
    if (fall === 0 || fall === 1) return;
    const { w, h } = TRIFLE_CREAM_DROP;
    const x = interpolate(lip.x, target.x, fall);
    const y = interpolate(lip.y, target.y, fall ** 2);
    ctx.save();
    ctx.globalAlpha *= 1 - landed;
    atlas.drawFrameBox(ctx, frame, { x: x - w / 2, y: y - h, w, h });
    ctx.restore();
}

function drawFallingRoast(ctx, atlas, pieces, lip, poured) {
    for (const [index, piece] of pieces.entries()) {
        const fall = roastPieceProgress(index, pieces.length, poured);
        if (fall === 0 || fall === 1) continue;
        const x = interpolate(lip.x, PLATE.x + piece.form.x, fall);
        const y = interpolate(lip.y, PLATE.y + ROAST_FORM_BOTTOM_PX + piece.form.y, fall ** 2);
        drawRoastPiece(ctx, atlas, piece, x, y);
    }
}

function drawPour(ctx, atlas, bowl, frame, portion, recipe, home, fill, lift, amountBefore = 1, amountAfter = 0) {
    const { progress, poured, release } = fill;
    const direction = home.x < PLATE.x ? 1 : -1;
    const target = { x: PLATE.x, y: bowl.surfaceY };
    const tip = bowl.pouch ? direction * (Math.PI - .36) : direction * TIP_ANGLE;
    let lipOffset = ingredientBowlLip(bowl.width, direction, tip);
    if (bowl.pouch) {
        lipOffset = { x: POUCH.h * Math.sin(tip), y: SHADOW_Y_PX + bowl.pouchFoot - POUCH.h * Math.cos(tip) };
    }
    if (bowl.can) lipOffset = { x: direction * bowl.width * .36, y: Math.sin(TIP_ANGLE) * bowl.width * .36 };
    const lip = { x: target.x - direction * LIP_SIDE_PX, y: target.y - LIP_CLEARANCE_PX };
    const tipped = { x: lip.x - lipOffset.x, y: lip.y - lipOffset.y };
    const start = release.start ? { x: release.point.x, y: release.point.y - lift } : home;
    const lifting = progress < LIFT_END;
    const origin = lifting ? start : home;
    const travel = ease(lifting ? progress / LIFT_END : fraction((1 - progress) / (1 - POUR_END)));
    const point = { x: interpolate(origin.x, tipped.x, travel), y: interpolate(origin.y, tipped.y, travel) };
    const amount = bowl.roastPieces ? 1 : interpolate(amountBefore, amountAfter, fraction(poured / (1 - FALL_DURATION)));
    drawContainer(ctx, atlas, bowl, frame, portion, recipe, point, tip * travel, amount, poured);
    if (bowl.pouch && poured > 0 && poured < 1) {
        const end = interpolate(lip.y, target.y, Math.min(1, poured / FALL_DURATION));
        ctx.beginPath();
        ctx.moveTo(lip.x, lip.y);
        ctx.quadraticCurveTo(lip.x, end, interpolate(lip.x, target.x, poured), end);
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#fff0d9';
        ctx.stroke();
    } else if (bowl.roastPieces) {
        drawFallingRoast(ctx, atlas, bowl.roastPieces, lip, poured);
    } else if (bowl.cream || portion.id === 'cream.whipped') drawCreamDrop(ctx, atlas, frame, lip, target, fill);
    else if (!bowl.pouch) drawFallingFilling(ctx, atlas, frame, lip, target, poured);
}

export function highlightAssemblySource(ctx, home, width) {
    ctx.beginPath();
    ctx.ellipse(home.x, home.y + SHADOW_Y_PX, width / 2, 4, 0, 0, 2 * Math.PI);
    ctx.lineWidth = 1;
    ctx.strokeStyle = READY_SOURCE_STROKE;
    ctx.stroke();
}

export function drawFillingBowls(ctx, atlas, state, inputs, recipe, controls, filling) {
    const { layout, portions, placements } = state;
    let bowl = bowlLayout(layout);
    if (!bowl) return;
    const trifle = layout === 'trifle_layers';
    if (trifle) {
        const layer = Math.max(0, state.layerOrder.length - 1);
        bowl = { ...bowl, surfaceY: TRIFLE_LAYER_BOTTOM - (layer + 1) * TRIFLE_LAYER_PX };
    }
    if (layout === 'medovik_stack') {
        const earlierLayers = state.placements.filter(Boolean).length - Number(Boolean(filling));
        bowl = { ...bowl, surfaceY: bowl.surfaceY - Math.max(0, earlierLayers - 1) * 3 };
    }
    const { homes, layers } = PLATE_LAYOUTS[layout];
    const lift = bowl.sequential || layout.startsWith('blini_fill_') ? 0 : BOWL_LIFT_PX;
    const pouringBiscuit = filling && portions[filling.index] === 'biscuit';
    const biscuitSlot = pouringBiscuit ? filling.index :
        portions.findIndex((id, index) => id === 'biscuit' && !placements[index]);
    const visibleBiscuit = biscuitSlot < 0 ? portions.lastIndexOf('biscuit') : biscuitSlot;
    let moving;
    for (const [index, id] of portions.entries()) {
        if (!isFillingBowl(layout, index, id)) continue;
        const portion = inputs[layers?.[index] ?? index];
        let frame = fillingFrame(bowl, index, portion, recipe);
        if (frame === 'curd.raw' && atlas.has('stock.curd')) frame = 'stock.curd';
        const home = homes[index];
        const placed = Boolean(placements[index]);
        const available = acceptsPortion(state, index);
        const carried = available && controls.carry?.portion === id;
        const sharedBiscuit = trifle && id === 'biscuit';
        const firstBiscuit = sharedBiscuit && index === portions.indexOf(id);
        if (sharedBiscuit && index !== visibleBiscuit) continue;
        const shared = bowl.shared?.includes(id) ? portions.flatMap((item, slot) => item === id ? [slot] : []) : [];
        const sharedIndex = shared.indexOf(index);
        if (shared.length) {
            const visible = filling && portions[filling.index] === id ? filling.index :
                shared.find(slot => !placements[slot]) ?? shared.at(-1);
            if (index !== visible) continue;
        }
        const amountAfter = shared.length ? (shared.length - sharedIndex - 1) / shared.length : firstBiscuit ? .5 : 0;
        const amountBefore = shared.length ? amountAfter + 1 / shared.length : sharedBiscuit && !firstBiscuit ? .5 : 1;
        const vessel = { ...bowl, sheet: layout === 'lasagna_layers' && id === 'lasagna_sheets',
            pouch: bowl.pouch?.includes(index), can: bowl.can?.includes(index),
            pouchFoot: layout === 'herring_layers' ? HERRING_POUCH_FOOT_PX : 0,
            cream: bowl.cream?.includes(index), roastPieces: bowl.roastPieces?.[index] };
        if (filling?.index === index || carried) {
            moving = { home, frame, portion, amountBefore, amountAfter, vessel };
            continue;
        }
        ctx.save();
        if (!placed && !available && (trifle || layout === 'medovik_stack')) ctx.globalAlpha *= .5;
        const shadowY = home.y + SHADOW_Y_PX;
        if (vessel.pouch && vessel.pouchFoot) {
            ctx.beginPath();
            ctx.ellipse(home.x, shadowY, POUCH.w * .38, 2.6, 0, 0, Math.PI * 2);
            ctx.fillStyle = '#53362080';
            ctx.fill();
        } else atlas.draw(ctx, 'serve.shadow', home.x, shadowY);
        if (available && SOURCE_GUIDES.has(layout)) highlightAssemblySource(ctx, home, bowl.width);
        drawContainer(ctx, atlas, vessel, frame, portion, recipe, home, 0, placed ? amountAfter : amountBefore);
        ctx.restore();
    }
    if (!moving) return;
    const { home, frame, portion, amountBefore, amountAfter, vessel } = moving;
    if (filling) {
        if (vessel.sheet) drawSheetTransfer(ctx, atlas, frame, home, filling, amountAfter);
        else drawPour(ctx, atlas, vessel, frame, portion, recipe, home, filling, lift, amountBefore, amountAfter);
    } else {
        const { x, y } = controls.carry;
        const homePosition = controls.carry.origin ?? home;
        if (vessel.sheet && (x !== homePosition.x || y !== homePosition.y)) {
            atlas.draw(ctx, 'serve.shadow', home.x, home.y + SHADOW_Y_PX);
            drawLasagnaSaucer(ctx, atlas, frame, home, amountAfter);
            drawLasagnaSheets(ctx, atlas, frame, { x, y: y - BOWL_LIFT_PX }, .5);
        } else drawContainer(ctx, atlas, vessel, frame, portion, recipe, { x, y: y - lift }, 0, amountBefore);
    }
}
