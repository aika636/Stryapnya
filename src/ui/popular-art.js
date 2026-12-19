import { kitchenHeat, tacoCrustSuffix, tacoFillingHeat } from '../data/world-kitchen-art.js?v=0.11.0';
import { khinkaliSeamSuffix } from '../core/verbs/shape.js?v=0.11.0';
import { drawWokPlate } from './wok.js?v=0.11.0';
import { drawDecorations, drawLowDecorations } from './shake-art.js?v=0.11.0';
import { RAMEN_FULL_LEVEL } from '../core/verbs/dose.js?v=0.11.0';
import { PLATE, PLATE_LAYOUTS } from '../data/plate-layouts.js?v=0.11.0';
import { mashPlateOutcome, popularDish, popularOutcome, toppingSuffix } from '../data/popular-frames.js?v=0.11.0';
import { BURGER_LAYER_RISE, burgerLayerBottom, burgerLayerFrame, drawBurgerLayer, drawBurgerLayers, portionFrame } from './portions.js?v=0.11.0';

const BURGER_BOARD_Y = 216;
const BURGER_BASE_Y = 172;
const BURGER_SOURCE_SCALE = 0.54;
const BURGER_SOURCE_BOTTOM = 4;
const BURGER_APPROACH_RADIUS = 1.45;
const BURGER_SOURCE_BASELINE = { cheese: 1, extra_cheese: 4, 'burger.vegetables': 4 };
const BURGER_SOURCE_PRODUCTS = new Set(['bun_bottom', 'lettuce', 'extra_cheese', 'bacon', 'burger_sauce', 'bun_top']);

function burgerPlateDistance({ x, y }) {
    return Math.hypot((x - PLATE.x) / PLATE.radiusX, (y - PLATE.y) / PLATE.radiusY);
}

function drawBurgerShadow(ctx, x, y, width, depth) {
    ctx.fillStyle = '#582D2444';
    ctx.beginPath();
    ctx.ellipse(x, y, width, depth, 0, 0, Math.PI * 2);
    ctx.fill();
}

export function drawBurgerSource(ctx, atlas, portion, { x, y }, resting) {
    const bottom = y + BURGER_SOURCE_BOTTOM;
    const baseline = (BURGER_SOURCE_BASELINE[portion.id] ?? 0) * BURGER_SOURCE_SCALE / 2;
    if (resting) drawBurgerShadow(ctx, x, bottom - 0.5, 9.5, 1.25);
    ctx.save();
    ctx.translate(x, bottom + baseline);
    ctx.scale(BURGER_SOURCE_SCALE, BURGER_SOURCE_SCALE);
    const frame = BURGER_SOURCE_PRODUCTS.has(portion.id) ? `big.${portion.id}` : burgerLayerFrame(portion);
    atlas.draw(ctx, frame, 0, 0);
    ctx.restore();
}

export function drawBurgerCarry(ctx, atlas, state, portions, index, carry, home, lift) {
    const homeDistance = burgerPlateDistance(home);
    // Центральный продукт уже лежит у края зоны, поэтому увеличение начинается после ухода с его места.
    const approachStart = Math.min(homeDistance, BURGER_APPROACH_RADIUS);
    const approachEnd = Math.min(1, homeDistance * 0.6);
    const distance = burgerPlateDistance(carry);
    const progress = Math.max(0, Math.min(1, (approachStart - distance) / (approachStart - approachEnd)));
    const approach = progress ** 2 * (3 - 2 * progress);
    const portion = portions[index];
    const under = portions[state.layerOrder.at(-1)];
    const bottom = state.layerOrder.reduce((y, slot) => y - BURGER_LAYER_RISE[portions[slot].id], BURGER_BASE_Y);
    if (approach === 1) {
        if (!under) drawBurgerShadow(ctx, PLATE.x, bottom - 0.5, 21, 2);
        drawBurgerLayer(ctx, atlas, portion, under, PLATE.x, bottom);
        return;
    }
    const pickedUpY = carry.y - lift + BURGER_SOURCE_BOTTOM;
    const x = carry.x + (PLATE.x - carry.x) * approach;
    const liftApproach = 1 - (1 - approach) ** 2;
    const y = pickedUpY + (burgerLayerBottom(portion, under, bottom) - pickedUpY) * liftApproach;
    const scale = BURGER_SOURCE_SCALE + (1 - BURGER_SOURCE_SCALE) * approach;
    const carriedShadowY = carry.y + 5;
    const shadowY = carriedShadowY + (bottom - 0.5 - carriedShadowY) * approach;
    ctx.save();
    ctx.globalAlpha *= under ? 1 - approach : 1;
    drawBurgerShadow(ctx, x, shadowY, 20 * scale, 1.5);
    ctx.restore();
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    atlas.draw(ctx, burgerLayerFrame(portion), 0, 0);
    ctx.restore();
}

