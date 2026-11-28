import { PAL } from './atlas.js?v=0.2.0';
import { drawPortion } from './portions.js?v=0.2.0';
import { drawMeter } from './scene.js?v=0.2.0';

export function drawStation(ctx, atlas, { zone, step, inputs = [], state, recipe, time, viewTop, transition, reduce, final = false }) {
    atlas.draw(ctx, zone === 'heat' ? 'bg.stove' : `bg.${zone}`, 0, 0);
    if (!step && !final && !transition) return;
    const vessel = step?.params?.vessel ?? (zone === 'serve' ? (step?.params?.layout === 'bowl' ? 'bowl' : 'plate')
        : step?.verb === 'mix' ? 'bowl' : 'board');
    if (zone === 'heat' && state?.phase === 'frying') atlas.draw(ctx, 'flame', 90, 199, time);
    atlas.draw(ctx, vessel === 'plate' ? 'plate' : `station.${vessel}`, 90, 190, time);
    if (vessel === 'pot' && state) {
        // Поверхность внутри верхнего обода, а не кубики на передней стенке кастрюли.
        const colors = { raw: PAL.sand, pale: PAL.tan, golden: PAL.gold, overdone: PAL.brown, burnt: PAL.dark, monolith: PAL.ink };
        ctx.fillStyle = colors[state.zone] ?? PAL.sand;
        ctx.fillRect(77, 151, 26, 10); ctx.fillRect(73, 153, 34, 6);
        const burnt = state.zone === 'burnt' || state.zone === 'monolith';
        for (const [x, y, color] of [[79, 154, PAL.orange], [93, 152, PAL.cream], [98, 156, PAL.teal], [87, 157, PAL.orange]]) {
            ctx.fillStyle = burnt ? PAL.ink : color; ctx.fillRect(x, y, 3, 2);
        }
        if (state.phase === 'frying') atlas.draw(ctx, burnt ? 'smoke' : 'steam', 90, 148, time);
        drawMeter(ctx, state, viewTop);
        return;
    }
    let portions = inputs;
    if (transition) portions = [transition.portion ?? { id: transition.step.output }];
    if (final) portions = recipe.components.map(c => ({ id: c.result, ...inputs.find(p => p.id === c.result) }));
    portions.forEach((portion, i) => {
        const shown = state && state.zone !== 'raw' ? { id: step.output, outcome: state.zone } : portion;
        const bounce = transition && !reduce ? Math.sin(transition.age / 0.4 * Math.PI) * 10 : 0;
        drawPortion(ctx, atlas, shown, (vessel === 'pan' ? 81 : 90) + (i - (portions.length - 1) / 2) * 28, 176 - bounce, recipe, time);
    });
    if (state) drawMeter(ctx, state, viewTop);
}
