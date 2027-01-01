import { wrappedShawarmaFrame } from './shawarma.js?v=0.13.1';
import { CAESAR_SERVING_SCALE, drawCaesarPlate } from './caesar-art.js?v=0.13.1';
import { clipVesselFood, drawSeatedFood, vesselOpening } from './dish-fit.js?v=0.13.1';
import { drawFillingLayer } from './filling-bowls.js?v=0.13.1';
import { drawContactShade } from './mix-art.js?v=0.13.1';
import { withServingSize } from './serving-size.js?v=0.13.1';
import { drawPizzaBoard, drawRoundPizzaBoard } from './pizza-slice.js?v=0.13.1';
import { kitchenHeat, tacoCrustSuffix, tacoFillingHeat } from '../data/world-kitchen-art.js?v=0.13.1';
import { khinkaliSeamSuffix } from '../core/verbs/shape.js?v=0.13.1';
import { drawWokPlate } from './wok.js?v=0.13.1';
import { drawServingShadow, drawVesselShadow } from './serving-support.js?v=0.13.1';
import { drawDecorations, drawLowDecorations } from './shake-art.js?v=0.13.1';
import { RAMEN_FULL_LEVEL } from '../core/verbs/dose.js?v=0.13.1';
import { PIZZA_ASSEMBLY_Y, PLATE, PLATE_LAYOUTS, servingScale, SHAKE_CREAM_GUIDE, SHAKE_SAUCER, SHAKE_SAUCER_GUIDE } from '../data/plate-layouts.js?v=0.13.1';
import { mashPlateOutcome, popularDish, popularOutcome, toppingSuffix } from '../data/popular-frames.js?v=0.13.1';
import { BURGER_LAYER_RISE, burgerLayerFrame, drawBurgerLayers, portionFrame } from './portions.js?v=0.13.1';

const BURGER_BOARD_Y = 216;
const BURGER_BASE_Y = 172;
const BURGER_SOURCE_SCALE = 0.54;
const BURGER_SOURCE_BOTTOM = 4;
const BURGER_SOURCE_BASELINE = { cheese: 1, extra_cheese: 4, 'burger.vegetables': 4 };
const BURGER_SOURCE_PRODUCTS = new Set(['bun_bottom', 'lettuce', 'extra_cheese', 'bacon', 'burger_sauce', 'bun_top']);
const BURGER_SOURCE_SHADE = { bun_bottom: 11, bun_top: 11, lettuce: 10, cheese: 10, 'burger.vegetables': 12 };

function drawBurgerShadow(ctx, x, y, width, depth) {
    ctx.fillStyle = '#582D2444';
    ctx.beginPath();
    ctx.ellipse(x, y, width, depth, 0, 0, Math.PI * 2);
    ctx.fill();
}

export function drawBurgerSource(ctx, atlas, portion, { x, y }, resting) {
    const bottom = y + BURGER_SOURCE_BOTTOM;
    const baseline = (BURGER_SOURCE_BASELINE[portion.id] ?? 0) * BURGER_SOURCE_SCALE / 2;
    if (resting) drawContactShade(ctx, x, bottom, BURGER_SOURCE_SHADE[portion.id] ?? 10, 2.4, .36);
    ctx.save();
    ctx.translate(x, bottom + baseline);
    ctx.scale(BURGER_SOURCE_SCALE, BURGER_SOURCE_SCALE);
    const frame = BURGER_SOURCE_PRODUCTS.has(portion.id) ? `big.${portion.id}` : burgerLayerFrame(portion);
    atlas.draw(ctx, frame, 0, 0);
    ctx.restore();
}

function drawBurgerStack(ctx, atlas, layers, bottom) {
    if (layers.length) drawBurgerShadow(ctx, PLATE.x, bottom - 0.5, 21, 2);
    drawBurgerLayers(ctx, atlas, layers, PLATE.x, bottom);
}

