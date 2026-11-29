import { PLATE_LAYOUTS } from '../data/plate-layouts.js?v=0.4.0';
import { drawPlate } from './plate-scene.js?v=0.4.0';

const SERVE_CROP_Y = 91;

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

export function drawFinale(ctx, atlas, recipe, dish, time = 0, reduce = false) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, 180, 112); ctx.imageSmoothingEnabled = false;
    const components = dish.components.filter(component => component.produced);
    const portions = components.map(component => {
        const id = recipe.components.find(item => item.id === component.id).result;
        return { id, tags: component.tags, critical: component.critical, outcome: component.result?.outcome };
    });
    const plate = dish.assemblies?.at(-1)?.result ?? previewPlate(recipe, portions);
    ctx.save();
    ctx.translate(0, -SERVE_CROP_Y);
    atlas.draw(ctx, 'bg.serve', 0, 0);
    drawPlate(ctx, atlas, plate, portions, recipe);
    ctx.restore();
    const bad = components.some(c => c.critical), base = components.find(c => c.role === 'base');
    const effect = bad ? 'smoke' : base?.result?.outcome === 'golden' || base?.result?.outcome === 'done' ? 'spark' : 'steam';
    for (let i = 0; i < 3; i++) {
        const t = reduce ? i * .2 : time + i * .2;
        atlas.draw(ctx, effect, 62 + i * 28, 40 - (reduce ? 0 : Math.floor(t * 12) % 16), t);
    }
}
