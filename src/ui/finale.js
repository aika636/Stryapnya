import { drawPortion } from './portions.js?v=0.3.0';

/** Полный фон раздачи, крупная тарелка и независимые итоговые кадры компонентов. */
export function drawFinale(ctx, atlas, recipe, dish, time = 0, reduce = false) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, 180, 112); ctx.imageSmoothingEnabled = false;
    ctx.save(); ctx.translate(0, -110); atlas.draw(ctx, 'bg.serve', 0, 0); ctx.restore();
    ctx.save(); ctx.translate(90, 106); ctx.scale(2, 2);
    atlas.draw(ctx, 'plate', 0, 0);
    const portions = dish.components.filter(c => c.produced);
    portions.forEach((c, i) => {
        const id = recipe.components.find(x => x.id === c.id).result;
        drawPortion(ctx, atlas, { id, tags: c.tags, critical: c.critical, outcome: c.result?.outcome },
            (i - (portions.length - 1) / 2) * 22, -17, recipe);
    });
    ctx.restore();
    const bad = portions.some(c => c.critical), base = portions.find(c => c.role === 'base');
    const effect = bad ? 'smoke' : base?.result?.outcome === 'golden' || base?.result?.outcome === 'done' ? 'spark' : 'steam';
    for (let i = 0; i < 3; i++) {
        const t = reduce ? i * .2 : time + i * .2;
        atlas.draw(ctx, effect, 62 + i * 28, 40 - (reduce ? 0 : Math.floor(t * 12) % 16), t);
    }
}
