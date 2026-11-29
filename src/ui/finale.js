import { PLATE, PLATE_LAYOUTS } from '../data/plate-layouts.js?v=0.10.0';
import { drawPlate } from './plate-scene.js?v=0.10.0';

export const FINAL_PLATE = { width: 360, height: 200 };
const PLATE_SCALE = 2.5;
const SIDE_BY_SIDE_SCALE = 1.5;

export const hasFinaleEffect = recipe => recipe.id !== 'quick_salad' && recipe.id !== 'veg_salad';

function previewPlate(recipe, portions) {
    const step = recipe.steps.find(step => step.verb === 'assemble');
    const layout = step?.params.layout ?? 'single';
    const placements = (step?.inputs ?? portions.map(portion => portion.id)).map((portion, index) => {
        if (!portions.some(item => item.id === portion)) return null;
        const { x, y, id: zone } = PLATE_LAYOUTS[layout].zones[index];
        return { portion, x, y, zone };
    });
    return { layout, placements };
}

export function drawPlatedDish(ctx, atlas, recipe, dish) {
    const components = dish.components.filter(component => component.produced);
    const portions = components.map(component => {
        const id = recipe.components.find(item => item.id === component.id).result;
        return { id, ingredients: component.ingredients, tags: component.tags, critical: component.critical, outcome: component.result?.outcome };
    });
    const plate = dish.assemblies?.at(-1)?.result ?? previewPlate(recipe, portions);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, FINAL_PLATE.width, FINAL_PLATE.height);
    ctx.clip();
    ctx.translate(FINAL_PLATE.width / 2, FINAL_PLATE.height / 2);
    ctx.scale(PLATE_SCALE, PLATE_SCALE);
    ctx.translate(-PLATE.x, -PLATE.y);
    atlas.draw(ctx, 'bg.serve', 0, 0);
    drawPlate(ctx, atlas, plate, portions, recipe, undefined, SIDE_BY_SIDE_SCALE);
    ctx.restore();
}

export function drawFinale(ctx, atlas, recipe, dish, time = 0, reduce = false) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, FINAL_PLATE.width, FINAL_PLATE.height);
    ctx.imageSmoothingEnabled = false;
    drawPlatedDish(ctx, atlas, recipe, dish);
    if (!hasFinaleEffect(recipe)) return;
    const components = dish.components.filter(component => component.produced);
    const bad = components.some(c => c.critical), base = components.find(c => c.role === 'base');
    const effect = bad ? 'smoke' : base?.result?.outcome === 'golden' || base?.result?.outcome === 'done' ? 'spark' : 'steam';
    for (let i = 0; i < 3; i++) {
        const t = reduce ? i * .2 : time + i * .2;
        atlas.draw(ctx, effect, 104 + i * 76, 44 - (reduce ? 0 : Math.floor(t * 12) % 16), t);
    }
}