function outline(ctx, target, layout, { x, y, radiusX, radiusY } = PLATE) {
    if (!target) return;
    ctx.beginPath();
    withServingSize(ctx, layout, () => ctx.ellipse(x, y, radiusX, radiusY, 0, 0, Math.PI * 2));
    ctx.strokeStyle = '#FFF1D2';
    ctx.stroke();
}

const COCOA_BOTTOM = PLATE.y + 31;

const CLASSIC_EMPTY_DISHES = {
    chebureki: 'serve.chebureki.empty',
    pilaf: 'serve.pilaf.empty',
    ramen: 'ramen.level.0',
    tiramisu: 'serve.tiramisu.empty',
};

// Для цельных старых кадров берём ту же порцию из атласа переноса.
const SEPARATED_PLATES = {
    olivier: { dish: 'serve.olivier_bowl', dishScale: 1, foodScale: .86, foodY: -2 },
    carbonara: { dish: 'serve.carbonara_plate', dishScale: 1, foodScale: 1.32, foodY: 7 },
    pancakes: { dish: 'serving.pancakes.serve.pancakes_plate', dishScale: .75, dishY: -5, foodY: 4 },
    chebureki: { dish: 'serve.chebureki.empty', dishScale: 1, foodScale: .81, foodY: 5 },
    pilaf: { dish: 'serve.pilaf.empty', dishScale: 1, foodScale: .92, foodY: 4 },
    shawarma: { direct: true, dish: 'serve.plate', dishScale: 1.18, dishY: 28, foodScale: .80, foodY: -1 },
    doughnuts: { dish: 'serve.doughnuts_plate', dishScale: 1.18, foodScale: .90, foodY: 1 },
    cupcakes: { dish: 'serve.cupcakes_plate', dishScale: 1.16, foodScale: .76, foodY: 3 },
};

export const PLATED_PANCAKE_WIDTH_PX = 53;
const PANCAKE_LAYER = 'transfer.serving.pancakes.';

export function drawPlatedPancake(ctx, atlas, frame, x, y, width = PLATED_PANCAKE_WIDTH_PX) {
    const key = PANCAKE_LAYER + frame;
    if (!atlas.has(key)) return false;
    const base = PANCAKE_LAYER + frame.split('.', 3).join('.');
    const bounds = atlas.frameBounds?.(base);
    const scale = width / (bounds?.w || atlas.frameSize?.(base)?.width || width);
    drawSeatedFood(ctx, PLATE, { x, y }, scale, () => atlas.draw(ctx, key, PLATE.x, PLATE.y));
    return true;
}

export function drawSeparatedServing(ctx, atlas, family, frame, origin = PLATE) {
    const profile = SEPARATED_PLATES[family];
    if (!profile || !atlas.has?.(profile.dish)) return false;
    const { dish, dishScale, dishY = 0, foodScale, foodY, opening, direct } = profile;
    const prefix = ['cupcakes', 'olivier', 'pancakes'].includes(family) ? `transfer.serving.${family}.` : 'transfer.';
    const foodFrame = direct ? frame : prefix + frame;
    if (frame && !atlas.has(foodFrame)) return false;
    const dishCenter = { x: origin.x, y: origin.y + dishY };
    if (family === 'cupcakes') drawServingShadow(ctx, atlas, dishCenter.x, dishCenter.y + 32, 79);
    drawSeatedFood(ctx, PLATE, dishCenter, dishScale,
        () => atlas.draw(ctx, dish, PLATE.x, PLATE.y));
    if (frame && family === 'pancakes') {
        const width = origin === PLATE ? PLATED_PANCAKE_WIDTH_PX / servingScale(family) : PLATED_PANCAKE_WIDTH_PX;
        return drawPlatedPancake(ctx, atlas, frame, origin.x, origin.y + foodY, width);
    }
    if (frame) {
        const draw = () => drawSeatedFood(ctx, PLATE, { x: origin.x, y: origin.y + foodY }, foodScale,
            () => atlas.draw(ctx, foodFrame, PLATE.x, PLATE.y));
        if (opening && ctx.ellipse) {
            const size = atlas.frameSize?.(dish) ?? { width: 85, height: 58 };
            const w = size.width * dishScale;
            const h = size.height * dishScale;
            clipVesselFood(ctx, vesselOpening({ x: dishCenter.x - w / 2, y: dishCenter.y - h / 2, w, h }, opening), draw);
            const front = dish + '.front';
            if (atlas.has(front)) drawSeatedFood(ctx, PLATE, dishCenter, dishScale,
                () => atlas.draw(ctx, front, PLATE.x, PLATE.y));
        } else draw();
    }
    return true;
}

