import { NOODLE_TOPPINGS } from '../core/noodle-toppings.js?v=0.13.0';
import { THIRTEEN_MENU } from './party-thirteen-recipes.js?v=0.13.0';
import { TWELVE_DISHES } from './party-twelve-art.js?v=0.13.0';
import { BLINI_FILLINGS, SPRAT_TOPPINGS } from './party-eleven-recipes.js?v=0.13.0';
import { RECIPES } from './recipes.js?v=0.13.0';
import { HIDDEN_FAMILIES } from './hidden-dishes.js?v=0.13.0';

const forms = (stem, endings) => endings.map(ending => stem + ending);
const followedBy = (heads, tails) => heads.flatMap(head => tails.map(tail => `${head} ${tail}`));
const omelette = forms('омлет', ['', 'а', 'у', 'ом', 'е']);
const potato = [...forms('картошк', ['а', 'у', 'и', 'е', 'ой', 'ою']), ...forms('картофел', ['ь', 'я', 'ю', 'ем', 'е'])];
const meat = forms('мяс', ['о', 'а', 'у', 'ом', 'е']);
const soup = forms('суп', ['', 'а', 'у', 'ом', 'е']);
const broth = forms('бульон', ['', 'а', 'у', 'ом', 'е']);
const chickenSoup = ['куриный суп', 'куриного супа', 'куриному супу', 'куриным супом', 'курином супе'];
const chickenBroth = [
    ...followedBy(broth, ['с лапшой', 'с лапшою']),
    ...followedBy(['куриный бульон', 'куриного бульона', 'куриному бульону', 'куриным бульоном', 'курином бульоне'], ['с лапшой', 'с лапшою']),
    ...chickenSoup, ...followedBy(chickenSoup, ['с лапшой', 'с лапшою']),
    'куриная лапша', 'куриную лапшу', 'куриной лапши', 'куриной лапше', 'куриной лапшой', 'куриной лапшою',
];

const meatBites = [
    ...followedBy(forms('кусочк', ['и', 'ов', 'ам', 'ами', 'ах']), ['мяса']),
    ...followedBy(meat, ['кусочками']),
    'жареное мясо кусочками', 'жареное мясо', 'жареного мяса', 'жареным мясом',
];
const salad = forms('салат', ['', 'а', 'у', 'ом', 'е']);
const toast = forms('гренк', ['а', 'у', 'и', 'ой', 'ами', 'ам', 'ах']);
const sandwich = forms('бутерброд', ['', 'а', 'у', 'ом', 'е']);
const compote = forms('компот', ['', 'а', 'у', 'ом', 'е']);
const buckwheat = forms('гречк', ['а', 'у', 'и', 'ой', 'ою', 'е']);
const mushroomBuckwheat = followedBy(buckwheat, ['с грибами', 'с шампиньонами']);
const friedEgg = forms('яичниц', ['а', 'у', 'ы', 'ей', 'е']);
const sunnySideUp = forms('глазунь', ['я', 'ю', 'и', 'ей', 'е']);
const pasta = forms('макарон', ['ы', '', 'ам', 'ами', 'ах']);

const pirozhki = ['пирожки', 'пирожков', 'пирожкам', 'пирожками', 'пирожках', 'пирожок', 'пирожка', 'пирожку', 'пирожком', 'пирожке'];
const charlotte = [...forms('шарлотк', ['а', 'у', 'и', 'е', 'ой', 'ою']),
    ...followedBy(forms('пирог', ['', 'а', 'у', 'ом', 'е']), ['с яблоками', 'с яблоком']),
    'яблочный пирог', 'яблочного пирога', 'яблочному пирогу', 'яблочным пирогом', 'яблочном пироге',
    'яблочная шарлотка', 'яблочную шарлотку', 'яблочной шарлотки', 'яблочной шарлоткой', 'яблочной шарлотке'];

const semolinaPorridge = [...forms('манк', ['а', 'у', 'и', 'е', 'ой', 'ою']),
    ...followedBy(forms('каш', ['а', 'у', 'и', 'е', 'ей', 'ею']), ['из манки', 'из манной крупы']),
    'манная каша', 'манную кашу', 'манной каши', 'манной каше', 'манной кашей', 'манной кашею'];
const moonPorridge = [
    'лунная каша', 'лунную кашу', 'лунной каши', 'лунной каше', 'лунной кашей', 'лунной кашею',
    ...followedBy(forms('каш', ['а', 'у', 'и', 'е', 'ей', 'ею']), ['из лунного риса']),
];
const cookieTrifle = [
    ...followedBy(forms('десерт', ['', 'а', 'у', 'ом', 'е']), ['из печенья', 'из печенья с кремом', 'из печенья и крема']),
    ...forms('трайфл', ['', 'а', 'у', 'ом', 'е', 'ы', 'ов', 'ам', 'ами', 'ах']),
    ...followedBy(['печенье', 'печенья', 'печенью', 'печеньем', 'печеньи'], ['с кремом']),
];
const blini = [...forms('блин', ['а', 'у', 'ом', 'е', 'ы', 'ов', 'ам', 'ами', 'ах']),
    ...forms('блинчик', ['', 'а', 'у', 'ом', 'е', 'и', 'ов', 'ам', 'ами', 'ах']),
    'тонкие блины', 'тонких блинов', 'тонкими блинами', 'кружевные блины', 'блины на молоке',
    'тонкий блин', 'кружевной блин', 'блин на молоке'];

const pelmeni = [...forms('пельмен', ['ь', 'я', 'ю', 'ем', 'е', 'и', 'ей', 'ям', 'ями', 'ях']),
    'домашние пельмени', 'домашних пельменей', 'домашним пельменям', 'домашними пельменями', 'домашних пельменях',
    'пельмени из готового теста'];
const syrniki = [...forms('сырник', ['', 'а', 'у', 'ом', 'е', 'и', 'ов', 'ам', 'ами', 'ах']),
    'творожные сырники', 'творожных сырников', 'творожным сырникам', 'творожными сырниками', 'творожных сырниках',
    'сырники из творога'];

