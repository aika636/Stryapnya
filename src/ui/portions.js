import { isThirteen, thirteenPortion, thirteenPortionName } from '../data/party-thirteen-art.js?v=0.13.1';
import { noodleActions, twelvePortion } from '../data/party-twelve-art.js?v=0.13.1';
import { tacoFillingHeat } from '../data/world-kitchen-art.js?v=0.13.1';
import { bakedBoatFrame } from './khachapuri.js?v=0.13.1';
import { popularDish, popularOutcome } from '../data/popular-frames.js?v=0.13.1';
import { khinkaliSeamSuffix, pocketSeamOpen } from '../core/verbs/shape.js?v=0.13.1';
import { trifleStackOutcome } from '../core/verbs/dose.js?v=0.13.1';
import { INGREDIENTS } from '../data/ingredients.js?v=0.13.1';
import { elevenPortion } from '../data/party-eleven-art.js?v=0.13.1';
import { gingerbreadTorn, hasRawBeet, medovikBakeFrame, medovikBakeStage, medovikUnevenRoll, mulledMug,
    NEW_YEAR_PORTIONS, newYearOutcome, OVEN_STAGES } from '../data/new-year-art.js?v=0.13.1';
import { drawRawHerringPortion } from './new-year-scene.js?v=0.13.1';
import { el } from './dom.js?v=0.13.1';
import { depthFrame, PAL, sourcesForRecipe } from './atlas.js?v=0.13.1';
import { resetScene, SCENE_SCALE } from './scene-canvas.js?v=0.13.1';
import { drawTrayPortion } from './tray-art.js?v=0.13.1';

import { breakfastOutcome, GARNISH_FRAMES, LEMONADE_OUTCOMES, PUNCH_PORTIONS, portionFrameFor, portionGarnishes, trifleOutcome } from '../data/portion-frames.js?v=0.13.1';