export function classicPlateFrame(layout, portion) {
    const { outcome, tags = [] } = portion;
    if (layout === 'chebureki') {
        const stage = ['burnt', 'pale', 'overdone'].find(value => value === outcome || tags.includes(value)) ?? 'final';
        const seam = tags.includes('overpressed') ? '.split' : '';
        return `chebureki${seam}.${stage}`;
    }
    if (layout === 'shawarma') {
        return wrappedShawarmaFrame(tags, outcome);
    }
    if (layout === 'cocoa') {
        const failed = ['pale', 'burnt', 'overdone', 'lumpy'].some(stage => stage === outcome || !outcome && tags.includes(stage));
        return failed ? 'cocoa.bad' : 'cocoa.final';
    }
    if (layout === 'tiramisu') {
        const failed = ['low', 'high', 'overflow', 'scrambled'].some(stage => stage === outcome || !outcome && tags.includes(stage));
        return failed ? 'tiramisu.bad' : 'tiramisu.final';
    }
    for (const stage of ['burnt', 'pale', 'overdone']) {
        if (stage === outcome || tags.includes(`pilaf_zirvak_${stage}`)) return `${layout}.${stage}`;
    }
    return `${layout}.final`;
}

const RAMEN_LEVEL_TAG = 'broth_level_';
const RAMEN_DRY_LEVEL = 2;
const RAMEN_DRY_SEAT = { scale: .85, floorOffsetY: 10, levelRiseY: 2 };
const RAMEN_OPENING = { x: PLATE.x, w: 91, y: PLATE.y - 11, front: PLATE.y + 7 };

const SHAKE_FILL_TAG = 'shake_fill_';
const SHAKE_BOTTOM = PLATE.y + 22;
const SHAKE_DEPTH = 41;
function drawMilkshake(ctx, atlas, portion, decorated, decorations) {
    const { x, y } = PLATE;
    const fill = portion.tags?.find(tag => tag.startsWith(SHAKE_FILL_TAG));
    if (fill) {
        const amount = Number(fill.slice(SHAKE_FILL_TAG.length)) / 100;
        const level = SHAKE_BOTTOM - Math.round(SHAKE_DEPTH * amount);
        atlas.draw(ctx, 'milkshake.empty', x, y);
        ctx.save();
        ctx.beginPath();
        ctx.rect(x - 20, level, 40, 65);
        ctx.clip();
        atlas.draw(ctx, 'milkshake.plain', x, y);
        ctx.restore();
        if (decorations) drawLowDecorations(ctx, atlas, decorations, level, amount);
        else if (decorated) atlas.drawFrameBox(ctx, 'big.whipped_cream', { x: x + 17, y: y + 10, w: 25, h: 25 });
        return;
    }
    const messy = portion.outcome === 'overflow' || portion.tags?.includes('dose_milkshake_overflow') || portion.tags?.includes('lumpy');
    if (decorations) {
        if (!messy) atlas.draw(ctx, 'milkshake.plain', x, y);
        drawDecorations(ctx, atlas, decorations, messy);
        return;
    }
    let frame = messy ? 'milkshake.bad' : 'milkshake.final';
    if (!decorated) frame = 'milkshake.plain';
    atlas.draw(ctx, frame, x, y);
}