function drawBurgerStack(ctx, atlas, layers, bottom) {
    if (layers.length) drawBurgerShadow(ctx, PLATE.x, bottom - 0.5, 21, 2);
    drawBurgerLayers(ctx, atlas, layers, PLATE.x, bottom);
}

function outline(ctx, target) {
    if (!target) return;
    const { x, y, radiusX, radiusY } = PLATE;
    ctx.beginPath();
    ctx.ellipse(x, y, radiusX, radiusY, 0, 0, Math.PI * 2);
    ctx.strokeStyle = '#FFF1D2';
    ctx.stroke();
}

const COCOA_BOTTOM = PLATE.y + 31;

function classicPlateFrame(layout, portion) {
    const { outcome, tags = [] } = portion;
    if (layout === 'chebureki') {
        const stage = ['burnt', 'pale', 'overdone'].find(value => value === outcome || tags.includes(value)) ?? 'final';
        const seam = tags.includes('overpressed') ? '.split' : '';
        return `chebureki${seam}.${stage}`;
    }
    if (layout === 'shawarma') {
        const stage = outcome ?? tags.find(tag => tag.startsWith('shawarma_'))?.slice('shawarma_'.length);
        if (!stage || stage === 'even') return 'shawarma.final';
        if (['crooked', 'overpressed', 'underpressed'].includes(stage)) return 'shawarma.loose';
        return `shawarma.${stage}`;
    }
    if (layout === 'cocoa') {
        const failed = ['pale', 'burnt', 'overdone', 'lumpy'].includes(outcome);
        return failed ? 'cocoa.bad' : 'cocoa.final';
    }
    if (layout === 'tiramisu') {
        const failed = ['low', 'high', 'overflow', 'scrambled'].includes(outcome);
        return failed ? 'tiramisu.bad' : 'tiramisu.final';
    }
    for (const stage of ['burnt', 'pale', 'overdone']) {
        if (stage === outcome || tags.includes(`pilaf_zirvak_${stage}`)) return `${layout}.${stage}`;
    }
    return `${layout}.final`;
}

const RAMEN_LEVEL_TAG = 'broth_level_';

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

function drawRamen(ctx, atlas, portion, placements) {
    const stage = ['burnt', 'overdone', 'pale'].find(tag => portion.tags?.includes(tag)) ?? 'golden';
    const broth = portion.tags?.find(tag => tag.startsWith(RAMEN_LEVEL_TAG));
    const level = broth ? Number(broth.slice(RAMEN_LEVEL_TAG.length)) : RAMEN_FULL_LEVEL;
    if (stage === 'golden' && level === RAMEN_FULL_LEVEL && placements[1] && placements[2]) {
        atlas.draw(ctx, 'ramen.final', PLATE.x, PLATE.y);
        return;
    }
    atlas.draw(ctx, `ramen.level.${level}`, PLATE.x, PLATE.y);
    atlas.draw(ctx, `ramen.strands.${stage}`, PLATE.x, PLATE.y);
    if (placements[1]) atlas.draw(ctx, 'ramen.chashu', PLATE.x, PLATE.y);
    if (placements[2]) atlas.draw(ctx, 'ramen.ajitama', PLATE.x, PLATE.y);
}

