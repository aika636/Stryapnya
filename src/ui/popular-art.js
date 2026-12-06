import { PLATE } from '../data/plate-layouts.js?v=0.11.0';
import { popularDish, popularOutcome, toppingSuffix } from '../data/popular-frames.js?v=0.11.0';
import { portionFrame } from './portions.js?v=0.11.0';

const BURGER_BASE_Y = PLATE.y + 24;
const BURGER_LAYER_STEP = 6;
const BURGER_LAYER_MAX = 19;
const BURGER_LAYER_WIDTH = 52;

function outline(ctx, target) {
    if (!target) return;
    const { x, y, radiusX, radiusY } = PLATE;
    ctx.beginPath();
    ctx.ellipse(x, y, radiusX, radiusY, 0, 0, Math.PI * 2);
    ctx.strokeStyle = '#FFF1D2';
    ctx.stroke();
}

export function drawPopularPlate(ctx, atlas, mainId, { frame }, portions, placements, target, ingredients) {
    const { family } = popularDish(mainId);
    const [main] = portions;
    if (main && placements[0]) {
        const outcome = popularOutcome(mainId, main.outcome, main.tags, main.critical);
        const maple = mainId === 'pancakes.syrup' && main.tags?.includes('maple_poured') ? ['maple_syrup'] : [];
        const placed = placements.slice(1).filter(Boolean).map(item => item.portion);
        let toppings = ingredients ?? main.ingredients ?? [];
        if (family === 'pancakes') toppings = [...maple, ...placed];
        if (family === 'carbonara' || family === 'fried_potatoes') toppings = placed;
        const base = `plated.${family}.${outcome}`;
        const key = base + toppingSuffix(family, toppings);
        atlas.draw(ctx, key !== base && !atlas.has(key) ? base : key, PLATE.x, PLATE.y);
    } else atlas.draw(ctx, frame, PLATE.x, PLATE.y);
    outline(ctx, target);
}

export function drawPopularAssembly(ctx, atlas, layout, state, portions, target) {
    const pizza = state.layout.startsWith('pizza_build_');
    atlas.draw(ctx, layout.frame, PLATE.x, pizza ? PLATE.y : BURGER_BASE_Y);
    const rolls = state.layout.startsWith('rolls_build_');
    if (pizza || rolls) {
        const family = rolls ? 'rolls' : 'pizza';
        for (const [index, portion] of portions.entries()) {
            if (state.placements[index]) atlas.draw(ctx, `${family}.layer.${portion.id}`, PLATE.x, PLATE.y);
        }
    } else {
        for (const [layer, index] of state.layerOrder.entries()) {
            const portion = portions[index];
            const name = `burger.layer.${portionFrame(portion)}`;
            const y = BURGER_BASE_Y - layer * BURGER_LAYER_STEP;
            atlas.drawFrameBox(ctx, name, { x: PLATE.x - BURGER_LAYER_WIDTH / 2, y: y - BURGER_LAYER_MAX,
                w: BURGER_LAYER_WIDTH, h: BURGER_LAYER_MAX });
        }
    }
    outline(ctx, target);
}