export function drawRamen(ctx, atlas, portion, placements) {
    const stage = ['burnt', 'overdone', 'pale'].find(tag => portion.tags?.includes(tag)) ?? 'golden';
    const broth = portion.tags?.find(tag => tag.startsWith(RAMEN_LEVEL_TAG));
    const level = broth ? Number(broth.slice(RAMEN_LEVEL_TAG.length)) : RAMEN_FULL_LEVEL;
    if (stage === 'golden' && level === RAMEN_FULL_LEVEL && placements[1] && placements[2]) {
        drawVesselShadow(ctx, atlas, 'ramen.final', PLATE.x, PLATE.y);
        atlas.draw(ctx, 'ramen.final', PLATE.x, PLATE.y);
        return;
    }
    const bowl = `ramen.level.${level}`;
    drawVesselShadow(ctx, atlas, bowl, PLATE.x, PLATE.y);
    atlas.draw(ctx, bowl, PLATE.x, PLATE.y);
    const drawContents = () => {
        atlas.draw(ctx, `ramen.strands.${stage}`, PLATE.x, PLATE.y);
        if (placements[1]) atlas.draw(ctx, 'ramen.chashu', PLATE.x, PLATE.y);
        if (placements[2]) atlas.draw(ctx, 'ramen.ajitama', PLATE.x, PLATE.y);
    };
    if (ctx && stage === 'burnt' && level <= RAMEN_DRY_LEVEL) {
        const seat = { x: PLATE.x, y: PLATE.y + RAMEN_DRY_SEAT.floorOffsetY - level * RAMEN_DRY_SEAT.levelRiseY };
        clipVesselFood(ctx, RAMEN_OPENING, () => drawSeatedFood(ctx, PLATE, seat, RAMEN_DRY_SEAT.scale, drawContents));
    } else drawContents();
}

const POCKETS_PLATE = { x: 43, y: 126, w: 94, h: 54 };

export function drawClassicPlate(ctx, atlas, { layout, placements, decorations }, portion, preparing, target, foodOnly) {
    if (layout === 'wok') {
        drawWokPlate(ctx, atlas, placements[0] && portion, PLATE);
    } else if (layout === 'gnome_pockets') {
        if (!foodOnly) atlas.drawFrameBox(ctx, 'serve.plate', POCKETS_PLATE);
        if (placements[0] && portion) {
            const frame = portionFrame({ ...portion, outcome: portion.outcome ?? 'golden' });
            atlas.draw(ctx, frame, PLATE.x, PLATE.y);
        }
    } else if (layout === 'milkshake') {
        atlas.drawFrameBox(ctx, 'serve.plate', { ...SHAKE_SAUCER, x: PLATE.x - 31, w: 62 });
        if (placements[0] && portion) drawMilkshake(ctx, atlas, portion, placements[1], decorations);
        outline(ctx, target, atlas.servingLayout, placements[0] ? SHAKE_CREAM_GUIDE : SHAKE_SAUCER_GUIDE);
        return;
    } else if (!placements[0] || !portion) {
        const matching = CLASSIC_EMPTY_DISHES[layout];
        if (drawSeparatedServing(ctx, atlas, layout)) {
            outline(ctx, target, atlas.servingLayout);
            return;
        }
        if (matching && atlas.has(matching)) {
            if (layout === 'ramen') drawVesselShadow(ctx, atlas, matching, PLATE.x, PLATE.y);
            atlas.draw(ctx, matching, PLATE.x, PLATE.y);
        }
        else atlas.draw(ctx, 'serve.plate', PLATE.x, PLATE.y + PLATE.radiusY);
    } else if (layout === 'ramen') {
        drawRamen(ctx, atlas, portion, placements);
    } else if (layout === 'cocoa' && preparing) {
        let frame = portion.outcome === 'lumpy' || portion.tags?.includes('lumpy') ? 'cocoa.mix.patches' : 'cocoa.mix.smooth';
        if (placements[1]) frame = 'cocoa.top';
        atlas.draw(ctx, frame, PLATE.x, COCOA_BOTTOM);
    } else {
        const frame = classicPlateFrame(layout, portion);
        if (!drawSeparatedServing(ctx, atlas, layout, frame)) atlas.draw(ctx, frame, PLATE.x, PLATE.y);
    }
    const surface = layout === 'wok' ? { ...PLATE, y: PLATE.y - 7, radiusX: 31, radiusY: 12 } :
        { ...PLATE, radiusX: 31, radiusY: 15 };
    outline(ctx, target, atlas.servingLayout, surface);
}

