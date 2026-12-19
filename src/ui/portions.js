import { tacoFillingHeat } from '../data/world-kitchen-art.js?v=0.11.0';
import { bakedBoatFrame } from './khachapuri.js?v=0.11.0';
import { popularDish, popularOutcome } from '../data/popular-frames.js?v=0.11.0';
import { khinkaliSeamSuffix, pocketSeamOpen } from '../core/verbs/shape.js?v=0.11.0';
import { trifleStackOutcome } from '../core/verbs/dose.js?v=0.11.0';
import { INGREDIENTS } from '../data/ingredients.js?v=0.11.0';
import { el } from './dom.js?v=0.11.0';
import { depthFrame, PAL } from './atlas.js?v=0.11.0';
import { resetScene, SCENE_SCALE } from './scene-canvas.js?v=0.11.0';

import { breakfastOutcome, GARNISH_FRAMES, LEMONADE_OUTCOMES, PUNCH_PORTIONS, portionFrameFor, portionGarnishes, trifleOutcome } from '../data/portion-frames.js?v=0.11.0';

const NAMES = {
    'fondant.melted': 'Растопленный шоколад', 'fondant.whipped': 'Взбитые яйца',
    'fondant.batter': 'Шоколадное тесто', 'fondant.filled': 'Тесто в форме', 'fondant.baked': 'Фондан',
    'latte.brewed': 'Эспрессо', 'latte.warmed': 'Горячее молоко',
    'latte.foamed': 'Молочная пена', 'latte.poured': 'Латте в чашке',
    'ramen_noodles.boiled': 'Лапша для рамена', 'ramen.poured': 'Лапша в бульоне',
    'milkshake.mixed': 'Кувшин коктейля', 'milkshake.poured': 'Стакан коктейля',
    'cocoa_milk.heated': 'Горячее молоко', 'cocoa.mixed': 'Какао',
    'sundae.scooped': 'Мороженое в креманке',
    'savoiardi.soaked': 'Пропитанные савоярди', 'tiramisu.layered': 'Тирамису',
    'khachapuri.mixed': 'Дрожжевое тесто', 'khachapuri.shaped': 'Лодочка из теста',
    'khachapuri.prepared': 'Лодочка с сыром', 'khachapuri.baked': 'Хачапури',
    'shawarma.vegetables': 'Помидор и огурец', 'shawarma.dressed': 'Лаваш с начинкой', 'shawarma.wrapped': 'Шаурма',
    'tacos.dough': 'Кукурузное тесто', 'tacos.shells': 'Сырые лепёшки', 'tacos.toasted': 'Поджаренные лепёшки',
    'tacos.tomato': 'Кубики помидора', 'tacos.minced': 'Рубленая говядина',
    'steak.vegetables_cut': 'Нарезанные перец и спаржа', 'steak.vegetables_fried': 'Обжаренные овощи',
    'tom_yum.mushroom': 'Ломтики грибов', 'tom_yum.base': 'Пряная основа', 'tom_yum.loaded': 'Том-ям в кастрюле',
    'tacos.fried': 'Обжаренный фарш', 'tacos.filled': 'Наполненные тако',
    'roast_chicken.cut': 'Картофельные дольки', 'roast_chicken.arranged': 'Ножки и дольки в форме',
    'roast_chicken.baked': 'Запечённые ножки с дольками', 'steak.fried': 'Стейк со сковороды',
    'tom_yum.boiled': 'Том-ям',
    'lasagna.layered': 'Слои лазаньи', 'lasagna.baked': 'Запечённая лазанья',
    'khinkali.shaped': 'Слепленные хинкали', 'khinkali.boiled': 'Варёные хинкали',
    'nuggets.cut': 'Кусочки курицы', 'nuggets.breaded': 'Курица в панировке', 'nuggets.fried': 'Жареные наггетсы',
    'wedges.cut': 'Картофельные дольки', 'wedges.seasoned': 'Дольки с паприкой', 'wedges.baked': 'Печёные дольки',
    'gnome_pockets.shaped': 'Грибные кармашки', 'gnome_pockets.fried': 'Жареные кармашки',
    'chebureki.shaped': 'Слепленные чебуреки', 'chebureki.fried': 'Чебуреки',
    'shashlik.cut': 'Мясо и лук', 'shashlik.shaped': 'Мясо на шампуре', 'shashlik.fried': 'Шашлык',
    'wok.cut': 'Овощная соломка', 'wok.fried': 'Лапша с курицей', 'wok.dressed': 'Вок с курицей',
    'pilaf.cut': 'Мясо, лук и морковь', 'pilaf_zirvak.fried': 'Зирвак', 'pilaf.boiled': 'Плов',
    'mash_potato.boiled': 'Варёный картофель', 'mash_potato.milk': 'Картофель с молоком', 'potato_mash.mixed': 'Пюре',
    'cutlet_mince.mixed': 'Фарш с луком', 'cutlet.shaped': 'Две сырые котлеты', 'cutlet.fried': 'Две котлеты',
    'vareniki_potato.boiled': 'Картофель для начинки', 'vareniki.dough': 'Тесто для вареников', 'vareniki.shaped': 'Слепленные вареники', 'vareniki.boiled': 'Вареники',
    'doughnuts.dough': 'Дрожжевое тесто', 'doughnuts.shaped': 'Кольца из теста', 'doughnuts.fried': 'Жареные пончики',
    'doughnuts.glazed': 'Пончики', 'cupcakes.batter': 'Тесто для капкейков', 'cupcakes.filled': 'Тесто в формочках',
    'waffles.batter': 'Тесто для вафель', 'waffles.filled': 'Тесто в вафельнице', 'waffles.baked': 'Бельгийские вафли',
    'cupcakes.baked': 'Капкейки из духовки', 'cupcakes.frosted': 'Капкейки с кремом',
    'sushi_rice.measured': 'Отмеренный рис', 'sushi_rice.boiled': 'Варёный рис',
    'roll.prepared': 'Нори с начинкой', 'sushi_roll.shaped': 'Целый ролл', 'sushi_roll.cut': 'Кусочки ролла',
    'spaghetti.boiled': 'Варёные спагетти', 'bacon.fried': 'Жареный бекон',
    'carbonara.sauce': 'Соус из желтков', 'carbonara.mixed': 'Карбонара', 'croutons.fried': 'Гренки',
    'shawarma_chicken.fried': 'Жареная курица',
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
    'compote.boiled': 'Компот', 'toast.fried': 'Гренка', 'plain_toast.fried': 'Гренки',
    'salad.cut': 'Ломтики овощей', 'salad.mixed': 'Салат',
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
    if (id === 'waffles.baked' && portion.tags?.includes('waffles_overflow') && portion.tags.includes('golden')) {
        return 'waffles.overflow';
    }
    if (portion.id === 'milkshake.poured' && portion.tags) return 'milkshake.serving';
    const family = popularDish(id)?.family;
    if (id === 'tacos.fried') return portionFrameFor(id, outcomeOf(portion), portion.critical);
    if (['tacos', 'roast_chicken', 'steak', 'tom_yum', 'lasagna', 'khinkali', 'nuggets', 'wedges'].includes(family) && !outcomeOf(portion) && !portion.tags?.length && !portion.critical) {
        return `${family}.thumb`;
    }
    if (family) {
        const outcome = popularOutcome(id, portion.outcome, portion.tags, portion.critical);
        const frame = portionFrameFor(id, id === 'tacos.filled' ? tacoFillingHeat(portion.tags, outcome) : outcome);
        return id === 'khinkali.boiled' ? frame + khinkaliSeamSuffix(portion.tags) : frame;
    }
    if (id === 'khinkali.shaped') return id + khinkaliSeamSuffix(portion.tags);
    const shapeOutcome = id === 'pelmeni.shaped' && ['overpressed', 'underpressed', 'crooked'].find(tag => portion.tags?.includes(tag));
    const heat = PUNCH_PORTIONS.includes(id) && portion.tags?.find(tag => ['pale', 'golden', 'overdone', 'burnt'].includes(tag));
    if (id === 'cookie_trifle.poured') return portionFrameFor(id, trifleOutcome(portion));
    if (id === 'cookie_trifle.stacked') return portionFrameFor(id, trifleStackOutcome(portion.tags));
    const outcome = shapeOutcome || heat || outcomeOf(portion);
    if (pocketSeamOpen(portion.tags)) {
        if (id === 'gnome_pockets.shaped') return 'shape.gnome_pockets.split';
        if (id === 'gnome_pockets.fried' && outcome) return `turn.gnome_pockets.split.${outcome}`;
    }
    if (recipe?.id === 'chebureki' && portion.tags?.includes('overpressed')) {
        if (id === 'chebureki.shaped') return 'chebureki.shaped.split';
        if (id === 'chebureki.fried') return `chebureki.fried.split.${outcome}`;
    }
    if (id === 'potato.fried' && outcome !== 'monolith' && portion.tags?.includes('clumped')) {
        return 'fries.clump';
    }
    return portionFrameFor(id, outcome, portion.critical);
}

