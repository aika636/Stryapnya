import { INGREDIENTS } from '../data/ingredients.js?v=0.6.0';
import { el } from './dom.js?v=0.6.0';
import { PAL } from './atlas.js?v=0.6.0';

const FRAMES = { 'vegetables.raw': 'veg.raw', 'vegetables.cut': 'veg.cut', 'egg.fried': 'omelette.cooked',
    'egg.burnt': 'omelette.burnt', 'soup.boiled': 'soup.cooked', 'potato.fried': 'fries.golden' };
const NAMES = { 'potato.cut': 'Брусочки', 'potato.fried': 'Фри', 'meat.cut': 'Кусочки', 'meat.fried': 'Мясо',
    'egg.mixed': 'Смесь', 'egg.fried': 'Омлет', 'tomato.cut': 'Дольки', 'vegetables.cut': 'Кубики', 'soup.boiled': 'Суп',
    'toast.cut': 'Хлеб и грибы', 'toast.fried': 'Гренка', 'salad.cut': 'Ломтики овощей', 'salad.mixed': 'Салат',
    'sandwich.cut': 'Хлеб и сыр', 'sandwich.fried': 'Бутерброд', dish: 'Блюдо' };

const QUICK_PAN_PORTIONS = { 'toast.fried': 'toast', 'sandwich.fried': 'sandwich' };

export const portionName = id => NAMES[id] ?? INGREDIENTS[id]?.name ?? id;
const outcomeOf = portion => portion.outcome ?? ['monolith', 'burnt', 'overdone', 'golden', 'pale'].find(t => portion.tags?.includes(t));
function portionId(portion, recipe) {
    let id = portion.id;
    if (id === 'dish') id = recipe?.components.find(c => c.role === 'base')?.result ?? id;
    return id;
}

export function portionFrame(portion, recipe) {
    const id = portionId(portion, recipe), outcome = outcomeOf(portion);
    if (QUICK_PAN_PORTIONS[id]) return `${QUICK_PAN_PORTIONS[id]}.${outcome ?? 'golden'}`;
    if (id === 'salad.mixed' && (portion.outcome === 'lumpy' || portion.tags?.includes('lumpy'))) return 'salad.cut';
    if (id === 'potato.fried' && outcome === 'monolith') return 'fries.monolith';
    if (outcome === 'pale' && id === 'meat.fried') return 'meat.cut';
    if (portion.critical || portion.tags?.includes('burnt') || outcome === 'burnt' || outcome === 'monolith') {
        const base = id.split('.')[0];
        if (id === 'meat.fried' && outcome === 'burnt') return 'meat.puck';
        return base === 'potato' ? 'fries.burnt' : base === 'egg' ? 'omelette.burnt' : `${base}.burnt`;
    }
    if (id === 'potato.fried' && outcome) return `fries.${outcome}`;
    if (outcome === 'pale' && id === 'egg.fried') return 'egg.mixed';
    return FRAMES[id] ?? (INGREDIENTS[id]?.asset ? FRAMES[INGREDIENTS[id].asset] ?? INGREDIENTS[id].asset : id);
}

// Пятна лежат внутри готового спрайта 24×16 с pivot [12, 15], посуда не закрашивается.
const SCORCH = {
    'omelette.cooked': [[5, 6, 4, 2], [10, 3, 5, 2], [16, 7, 4, 2], [5, 11, 5, 2], [13, 12, 5, 1]],
    'meat.fried': [[4, 5, 3, 2], [15, 3, 4, 2], [12, 11, 4, 2], [7, 7, 2, 1], [17, 13, 2, 1]],
    'soup.cooked': [[6, 4, 4, 2], [11, 6, 4, 2], [15, 4, 3, 2], [7, 7, 3, 1], [15, 7, 3, 1]],
};

/** Некритичный перебор сохраняет готовую форму; подпалины — целыми пикселями палитры. */
export function drawPortion(ctx, atlas, portion, x, y, recipe, time = 0) {
    const frame = portionFrame(portion, recipe);
    x = Math.round(x); y = Math.round(y);
    atlas.draw(ctx, frame, x, y, time);
    if (outcomeOf(portion) !== 'overdone' || portion.critical || portion.tags?.includes('burnt')) return;
    const patches = SCORCH[frame];
    if (!patches) return;
    ctx.save();
    patches.forEach(([px, py, w, h], i) => {
        ctx.fillStyle = i < 3 ? PAL.brown : PAL.choc;
        ctx.fillRect(x - 12 + px, y - 15 + py, w, h);
    });
    ctx.restore();
}

export function icon(atlas, frame, scale = 1, recipe) {
    const canvas = el('canvas', 'str-icon'); canvas.width = 32 * scale; canvas.height = 24 * scale;
    const ctx = canvas.getContext('2d');
    if (ctx) {
        ctx.imageSmoothingEnabled = false; ctx.scale(scale, scale);
        if (typeof frame === 'string') atlas.draw(ctx, frame, 16, 22);
        else drawPortion(ctx, atlas, frame, 16, 22, recipe);
    }
    return canvas;
}
