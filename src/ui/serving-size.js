import { PLATE, servingScale, servingTableFit } from '../data/plate-layouts.js?v=0.13.2';
import { SERVING_ART } from '../data/serving-art.js?v=0.13.2';

const TABLE_DETAILS = new Set(['serve.shadow', 'serve.spill', 'plated.crumbs']);

export function servingArtwork(atlas, recipeId, layout) {
    const source = SERVING_ART[recipeId];
    if (!source || !atlas.findServingFrame || !atlas.hasSources?.([source])) return atlas;
    const scale = servingScale(layout);
    const fit = servingTableFit(layout);
    const sprite = frame => {
        const key = atlas.findServingFrame(recipeId, frame);
        if (key !== frame || recipeId !== 'beet_soup') return key;
        // В старой карточке борща могла сохраниться порция без свёклы.
        return atlas.findServingFrame('veg_soup', frame);
    };
    return {
        ...atlas,
        servingLayout: layout,
        has: frame => atlas.has(sprite(frame)),
        frameFootprint(frame, x, y, box) {
            if (box) return atlas.frameFootprint?.(frame, x, y, box);
            const name = sprite(frame);
            const ratio = name === frame ? scale : fit;
            const contact = atlas.frameFootprint?.(name, 0, 0);
            if (!contact) return null;
            return {
                x: PLATE.x + (x - PLATE.x) * scale + contact.x * ratio,
                y: PLATE.y + (y - PLATE.y) * scale + contact.y * ratio,
                width: contact.width * ratio,
            };
        },
        draw(ctx, frame, x, y, time) {
            const name = sprite(frame);
            if (name === frame && !TABLE_DETAILS.has(frame)) {
                return withServingSize(ctx, layout, () => atlas.draw(ctx, frame, x, y, time));
            }
            const point = { x: PLATE.x + (x - PLATE.x) * scale, y: PLATE.y + (y - PLATE.y) * scale };
            if (name === frame || fit === 1) return atlas.draw(ctx, name, point.x, point.y, time);
            ctx.save();
            ctx.translate(point.x, point.y);
            ctx.scale(fit, fit);
            atlas.draw(ctx, name, 0, 0, time);
            ctx.restore();
        },
    };
}

export function withServingSize(ctx, layout, draw) {
    const scale = servingScale(layout);
    if (scale === 1) return draw();
    ctx.save();
    ctx.translate(PLATE.x, PLATE.y);
    ctx.scale(scale, scale);
    ctx.translate(-PLATE.x, -PLATE.y);
    const result = draw();
    ctx.restore();
    return result;
}