const NAMES = {
    boiled_egg: 'Варёное яйцо', sushi_roll: 'Ролл', caesar_chicken: 'Курица', loaf: 'Батон', cheesecake_wedge: 'Кусок чизкейка',
    okroshka_potato: 'Картофель', okroshka_egg: 'Яйцо', okroshka_cucumber: 'Огурец', okroshka_sausage: 'Колбаса',
    okroshka_dill: 'Укроп', toast_avocado: 'Авокадо',
    'noodles.boiled': 'Лапша в кастрюле', 'noodles.drained': 'Отварная лапша',
    'noodles.sauce': 'Острый сливочный соус', 'noodles.coated': 'Лапша с соусом и сыром',
    'mussels.tray': 'Мидии на противне', 'mussels.sauced': 'Мидии с чесночным соусом',
    'mussels.cheese': 'Мидии под тёртым сыром', 'mussels.baked': 'Мидии из духовки',
    'risotto.onion': 'Кубики лука', 'risotto.toasted': 'Обжаренный рис с луком',
    'risotto.cooked': 'Рис на бульоне', 'risotto.finished': 'Ризотто с пармезаном',
    'popcorn.oiled': 'Кастрюля с маслом', 'popcorn.covered': 'Зёрна под крышкой',
    'popcorn.popped': 'Попкорн в кастрюле', 'popcorn.salted': 'Попкорн с солью',
    'mimosa.eggs': 'Варёные яйца', 'mimosa.vegetables': 'Варёные картофель и морковь',
    'mimosa.opened': 'Открытые рыбные консервы', 'mimosa.fish': 'Размятая рыба',
    'mimosa.onion': 'Нарезанный лук', 'mimosa.grated': 'Тёртые овощи и белок',
    'mimosa.layered': 'Слои в кольце', 'mimosa.topped': 'Мимоза в кольце',
    'sprat_toasts.sliced': 'Ломтики батона', 'sprat_toast.fried': 'Гренки',
    'sprat_toasts.rubbed': 'Чесночные гренки', 'sprat_toasts.spread': 'Гренки с майонезом',
    'sprat_toasts.topped': 'Гренки с кружочками', 'sprat_toasts.egg': 'Варёное яйцо',
    'sprat_toasts.cucumber_sliced': 'Кружочки огурца', 'sprat_toasts.tomato_sliced': 'Кружочки помидора',
    'sprat_toasts.egg_sliced': 'Кружочки яйца', 'sprat_toasts.opened': 'Открытые шпроты',
    'sprat_toasts.lifted': 'Шпроты на вилке',
    'sprat_toasts.ready.cucumber': 'Гренки со шпротами', 'sprat_toasts.ready.tomato': 'Гренки со шпротами',
    'sprat_toasts.ready.egg': 'Гренки со шпротами',
    'meatballs_mash.rice': 'Отварной рис', 'meatballs_mash.onion': 'Лук для фарша',
    'meatballs_mash.mixed': 'Фарш с рисом и луком', 'meatballs_mash.shaped': 'Сырые тефтели',
    'meatballs.fried': 'Обжаренные тефтели', 'meatballs_mash.stewed': 'Тефтели в подливе',
    'blini.filled': 'Блин с начинкой', 'blini.folded': 'Свёрнутый блин',
    'fondant.melted': 'Растопленный шоколад', 'fondant.whipped': 'Взбитые яйца',
    'fondant.batter': 'Шоколадное тесто', 'fondant.filled': 'Тесто в форме', 'fondant.baked': 'Фондан',
    'latte.brewed': 'Эспрессо', 'latte.warmed': 'Горячее молоко',
    'herring_coat.boiled': 'Варёные овощи', 'herring_coat.diced': 'Сельдь и лук',
    'herring_coat.grated': 'Тёртые овощи', 'herring_coat.layered': 'Шуба в кольце',
    'gingerbread.dough': 'Имбирное тесто', 'gingerbread.rolled': 'Раскатанное тесто',
    'gingerbread.cutouts': 'Вырезанные пряники', 'gingerbread.baked': 'Пряники из духовки',
    'mulled_drink.wine': 'Вино в кастрюле', 'mulled_drink.orange': 'Кружки апельсина',
    'mulled_drink.spiced': 'Сок с пряностями', 'mulled_drink.heated': 'Глинтвейн в кастрюле',
    'mulled_drink.poured': 'Кружка глинтвейна',
    'medovik.warmed': 'Мёд с маслом', 'medovik.dough': 'Медовое тесто', 'medovik.sheets': 'Сырые коржи',
    'medovik.baked': 'Испечённые коржи', 'medovik.cream': 'Сметанный крем', 'medovik.stacked': 'Стопка коржей',
    'medovik.coated': 'Медовик в крошке',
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
    'tomato.cut': 'Кружки помидора', 'vegetables.cut': 'Кубики', 'soup.boiled': 'Суп', 'beet_soup.boiled': 'Борщ',
    'compote.boiled': 'Компот', 'toast.fried': 'Гренка', 'plain_toast.fried': 'Гренки',
    'salad.cut': 'Ломтики овощей', 'salad.mixed': 'Салат',
    'sandwich.fried': 'Бутерброд', 'fried_egg.fried': 'Глазунья', 'dragon_egg.fried': 'Драконья яичница',
    'dough.mixed': 'Тесто', 'pirozhok.shaped': 'Пирожок',
    'pirozhki_cabbage.baked': 'Пирожки с капустой', 'pirozhki_apple.baked': 'Пирожки с яблоком',
    'loaf.shaped': 'Батон', 'loaf.scored': 'Батон', 'home_bread.baked': 'Домашний хлеб',
    'sponge.foam': 'Яичная пена', 'sponge.batter': 'Бисквитное тесто', 'charlotte.prepared': 'Шарлотка в форме',
    'charlotte.baked': 'Клин шарлотки', 'glowcap.cut': 'Ломтики светогрибов', 'glowcap_soup.boiled': 'Светосуп',
    'mushroom_onion.fried': 'Грибы с луком', dish: 'Блюдо' };