export const BURGER_LAYER_RISE = {
    bun_bottom: 7, lettuce: 3, 'patty.fried': 6, cheese: 2, 'burger.vegetables': 5,
    extra_cheese: 3, bacon: 4, burger_sauce: 2, bun_top: 12,
};
const BURGER_PORTION_SCALE = 0.5;
const SAUCE_EDGE_PX = 1.5;
const VEGETABLE_CONTACT_PX = 1.5;

export function burgerLayerFrame(portion) {
    return `burger.layer.${portionFrame(portion)}`;
}

function vegetablesOnCheese(layer, under) {
    return layer.id === 'burger.vegetables' && (under?.id === 'cheese' || under?.id === 'extra_cheese');
}

export function burgerLayerBottom(layer, under, bottom) {
    if (layer.id === 'burger_sauce') return bottom + SAUCE_EDGE_PX;
    return vegetablesOnCheese(layer, under) ? bottom + VEGETABLE_CONTACT_PX : bottom;
}

export function drawBurgerLayer(ctx, atlas, layer, under, x, bottom) {
    const contact = burgerLayerBottom(layer, under, bottom);
    atlas.draw(ctx, burgerLayerFrame(layer), x, contact);
}

export function drawBurgerLayers(ctx, atlas, layers, x, bottom) {
    for (const [index, layer] of layers.entries()) {
        drawBurgerLayer(ctx, atlas, layer, layers[index - 1], x, bottom);
        bottom -= BURGER_LAYER_RISE[layer.id];
    }
}