const SERVED_BURGER_BOTTOM = PLATE.y + 28;
const BURGER_FLAG = { height: 10, width: 15, offsetY: 36.5 };
const BUN_CAP_HEIGHT = 23;

function drawServedBurger(ctx, atlas, layers) {
    const board = 'serve.burger_board';
    const scale = 1.36;
    const boardCenter = { x: PLATE.x, y: BURGER_BASE_Y + 2 };
    drawSeatedFood(ctx, boardCenter, boardCenter, scale,
        () => atlas.draw(ctx, board, boardCenter.x, boardCenter.y));
    drawBurgerStack(ctx, atlas, layers, SERVED_BURGER_BOTTOM);
    if (layers.at(-1).id !== 'bun_top') return;

    // Берём флажок над булкой из готовой классической подачи.
    const height = layers.slice(0, -1).reduce((sum, layer) => sum + BURGER_LAYER_RISE[layer.id], BUN_CAP_HEIGHT);
    const top = SERVED_BURGER_BOTTOM - height - BURGER_FLAG.height;
    ctx.save();
    ctx.beginPath();
    ctx.rect(PLATE.x, top, BURGER_FLAG.width, BURGER_FLAG.height);
    ctx.clip();
    atlas.draw(ctx, 'plated.burger.golden', PLATE.x, top + BURGER_FLAG.offsetY);
    ctx.restore();
}

function drawMashPlate(ctx, atlas, portions, placements, frame, target) {
    const [main, cutlets] = portions;
    if (main && cutlets && placements[0] && placements[1]) {
        const toppings = placements.slice(2).filter(Boolean).map(item => item.portion);
        const outcome = mashPlateOutcome(main, cutlets);
        atlas.draw(ctx, `plated.mashed_potatoes.${outcome}` + toppingSuffix('mashed_potatoes', toppings), PLATE.x, PLATE.y);
    } else {
        atlas.draw(ctx, frame, PLATE.x, PLATE.y);
        if (main && placements[0]) atlas.draw(ctx, `serve.${portionFrame(main)}`, PLATE.x - 19, PLATE.y + 13);
    }
    outline(ctx, target, atlas.servingLayout);
}

// У этих цельных кадров pivot отсчитывается от середины, у пустой тарелки — от низа.
const SNACK_PLATE_FOOT_OFFSET = 26;
const PANCAKE_PLATE_GUIDE = { ...PLATE, y: PLATE.y + 10, radiusX: 36, radiusY: 15 };
const PANCAKE_STACK_GUIDE = { ...PLATE, y: PLATE.y + 6, radiusX: 26, radiusY: 12 };
const FRIED_POTATOES_GUIDE = { ...PLATE, y: PLATE.y + 5, radiusX: 45, radiusY: 22 };
const SNACK_PLATES = new Set(['lasagna', 'khinkali', 'nuggets', 'wedges']);