const TRAY_NAMES = {
    long_grain_rice: 'Длинный рис',
    sesame_chili: 'Кунжут с чили',
    mussel_halves: 'Мидии в раковинах',
    garlic_cream_sauce: 'Соус с чесноком',
    mulled_spices: 'Пряности для глинтвейна',
    breadcrumbs: 'Сухари для панировки',
    ajitama: 'Яйцо для рамена',
    extra_parmesan: 'Ещё пармезан',
    'wedges.cut': 'Дольки картофеля',
    'roast_chicken.cut': 'Дольки картофеля',
    'roast_chicken.arranged': 'Курица в форме',
    'roast_chicken.baked': 'Курица с дольками',
    'steak.vegetables_cut': 'Перец и спаржа',
    'fondant.melted': 'Жидкий шоколад',
    'mimosa.vegetables': 'Картофель и морковь',
    'mimosa.opened': 'Рыба из банки',
    'mussels.sauced': 'Мидии в соусе',
    'thirteen_noodles.coated': 'Лапша в соусе',
    'thirteen_toast.mashed': 'Пюре авокадо',
    'olivier.diced': 'Нарезка для оливье',
};

export function trayPortionName(id, tags = []) {
    return TRAY_NAMES[id] ?? portionName(id, tags);
}

export function portionName(id, tags = []) {
    if (id === 'fondant.melted' && tags.includes('pale')) {
        return 'Шоколад с маслом';
    }
    if (id.startsWith('thirteen_')) return thirteenPortionName(id) ?? id;
    if (id === 'noodles.coated') {
        const actions = noodleActions('noodles_toss', tags);
        if (actions === 0) return NAMES['noodles.drained'];
        if (actions === 1) return 'Лапша в соусе';
    }
    return NAMES[id] ?? INGREDIENTS[id.split('.')[0]]?.name ?? id;
}
const PORTION_OUTCOMES = ['monolith', 'burnt', 'overdone', 'golden', 'cloudy', 'pale', 'lumpy', ...LEMONADE_OUTCOMES];
const outcomeOf = portion => portion.outcome ?? breakfastOutcome(portion) ?? PORTION_OUTCOMES.find(tag => portion.tags?.includes(tag));
const portionId = (portion, recipe) => portion.id === 'dish'
    ? recipe?.components.find(component => component.role === 'base')?.result ?? portion.id : portion.id;