const cookies = [...forms('печень', ['е', 'я', 'ю', 'ем']), ...forms('печени', ['е', 'я', 'ю', 'ем', 'и']),
    'песочное печенье', 'песочного печенья', 'песочным печеньем', 'домашнее печенье'];
const lemonade = [...forms('лимонад', ['', 'а', 'у', 'ом', 'е']),
    'домашний лимонад', 'домашнего лимонада', 'лимонный лимонад', 'лимонного лимонада'];
const punch = forms('пунш', ['', 'а', 'у', 'ем', 'е']);
const cookieAliases = [
    { add: ['cookie_round'], phrases: ['круглое печенье', 'круглого печенья', ...followedBy(cookies, ['кружочками', 'в форме круга'])] },
    { add: ['cookie_star'], phrases: ['печенье-звездочки', 'печенье звездочки', ...followedBy(cookies, ['звездочками', 'в форме звезды'])] },
    { add: ['cookie_heart'], phrases: ['печенье-сердечки', 'печенье сердечки', ...followedBy(cookies, ['сердечками', 'в форме сердца'])] },
];

const mashedPotatoes = ['картофельное пюре', 'картофельным пюре', 'пюре',
    ...forms('пюрешк', ['а', 'у', 'и', 'ой', 'е']), ...forms('котлет', ['а', 'у', 'ы', 'ой', 'ами', 'ам', 'ок']),
    ...forms('котлетк', ['а', 'у', 'и', 'ой', 'ами'])];
const vareniki = forms('вареник', ['', 'и', 'а', 'у', 'ом', 'ов', 'ам', 'ами', 'ах']);
const doughnuts = [...forms('пончик', ['', 'и', 'а', 'у', 'ов', 'ом', 'ами', 'ам']),
    ...forms('пышк', ['а', 'и', 'у', 'ой', 'ами']), 'пышек'];
const cupcakes = [...forms('капкейк', ['', 'и', 'а', 'у', 'ов', 'ами', 'ам']),
    ...forms('кексик', ['', 'и', 'а', 'у', 'ов', 'ами', 'ам']), ...forms('кекс', ['', 'и', 'а', 'у', 'ов', 'ами'])];
const rolls = [...forms('ролл', ['', 'ы', 'а', 'у', 'ом', 'е', 'ов', 'ам', 'ами', 'ах']), 'суши', 'маки'];
const philadelphia = ['филадельфия', 'филадельфию', 'филадельфии', 'филадельфией'];
const carbonara = [...forms('карбонар', ['а', 'у', 'ы', 'е', 'ой']), 'спагетти карбонара', 'паста карбонара',
    'пасту карбонара', 'пасты карбонара'];
const caesar = [...forms('цезар', ['ь', 'я', 'ю', 'ем', 'е']), ...followedBy(salad, ['цезарь', 'цезаря'])];
const friedPotatoes = ['жареная картошка с грибами', 'жареную картошку с грибами', 'жареной картошки с грибами',
    'жареный картофель с грибами', 'жареного картофеля с грибами', 'картошка с грибами', 'картошку с грибами',
    'картошки с грибами', 'картофель с грибами', 'картофеля с грибами', ...forms('жарех', ['а', 'у', 'и', 'е', 'ой'])];
const pizza = forms('пицц', ['а', 'у', 'ы', 'е', 'ей', 'ею', '', 'ам', 'ами', 'ах']);
const burger = ['бургер', 'гамбургер', 'чизбургер'].flatMap(stem =>
    forms(stem, ['', 'а', 'у', 'ом', 'е', 'ы', 'ов', 'ам', 'ами', 'ах']));
const olivier = ['оливье', ...forms('оливьешк', ['а', 'у', 'и', 'е', 'ой', 'ами']), ...followedBy(salad, ['оливье', 'оливьешка'])];
const pancakes = [...forms('панкейк', ['', 'и', 'а', 'у', 'ом', 'е', 'ов', 'ам', 'ами', 'ах']),
    'американские блинчики', 'американских блинчиков', 'американские блины', 'американских блинов'];

const shawarma = ['шаурм', 'шаверм'].flatMap(stem => forms(stem, ['а', 'у', 'ы', 'е', 'ой', 'ою']));
const chebureki = forms('чебурек', ['', 'а', 'у', 'ом', 'е', 'и', 'ов', 'ам', 'ами', 'ах']);
const shashlik = forms('шашлык', ['', 'а', 'у', 'ом', 'е', 'и', 'ов', 'ам', 'ами', 'ах']);
const wok = forms('вок', ['', 'а', 'у', 'ом', 'е']);
const pilaf = forms('плов', ['', 'а', 'у', 'ом', 'е']);
const ramen = ['рамен', 'рамэн'].flatMap(stem => forms(stem, ['', 'а', 'у', 'ом', 'е']));

function entry(id, family, data) {
    const recipe = RECIPES[id];
    return { id, recipeId: id, name: recipe.name, family, ingredients: recipe.ingredients,
        image: recipe.components[0].result, ...data };
}

const lasagna = forms('лазан', ['ья', 'ьи', 'ью', 'ье', 'ьей', 'ьею']);
const nuggets = forms('наггетс', ['', 'ы', 'а', 'у', 'ом', 'ов', 'ам', 'ами', 'ах']);
const singleG = forms('нагетс', ['', 'ы', 'а', 'у', 'ом', 'ов', 'ам', 'ами', 'ах']);

const steak = forms('стейк', ['', 'а', 'у', 'ом', 'е']);
const roastChicken = ['запечённая курица', 'запечённую курицу', 'запечённой курицы', 'запечённой курицей',
    'печёная курица', 'курица', 'курицу', 'курицы', 'курицей'];
const tomYum = ['том-ям', 'том ям', 'томям'].flatMap(stem => forms(stem, ['', 'а', 'у', 'ом', 'е']));

const spratToasts = ['бутерброды со шпротами', 'бутерброд со шпротами', 'бутербродов со шпротами',
    'гренки со шпротами', 'шпроты на тостах', 'тосты со шпротами'];
const meatballs = forms('тефтел', ['и', 'ь', 'ей', 'ями', 'ям']);
const bliniVariants = Object.entries(BLINI_FILLINGS).map(([product, names]) => ({
    recipeId: 'blini', add: [product], label: (['sour_cream', 'condensed_milk'].includes(product) ? 'Со ' : 'С ') + names[0],
}));

