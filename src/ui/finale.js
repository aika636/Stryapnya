import { PLATE, PLATE_LAYOUTS } from '../data/plate-layouts.js?v=0.10.0';
import { drawPlate } from './plate-scene.js?v=0.10.0';
import { isServingStep } from '../core/recipe.js?v=0.10.0';
import { el } from './dom.js?v=0.10.0';

export const FINAL_PLATE = { width: 360, height: 200 };
const PLATE_SCALE = 2.5;
const ALBUM_ICON_SCALE = 0.5;

export function finalePlate(name) {
    const canvas = el('canvas', 'str-final-plate');
    canvas.width = FINAL_PLATE.width;
    canvas.height = FINAL_PLATE.height;
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', name);
    return canvas;
}

function servedPortions(step, recipe, dish) {
    return step.inputs.map(id => {
        if (recipe.ingredients.includes(id)) return dish.ingredients.includes(id) ? { id, ingredients: [id] } : null;
        const key = recipe.components.find(component => component.result === id)?.id;
        const component = dish.components.find(item => item.id === key && item.produced);
        if (!component) return null;
        return { id, ingredients: component.ingredients, tags: component.tags, critical: component.critical,
            outcome: component.result?.outcome };
    });
}

function previewPlate(layout, portions) {
    const placements = portions.map((portion, index) => {
        if (!portion) return null;
        const { x, y, id: zone } = PLATE_LAYOUTS[layout].zones[index];
        return { portion: portion.id, x, y, zone };
    });
    return { layout, placements };
}

function centerPlate(ctx) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, FINAL_PLATE.width, FINAL_PLATE.height);
    ctx.clip();
    ctx.translate(FINAL_PLATE.width / 2, FINAL_PLATE.height / 2);
    ctx.scale(PLATE_SCALE, PLATE_SCALE);
    ctx.translate(-PLATE.x, -PLATE.y);
}

export function drawPlatedDish(ctx, atlas, recipe, dish, glowTime) {
    const step = recipe.steps.find(isServingStep);
    centerPlate(ctx);
    atlas.draw(ctx, 'bg.serve', 0, 0);
    if (step) {
        const portions = servedPortions(step, recipe, dish);
        const plate = dish.assemblies?.findLast(assembly => assembly.stepId === step.id ||
            assembly.stepId === undefined && assembly.result.layout === step.params.layout)?.result ??
            previewPlate(step.params.layout, portions);
        drawPlate(ctx, atlas, plate, portions, recipe, { ingredients: dish.ingredients, uneven: dish.uneven, glowTime });
    }
    ctx.restore();
}

export function drawFinale(ctx, atlas, recipe, dish, glowTime) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, FINAL_PLATE.width, FINAL_PLATE.height);
    ctx.imageSmoothingEnabled = false;
    drawPlatedDish(ctx, atlas, recipe, dish, glowTime);
}

export function albumDishIcon(atlas, recipe) {
    const canvas = el('canvas', 'str-icon');
    canvas.width = FINAL_PLATE.width * ALBUM_ICON_SCALE;
    canvas.height = FINAL_PLATE.height * ALBUM_ICON_SCALE;
    const ctx = canvas.getContext('2d');
    const step = recipe.steps.find(isServingStep);
    if (!ctx || !step) return canvas;
    const portions = step.inputs.map(id => ({ id, ingredients: recipe.ingredients }));
    ctx.scale(ALBUM_ICON_SCALE, ALBUM_ICON_SCALE);
    ctx.imageSmoothingEnabled = false;
    centerPlate(ctx);
    const plate = previewPlate(step.params.layout, portions);
    drawPlate(ctx, atlas, plate, portions, recipe, { ingredients: recipe.ingredients, uneven: [] });
    ctx.restore();
    return canvas;
}
