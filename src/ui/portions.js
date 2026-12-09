import { popularDish, popularOutcome } from '../data/popular-frames.js?v=0.11.0';
import { trifleStackOutcome } from '../core/verbs/dose.js?v=0.11.0';
import { INGREDIENTS } from '../data/ingredients.js?v=0.11.0';
import { el } from './dom.js?v=0.11.0';
import { depthFrame, PAL } from './atlas.js?v=0.11.0';
import { resetScene, SCENE_SCALE } from './scene-canvas.js?v=0.11.0';

import { breakfastOutcome, GARNISH_FRAMES, LEMONADE_OUTCOMES, PUNCH_PORTIONS, portionFrameFor, portionGarnishes, trifleOutcome } from '../data/portion-frames.js?v=0.11.0';

const NAMES = {
    'mash_potato.boiled': 'Варёный картофель', 'mash_potato.milk': 'Картофель с молоком', 'potato_mash.mixed': 'Пюре',
    'cutlet_mince.mixed': 'Фарш с луком', 'cutlet.shaped': 'Две сырые котлеты', 'cutlet.fried': 'Две котлеты',
    'vareniki_potato.boiled': 'Картофель для начинки', 'vareniki.dough': 'Тесто для вареников', 'vareniki.shaped': 'Слепленные вареники', 'vareniki.boiled': 'Вареники',
    'doughnuts.dough': 'Дрожжевое тесто', 'doughnuts.shaped': 'Кольца из теста', 'doughnuts.fried': 'Жареные пончики',
    'doughnuts.glazed': 'Пончики', 'cupcakes.batter': 'Тесто для капкейков', 'cupcakes.filled': 'Тесто в формочках',
    'cupcakes.baked': 'Капкейки из духовки', 'cupcakes.frosted': 'Капкейки с кремом',
    'sushi_rice.measured': 'Отмеренный рис', 'sushi_rice.boiled': 'Варёный рис',
    'roll.prepared': 'Нори с начинкой', 'sushi_roll.shaped': 'Целый ролл', 'sushi_roll.cut': 'Кусочки ролла',
    'spaghetti.boiled': 'Варёные спагетти', 'bacon.fried': 'Жареный бекон',
    'carbonara.sauce': 'Соус из желтков', 'carbonara.mixed': 'Карбонара', 'croutons.fried': 'Гренки',
    'caesar_chicken.fried': 'Жареная курица', 'caesar_shrimp.fried': 'Жареные креветки',
    'caesar.greens': 'Нарезка для цезаря', 'caesar.dressed': 'Ромэн с соусом', 'caesar.mixed': 'Цезарь',
    'fried_potatoes.cut': 'Картофель, грибы и лук', 'fried_potatoes.fried': 'Жареная картошка',
    'pizza.mixed': 'Тесто для пиццы', 'pizza.shaped': 'Круг теста', 'pizza.prepared': 'Пицца на противне', 'pizza.baked': 'Пицца',
    'burger.vegetables': 'Овощи для бургера', 'burger.stacked': 'Бургер',
    'olivier_veg.boiled': 'Варёные овощи и яйца', 'olivier.diced': 'Овощи, яйца и колбаса кубиками',
    'olivier.peas': 'Оливье с горошком', 'olivier.dressed': 'Оливье с майонезом', 'olivier.mixed': 'Оливье',
    'pancakes.batter': 'Тесто для панкейков', 'pancakes.poured': 'Круг теста', 'pancakes.fried': 'Панкейки',
    'pancakes.syrup': 'Панкейки с сиропом',
    'moon_rice.soaked': 'Лунный рис в молоке', 'moon_rice.boiled': 'Варёный лунный рис', 'moon_porridge.mixed': 'Лунная каша',
    'cream.whipped': 'Крем', 'cookie_trifle.stacked': 'Десерт слоями', 'cookie_trifle.poured': 'Трайфл',
    'chicken_broth.boiled': 'Куриный бульон',
    'shortcrust.mixed': 'Песочное тесто', 'cookie_round.shaped': 'Кружочки из теста', 'cookie_star.shaped': 'Звёздочки из теста',
    'cookie_heart.shaped': 'Сердечки из теста', 'cookie_round.baked': 'Печенье', 'cookie_star.baked': 'Печенье', 'cookie_heart.baked': 'Печенье',
    'lemon.cut': 'Кружки лимона', 'lemonade.water': 'Лимон с водой', 'lemonade.syrup': 'Лимон с сиропом',
    'lemonade.mixed': 'Лимонад', 'dragon_punch.heated': 'Горячий пунш', 'dragon_punch.poured': 'Драконий пунш',
    'mince.mixed': 'Начинка', 'pelmeni.shaped': 'Слепленные пельмени', 'pelmeni.boiled': 'Пельмени',
    'curd.mixed': 'Творожная масса', 'syrniki.shaped': 'Творожные шайбы', 'syrniki.fried': 'Сырники', 'milk.poured': 'Молоко в кастрюле', 'milk.heated': 'Нагретое молоко',
    'semolina.poured': 'Манка в молоке', 'porridge.mixed': 'Манная каша',
    'blini.batter': 'Жидкое тесто', 'blini.poured': 'Тесто на сковороде', 'blini.fried': 'Блины', 'potato.cut': 'Брусочки', 'potato.diced': 'Кубики картофеля', 'potato.fried': 'Фри',
    'meat.cut': 'Кусочки', 'meat.fried': 'Мясо', 'egg.mixed': 'Смесь', 'egg.fried': 'Омлет',
    'tomato.cut': 'Кружки помидора', 'vegetables.cut': 'Кубики', 'soup.boiled': 'Суп', 'beet_soup.boiled': 'Суп со свёклой',
    'compote.boiled': 'Компот', 'toast.cut': 'Хлеб и грибы', 'toast.fried': 'Гренка', 'plain_toast.fried': 'Гренки',
    'salad.cut': 'Ломтики овощей', 'salad.mixed': 'Салат', 'sandwich.cut': 'Хлеб и сыр',
    'sandwich.fried': 'Бутерброд', 'fried_egg.fried': 'Глазунья', 'dragon_egg.fried': 'Драконья яичница',
    'dough.mixed': 'Тесто', 'pirozhok.shaped': 'Пирожок',
    'pirozhki_cabbage.baked': 'Пирожки с капустой', 'pirozhki_apple.baked': 'Пирожки с яблоком',
    'loaf.shaped': 'Батон', 'loaf.scored': 'Батон', 'home_bread.baked': 'Домашний хлеб',
    'sponge.foam': 'Яичная пена', 'sponge.batter': 'Бисквитное тесто', 'charlotte.prepared': 'Шарлотка в форме',
    'charlotte.baked': 'Клин шарлотки', 'glowcap.cut': 'Ломтики светогрибов', 'glowcap_soup.boiled': 'Светосуп',
    'mushroom_onion.fried': 'Грибы с луком', dish: 'Блюдо' };

