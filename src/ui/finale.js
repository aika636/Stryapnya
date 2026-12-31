import { drawTwelveServingSprite } from './party-twelve-scene.js?v=0.12.1';
import { PLATE, PLATE_LAYOUTS } from '../data/plate-layouts.js?v=0.12.1';
import { drawPlate } from './plate-scene.js?v=0.12.1';
import { isServingStep } from '../core/recipe.js?v=0.12.1';
import { el } from './dom.js?v=0.12.1';

export const FINAL_PLATE = { width: 360, height: 216 };
const PLATE_SCALE = 2;
const TWELVE_PREVIEW_FRAMING = { y: 145 };
const DISH_FRAMING = {
    cheesecake: { y: 143 },
    spicy_cream_noodles: { y: 140 },
    baked_mussels: { y: 140 },
    risotto: { y: 145 },
    popcorn: { y: 145 },
    chicken_broth: { y: 151 },
    mimosa: { y: 146 },
    sprat_toasts: { y: 149 },
    meatballs_mash: { y: 150 },
    herring_coat: { y: 129 },
    gingerbread: { y: 153 },
    mulled_drink: { y: 140 },
    medovik: { y: 149 },
};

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

function centerPlate(ctx, { y = PLATE.y, scale = PLATE_SCALE } = {}) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, FINAL_PLATE.width, FINAL_PLATE.height);
    ctx.clip();
    ctx.translate(FINAL_PLATE.width / 2, FINAL_PLATE.height / 2);
    ctx.scale(scale, scale);
    ctx.translate(-PLATE.x, -y);
}

export function drawPlatedDish(ctx, atlas, recipe, dish) {
    recipe = dish.legacyRecipe ?? recipe;
    const step = recipe.steps.find(isServingStep);
    const framing = recipe.filling ? { y: 146 } : DISH_FRAMING[recipe.id];
    centerPlate(ctx, dish.twelvePreview ? TWELVE_PREVIEW_FRAMING : framing);
    atlas.draw(ctx, 'bg.serve', 0, 0);
    if (dish.thirteenPreview) {
        const bowlBottom = PLATE.y + 22;
        atlas.draw(ctx, 'thirteen.noodles.bowl', PLATE.x, bowlBottom);
        atlas.draw(ctx, dish.thirteenPreview, PLATE.x, bowlBottom - 13);
        atlas.draw(ctx, 'thirteen.noodles.bowl_front', PLATE.x, bowlBottom);
    } else if (dish.twelvePreview) {
        drawTwelveServingSprite(ctx, atlas, dish.twelvePreview);
    } else if (step) {
        const portions = servedPortions(step, recipe, dish);
        const plate = dish.assemblies?.findLast(assembly => assembly.stepId === step.id ||
            assembly.stepId === undefined && assembly.result.layout === step.params.layout)?.result ??
            previewPlate(step.params.layout, portions);
        drawPlate(ctx, atlas, plate, portions, recipe, { final: true, ingredients: dish.ingredients, uneven: dish.uneven });
    }
    ctx.restore();
}

export function drawFinale(ctx, atlas, recipe, dish) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, FINAL_PLATE.width, FINAL_PLATE.height);
    ctx.imageSmoothingEnabled = false;
    drawPlatedDish(ctx, atlas, recipe, dish);
}