const GARNISH_SPOTS = [[-5, 0], [4, 0], [-2, -3], [6, -3]];
const CUT_GROUPS = {
    'salad.cut': ['cucumber.cut', 'tomato.cut'],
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
    if (id === 'sundae.scooped') {
        atlas.drawFrameBox(ctx, frame, { x: x - 16, y: y - 18, w: 32, h: 18 });
        return;
    }
    if (id === 'waffles.baked' || id === 'waffles.filled') {
        atlas.drawFrameBox(ctx, frame, { x: x - 16, y: y - 18, w: 32, h: 18 });
        return;
    }
    if (['khachapuri.shaped', 'khachapuri.prepared', 'khachapuri.baked'].includes(id)) {
        const boat = id === 'khachapuri.baked' ? bakedBoatFrame(portion) : frame;
        atlas.drawFrameBox(ctx, boat, { x: x - 15, y: y - 17, w: 30, h: 17 });
        return;
    }
    if (portion.burgerLayers) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(BURGER_PORTION_SCALE, BURGER_PORTION_SCALE);
        drawBurgerLayers(ctx, atlas, portion.burgerLayers, 0, 0);
        ctx.restore();
        return;
    }
    let shown = depthFrame(atlas, frame);
    if (recipe?.id === 'rolls' && id === 'cucumber.cut' && atlas.has('rolls.cucumber.cut')) {
        shown = 'rolls.cucumber.cut';
    }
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

const TRAY_ICON = { width: 32, height: 24, x: 16, bottom: 22 };

function drawPastryDrinkIcon(ctx, atlas, portion, recipe) {
    const id = portionId(portion, recipe);
    if (!id.startsWith('fondant.') && !id.startsWith('latte.')) return false;
    const frame = portionFrame(portion, recipe);
    const size = atlas.frameSize?.(frame);
    if (!size) return false;
    const scale = Math.min(TRAY_ICON.width / size.width, TRAY_ICON.bottom / size.height);
    ctx.translate(TRAY_ICON.x, TRAY_ICON.bottom);
    ctx.scale(scale, scale);
    atlas.draw(ctx, frame, 0, 0);
    return true;
}

export function icon(atlas, frame, recipe, scale = 1) {
    const canvas = el('canvas', 'str-icon');
    canvas.width = TRAY_ICON.width * SCENE_SCALE;
    canvas.height = TRAY_ICON.height * SCENE_SCALE;
    const ctx = canvas.getContext('2d');
    if (ctx) {
        resetScene(ctx);
        if (typeof frame === 'string') {
            ctx.translate(TRAY_ICON.x, TRAY_ICON.bottom);
            ctx.scale(scale, scale);
            atlas.draw(ctx, frame, 0, 0);
        } else if (!drawPastryDrinkIcon(ctx, atlas, frame, recipe)) {
            drawPortion(ctx, atlas, frame, TRAY_ICON.x, TRAY_ICON.bottom, recipe);
        }
    }
    return canvas;
}