export const portionName = id => NAMES[id] ?? INGREDIENTS[id.split('.')[0]]?.name ?? id;
const PORTION_OUTCOMES = ['monolith', 'burnt', 'overdone', 'golden', 'cloudy', 'pale', 'lumpy', ...LEMONADE_OUTCOMES];
const outcomeOf = portion => portion.outcome ?? breakfastOutcome(portion) ?? PORTION_OUTCOMES.find(tag => portion.tags?.includes(tag));
const portionId = (portion, recipe) => portion.id === 'dish'
    ? recipe?.components.find(component => component.role === 'base')?.result ?? portion.id : portion.id;

export function portionFrame(portion, recipe) {
    const id = portionId(portion, recipe);
    if (popularDish(id)) return portionFrameFor(id, popularOutcome(id, portion.outcome, portion.tags, portion.critical));
    const shapeOutcome = id === 'pelmeni.shaped' && ['overpressed', 'underpressed', 'crooked'].find(tag => portion.tags?.includes(tag));
    const heat = PUNCH_PORTIONS.includes(id) && portion.tags?.find(tag => ['pale', 'golden', 'overdone', 'burnt'].includes(tag));
    if (id === 'cookie_trifle.poured') return portionFrameFor(id, trifleOutcome(portion));
    if (id === 'cookie_trifle.stacked') return portionFrameFor(id, trifleStackOutcome(portion.tags));
    const outcome = shapeOutcome || heat || outcomeOf(portion);
    if (id === 'potato.fried' && outcome !== 'monolith' && portion.tags?.includes('clumped')) {
        return 'fries.clump';
    }
    return portionFrameFor(id, outcome, portion.critical);
}

