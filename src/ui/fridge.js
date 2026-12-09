import { portionFrame } from './portions.js?v=0.11.0';
import { PAL } from './atlas.js?v=0.11.0';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const SHELF_X = [56, 86];
const SHELF_Y = [85, 130, 40];
const DROP_HIGHLIGHT = { x: 3, y: 168, width: 174, height: 47 };
const TABLE_PRODUCTS = new Set(['buckwheat', 'flour', 'butter', 'sugar', 'egg', 'icing',
    'lemon', 'water', 'syrup', 'ice', 'mint', 'fireberries', 'moon_rice', 'star_sugar',
    'biscuit', 'cream', 'chocolate_syrup', 'berries', 'yeast', 'pepperoni', 'patty',
    'peas', 'mayonnaise', 'bologna', 'baking_powder', 'maple_syrup', 'gravy', 'pickle', 'sour_cherry', 'fried_onion',
    'donut_glaze', 'powdered_sugar', 'dark_chocolate', 'sprinkles', 'buttercream', 'raspberry']);
export const FRIDGE_SPRITE_HEIGHT = 16;

function shelfSlot(index) {
    return { x: SHELF_X[index % SHELF_X.length], y: SHELF_Y[Math.floor(index / SHELF_X.length)] };
}

export function fridgeSlots(recipe, used, viewTop) {
    const capacity = SHELF_X.length * SHELF_Y.length;
    const slots = recipe.ingredients.slice(0, capacity).map((id, index) => ({ id, ...shelfSlot(index) }));
    const visible = slots.filter(slot => slot.y - FRIDGE_SPRITE_HEIGHT >= viewTop);
    const remaining = recipe.ingredients.slice(visible.length).filter(id => !used.includes(id));
    // Запасы за пределами видимых полок занимают освободившиеся места.
    return visible.flatMap(slot => {
        if (!used.includes(slot.id)) return [slot];
        const next = remaining.shift();
        return next ? [{ ...slot, id: next }] : [];
    });
}

const inDrop = p => p.x >= -10 && p.x <= 190 && p.y >= 155 && p.y <= 252;

function drawDropHighlight(ctx, hovering) {
    const { x, y, width, height } = DROP_HIGHLIGHT;
    ctx.save();
    ctx.globalAlpha = hovering ? 0.3 : 0.12;
    ctx.fillStyle = PAL.gold;
    ctx.fillRect(x, y, width, height);
    ctx.globalAlpha = 0.8;
    ctx.strokeStyle = PAL.gold;
    ctx.strokeRect(x, y, width, height);
    ctx.restore();
}

export function createFridge(atlas, take, { reduce = false } = {}) {
    let selected = null, drag = null, returning = null, plop = null;
    return {
        get selected() { return selected; },
        get animating() { return Boolean(returning || plop); },
        reset() { selected = drag = returning = plop = null; },
        down(p, session, scale, viewTop = 0) {
            const hit = Math.max(12, 24 / scale);
            const slot = fridgeSlots(session.recipe, session.used, viewTop).find(slot =>
                Math.abs(p.x - slot.x) <= hit && Math.abs(p.y - (slot.y - FRIDGE_SPRITE_HEIGHT / 2)) <= hit);
            if (!slot) return false;
            selected = slot.id;
            returning = null;
            drag = { id: slot.id, home: slot, start: p, x: p.x, y: p.y, moved: false };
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
            const tableFrame = `big.${id}`;
            const frame = TABLE_PRODUCTS.has(id) && atlas.has(tableFrame) ? tableFrame : portionFrame({ id });
            plop = { frame, age: 0 };
            take(id);
        },
        update(dt) {
            if (returning && (returning.age += dt) >= 0.25) returning = null;
            if (plop && (plop.age += dt) >= 0.35) plop = null;
        },
        draw(ctx, session, time, viewTop = 0, background = true) {
            if (background) atlas.draw(ctx, 'bg.fridge', 0, 0);
            if (selected) drawDropHighlight(ctx, drag && inDrop(drag));
            for (const { id, x, y } of fridgeSlots(session.recipe, session.used, viewTop)) {
                if (drag?.id === id || returning?.id === id) continue;
                atlas.draw(ctx, 'shelf.slot', x, y + 4);
                atlas.draw(ctx, 'glow', x, y + 2, time);
                if (selected === id) {
                    ctx.strokeStyle = PAL.gold;
                    ctx.strokeRect(x - 13, y - 21, 26, 26);
                }
                atlas.draw(ctx, portionFrame({ id }), x, y);
            }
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