export function drawPopularPlate(ctx, atlas, mainId, { frame }, portions, placements, target, ingredients, pizzaSlice, foodOnly) {
    const { family } = popularDish(mainId);
    if (family === 'mashed_potatoes') {
        drawMashPlate(ctx, atlas, portions, placements, frame, target);
        return;
    }
    const [main] = portions;
    if (family === 'caesar') {
        ctx.save();
        ctx.translate(PLATE.x, PLATE.y);
        ctx.scale(CAESAR_SERVING_SCALE, CAESAR_SERVING_SCALE);
        drawCaesarPlate(ctx, atlas, 0, 0, placements[0] && main, ingredients ?? main?.ingredients, foodOnly);
        ctx.restore();
        outline(ctx, target, atlas.servingLayout);
        return;
    }
    if (family === 'fried_potatoes') {
        const heat = main && placements[0] && popularOutcome(mainId, main.outcome, main.tags, main.critical);
        const dill = placements[1]?.portion === 'dill' ? '.dill' : '';
        const frame = heat ? `plated.fried_potatoes.${heat}${dill}` : 'serve.fried_potatoes_pan.empty';
        atlas.draw(ctx, frame, PLATE.x, PLATE.y);
        outline(ctx, target, atlas.servingLayout, FRIED_POTATOES_GUIDE);
        return;
    }
    if (main && placements[0]) {
        const outcome = popularOutcome(mainId, main.outcome, main.tags, main.critical);
        const maple = mainId === 'pancakes.syrup' && main.tags?.includes('maple_poured') ? ['maple_syrup'] : [];
        const placed = placements.slice(1).filter(Boolean).map(item => item.portion);
        let toppings = ingredients ?? main.ingredients ?? [];
        if (family === 'pancakes') toppings = [...maple, ...placed];
        if (['carbonara', 'doughnuts', 'cupcakes'].includes(family)) toppings = placed;
        if (family === 'vareniki') {
            const cherry = main.ingredients?.includes('sour_cherry') ? '.cherry' : '';
            const garnish = placements[2] ? '' : placements[1] ? '.cream' : '.plain';
            atlas.draw(ctx, `plated.vareniki.${outcome}${cherry}${garnish}`, PLATE.x, PLATE.y);
            outline(ctx, target, atlas.servingLayout);
            return;
        }
        if (family === 'burger' && main.burgerLayers && (outcome === 'scrambled' || toppingSuffix(family, toppings))) {
            drawServedBurger(ctx, atlas, main.burgerLayers);
            outline(ctx, target, atlas.servingLayout);
            return;
        }
        const stage = family === 'roast_chicken' && outcome === 'golden' && main.tags?.includes('uneven_crust')
            ? 'uneven' : outcome;
        if (family === 'steak') {
            atlas.draw(ctx, `plated.steak.base.${stage}`, PLATE.x, PLATE.y);
            const vegetables = portions[1];
            const legacyGarnish = main.ingredients?.includes('bell_pepper');
            if (vegetables && placements[1] || legacyGarnish) {
                const heat = vegetables?.outcome ?? kitchenHeat(vegetables?.tags);
                atlas.draw(ctx, `plated.steak.garnish.${heat}`, PLATE.x + 24, PLATE.y + 1);
            }
            outline(ctx, target, atlas.servingLayout);
            return;
        }
        const crust = family === 'tacos' ? tacoCrustSuffix(kitchenHeat(main.tags, 'taco_shells_')) : '';
        const heat = family === 'tacos' ? tacoFillingHeat(main.tags, stage) : stage;
        const base = `plated.${family}.${heat}${crust}`;
        if (family === 'nuggets') {
            atlas.draw(ctx, base, PLATE.x, PLATE.y);
            for (const [index, sauce] of ['ketchup', 'mustard'].entries()) {
                const zone = PLATE_LAYOUTS.nuggets.zones[index + 1];
                if (placements[index + 1]) atlas.draw(ctx, `${sauce}.raw`, zone.x, zone.y);
            }
            outline(ctx, target, atlas.servingLayout);
            return;
        }
        if (family === 'khinkali') {
            atlas.draw(ctx, base + khinkaliSeamSuffix(main.tags), PLATE.x, PLATE.y);
            outline(ctx, target, atlas.servingLayout);
            return;
        }
        if (family === 'olivier') {
            const texture = main.tags?.some(tag => tag === 'overdone' || tag === 'burnt') ? 'overdone' : stage;
            if (drawSeparatedServing(ctx, atlas, family, `plated.olivier.${texture}`)) {
                outline(ctx, target, atlas.servingLayout);
                return;
            }
        }
        if (family === 'carbonara' && main.tags?.includes('bacon_pale')) {
            if (drawSeparatedServing(ctx, atlas, family, 'plated.carbonara.raw_bacon' + toppingSuffix(family, toppings))) {
                outline(ctx, target, atlas.servingLayout);
                return;
            }
        }
        const key = base + toppingSuffix(family, toppings);
        const plated = key !== base && !atlas.has(key) ? base : key;
        if (family === 'tom_yum') drawVesselShadow(ctx, atlas, plated, PLATE.x, PLATE.y);
        if (family === 'rolls' && atlas.has('serve.rolls_board.garnished') && atlas.has(`transfer.${plated}`)) {
            atlas.draw(ctx, 'serve.rolls_board.garnished', PLATE.x, PLATE.y);
            atlas.draw(ctx, `transfer.${plated}`, PLATE.x, PLATE.y);
        } else if (family === 'pizza') drawPizzaBoard(ctx, atlas, plated, pizzaSlice);
        else if (!drawSeparatedServing(ctx, atlas, family, plated)) {
            const fallback = family === 'pancakes' ? atlas.findServingFrame?.(family, plated) : plated;
            atlas.draw(ctx, fallback ?? plated, PLATE.x, PLATE.y);
        }
    } else {
        const foot = SNACK_PLATES.has(family) ? PLATE.y + SNACK_PLATE_FOOT_OFFSET : PLATE.y;
        const board = family === 'rolls' && atlas.has('serve.rolls_board.garnished') ? 'serve.rolls_board.garnished' : frame;
        if (family === 'tom_yum') drawVesselShadow(ctx, atlas, board, PLATE.x, foot);
        if (family === 'pizza' && atlas.servingLayout) drawRoundPizzaBoard(ctx, atlas);
        else if (!drawSeparatedServing(ctx, atlas, family)) atlas.draw(ctx, board, PLATE.x, foot);
    }
    let guide = { ...PLATE, radiusX: 32, radiusY: 16 };
    if (family === 'pancakes') guide = placements[0] ? PANCAKE_STACK_GUIDE : PANCAKE_PLATE_GUIDE;
    if (family === 'rolls') guide = { ...guide, x: PLATE.x - 7, radiusX: 24 };
    if (family === 'burger') guide = { ...guide, radiusX: 26, radiusY: 14 };
    outline(ctx, target, atlas.servingLayout, guide);
}