function thirteenAliases(id, names) {
    return Object.entries(THIRTEEN_MENU[id]).map(([product, option]) => ({
        add: [product], phrases: followedBy(names, [option.label.toLowerCase()]),
    }));
}

export const CATALOG = [
    entry('spicy_cream_noodles', 'spicy_cream_noodles', {
        accusative: 'домашнее хрючево',
        synonyms: ['домашнее хрючево', 'хрючево', 'дошик', 'булдак', 'булдака', 'острая лапша', 'острую лапшу',
            'лапша быстрого приготовления', 'лапшу быстрого приготовления'],
        presetAliases: NOODLE_TOPPINGS.map(item => ({
            phrases: followedBy(['хрючево', 'острая лапша', 'острую лапшу'], ['с ' + item.with]),
            hints: [item.id],
        })),
    }),
    entry('cheesecake', 'cheesecake', {
        templateId: 'cheesecake', synonyms: ['чизкейк', 'чизкейк нью-йорк', 'нью-йоркский чизкейк'],
        presetAliases: thirteenAliases('cheesecake', ['чизкейк', 'чизкейк нью-йорк']),
    }),
    entry('okroshka', 'okroshka', {
        templateId: 'okroshka', accusative: 'окрошку', synonyms: ['окрошка', 'окрошку', 'окрошки'],
        presetAliases: thirteenAliases('okroshka', ['окрошка', 'окрошку', 'окрошки']),
    }),
    entry('avocado_toast', 'avocado_toast', {
        templateId: 'avocado_toast',
        synonyms: ['тост с авокадо и яйцом пашот', 'тост с авокадо', 'авокадо-тост', 'тост с пашотом'],
        presetAliases: thirteenAliases('avocado_toast', ['тост с авокадо', 'тост с пашотом']),
    }),
    entry('baked_mussels', 'baked_mussels', { accusative: 'запечённые мидии',
        synonyms: ['запечённые мидии', 'запечённых мидий', 'мидии в раковинах', 'мидии'] }),
    entry('risotto', 'risotto', { accusative: 'ризотто', synonyms: ['ризотто', 'сливочное ризотто'] }),
    entry('popcorn', 'popcorn', { accusative: 'попкорн', synonyms: ['попкорн', 'попкорна', 'поп-корн', 'воздушная кукуруза', 'воздушную кукурузу'] }),
    entry('mimosa', 'mimosa', { synonyms: ['мимоза', 'мимозу', 'мимозы', ...followedBy(salad, ['мимоза', 'мимозу'])] }),
    entry('sprat_toasts', 'sprat_toasts', { templateId: 'sprat_toasts', add: ['cucumber'], synonyms: spratToasts,
        presetAliases: Object.entries(SPRAT_TOPPINGS).map(([product, label]) => ({
            add: [product], phrases: followedBy(spratToasts, ['с ' + label]),
        })) }),
    entry('meatballs_mash', 'meatballs_mash', { synonyms: [...meatballs,
        ...followedBy(meatballs, ['с картофельным пюре', 'с пюре', 'в томатно-сметанном соусе'])] }),
    entry('tacos', 'tacos', { synonyms: ['тако', 'тако с фаршем', 'тако с говядиной', 'tacos', 'taco'] }),
    entry('roast_chicken', 'roast_chicken', { accusative: 'запечённую курицу с картошкой',
        synonyms: [...followedBy(roastChicken, ['с картошкой', 'с картофелем', 'с картошкою']),
            'куриные ножки с картошкой', 'куриные ножки с картофелем'] }),
    entry('steak', 'steak', { synonyms: [...steak, ...followedBy(steak, ['с овощами', 'из говядины']), 'steak'] }),
    entry('tom_yum', 'tom_yum', { synonyms: [...tomYum, ...followedBy(tomYum, ['с креветками']), 'tom yum', 'tom yum goong'] }),
    entry('lasagna', 'lasagna', { accusative: 'лазанью', synonyms: [...lasagna, 'lasagna', 'lasagne'] }),
    entry('khinkali', 'khinkali', { synonyms: ['хинкали', 'хинкаль', 'грузинские хинкали', 'khinkali'] }),
    entry('nuggets', 'nuggets', { synonyms: [...nuggets, ...singleG, 'chicken nuggets',
        ...followedBy([...nuggets, ...singleG], ['с соусами', 'с соусом'])] }),
    entry('wedges', 'wedges', { accusative: 'картошку по-деревенски',
        synonyms: [...followedBy(potato, ['по-деревенски', 'по деревенски', 'дольками']),
            'деревенская картошка', 'картофельные дольки', 'potato wedges'] }),
    entry('sundae', 'sundae', { synonyms: ['мороженое', 'мороженого', 'мороженым', 'мороженому', 'мороженое в креманке', 'пломбир', 'пломбира'] }),
    entry('waffles', 'waffles', { synonyms: ['вафли', 'вафель', 'вафлями', 'вафлям', 'вафлю', 'вафля', 'вафлей',
        'бельгийские вафли', 'бельгийских вафель', 'бельгийскими вафлями', 'бельгийскую вафлю'] }),
    entry('khachapuri', 'khachapuri', { synonyms: ['хачапури', 'хачапури по-аджарски', 'хачапури по аджарски',
        'аджарский хачапури', 'аджарское хачапури', 'хачапури с яйцом', 'хачапури с сыром'] }),
    entry('milkshake', 'milkshake', { synonyms: ['клубничный молочный коктейль', 'клубничный коктейль',
        'молочный коктейль с клубникой', 'молочный коктейль', 'клубничный милкшейк', 'милкшейк'] }),
    entry('herring_coat', 'herring_coat', { accusative: 'селёдку под шубой', synonyms: [
        ...followedBy(forms('селедк', ['а', 'у', 'и', 'е', 'ой', 'ою']), ['под шубой', 'под шубою']),
        'сельдь под шубой', 'сельди под шубой', 'сельдью под шубой',
    ], withCooking: ['шуба', 'шубу', 'шубой'] }),
    entry('gingerbread', 'gingerbread', { synonyms: [
        'имбирные пряники', 'имбирных пряников', 'имбирными пряниками', 'имбирным пряникам',
        'имбирный пряник', 'имбирного пряника', 'имбирным пряником', 'имбирном прянике',
        'медово-имбирные пряники',
    ] }),
    entry('mulled_drink', 'mulled_drink', { synonyms: [
        'глинтвейн', 'глинтвейна', 'глинтвейном', 'глинтвейну', 'горячее вино', 'горячего вина', 'горячим вином',
    ] }),
    entry('medovik', 'medovik', { synonyms: ['медовик', 'медовика', 'медовиком', 'медовику', 'медовике', 'торт медовик', 'медовый торт'] }),
    entry('fondant', 'fondant', { synonyms: ['фондан', 'фондана', 'фонданом', 'шоколадный фондан', 'шоколадного фондана', 'fondant', 'лава-кейк', 'lava cake'] }),
    entry('latte', 'latte', { synonyms: ['латте', 'кофе латте', 'кофе с латте-артом', 'латте с рисунком', 'caffè latte', 'latte'] }),
    entry('cocoa', 'cocoa', { synonyms: ['какао', 'какао с маршмеллоу', 'какао с зефирками', 'какао с зефиром'] }),
    entry('tiramisu', 'tiramisu', { synonyms: ['тирамису', 'тирамиссу'] }),
    entry('shawarma', 'shawarma', { accusative: 'шаурму с курицей',
        synonyms: [...shawarma, ...followedBy(shawarma, ['с курицей', 'с курицей в лаваше', 'в лаваше']), 'куриная шаурма', 'куриную шаурму'] }),
    entry('gnome_pockets', 'gnome_pockets', { accusative: 'грибные кармашки гнома', synonyms: [
        'грибные кармашки гнома', 'грибных кармашков гнома', 'грибными кармашками гнома', 'грибным кармашкам гнома',
        'кармашки с грибами', 'кармашков с грибами', 'кармашками с грибами', 'грибные кармашки', 'грибной кармашек гнома',
    ] }),
    entry('chebureki', 'chebureki', { synonyms: [...chebureki, ...followedBy(chebureki, ['с мясом', 'с фаршем'])] }),
    entry('shashlik', 'shashlik', { synonyms: [...shashlik, ...followedBy(shashlik, ['на шампуре', 'на углях']), 'мясо на шампуре'] }),
    entry('wok', 'wok', { synonyms: [...wok, ...followedBy(wok, ['с курицей', 'с курицей и овощами']),
        'лапша вок', 'лапша вок с курицей', 'куриный вок', 'вок с лапшой', 'wok', 'chicken lo mein'] }),
    entry('pilaf', 'pilaf', { synonyms: [...pilaf, ...followedBy(pilaf, ['с мясом', 'в казане']), 'узбекский плов'] }),
    entry('ramen', 'ramen', { synonyms: [...ramen, ...followedBy(ramen, ['с яйцом', 'со свининой', 'с тясю']),
        'японский рамен', 'сёю рамен', 'суп рамен', 'рамен со свининой и яйцом'] }),
    entry('mashed_potatoes', 'mashed_potatoes', { templateId: 'mashed_potatoes',
        accusative: 'картофельное пюре с котлетой', synonyms: [...mashedPotatoes,
            ...followedBy(mashedPotatoes, ['с котлетой', 'с котлетами', 'с котлеткой'])] }),
    entry('vareniki', 'vareniki', { templateId: 'vareniki', synonyms: vareniki, presetAliases: [
        { phrases: followedBy(vareniki, ['с вишней', 'с вишнею']), add: ['sour_cherry'] },
        { phrases: followedBy(vareniki, ['с картошкой', 'с картофелем']), add: ['potato'] },
    ] }),
    entry('doughnuts', 'doughnuts', { templateId: 'doughnuts', synonyms: doughnuts }),
    entry('cupcakes', 'cupcakes', { templateId: 'cupcakes', synonyms: cupcakes }),
    entry('rolls', 'rolls', { templateId: 'rolls', synonyms: rolls, presetAliases: [
        { phrases: [...philadelphia, ...followedBy(rolls, philadelphia)], add: ['salmon'] },
        { phrases: followedBy(rolls, ['с огурцом']), add: ['cucumber'] },
    ] }),
    entry('carbonara', 'carbonara', { templateId: 'carbonara', accusative: 'пасту карбонара', synonyms: carbonara,
        presetAliases: [{ phrases: followedBy(carbonara, ['с пармезаном', 'с добавочным пармезаном']), add: ['extra_parmesan'] }] }),
    entry('caesar', 'caesar', { templateId: 'caesar', accusative: 'цезарь', synonyms: caesar, presetAliases: [
        { phrases: followedBy(caesar, ['с креветками']), add: ['shrimp'] },
    ] }),
    entry('fried_potatoes', 'fried_potatoes', { templateId: 'fried_potatoes',
        accusative: 'жареную картошку с грибами и луком', synonyms: friedPotatoes }),
    entry('pizza', 'pizza', { templateId: 'pizza', accusative: 'пиццу', synonyms: pizza,
        presetAliases: [{ phrases: followedBy(pizza, ['с пепперони', 'пепперони', 'с острой колбасой', 'с колбасой']), add: ['pepperoni'] }] }),
    entry('burger', 'burger', { templateId: 'burger', synonyms: burger,
        presetAliases: [{ phrases: followedBy(burger, ['с сыром', 'с двойным сыром']), add: ['extra_cheese'] }] }),
    entry('olivier', 'olivier', { synonyms: olivier }),
    entry('pancakes', 'pancakes', { templateId: 'pancakes', synonyms: pancakes,
        presetAliases: [
            { phrases: followedBy(pancakes, ['с кленовым сиропом']), add: ['maple_syrup'] },
            { phrases: followedBy(pancakes, ['со сливочным маслом', 'с маслом']), add: ['butter'] },
        ] }),
    entry('moon_porridge', 'moon_porridge', {
        templateId: 'moon_porridge', accusative: 'лунную кашу', synonyms: moonPorridge,
        presetAliases: [{ phrases: followedBy(moonPorridge, ['со звездным сахаром']), add: ['star_sugar'] }],
    }),
    entry('cookie_trifle', 'cookie_trifle', {
        templateId: 'cookie_trifle', synonyms: cookieTrifle,
        presetAliases: [{ phrases: followedBy(cookieTrifle, ['с ягодами', 'и ягодами']), add: ['berries'] }],
    }),
    entry('chicken_broth', 'chicken_broth', {
        templateId: 'chicken_broth', synonyms: chickenBroth,
        presetAliases: [{ phrases: followedBy(chickenBroth, ['и зеленью', 'с зеленью', 'с укропом', 'с петрушкой']), add: ['herbs'] }],
    }),
    entry('cookies', 'cookies', {
        templateId: 'cookies', accusative: 'печенье', synonyms: cookies,
        presetAliases: [
            ...cookieAliases,
            ...[...cookieAliases, { phrases: cookies, add: [] }].map(({ phrases, add }) => ({
                phrases: followedBy(phrases, ['с глазурью']), add: [...add, 'icing'],
            })),
        ],
    }),
    entry('lemonade', 'lemonade', {
        templateId: 'lemonade', synonyms: lemonade,
        presetAliases: [{ phrases: followedBy(lemonade, ['с мятой', 'со свежей мятой']), add: ['mint'] }],
    }),
    entry('dragon_punch', 'dragon_punch', {
        synonyms: [
            'драконий пунш', 'драконьего пунша', 'драконьему пуншу', 'драконьим пуншем', 'драконьем пунше',
            'огненный пунш', 'огненного пунша', ...followedBy(punch, ['из огненных ягод']),
        ],
    }),
    entry('pelmeni', 'pelmeni', {
        templateId: 'pelmeni', synonyms: pelmeni,
        presetAliases: [
            { phrases: followedBy(pelmeni, ['со сметаной', 'со сметаною']), add: ['sour_cream'] },
            { phrases: followedBy(pelmeni, ['с укропом']), add: ['dill'] },
            { phrases: followedBy(pelmeni, ['со сметаной и укропом', 'с укропом и сметаной']), add: ['sour_cream', 'dill'] },
        ],
    }),
    entry('syrniki', 'syrniki', {
        templateId: 'syrniki', synonyms: syrniki,
        presetAliases: [
            { phrases: followedBy(syrniki, ['со сметаной', 'со сметаною']), add: ['sour_cream'] },
            { phrases: followedBy(syrniki, ['с вареньем', 'с джемом']), add: ['jam'] },
            { phrases: followedBy(syrniki, ['со сметаной и вареньем', 'с вареньем и сметаной', 'со сметаной и джемом']), add: ['sour_cream', 'jam'] },
        ],
    }),
    entry('semolina_porridge', 'semolina_porridge', {
        templateId: 'semolina_porridge', accusative: 'манную кашу', synonyms: semolinaPorridge,
        presetAliases: [
            { phrases: followedBy(semolinaPorridge, ['с маслом', 'со сливочным маслом']), add: ['butter'] },
            { phrases: followedBy(semolinaPorridge, ['с вареньем', 'с джемом']), add: ['jam'] },
            { phrases: followedBy(semolinaPorridge, ['с маслом и вареньем']), add: ['butter', 'jam'] },
        ],
    }),
    entry('blini', 'blini', {
        templateId: 'blini', synonyms: blini,
        presetAliases: [
            { phrases: followedBy(blini, ['со сметаной', 'со сметаною']), add: ['sour_cream'] },
            { phrases: followedBy(blini, ['с вареньем', 'с джемом']), add: ['jam'] },
            { phrases: followedBy(blini, ['со сметаной и вареньем']), add: ['sour_cream', 'jam'] },
            ...Object.entries(BLINI_FILLINGS).filter(([product]) => !['sour_cream', 'jam'].includes(product))
                .map(([product, values]) => ({ phrases: followedBy(blini, values.map(value => (product === 'condensed_milk' ? 'со ' : 'с ') + value)), add: [product] })),
        ],
    }),
    entry('charlotte', 'charlotte', {
        templateId: 'charlotte', accusative: 'яблочную шарлотку',
        synonyms: charlotte,
        presetAliases: [{ phrases: followedBy(charlotte, ['с сахарной пудрой', 'с сахарной пудрою']), add: ['powdered_sugar'] }],
    }),
    entry('glowcap_soup', 'glowcap_soup', {
        synonyms: [...followedBy(soup, ['из светогрибов']),
            'светящийся суп', 'светящегося супа', 'светящемуся супу', 'светящимся супом', 'светящемся супе',
            'грибной светосуп', 'грибного светосупа', 'грибному светосупу', 'грибным светосупом', 'грибном светосупе'],
    }),
    entry('pirozhki_cabbage', 'pirozhki', {
        templateId: 'pirozhki', add: ['cabbage'], needsClarify: pirozhki,
        synonyms: [...followedBy(pirozhki, ['с капустой', 'с капустою']), 'капустные пирожки', 'капустных пирожков'],
    }),
    entry('pirozhki_apple', 'pirozhki', {
        templateId: 'pirozhki', add: ['apple'],
        synonyms: [...followedBy(pirozhki, ['с яблоком', 'с яблоками']), 'яблочные пирожки', 'яблочных пирожков'],
    }),
    entry('home_bread', 'home_bread', {
        synonyms: ['домашний хлеб', 'домашнего хлеба', 'домашнему хлебу', 'домашним хлебом', 'домашнем хлебе',
            'домашний батон', 'домашнего батона', 'батон домашнего хлеба', ...forms('хлеб', ['', 'а', 'у', 'ом', 'е'])],
    }),
    entry('fries', 'fryer', { accusative: 'картошку фри', synonyms: followedBy(potato, ['фри']), withCooking: ['фри'] }),
    entry('meat_with_fries', 'meat', {
        synonyms: followedBy([...meat, ...meatBites], ['с фри', 'с картошкой фри', 'с картофелем фри']),
        needsClarify: meat,
    }),
    entry('meat_bites', 'meat', { synonyms: [...meatBites, ...followedBy([...meat, ...meatBites], ['без фри', 'без гарнира'])] }),
    entry('omelette', 'omelette', {
        templateId: 'omelette', add: ['tomato'],
        synonyms: followedBy(omelette, ['с помидором', 'с помидорами', 'с томатом', 'с томатами']),
    }),
    entry('omelette_plain', 'omelette', { templateId: 'omelette', synonyms: omelette }),
    entry('veg_soup', 'soup', {
        templateId: 'soup',
        synonyms: [
            'овощной суп', 'овощного супа', 'овощному супу', 'овощным супом', 'овощном супе',
            ...followedBy(soup, ['из овощей']),
        ],
        needsClarify: soup,
    }),
    entry('veg_salad', 'salad', {
        templateId: 'salad',
        synonyms: ['овощной салат', 'овощного салата', 'овощному салату', 'овощным салатом', ...salad],
    }),
    entry('toast_plain', 'toast', {
        presetAliases: [{ phrases: ['грибные гренки', 'грибная гренка', 'грибную гренку'], add: ['mushroom'] }],
        templateId: 'toast', synonyms: [...toast, 'гренок', 'простые гренки'],
    }),
    entry('hot_sandwich', 'sandwich', {
        templateId: 'sandwich',
        synonyms: ['горячий бутерброд', 'горячего бутерброда', 'горячим бутербродом'], needsClarify: sandwich,
    }),
    entry('apple_compote', 'compote', {
        synonyms: [...compote, ...followedBy(compote, ['из яблок']), 'яблочный компот', 'яблочного компота'],
    }),
    entry('buckwheat_mushrooms', 'buckwheat', {
        templateId: 'buckwheat_mushrooms', accusative: 'гречку с грибами',
        synonyms: [...mushroomBuckwheat, 'гречневая каша с грибами', 'гречневую кашу с грибами', 'гречневой каши с грибами'],
        needsClarify: buckwheat,
        presetAliases: [{ phrases: followedBy(mushroomBuckwheat, ['и зеленью', 'и укропом', 'и петрушкой']), add: ['herbs'] }],
    }),
    entry('fried_egg', 'fried_egg', {
        templateId: 'fried_egg', accusative: 'яичницу-глазунью',
        synonyms: [...friedEgg, ...sunnySideUp,
            ...friedEgg.flatMap((form, index) => [`${form}-${sunnySideUp[index]}`, `${form} ${sunnySideUp[index]}`])],
    }),
    entry('pasta_cheese', 'pasta', {
        templateId: 'pasta_cheese', synonyms: [...followedBy(pasta, ['с сыром']),
            ...followedBy(forms('паст', ['а', 'у', 'ы', 'ой', 'е']), ['с сыром']), 'мак энд чиз', 'mac and cheese'],
        needsClarify: pasta,
    }),
    entry('dragon_egg', 'dragon_egg', {
        templateId: 'dragon_egg', accusative: 'драконью яичницу',
        synonyms: ['драконья яичница', 'драконью яичницу', 'драконьей яичницы', 'драконьей яичницей',
            'драконьей яичнице', ...followedBy(forms('яйц', ['о', 'а', 'у', 'ом', 'е']), ['дракона'])],
    }),
].filter(item => !HIDDEN_FAMILIES.has(item.family));