export function portionFrame(portion, recipe) {
    const id = portionId(portion, recipe);
    if (id === 'apple.cut' && recipe?.id === 'pirozhki_apple') return 'apple.filling.cut';
    const thirteen = thirteenPortion(id, portion.tags, portion.outcome);
    if (thirteen) return thirteen;
    const plainNoodles = id === 'noodles.coated' && noodleActions('noodles_toss', portion.tags ?? []) === 0;
    const twelve = twelvePortion({ ...portion, id: plainNoodles ? 'noodles.drained' : id });
    if (twelve) return twelve;
    const partyEleven = elevenPortion({ ...portion, id }, recipe);
    if (partyEleven) return partyEleven;
    if (id === 'gingerbread.cutouts' && portion.tags?.length && gingerbreadTorn(portion.tags)) {
        return 'oven.gingerbread.torn.raw';
    }
    if (id === 'medovik.sheets' && medovikUnevenRoll(portion.tags)) return 'medovik.sheets.uneven';
    if (id === 'medovik.baked') {
        const bake = OVEN_STAGES.includes(portion.outcome) ? portion.outcome : medovikBakeStage(portion.tags);
        const frame = `oven.medovik.${bake}`;
        return medovikUnevenRoll(portion.tags) ? frame + '.uneven' : frame;
    }
    if (portion.tags?.length && (id === 'medovik.stacked' || id === 'medovik.coated')) {
        const frame = id === 'medovik.stacked' ? 'medovik.stack.6' : 'medovik.coated';
        return medovikBakeFrame(frame, medovikBakeStage(portion.tags), medovikUnevenRoll(portion.tags));
    }
    if (id === 'mulled_drink.poured' && portion.tags?.length) return mulledMug(newYearOutcome('mulled_drink', portion.tags));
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
const PAN_OMELETTE_GARNISH = {
    tomato: [[-9, 1], [1, -3]],
    mushroom: [[-7, 0], [-1, 2]],
    cheese: [[6, -1], [2, 1]],
    herbs: [[-4, -2], [3, -3], [9, -2], [5, 2]],
};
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
        const spots = id === 'egg.fried' && scale > 1 ? PAN_OMELETTE_GARNISH[product] : [GARNISH_SPOTS[index]];
        for (const [dx, dy] of spots) atlas.draw(ctx, GARNISH_FRAMES[product], dx, dy);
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
    if (id === 'moon_porridge.mixed' && atlas.hasSources?.(['moon-table'])) {
        const stage = ['pale', 'overdone', 'burnt'].includes(outcome) ? outcome : 'golden';
        atlas.draw(ctx, `depth.pot.moon_rice.${stage}`, x, y);
        return;
    }
    if (isThirteen(recipe) || frame.startsWith('thirteen.')) {
        atlas.draw(ctx, frame, x, y, time);
        return;
    }
    if (frame === 'twelve.raw.lemon_wedge') {
        atlas.draw(ctx, frame, x, y);
        return;
    }
    if (frame.startsWith('twelve.') || elevenPortion({ ...portion, id }, recipe)) {
        atlas.drawFrameBox(ctx, frame, { x: x - 18, y: y - 25, w: 36, h: 25 });
        return;
    }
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
    let shown = Object.hasOwn(NEW_YEAR_PORTIONS, id) ? frame : depthFrame(atlas, frame);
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

// Кадр значка равен видимой области кнопки подноса (64×36 CSS-пикселей).
const TRAY_ICON = { width: 32, height: 18, x: 16, bottom: 16, pad: 1 };
const BURNT_ICON_EDGE = '#d7a875';
const BURNT_ICON_OFFSETS = [[-1, 0], [1, 0], [0, -1], [0, 1]];
// Поле замера примерно вдвое шире самого крупного рисунка: лишние пиксели только замедляют чтение.
const PROBE = { width: 192, height: 160, x: 96, y: 112, alpha: 16 };
const PLACEMENT_LIMIT = 256;
const iconEntries = new WeakMap(), recipeKeys = new WeakMap();
let probe = null, recipeCount = 0;

/** Масштаб и сдвиг рисунка с границами box (от точки опоры); поместившийся не меняется. */
export function trayPlacement(box) {
    const { width, height, x, bottom, pad } = TRAY_ICON;
    if (!box || x + box.left >= pad && x + box.right <= width - pad &&
        bottom + box.top >= pad && bottom + box.bottom <= height - pad) return { scale: 1, dx: 0, dy: 0 };
    const scale = Math.min(1, (width - pad * 2) / (box.right - box.left), (bottom - pad) / (box.bottom - box.top));
    const snap = value => scale === 1 ? Math.round(value * SCENE_SCALE) / SCENE_SCALE : value;
    return { scale, dx: snap(-(box.left + box.right) / 2 * scale), dy: snap(-box.bottom * scale) };
}

/** Видимые границы по пикселям: пустые поля кадра не считаются, слои учитываются вместе. */
function visibleBox(draw) {
    if (!probe) {
        probe = el('canvas');
        probe.width = PROBE.width * SCENE_SCALE;
        probe.height = PROBE.height * SCENE_SCALE;
    }
    const ctx = probe.getContext('2d', { willReadFrequently: true });
    if (!ctx?.getImageData) return null;
    resetScene(ctx);
    ctx.clearRect(0, 0, PROBE.width, PROBE.height);
    resetScene(ctx, PROBE.x, PROBE.y);
    draw(ctx);
    const { width, height } = probe;
    const data = ctx.getImageData(0, 0, width, height)?.data;
    if (!data) return null;
    // Пиксель читается одним словом: на телефоне это в разы быстрее обхода по байтам.
    const pixels = new Uint32Array(data.buffer), solid = PROBE.alpha * 0x1000000;
    let left = width, top = height, right = -1, bottom = -1;
    for (let y = 0; y < height; y++) {
        const row = y * width;
        let first = 0;
        while (first < width && pixels[row + first] < solid) first++;
        if (first === width) continue;
        let last = width - 1;
        while (pixels[row + last] < solid) last--;
        left = Math.min(left, first);
        right = Math.max(right, last + 1);
        top = Math.min(top, y);
        bottom = y + 1;
    }
    if (right < 0) return null;
    return { left: left / SCENE_SCALE - PROBE.x, right: right / SCENE_SCALE - PROBE.x,
        top: top / SCENE_SCALE - PROBE.y, bottom: bottom / SCENE_SCALE - PROBE.y };
}

function drawIconArt(ctx, atlas, frame, recipe, scale) {
    if (typeof frame === 'string') {
        ctx.save();
        ctx.scale(scale, scale);
        atlas.draw(ctx, frame, 0, 0);
        ctx.restore();
        return;
    }
    if (portionId(frame, recipe) === 'herring_coat.layered' && hasRawBeet(frame.tags) && drawRawHerringPortion(
        ctx, atlas, 0, 0, TRAY_ICON.width - TRAY_ICON.pad * 2, TRAY_ICON.bottom - TRAY_ICON.pad)) return;
    if (drawTrayPortion(ctx, atlas, frame, recipe, portionId(frame, recipe), outcomeOf(frame))) return;
    drawPortion(ctx, atlas, frame, 0, 0, recipe);
}

/** Границы и подсветку запоминаем после загрузки всех картинок блюда. */
function iconEntry(atlas, frame, recipe, scale, draw) {
    const loaded = recipe ? atlas.hasSources?.(sourcesForRecipe(recipe)) : atlas.ready;
    if (!loaded) return { place: trayPlacement(visibleBox(draw)) };
    let cache = iconEntries.get(atlas);
    // Догрузка любого атласа может подменить кадр.
    if (!cache || cache.revision !== atlas.revision) {
        cache = { revision: atlas.revision, entries: new Map() };
        iconEntries.set(atlas, cache);
    }
    if (recipe && !recipeKeys.has(recipe)) recipeKeys.set(recipe, ++recipeCount);
    const key = JSON.stringify([frame, recipeKeys.get(recipe), scale]);
    let entry = cache.entries.get(key);
    if (entry) cache.entries.delete(key);
    else {
        const box = visibleBox(draw);
        entry = { place: trayPlacement(box) };
        if (!box) return entry;
    }
    cache.entries.set(key, entry);
    if (cache.entries.size > PLACEMENT_LIMIT) cache.entries.delete(cache.entries.keys().next().value);
    return entry;
}

function burntTrayIcon(frame, recipe) {
    if (typeof frame === 'string') return false;
    const outcome = outcomeOf(frame);
    if (outcome === 'burnt' || outcome === 'monolith') return true;
    if (recipe?.id === 'sprat_toasts') {
        return frame.tags?.some(tag => /^sprat_toasts_fry_(burnt|monolith)$/.test(tag));
    }
    return frame.critical && /\.(burnt|monolith)$/.test(portionFrame(frame, recipe));
}

function outlineBurntIcon(canvas) {
    const outlined = el('canvas');
    outlined.width = canvas.width;
    outlined.height = canvas.height;
    const ctx = outlined.getContext('2d');
    if (!ctx) return null;
    for (const [x, y] of BURNT_ICON_OFFSETS) ctx.drawImage(canvas, x, y);
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = BURNT_ICON_EDGE;
    ctx.fillRect(0, 0, outlined.width, outlined.height);
    ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(canvas, 0, 0);
    return outlined;
}

export function icon(atlas, frame, recipe, scale = 1) {
    const canvas = el('canvas', 'str-icon');
    canvas.width = TRAY_ICON.width * SCENE_SCALE;
    canvas.height = TRAY_ICON.height * SCENE_SCALE;
    const ctx = canvas.getContext('2d');
    if (ctx) {
        const draw = target => drawIconArt(target, atlas, frame, recipe, scale);
        const entry = iconEntry(atlas, frame, recipe, scale, draw);
        if (entry.outlined) {
            ctx.drawImage(entry.outlined, 0, 0);
            return canvas;
        }
        const { place } = entry;
        resetScene(ctx);
        ctx.translate(TRAY_ICON.x + place.dx, TRAY_ICON.bottom + place.dy);
        ctx.scale(place.scale, place.scale);
        draw(ctx);
        if (burntTrayIcon(frame, recipe)) {
            entry.outlined = outlineBurntIcon(canvas);
            if (entry.outlined) {
                ctx.resetTransform();
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                ctx.drawImage(entry.outlined, 0, 0);
            }
        }
    }
    return canvas;
}