export function drawPopularAssembly(ctx, atlas, layout, state, portions, target, filling) {
    const pizza = state.layout.startsWith('pizza_build_');
    const rolls = state.layout.startsWith('rolls_build_');
    let boardY = BURGER_BOARD_Y;
    if (pizza) boardY = PIZZA_ASSEMBLY_Y;
    else if (rolls) boardY = PLATE.y;
    atlas.draw(ctx, layout.frame, PLATE.x, boardY);
    if (pizza || rolls) {
        const family = rolls ? 'rolls' : 'pizza';
        for (const [index, portion] of portions.entries()) {
            if (!state.placements[index]) continue;
            const drawLayer = () => atlas.draw(ctx, `${family}.layer.${portion.id}`, PLATE.x, boardY);
            if (index === filling?.index) drawFillingLayer(ctx, filling, null, drawLayer);
            else drawLayer();
        }
    } else {
        const layers = state.layerOrder.map(index => portions[index]);
        drawBurgerStack(ctx, atlas, layers, BURGER_BASE_Y);
    }
    let surface = { ...PLATE, y: boardY, radiusX: 28, radiusY: 12 };
    if (!pizza && !rolls) surface = { ...surface, y: BURGER_BASE_Y - 15 };
    if (rolls) surface = { ...surface, radiusX: 22, radiusY: 14 };
    if (!pizza && !rolls && state.layerOrder.length) {
        const top = state.layerOrder.reduce((y, slot) => y - BURGER_LAYER_RISE[portions[slot].id], BURGER_BASE_Y);
        surface = { ...surface, y: top + 3, radiusX: 19, radiusY: 8 };
    }
    outline(ctx, target, atlas.servingLayout, surface);
}