export const FAMILIES = [
    ...Object.entries(THIRTEEN_MENU).map(([id, options]) => ({
        id, name: id === 'okroshka' ? 'Окрошка' : RECIPES[id].name,
        variants: Object.entries(options).map(([product, option]) => ({
            recipeId: id, label: option.label, ...(id !== 'spicy_cream_noodles' && { add: [product] }),
        })),
    })),
    ...Object.keys(TWELVE_DISHES).filter(id => id !== 'spicy_cream_noodles').map(id => ({ id, name: RECIPES[id].name,
        variants: [{ recipeId: id, label: RECIPES[id].name }] })),
    { id: 'mimosa', name: RECIPES.mimosa.name, variants: [{ recipeId: 'mimosa', label: 'С рыбными консервами' }] },
    { id: 'sprat_toasts', name: 'Бутерброды со шпротами', variants: Object.entries(SPRAT_TOPPINGS)
        .map(([product, label]) => ({ recipeId: 'sprat_toasts', add: [product], label: 'С ' + label })) },
    { id: 'meatballs_mash', name: RECIPES.meatballs_mash.name, variants: [{ recipeId: 'meatballs_mash', label: 'В томатно-сметанном соусе' }] },
    { id: 'tacos', name: RECIPES.tacos.name, variants: [{ recipeId: 'tacos', label: 'С фаршем и овощами' }] },
    { id: 'roast_chicken', name: RECIPES.roast_chicken.name, variants: [{ recipeId: 'roast_chicken', label: 'Ножки и картофельные дольки' }] },
    { id: 'steak', name: RECIPES.steak.name, variants: [{ recipeId: 'steak', label: 'С перцем и спаржей' }] },
    { id: 'tom_yum', name: RECIPES.tom_yum.name, variants: [{ recipeId: 'tom_yum', label: 'С креветками и грибами' }] },
    { id: 'milkshake', name: 'Молочный коктейль', variants: [{ recipeId: 'milkshake', label: 'С клубникой и пломбиром' }] },
    { id: 'herring_coat', name: RECIPES.herring_coat.name, variants: [{ recipeId: 'herring_coat', label: 'С отварными овощами' }] },
    { id: 'gingerbread', name: RECIPES.gingerbread.name, variants: [{ recipeId: 'gingerbread', label: 'С рисунком из глазури' }] },
    { id: 'mulled_drink', name: RECIPES.mulled_drink.name, variants: [{ recipeId: 'mulled_drink', label: 'На красном вине' }] },
    { id: 'medovik', name: RECIPES.medovik.name, variants: [{ recipeId: 'medovik', label: 'Со сметанным кремом' }] },
    { id: 'fondant', name: 'Фондан', variants: [{ recipeId: 'fondant', label: 'Шоколадный с жидкой серединкой' }] },
    { id: 'latte', name: 'Латте', variants: [{ recipeId: 'latte', label: 'С рисунком из молочной пены' }] },
    { id: 'cocoa', name: 'Какао', variants: [{ recipeId: 'cocoa', label: 'На молоке с маршмеллоу' }] },
    { id: 'tiramisu', name: 'Тирамису', variants: [{ recipeId: 'tiramisu', label: 'С савоярди, кофе и маскарпоне' }] },
    { id: 'sundae', name: 'Мороженое', variants: [{ recipeId: 'sundae', label: 'Три вкуса в креманке' }] },
    { id: 'waffles', name: 'Бельгийские вафли', variants: [{ recipeId: 'waffles', label: 'С украшениями на выбор' }] },
    { id: 'lasagna', name: 'Лазанья', variants: [{ recipeId: 'lasagna', label: 'С мясным соусом и сыром' }] },
    { id: 'khinkali', name: 'Хинкали', variants: [{ recipeId: 'khinkali', label: 'С мясом' }] },
    { id: 'nuggets', name: 'Наггетсы с соусами', variants: [{ recipeId: 'nuggets', label: 'С кетчупом и горчичным соусом' }] },
    { id: 'wedges', name: 'Картошка по-деревенски', variants: [{ recipeId: 'wedges', label: 'Дольки в кожуре с паприкой' }] },
    { id: 'khachapuri', name: 'Хачапури', variants: [{ recipeId: 'khachapuri', label: 'По-аджарски с сыром и яйцом' }] },
    { id: 'shawarma', name: 'Шаурма', variants: [{ recipeId: 'shawarma', label: 'С курицей и свежими овощами' }] },
    { id: 'gnome_pockets', name: 'Грибные кармашки гнома', variants: [{ recipeId: 'gnome_pockets', label: 'С шампиньонами' }] },
    { id: 'chebureki', name: 'Чебуреки', variants: [{ recipeId: 'chebureki', label: 'С мясом' }] },
    { id: 'shashlik', name: 'Шашлык', variants: [{ recipeId: 'shashlik', label: 'Мясо с луком на шампуре' }] },
    { id: 'wok', name: 'Вок с курицей', variants: [{ recipeId: 'wok', label: 'Яичная лапша с овощами и соевым соусом' }] },
    { id: 'pilaf', name: 'Плов', variants: [{ recipeId: 'pilaf', label: 'С мясом, морковью и луком' }] },
    { id: 'ramen', name: 'Рамен', variants: [{ recipeId: 'ramen', label: 'Со свининой тясю и яйцом' }] },
    { id: 'mashed_potatoes', name: 'Пюре с котлетой', variants: [{ recipeId: 'mashed_potatoes', label: 'С маслом и двумя котлетами' }] },
    { id: 'vareniki', name: 'Вареники', variants: [{ recipeId: 'vareniki', label: 'С картошкой' },
        { recipeId: 'vareniki', label: 'С вишней', add: ['sour_cherry'] }] },
    { id: 'doughnuts', name: 'Пончики', variants: [{ recipeId: 'doughnuts', label: 'С ванильной глазурью' }] },
    { id: 'cupcakes', name: 'Капкейки', variants: [{ recipeId: 'cupcakes', label: 'Со сливочным кремом' }] },
    { id: 'rolls', name: 'Роллы', variants: [{ recipeId: 'rolls', label: 'С огурцом или с лососем' }] },
    { id: 'carbonara', name: 'Карбонара', variants: [{ recipeId: 'carbonara', label: 'С беконом и соусом из желтков' }] },
    { id: 'caesar', name: 'Цезарь', variants: [{ recipeId: 'caesar', label: 'С курицей или креветками' }] },
    { id: 'fried_potatoes', name: 'Жареная картошка с грибами',
        variants: [{ recipeId: 'fried_potatoes', label: 'С грибами и луком' }] },
    { id: 'pizza', name: 'Пицца', variants: [{ recipeId: 'pizza', label: 'Пепперони, грибы, ветчина и оливки по желанию' }] },
    { id: 'burger', name: 'Бургер', variants: [{ recipeId: 'burger', label: 'С котлетой, сыром и овощами' }] },
    { id: 'olivier', name: 'Оливье', variants: [{ recipeId: 'olivier', label: 'С колбасой, горошком и майонезом' }] },
    { id: 'pancakes', name: 'Панкейки', variants: [{ recipeId: 'pancakes', label: 'Сироп, ягоды и масло по желанию' }] },
    { id: 'moon_porridge', name: 'Лунная каша', variants: [{ recipeId: 'moon_porridge', label: 'Из лунного риса · звёздный сахар по желанию' }] },
    { id: 'cookie_trifle', name: 'Десерт из печенья с кремом', variants: [{ recipeId: 'cookie_trifle', label: 'С шоколадным сиропом · ягоды по желанию' }] },
    { id: 'cookies', name: 'Песочное печенье', variants: [{ recipeId: 'cookies', label: 'Круг, звезда или сердце · глазурь по желанию' }] },
    { id: 'lemonade', name: 'Лимонад', variants: [{ recipeId: 'lemonade', label: 'Со льдом · мята по желанию' }] },
    { id: 'dragon_punch', name: 'Драконий пунш', variants: [{ recipeId: 'dragon_punch', label: 'Из огненных ягод' }] },
    { id: 'chicken_broth', name: 'Куриный бульон с лапшой', variants: [{ recipeId: 'chicken_broth', label: 'Обычный' }] },
    { id: 'pelmeni', name: 'Пельмени', variants: [{ recipeId: 'pelmeni', label: 'Из готового теста, со сметаной и укропом по желанию' }] },
    { id: 'syrniki', name: 'Сырники', variants: [{ recipeId: 'syrniki', label: 'Сметана и варенье по желанию' }] },
    { id: 'semolina_porridge', name: 'Манная каша', variants: [{ recipeId: 'semolina_porridge', label: 'Масло и варенье по желанию' }] },
    { id: 'blini', name: 'Блины', variants: [{ recipeId: 'blini', label: 'Без начинки' }, ...bliniVariants,
        { recipeId: 'blini', add: ['sour_cream', 'jam'], label: 'Со сметаной и вареньем' }] },
    { id: 'pirozhki', name: 'Пирожки', variants: [{ recipeId: 'pirozhki_cabbage', label: 'С капустой' },
        { recipeId: 'pirozhki_apple', label: 'С яблоком' }] },
    { id: 'home_bread', name: 'Домашний хлеб', variants: [{ recipeId: 'home_bread', label: 'Батон с надрезами' }] },
    { id: 'charlotte', name: 'Яблочная шарлотка', variants: [{ recipeId: 'charlotte', label: 'С пудрой по желанию' }] },
    { id: 'fryer', name: 'Картошка фри', variants: [{ recipeId: 'fries', label: 'Классическая' }] },
    { id: 'meat', name: 'Мясо кусочками', variants: [{ recipeId: 'meat_with_fries', label: 'С фри' }, { recipeId: 'meat_bites', label: 'Без гарнира' }] },
    { id: 'omelette', name: 'Омлет', variants: [{ recipeId: 'omelette_plain', label: 'Простой и с добавками' }, { recipeId: 'omelette', label: 'С помидором' }] },
    { id: 'soup', name: 'Овощной суп', variants: [{ recipeId: 'veg_soup', label: 'Обычный' }, { recipeId: 'veg_soup', remove: ['onion'], label: 'Без лука' },
        { recipeId: 'beet_soup', label: 'Борщ' }] },
    { id: 'salad', name: 'Овощной салат', variants: [{ recipeId: 'veg_salad', label: 'Обычный' }, { recipeId: 'veg_salad', remove: ['onion'], label: 'Без лука' }] },
    { id: 'toast', name: 'Гренки', variants: [{ recipeId: 'toast_plain', label: 'Простые' }, { recipeId: 'toast_plain', add: ['mushroom'], label: 'С грибами' }, { recipeId: 'toast_plain', add: ['cheese'], label: 'С сыром' }] },
    { id: 'sandwich', name: 'Горячий бутерброд', variants: [{ recipeId: 'hot_sandwich', label: 'С сыром и добавками' }] },
    { id: 'compote', name: 'Компот', variants: [{ recipeId: 'apple_compote', label: 'Из яблок' }] },
    { id: 'buckwheat', name: 'Гречка с грибами', variants: [{ recipeId: 'buckwheat_mushrooms', label: 'С луком и с зеленью по желанию' }] },
    { id: 'fried_egg', name: 'Яичница-глазунья', variants: [{ recipeId: 'fried_egg', label: 'Простая и с добавками' }] },
    { id: 'pasta', name: 'Макароны с сыром', variants: [{ recipeId: 'pasta_cheese', label: 'С сыром' }] },
    { id: 'dragon_egg', name: 'Драконья яичница', variants: [{ recipeId: 'dragon_egg', label: 'Из драконьего яйца' }] },
    { id: 'glowcap_soup', name: 'Суп из светогрибов', variants: [{ recipeId: 'glowcap_soup', label: 'Из светогрибов' }] },
].filter(family => !HIDDEN_FAMILIES.has(family.id));