export function drawClassicPlate(ctx, atlas, { layout, placements, decorations }, portion, preparing, target) {
    if (layout === 'wok') {
        drawWokPlate(ctx, atlas, placements[0] && portion, PLATE);
    } else if (layout === 'gnome_pockets') {
        atlas.draw(ctx, 'serve.plate', PLATE.x, PLATE.y + PLATE.radiusY);
        if (placements[0] && portion) atlas.draw(ctx, portionFrame(portion), PLATE.x, PLATE.y);
    } else if (!placements[0] || !portion) {
        atlas.draw(ctx, 'serve.plate', PLATE.x, PLATE.y + PLATE.radiusY);
    } else if (layout === 'milkshake') {
        drawMilkshake(ctx, atlas, portion, placements[1], decorations);
    } else if (layout === 'ramen') {
        drawRamen(ctx, atlas, portion, placements);
    } else if (layout === 'cocoa' && preparing) {
        let frame = portion.outcome === 'lumpy' ? 'cocoa.mix.patches' : 'cocoa.mix.smooth';
        if (placements[1]) frame = 'cocoa.top';
        atlas.draw(ctx, frame, PLATE.x, COCOA_BOTTOM);
    } else {
        atlas.draw(ctx, classicPlateFrame(layout, portion), PLATE.x, PLATE.y);
    }
    outline(ctx, target);
}

const SERVED_BURGER_BOTTOM = PLATE.y + 28;
const BURGER_FLAG = { height: 10, width: 15, offsetY: 36.5 };
const BUN_CAP_HEIGHT = 23;

function drawServedBurger(ctx, atlas, layers) {
    atlas.draw(ctx, 'serve.burger_board', PLATE.x, BURGER_BASE_Y);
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
    outline(ctx, target);
}

export function drawPopularPlate(ctx, atlas, mainId, { frame }, portions, placements, target, ingredients) {
    const { family } = popularDish(mainId);
    if (family === 'mashed_potatoes') {
        drawMashPlate(ctx, atlas, portions, placements, frame, target);
        return;
    }
    const [main] = portions;
    if (main && placements[0]) {
        const outcome = popularOutcome(mainId, main.outcome, main.tags, main.critical);
        const maple = mainId === 'pancakes.syrup' && main.tags?.includes('maple_poured') ? ['maple_syrup'] : [];
        const placed = placements.slice(1).filter(Boolean).map(item => item.portion);
        let toppings = ingredients ?? main.ingredients ?? [];
        if (family === 'pancakes') toppings = [...maple, ...placed];
        if (['carbonara', 'fried_potatoes', 'doughnuts', 'cupcakes'].includes(family)) toppings = placed;
        if (family === 'vareniki') {
            const cherry = main.ingredients?.includes('sour_cherry') ? '.cherry' : '';
            const garnish = placements[2] ? '' : placements[1] ? '.cream' : '.plain';
            atlas.draw(ctx, `plated.vareniki.${outcome}${cherry}${garnish}`, PLATE.x, PLATE.y);
            outline(ctx, target);
            return;
        }
        if (family === 'burger' && main.burgerLayers && (outcome === 'scrambled' || toppingSuffix(family, toppings))) {
            drawServedBurger(ctx, atlas, main.burgerLayers);
            outline(ctx, target);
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
            outline(ctx, target);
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
            outline(ctx, target);
            return;
        }
        if (family === 'khinkali') {
            atlas.draw(ctx, base + khinkaliSeamSuffix(main.tags), PLATE.x, PLATE.y);
            outline(ctx, target);
            return;
        }
        const key = base + toppingSuffix(family, toppings);
        atlas.draw(ctx, key !== base && !atlas.has(key) ? base : key, PLATE.x, PLATE.y);
    } else atlas.draw(ctx, frame, PLATE.x, PLATE.y);
    outline(ctx, target);
}

export function drawPopularAssembly(ctx, atlas, layout, state, portions, target) {
    const pizza = state.layout.startsWith('pizza_build_');
    const rolls = state.layout.startsWith('rolls_build_');
    const boardY = pizza || rolls ? PLATE.y : BURGER_BOARD_Y;
    atlas.draw(ctx, layout.frame, PLATE.x, boardY);
    if (pizza || rolls) {
        const family = rolls ? 'rolls' : 'pizza';
        for (const [index, portion] of portions.entries()) {
            if (state.placements[index]) atlas.draw(ctx, `${family}.layer.${portion.id}`, PLATE.x, PLATE.y);
        }
    } else {
        const layers = state.layerOrder.map(index => portions[index]);
        drawBurgerStack(ctx, atlas, layers, BURGER_BASE_Y);
    }
    outline(ctx, target);
}
