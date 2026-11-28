import { portionFrame } from './portions.js?v=0.2.0';
import { PAL } from './atlas.js?v=0.2.0';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// Два места между декором у краёв; средняя полка остаётся видна при обрезке верха.
const slot = i => ({ x: i % 2 ? 86 : 56, y: [85, 130, 40][Math.floor(i / 2)] });
const inDrop = p => p.x >= -10 && p.x <= 190 && p.y >= 155 && p.y <= 252;

export function createFridge(atlas, take, { reduce = false } = {}) {
    let selected = null, drag = null, returning = null, plop = null;
    return {
        get selected() { return selected; },
        reset() { selected = drag = returning = plop = null; },
        down(p, session, scale) {
            const hit = Math.max(12, 24 / scale);
            const i = session.recipe.ingredients.findIndex((id, n) => {
                const s = slot(n);
                return !session.used.includes(id) && Math.abs(p.x - s.x) <= hit && Math.abs(p.y - (s.y - 8)) <= hit;
            });
            if (i < 0) return false;
            const id = session.recipe.ingredients[i]; selected = id; returning = null;
            drag = { id, home: slot(i), start: p, x: p.x, y: p.y, moved: false };
            return true;
        },
        move(p) {
            if (!drag) return;
            drag.moved ||= Math.hypot(p.x - drag.start.x, p.y - drag.start.y) >= 5;
            drag.x = clamp(p.x, 8, 172); drag.y = p.y;
        },
        up(p, cancelled = false) {
            if (!drag) {
                if (!cancelled && selected && inDrop(p)) this.takeSelected();
                return;
            }
            const d = drag; drag = null;
            if (!cancelled && d.moved && inDrop(p)) this.takeSelected();
            else if (d.moved || cancelled) returning = { ...d, age: 0 };
        },
        cancel() { if (drag) this.up({ x: drag.x, y: drag.y }, true); },
        takeSelected() {
            if (!selected) return;
            const id = selected; selected = null; drag = returning = null;
            take(id); plop = { frame: portionFrame({ id }), age: 0 };
        },
        update(dt) {
            if (returning && (returning.age += dt) >= 0.25) returning = null;
            if (plop && (plop.age += dt) >= 0.35) plop = null;
        },
        draw(ctx, session, time) {
            atlas.draw(ctx, 'bg.fridge', 0, 0);
            ctx.save(); ctx.globalAlpha = drag && inDrop(drag) ? 0.5 : 0.18;
            ctx.fillStyle = PAL.gold; ctx.fillRect(0, 165, 180, 75); ctx.restore();
            ctx.strokeStyle = PAL.gold; ctx.strokeRect(3, 168, 174, 68);
            session.recipe.ingredients.forEach((id, i) => {
                if (session.used.includes(id) || drag?.id === id || returning?.id === id) return;
                const p = slot(i);
                atlas.draw(ctx, 'shelf.slot', p.x, p.y + 4);
                atlas.draw(ctx, 'glow', p.x, p.y + 2, time);
                if (selected === id) { ctx.strokeStyle = PAL.gold; ctx.strokeRect(p.x - 13, p.y - 21, 26, 26); }
                atlas.draw(ctx, portionFrame({ id }), p.x, p.y);
            });
            if (drag) {
                const y = inDrop(drag) ? Math.max(165, drag.y - 18) : drag.y - 18;
                atlas.draw(ctx, portionFrame({ id: drag.id }), drag.x, y);
            }
            if (returning) {
                const d = returning, k = reduce ? 1 : 1 - (1 - d.age / 0.25) ** 3;
                atlas.draw(ctx, portionFrame({ id: d.id }), d.x + (d.home.x - d.x) * k, d.y - 18 + (d.home.y - d.y + 18) * k);
            }
            if (plop) atlas.draw(ctx, plop.frame, 90, 205 - (reduce ? 0 : Math.sin(plop.age / 0.35 * Math.PI) * 10));
        },
    };
}
