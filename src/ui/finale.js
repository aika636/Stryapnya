import { PLATE, PLATE_LAYOUTS } from '../data/plate-layouts.js?v=0.11.0';
import { drawPlate } from './plate-scene.js?v=0.11.0';
import { isServingStep } from '../core/recipe.js?v=0.11.0';
import { el } from './dom.js?v=0.11.0';

export const FINAL_PLATE = { width: 360, height: 200 };
const PLATE_SCALE = 2.5;

export function finalePlate(name) {
    const canvas = el('canvas', 'str-final-plate');
    canvas.width = FINAL_PLATE.width;
    canvas.height = FINAL_PLATE.height;
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', name);
    return canvas;
}

export function finaleComment(caption, text, request) {
    const quote = el('div', 'str-quote');
    const speaker = el('div', 'str-cap', caption);
    const line = el('div', null, text);
    quote.append(speaker, line);
    if (request) {
        quote.setAttribute('aria-live', 'polite');
        quote.setAttribute('aria-atomic', 'true');
        void request.reply.then(reply => {
            if (!reply || !quote.isConnected || !request.isCurrent()) return;
            speaker.textContent = reply.name;
            line.textContent = reply.text;
        });
    }
    return quote;
}

function servedPortions(step, recipe, dish) {
    return step.inputs.map(id => {
        if (recipe.ingredients.includes(id)) return dish.ingredients.includes(id) ? { id, ingredients: [id] } : null;
        const key = recipe.components.find(component => component.result === id)?.id;
        const component = dish.components.find(item => item.id === key && item.produced);
        if (!component) return null;
        return { id, ingredients: component.ingredients, tags: component.tags, critical: component.critical,
            outcome: component.result?.outcome, burgerLayers: component.result?.burgerLayers };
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

export function drawPlatedDish(ctx, atlas, recipe, dish, glowTime, animateSurface) {
    const step = recipe.steps.find(isServingStep);
    centerPlate(ctx);
    atlas.draw(ctx, 'bg.serve', 0, 0);
    if (step) {
        const portions = servedPortions(step, recipe, dish);
        const plate = dish.assemblies?.findLast(assembly => assembly.stepId === step.id ||
            assembly.stepId === undefined && assembly.result.layout === step.params.layout)?.result ??
            previewPlate(step.params.layout, portions);
        drawPlate(ctx, atlas, plate, portions, recipe, { ingredients: dish.ingredients, uneven: dish.uneven, glowTime, animateSurface });
    }
    ctx.restore();
}

export function drawFinale(ctx, atlas, recipe, dish, glowTime) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, FINAL_PLATE.width, FINAL_PLATE.height);
    ctx.imageSmoothingEnabled = false;
    drawPlatedDish(ctx, atlas, recipe, dish, glowTime);
}

export function drawAnimatedFinale(ctx, atlas, recipe, dish) {
    let surface;
    let drawEffect;
    ctx.imageSmoothingEnabled = false;
    drawPlatedDish(ctx, atlas, recipe, dish, undefined, (area, draw) => {
        surface = area;
        drawEffect = draw;
    });
    if (!surface) return null;

    const centerX = FINAL_PLATE.width / 2 + (surface.x - PLATE.x) * PLATE_SCALE;
    const centerY = FINAL_PLATE.height / 2 + (surface.y - PLATE.y) * PLATE_SCALE;
    const halfWidth = surface.radiusX * PLATE_SCALE;
    const halfHeight = surface.radiusY * PLATE_SCALE;
    const x = Math.floor(centerX - halfWidth);
    const y = Math.floor(centerY - halfHeight);
    const width = Math.ceil(centerX + halfWidth) - x;
    const height = Math.ceil(centerY + halfHeight) - y;
    const base = el('canvas');
    base.width = width;
    base.height = height;
    const baseContext = base.getContext('2d');
    if (!baseContext) {
        drawFinale(ctx, atlas, recipe, dish);
        return null;
    }
    baseContext.drawImage(ctx.canvas, x, y, width, height, 0, 0, width, height);
    function drawSurface(time) {
        ctx.clearRect(x, y, width, height);
        ctx.drawImage(base, x, y);
        centerPlate(ctx);
        drawEffect(ctx, time);
        ctx.restore();
    }
    drawSurface();
    return drawSurface;
}