export const UNAVAILABLE_DISHES = [
    { id: 'borsch', name: 'Борщ', synonyms: forms('борщ', ['', 'а', 'у', 'ом', 'е']),
        similar: ['veg_soup'], versions: [{ recipeId: 'beet_soup', templateId: 'beet_soup', description: 'Борщ' }],
        notice: 'Можно сварить борщ или похожий суп:' },
    { id: 'porridge', name: 'Каша', synonyms: forms('каш', ['а', 'у', 'и', 'ей', 'е']), similar: ['semolina_porridge', 'buckwheat_mushrooms'],
        notice: 'Из круп можно приготовить:' },
];

const cookingEndings = ['ить', 'ю', 'ишь', 'ит', 'им', 'ите', 'ят', 'ил', 'ила', 'ило', 'или', 'ь', 'ьте'];
export const COOKING_WORDS = [
    ...['жар', 'пожар', 'поджар', 'обжар', 'вар', 'свар'].flatMap(stem => forms(stem, cookingEndings)),
    ...['готов', 'приготов'].flatMap(stem => forms(stem, [
        'ить', 'лю', 'ишь', 'ит', 'им', 'ите', 'ят', 'ил', 'ила', 'ило', 'или', 'ь', 'ьте',
    ])),
    ...['реж', 'нареж'].flatMap(stem => forms(stem, ['у', 'ешь', 'ет', 'ем', 'ете', 'ут', 'ь', 'ьте'])),
    ...['нарез', 'взбив', 'смешив'].flatMap(stem => forms(stem, ['ать', 'аю', 'аешь', 'ает', 'аем', 'аете', 'ают', 'ал', 'ала', 'ало', 'али'])),
    'резать', 'резал', 'резала', 'резали', 'взбить', 'взобью', 'взобьет', 'взобьют', 'взбил', 'взбила', 'взбили',
    'налить', 'налью', 'нальет', 'налила', 'налил', 'налей', 'налейте', 'заварить', 'заварю',
    'смешать', 'смешаю', 'смешает', 'смешал', 'смешала', 'испечь', 'испеку', 'испечет', 'испек', 'испекла', 'испекли',
    'сделай', 'сделайте',
];

export const NEGATION_WORDS = ['не', 'нет', 'ни', 'нельзя', 'никогда', 'вряд'];
export const ORDER_MARKERS = [
    'мне', 'нам', 'принесите', 'принеси', 'подайте', 'дайте', 'можно', 'пожалуйста',
    'я буду', 'я возьму', 'я закажу', 'я хочу',
];
export const ORDER_FILLERS = [
    'бы', 'ли', 'пожалуйста', 'тоже', 'еще', 'тогда', 'лучше', 'сначала', 'только', 'и',
    'один', 'одну', 'два', 'две', 'три', 'четыре', 'порция', 'порцию', 'порции',
];
export const PAST_WORDS = [
    'вчера', 'позавчера', 'вчерашний', 'вчерашняя', 'вчерашнего', 'вчерашним', 'вчерашнем',
    'тогда', 'когда-то', 'давно', 'раньше', 'прежде', 'некогда', 'назад', 'прошлый', 'прошлую', 'прошлой',
    ...forms('вспомина', ['л', 'ла', 'ли']),
    'вспомнил', 'вспомнила', 'вспомнили', 'вспоминает', 'вспоминаю',
];
