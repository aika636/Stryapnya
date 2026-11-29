import { INGREDIENTS } from '../data/ingredients.js?v=0.10.0';
import { el } from './dom.js?v=0.10.0';
import { PAL } from './atlas.js?v=0.10.0';

import { GARNISH_FRAMES, portionFrameFor, portionGarnishes } from '../data/portion-frames.js?v=0.10.0';

const NAMES = { 'potato.cut': 'Брусочки', 'potato.diced': 'Кубики картофеля', 'potato.fried': 'Фри',
    'meat.cut': 'Кусочки', 'meat.fried': 'Мясо', 'egg.mixed': 'Смесь', 'egg.fried': 'Омлет',
    'tomato.cut': 'Дольки', 'vegetables.cut': 'Кубики', 'soup.boiled': 'Суп', 'beet_soup.boiled': 'Суп со свёклой',
    'compote.boiled': 'Компот', 'toast.cut': 'Хлеб и грибы', 'toast.fried': 'Гренка', 'plain_toast.fried': 'Гренки',
    'salad.cut': 'Ломтики овощей', 'salad.mixed': 'Салат', 'sandwich.cut': 'Хлеб и сыр',
    'sandwich.fried': 'Бутерброд', dish: 'Блюдо' };

export const portionName = id => NAMES[id] ?? INGREDIENTS[id.split('.')[0]]?.name ?? id;
const outcomeOf = portion => portion.outcome ?? ['monolith', 'burnt', 'overdone', 'golden', 'pale', 'lumpy'].find(tag => portion.tags?.includes(tag));
const portionId = (portion, recipe) => portion.id === 'dish'
    ? recipe?.components.find(component => component.role === 'base')?.result ?? portion.id : portion.id;

export function portionFrame(portion, recipe) {
    return portionFrameFor(portionId(portion, recipe), outcomeOf(portion), portion.critical);
}

const GARNISH_SPOTS = [[-5, 0], [4, 0], [-2, -3], [6, -3]];

export function drawGarnishes(ctx, atlas, id, ingredients, x, y, scale = 1) {
    const garnishes = portionGarnishes(id, ingredients);
    const products = id === 'compote.boiled' && garnishes.length ? [...garnishes, ...garnishes] : garnishes;
    if (!products.length) return;
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(scale, scale);
    for (const [index, product] of products.entries()) {
        const [dx, dy] = GARNISH_SPOTS[index];
        atlas.draw(ctx, GARNISH_FRAMES[product], dx, dy);
    }
    ctx.restore();
}

// Пятна лежат внутри готового спрайта 24×16 с pivot [12, 15], посуда не закрашивается.
const SCORCH = {
    'omelette.cooked': [[5, 6, 4, 2], [10, 3, 5, 2], [16, 7, 4, 2], [5, 11, 5, 2], [13, 12, 5, 1]],
    'meat.fried': [[4, 5, 3, 2], [15, 3, 4, 2], [12, 11, 4, 2], [7, 7, 2, 1], [17, 13, 2, 1]],
    'soup.plain': [[6, 4, 4, 2], [11, 6, 4, 2], [15, 4, 3, 2], [7, 7, 3, 1], [15, 7, 3, 1]],
};

/** Некритичный перебор сохраняет готовую форму; подпалины — целыми пикселями палитры. */
export function drawPortion(ctx, atlas, portion, x, y, recipe, time = 0) {
    const frame = portionFrame(portion, recipe);
    x = Math.round(x); y = Math.round(y);
    atlas.draw(ctx, frame, x, y, time);
    const outcome = outcomeOf(portion);
    const id = portionId(portion, recipe);
    const isBurnt = portion.critical || outcome === 'burnt' || outcome === 'monolith';
    if (!isBurnt && recipe?.showComposition) {
        const broth = id.endsWith('.boiled');
        drawGarnishes(ctx, atlas, id, portion.ingredients, x, y - (broth ? 6 : 4));
    }
    if (outcome !== 'overdone' || isBurnt) return;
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