const GARNISH_SPOTS = [[-5, 0], [4, 0], [-2, -3], [6, -3]];
const CUT_GROUPS = {
    'salad.cut': ['cucumber.cut', 'tomato.cut'],
    'toast.cut': ['bread.cut', 'mushroom.cut'],
    'sandwich.cut': ['bread.cut', 'cheese.cut'],
};
const HALF_PORTION = { w: 18, h: 12, spread: 14 };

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

export function friedEggToppedFrame(atlas, frame, ingredients) {
    const toppings = portionGarnishes('fried_egg.fried', ingredients).join('-');
    const toppedFrame = `${frame}.${toppings}`;
    return toppings && atlas.has?.(toppedFrame) ? toppedFrame : frame;
}

// Пятна лежат внутри готового спрайта 24×16 с pivot [12, 15], посуда не закрашивается.
const SCORCH = {
    'omelette.cooked': [[5, 6, 4, 2], [10, 3, 5, 2], [16, 7, 4, 2], [5, 11, 5, 2], [13, 12, 5, 1]],
    'meat.fried': [[4, 5, 3, 2], [15, 3, 4, 2], [12, 11, 4, 2], [7, 7, 2, 1], [17, 13, 2, 1]],
    'soup.plain': [[6, 4, 4, 2], [11, 6, 4, 2], [15, 4, 3, 2], [7, 7, 3, 1], [15, 7, 3, 1]],
};

function drawCutGroup(ctx, atlas, frames, x, y) {
    if (!frames?.every(frame => atlas.has?.(frame))) return false;
    const { w, h, spread } = HALF_PORTION;
    for (const [index, frame] of frames.entries()) {
        const left = x - w / 2 + (index - (frames.length - 1) / 2) * spread;
        atlas.drawFrameBox(ctx, frame, { x: left, y: y - h + index, w, h });
    }
    return true;
}

/** Некритичный перебор сохраняет готовую форму; подпалины — целыми пикселями палитры. */
export function drawPortion(ctx, atlas, portion, x, y, recipe, time = 0) {
    const frame = portionFrame(portion, recipe);
    x = Math.round(x); y = Math.round(y);
    const outcome = outcomeOf(portion);
    const id = portionId(portion, recipe);
    let shown = depthFrame(atlas, frame);
    if (frame === 'soup.plain' && shown !== frame && ['pale', 'overdone'].includes(outcome)) {
        const variant = `soup.${outcome}`;
        const revised = depthFrame(atlas, variant);
        if (revised !== variant) shown = revised;
    }
    const isBurnt = portion.critical || outcome === 'burnt' || outcome === 'monolith';
    const showEggToppings = id === 'fried_egg.fried' && !isBurnt && recipe?.showComposition;
    const composed = showEggToppings ? friedEggToppedFrame(atlas, shown, portion.ingredients) : shown;
    if (!drawCutGroup(ctx, atlas, CUT_GROUPS[id], x, y)) atlas.draw(ctx, composed, x, y, time);
    if (composed !== shown || shown !== frame && ['soup.boiled', 'beet_soup.boiled'].includes(id)) return;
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

export function icon(atlas, frame, recipe) {
    const canvas = el('canvas', 'str-icon');
    canvas.width = 32 * SCENE_SCALE;
    canvas.height = 24 * SCENE_SCALE;
    const ctx = canvas.getContext('2d');
    if (ctx) {
        resetScene(ctx);
        if (typeof frame === 'string') atlas.draw(ctx, frame, 16, 22);
        else drawPortion(ctx, atlas, frame, 16, 22, recipe);
    }
    return canvas;
}
