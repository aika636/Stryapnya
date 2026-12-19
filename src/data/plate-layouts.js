// Центры и радиусы в логических пикселях сцены 180×240.
export const PLATE = { x: 90, y: 156, radiusX: 47, radiusY: 28 };
const MAIN = { id: 'main', x: PLATE.x, y: PLATE.y, radiusX: 33, radiusY: 19 };
const HOME = { x: 90, y: 207 };
const WORLD_SERVING_HOME = { ...HOME, y: 203 };
const BREAD_HOME = { x: 90, y: 190 };
const SALAD_HOME = { x: 134, y: 189 };
const BAKERY_HOME = { x: 43, y: 207 };
const single = (frame, tool, label, hint) => ({ frame, tools: [tool], label, hint, zones: [MAIN], homes: [HOME] });

const plate = 'serve.plate';
const bowl = 'serve.bowl';
const dinnerPlate = 'serve.plate.ivory';
const meat = single(dinnerPlate, 'meat', 'Выложить мясо', 'Перенеси мясо на тарелку');

const LAYER_HOMES = [{ x: 52, y: HOME.y }, { x: 128, y: HOME.y }];
const LAYER_ZONES = [MAIN, { ...MAIN, id: 'topping' }];

function withTopping(label, hint) {
    return {
        frame: 'serve.plate.staples', label, hint, zones: [MAIN, { ...MAIN, id: 'topping', y: MAIN.y - 7 }],
        homes: [{ x: 54, y: HOME.y }, { x: 126, y: HOME.y }],
        tools: [null, null],
    };
}

function plateToppings(main, toppingHint, secondTopping) {
    const zones = [MAIN, { ...MAIN, id: 'topping' }];
    const homes = [...LAYER_HOMES];
    const labels = [main.label, 'Положить добавку'];
    const hints = [main.hint, toppingHint];
    const tools = [main.tools[0], null];
    if (secondTopping) {
        zones.push({ ...MAIN, id: secondTopping.id });
        homes.splice(0, homes.length, { x: 45, y: HOME.y }, HOME, { x: 135, y: HOME.y });
        labels.push(secondTopping.label);
        hints.push(secondTopping.hint);
        tools.push(null);
    }
    return { ...main, ordered: true, zones, homes, tools, labels, hints };
}

const porridge = single('serve.bowl.plated', 'ladle', 'Налить кашу', 'Перенеси кашу в глубокую тарелку');
const moonPorridge = single('serve.moon_bowl', 'ladle', 'Налить кашу', 'Перенеси кашу в тёмную миску');
const TRIFLE_HOME_Y = 191;
const trifle = {
    ...single('serve.trifle_glass', null, 'Подать десерт', 'Поставь стакан с десертом на стол'),
    homes: [{ x: HOME.x, y: TRIFLE_HOME_Y }],
};
const trifleTopped = plateToppings(trifle, 'Положи ягоды на десерт');
trifleTopped.homes[0] = { ...trifleTopped.homes[0], y: TRIFLE_HOME_Y };
const TRIFLE_BISCUIT = { x: 54, y: HOME.y };
const TRIFLE_CREAM = { x: 126, y: HOME.y };
const TRIFLE_RIM = { ...MAIN, y: 139, radiusX: 24, radiusY: 15 };
const blini = { ...single(plate, null, 'Выложить блины', 'Перенеси стопку на тарелку'), homes: [BAKERY_HOME] };

const pelmeni = single('serve.plate.dumplings', null, 'Выложить пельмени', 'Перенеси пельмени на тарелку');
const syrniki = single('serve.plate.dumplings', null, 'Выложить сырники', 'Перенеси стопку на тарелку');
const jam = { id: 'jam', label: 'Положить варенье', hint: 'Положи варенье на тарелку' };
const dill = { id: 'dill', label: 'Посыпать укропом', hint: 'Посыпь пельмени укропом' };

const cookies = single(plate, null, 'Выложить печенье', 'Перенеси горку печенья на тарелку');
const lemonade = {
    ...single('serve.glass', null, 'Подать лимонад', 'Поставь стакан с лимонадом на стол'),
    homes: [{ x: 52, y: HOME.y }],
    zones: [{ ...MAIN, y: 145, radiusX: 24, radiusY: 28 }],
};
const dragonPunch = {
    ...single('serve.punch_mug', 'ladle', 'Подать пунш', 'Перенеси пунш в кружку'),
    zones: [{ ...MAIN, y: 149, radiusX: 29, radiusY: 23 }],
};
const chickenBroth = {
    frame: bowl, label: 'Добавить лапшу', hint: 'Перенеси лапшу в миску',
    zones: LAYER_ZONES, homes: [null, HOME], tools: [null, null], preplaced: 1,
};

const PIZZA_HOME_X = [30, 70, 110, 150];
const PIZZA_HOME_Y = [210, 94];
const ROLL_HOME_Y = [210, 124];
const BURGER_HOME_X = [24, 57, 90, 123, 156];
const BURGER_HOME_Y = [182, 203];
const pizza = single('serve.pizza_board', null, 'Подать пиццу', 'Перенеси нарезанную пиццу на доску');
const burger = single('serve.burger_board', null, 'Подать бургер', 'Перенеси бургер на доску');
const olivier = single('serve.olivier_bowl', null, 'Подать оливье', 'Перенеси салат в салатник');
const pancakes = single('serve.pancakes_plate', null, 'Подать панкейки', 'Перенеси стопку на тарелку');

function tableLayouts(prefix, sizes, frame, columns, rows, hint, ordered) {
    return Object.fromEntries(sizes.map(size => {
        const slots = Array.from({ length: size }, (_, index) => index);
        const layout = {
            zone: 'table', frame, hint, ordered, label: ordered ? 'Положить следующий слой' : 'Сложить следующий слой',
            zones: slots.map(index => ({ ...MAIN, id: `layer_${index}` })),
            homes: slots.map(index => ({ x: columns[index % columns.length], y: rows[Math.floor(index / columns.length)] })),
            tools: slots.map(() => null),
            ...(!ordered && { layers: slots }),
        };
        return [`${prefix}_${size}`, layout];
    }));
}

const carbonara = single('serve.carbonara_plate', null, 'Подать карбонару', 'Переложи гнездо спагетти на тарелку');
const friedPotatoes = single('serve.fried_potatoes_pan', null, 'Подать картошку', 'Перенеси картошку на сковороду');

const HOMESTYLE_HOME_X = [30, 70, 110, 150];
const WIDE_PLATE_HOME_X = [22, 55, 89, 123, 154];

function homestylePlates(family, sizes, hints) {
    return Object.fromEntries(sizes.map(size => {
        const slots = Array.from({ length: size }, (_, index) => index);
        const homeX = size > HOMESTYLE_HOME_X.length ? WIDE_PLATE_HOME_X : HOMESTYLE_HOME_X;
        return [family + '_' + size, {
            frame: `serve.${family}_plate`, ordered: true,
            zones: slots.map(index => ({ ...MAIN, id: `portion_${index}` })),
            homes: slots.map(index => ({ x: homeX[index], y: HOME.y })),
            tools: slots.map(() => null),
            label: 'Перенести следующую порцию', hint: hints[0], hints: slots.map(index => hints[index] ?? 'Перенеси добавку на тарелку'),
        }];
    }));
}

const shakeGlass = single(plate, null, 'Поставить стакан', 'Поставь коктейль на блюдце');
const cocoa = single(plate, null, 'Поставить кружку', 'Поставь кружку на блюдце');
const SAVOIARDI_HOME = { x: 38, y: HOME.y };
const COCOA_HOME = { x: 142, y: HOME.y };
const TIRAMISU_LAYERS = [0, 1, 0, 1, 2];

const LASAGNA_LAYERS = [0, 1, 0, 1, 2];

function prepareCoating(layout, label, hint) {
    return { ...plateToppings(single(`${layout}.plain`, null, label, hint), hint), zone: 'table', preplaced: 1 };
}

const tacoFill = {
    zone: 'table', frame: 'world.tacos.board', ordered: true,
    label: 'Наполнить лепёшки', hint: 'Уложи лепёшки, фарш, помидор и салат по очереди',
    hints: ['Положи обе лепёшки на доску', 'Наполни лепёшки фаршем', 'Добавь помидор', 'Добавь салат'],
    zones: ['shell', 'meat', 'tomato', 'lettuce'].map(id => ({ ...MAIN, id })),
    homes: [{ x: 27, y: 165 }, { x: 153, y: 165 }, { x: 55, y: 204 }, { x: 125, y: 204 }],
    tools: [null, null, null, null],
};

const arrangeRoast = {
    zone: 'table', frame: 'roast_chicken.arrange.empty', ordered: true,
    label: 'Уложить ножки и дольки', hint: 'Выложи ножки, затем добавь дольки',
    hints: ['Перенеси ножки в форму', 'Добавь картофельные дольки'],
    zones: [{ ...MAIN, id: 'chicken' }, { ...MAIN, id: 'potato' }],
    homes: LAYER_HOMES, tools: [null, null],
};

const steakPlate = {
    ...plateToppings(single('world.plate', 'meat', 'Выложить стейк', 'Перенеси стейк на тарелку'),
        'Добавь перец и спаржу рядом со стейком'),
    homes: [{ ...WORLD_SERVING_HOME, x: 52 }, { ...WORLD_SERVING_HOME, x: 128 }],
    zones: [{ ...MAIN, id: 'meat', x: 78 }, { ...MAIN, id: 'vegetables', x: 110, radiusX: 19, radiusY: 16 }],
};

const tomYumLoad = {
    zone: 'table', ordered: true, frame: 'depth.station.pot',
    label: 'Загрузить кастрюлю', hint: 'Добавь основу, грибы и креветки по очереди',
    hints: ['Перенеси пряную основу в кастрюлю', 'Добавь нарезанные грибы', 'Добавь креветки'],
    zones: ['stock', 'mushrooms', 'shrimp'].map(id => ({ ...MAIN, id })),
    homes: [42, 90, 138].map(x => ({ ...WORLD_SERVING_HOME, x })),
    tools: [null, null, null],
};

export const PLATE_LAYOUTS = {
    tom_yum_load: tomYumLoad,
    tacos_fill: tacoFill,
    roast_chicken_arrange: arrangeRoast,
    tacos: { ...single('world.plate', null, 'Подать тако', 'Перенеси тако на тарелку'), homes: [WORLD_SERVING_HOME] },
    roast_chicken: { ...single('world.plate', null, 'Подать курицу', 'Перенеси курицу с картошкой на тарелку'), homes: [WORLD_SERVING_HOME] },
    steak: steakPlate,
    tom_yum: { ...single('world.tom_yum.bowl', null, 'Подать том-ям', 'Перенеси суп в глубокую миску'), homes: [WORLD_SERVING_HOME] },
    lasagna_layers: {
        zone: 'table', frame: 'lasagna.layer.0', layers: LASAGNA_LAYERS, ordered: true,
        label: 'Собрать слои', hint: 'Чередуй листы и мясной соус, сверху добавь сыр',
        zones: LASAGNA_LAYERS.map((_, index) => ({ ...MAIN, id: `layer_${index}` })),
        homes: [LAYER_HOMES[0], HOME, LAYER_HOMES[0], HOME, LAYER_HOMES[1]],
        tools: LASAGNA_LAYERS.map(() => null),
    },
    nuggets_breading: prepareCoating('nuggets_breading', 'Панировать курицу', 'Перенеси сухари к курице'),
    wedges_seasoning: prepareCoating('wedges_seasoning', 'Приправить дольки', 'Добавь паприку к долькам'),
    lasagna: single(plate, null, 'Выложить лазанью', 'Перенеси порцию на тарелку'),
    khinkali: single(plate, null, 'Выложить хинкали', 'Перенеси хинкали на тарелку'),
    nuggets: {
        ...plateToppings(single(plate, 'basket', 'Высыпать наггетсы', 'Перенеси корзину к тарелке'),
            'Поставь кетчуп справа', { id: 'mustard', label: 'Поставить горчичный соус', hint: 'Поставь горчичный соус справа' }),
        zones: [MAIN, { ...MAIN, id: 'ketchup', x: 118, y: 145, radiusX: 15, radiusY: 10 },
            { ...MAIN, id: 'mustard', x: 116, y: 163, radiusX: 15, radiusY: 10 }],
    },
    wedges: single(plate, null, 'Выложить дольки', 'Перенеси картошку на тарелку'),
    khachapuri_fill: {
        zone: 'table', frame: 'boat.empty', preplaced: 1, tools: [null, null], homes: [null, HOME],
        zones: [MAIN, { ...MAIN, id: 'cheese', radiusX: 29, radiusY: 14 }],
        label: 'Посыпать сыром', hint: 'Перенеси сыр в лодочку',
    },
    sundae_build: {
        zone: 'table', frame: 'sundae.bowl', tools: [null, null, null],
        homes: [40, 90, 140].map(x => ({ x, y: 202 })),
        zones: ['vanilla', 'chocolate', 'strawberry'].map(id => ({ ...MAIN, id, y: 151, radiusY: 17 })),
        label: 'Сложить шарики', hint: 'Перенеси шарики в креманку, пока не растаяли',
    },
    sundae: single('sundae.bowl', null, 'Украсить', 'Укрась мороженое'),
    waffles: single(plate, null, 'Выложить вафли', 'Перенеси вафли на тарелку'),
    khachapuri: {
        frame: 'boat.golden', preplaced: 1, tools: [null, null], homes: [null, HOME],
        zones: [MAIN, { ...MAIN, id: 'egg', radiusX: 16, radiusY: 11 }],
        label: 'Разбить яйцо', hint: 'Перенеси яйцо в центр, чтобы сохранить желток',
    },
    ramen: {
        frame: 'ramen.bowl', ordered: true, preplaced: 1,
        labels: ['Поставить миску', 'Добавить свинину', 'Положить яйцо'],
        hints: ['Поставь миску', 'Положи ломтики свинины слева', 'Положи половинки яйца справа'],
        label: 'Украсить рамен', hint: 'Добавь к лапше свинину и яйцо',
        zones: [MAIN, { ...MAIN, id: 'chashu', x: 74, y: 145, radiusX: 21 },
            { ...MAIN, id: 'ajitama', x: 107, y: 147, radiusX: 20 }],
        homes: [null, ...LAYER_HOMES], tools: [null, null, null],
    },
    milkshake: plateToppings(shakeGlass, 'Укрась коктейль взбитыми сливками'),
    fondant: { ...single(plate, null, 'Переложить на тарелку', 'Вынь фондан из формы на тарелку'),
        homes: [BAKERY_HOME] },
    latte: single('latte.cup.full', null, 'Поставить чашку', 'Поставь чашку для рисунка'),
    cocoa: plateToppings(cocoa, 'Положи маршмеллоу в какао'),
    tiramisu_build: {
        zone: 'table', frame: 'tiramisu.layer.0', layers: TIRAMISU_LAYERS,
        labels: ['Положить савоярди', 'Добавить крем', 'Положить савоярди', 'Добавить крем', 'Посыпать какао'],
        hint: 'Дважды чередуй печенье и крем, сверху посыпь какао',
        zones: TIRAMISU_LAYERS.map((_, index) => ({ ...MAIN, id: `layer_${index}` })),
        homes: [SAVOIARDI_HOME, HOME, SAVOIARDI_HOME, HOME, COCOA_HOME],
        tools: TIRAMISU_LAYERS.map(() => null),
    },
    tiramisu: single(plate, null, 'Подать тирамису', 'Перенеси кусочек на тарелку'),
    shawarma: single(plate, null, 'Подать шаурму', 'Переложи шаурму на тарелку'),
    gnome_pockets: single(plate, null, 'Выложить кармашки', 'Перенеси оба кармашка на тарелку'),
    chebureki: single(plate, null, 'Подать чебуреки', 'Выложи чебуреки на тарелку'),
    shashlik: single(plate, null, 'Подать шашлык', 'Переложи шашлык на тарелку'),
    wok: single('wok.bowl', null, 'Подать вок', 'Переложи лапшу с курицей в миску'),
    pilaf: single(plate, null, 'Подать плов', 'Выложи плов горкой на блюдо'),
    ...homestylePlates('mashed_potatoes', [2, 3, 4, 5], ['Выложи пюре на тарелку', 'Положи две котлеты рядом']),
    ...homestylePlates('doughnuts', [1, 2, 3, 4], ['Переложи пончики на тарелку']),
    ...homestylePlates('cupcakes', [1, 2, 3, 4], ['Переложи капкейки на тарелку']),
    vareniki: homestylePlates('vareniki', [3], ['Выложи вареники', 'Добавь сметану', 'Добавь лук или сахар']).vareniki_3,
    rolls: single('serve.rolls_board', null, 'Подать роллы', 'Перенеси кусочки на доску к имбирю, васаби и соевому соусу'),
    carbonara_1: carbonara,
    carbonara_2: plateToppings(carbonara, 'Приправь пасту'),
    carbonara_3: plateToppings(carbonara, 'Добавь перец', { id: 'parmesan', label: 'Посыпать сыром', hint: 'Посыпь пасту пармезаном' }),
    caesar: single('serve.caesar_bowl', null, 'Подать цезарь', 'Перенеси салат в тарелку'),
    fried_potatoes_1: friedPotatoes,
    fried_potatoes_2: plateToppings(friedPotatoes, 'Посыпь картошку укропом'),
    ...tableLayouts('rolls_build', [4, 5, 6, 7], 'serve.roll_mat', PIZZA_HOME_X, ROLL_HOME_Y,
        'Выложи нори, затем рис, сливочный сыр и начинку', true),
    pizza,
    burger,
    olivier,
    pancakes,
    pancakes_topped_1: plateToppings(pancakes, 'Добавь к стопке'),
    pancakes_topped_2: plateToppings(pancakes, 'Положи ягоды на стопку', { id: 'butter', label: 'Положить масло', hint: 'Положи масло на стопку' }),
    ...tableLayouts('pizza_build', [4, 5, 6, 7, 8], 'serve.pizza_board', PIZZA_HOME_X, PIZZA_HOME_Y,
        'Перенеси круг теста на доску, затем соус, сыр и начинку', true),
    ...tableLayouts('burger_stack', [6, 7, 8, 9], 'burger.assembly_board', BURGER_HOME_X, BURGER_HOME_Y,
        'Снизу вверх: низ булочки, салат, котлета, сыр, овощи, добавки и верх булочки', false),
    moon_porridge: moonPorridge,
    moon_porridge_topped: plateToppings(moonPorridge, 'Посыпь кашу звёздным сахаром'),
    cookie_trifle: trifle,
    cookie_trifle_topped: trifleTopped,
    trifle_layers: {
        zone: 'table', frame: 'serve.trifle_glass', layers: [0, 1, 0],
        labels: ['Положить печенье', 'Добавить крем', 'Положить печенье'],
        hint: 'На дно печенье, затем крем и ещё печенье',
        zones: Array.from({ length: 3 }, (_, index) => ({ ...TRIFLE_RIM, id: `layer_${index}` })),
        homes: [TRIFLE_BISCUIT, TRIFLE_CREAM, TRIFLE_BISCUIT], tools: [null, null, null],
    },
    chicken_broth: chickenBroth,
    chicken_broth_herbs: {
        ...chickenBroth, ordered: true,
        labels: ['', 'Добавить лапшу', 'Посыпать зеленью'],
        hints: ['', chickenBroth.hint, 'Посыпь бульон зеленью'],
        zones: [...LAYER_ZONES, { ...MAIN, id: 'herbs' }],
        homes: [null, ...LAYER_HOMES], tools: [null, null, null],
    },
    cookies,
    cookies_iced: plateToppings(cookies, 'Полей печенье глазурью'),
    lemonade,
    lemonade_mint: {
        ...plateToppings(lemonade, 'Положи мяту в стакан'),
        zones: [lemonade.zones[0], { ...lemonade.zones[0], id: 'topping' }],
    },
    dragon_punch: dragonPunch,
    pelmeni,
    syrniki,
    pelmeni_topped: plateToppings(pelmeni, 'Перенеси добавку к пельменям'),
    pelmeni_both: plateToppings(pelmeni, 'Положи сметану к пельменям', dill),
    syrniki_topped: plateToppings(syrniki, 'Перенеси добавку к сырникам'),
    syrniki_both: plateToppings(syrniki, 'Положи сметану к сырникам', jam),
    porridge,
    blini,
    porridge_topped: plateToppings(porridge, 'Перенеси добавку к каше'),
    blini_topped: plateToppings(blini, 'Перенеси добавку к блинам'),
    porridge_both: plateToppings(porridge, 'Положи масло на кашу', jam),
    blini_both: plateToppings(blini, 'Положи сметану на блины', jam),
    cake_tin: {
        zone: 'table', ordered: true, frame: 'cake_tin.empty',
        labels: ['Выложить яблоки', 'Залить тестом'],
        hints: ['Перенеси яблоки в круглую форму', 'Залей яблоки тестом'],
        zones: LAYER_ZONES, homes: LAYER_HOMES, tools: [null, null],
    },
    charlotte: { ...single(plate, null, 'Подать шарлотку', 'Перенеси клин шарлотки на тарелку'), homes: [BAKERY_HOME] },
    charlotte_dusted: {
        ordered: true, frame: plate,
        labels: ['Выложить шарлотку', 'Посыпать пудрой'],
        hints: ['Перенеси клин шарлотки на тарелку', 'Посыпь шарлотку сахарной пудрой'],
        zones: LAYER_ZONES, homes: [BAKERY_HOME, LAYER_HOMES[1]], tools: [null, null],
    },
    pirozhki: { ...single(plate, null, 'Подать пирожки', 'Перенеси пирожки на тарелку'), homes: [BAKERY_HOME] },
    home_bread: { ...single('serve.bread_board', null, 'Подать хлеб', 'Перенеси хлеб на доску'), homes: [BAKERY_HOME] },
    fries: { ...single(dinnerPlate, 'basket', 'Высыпать фри', 'Перенеси корзину к тарелке'), homes: [{ x: 36, y: HOME.y }] },
    meat,
    meat_with_fries: {
        ...meat, label: 'Выложить мясо и фри', hint: 'Перенеси мясо и фри на тарелку',
        zones: [
            { ...MAIN, x: 101, radiusX: 25 },
            { ...MAIN, id: 'side', x: 72, radiusX: 25 },
        ],
        homes: [{ x: 53, y: HOME.y }, { x: 127, y: HOME.y }],
        tools: ['meat', 'basket'],
    },
    omelette: {
        ...single(dinnerPlate, 'tomato', 'Положить помидоры', 'Перенеси помидоры к омлету'),
        zones: [MAIN, { ...MAIN, id: 'filling' }],
        homes: [null, HOME],
        tools: [null, 'tomato'],
        preplaced: 1,
    },
    omelette_single: single(dinnerPlate, 'omelette', 'Переложить омлет', 'Перенеси омлет на тарелку'),
    buckwheat: withTopping('Подать гречку с грибами', 'Выложи гречку и грибы с луком на тарелку'),
    pasta: withTopping('Подать макароны с сыром', 'Выложи макароны и сыр на тарелку'),
    fried_egg: single(dinnerPlate, null, 'Переложить глазунью', 'Перенеси глазунью на тарелку'),
    dragon_egg: single(dinnerPlate, null, 'Подать драконью яичницу', 'Перенеси драконью яичницу на большую тарелку'),
    soup: single(bowl, 'ladle', 'Налить суп', 'Перенеси половник к миске'),
    glowcap_soup: single('serve.glowcap_bowl', 'ladle', 'Налить светосуп', 'Перенеси половник к миске'),
    salad: { ...single(bowl, 'salad', 'Выложить салат', 'Перенеси салат в миску'), homes: [SALAD_HOME] },
    toast: { ...single(plate, 'bread', 'Подать гренки', 'Перенеси гренки на тарелку'), homes: [BREAD_HOME] },
    sandwich: { ...single(plate, 'bread', 'Положить начинку', 'Перенеси начинку на хлеб'), homes: [BREAD_HOME] },
    compote: {
        ...single(null, 'ladle', 'Налить компот', 'Перенеси половник к стакану'),
        zones: [{ ...MAIN, y: 151, radiusX: 25, radiusY: 23 }],
    },
};

export const SHAKE_TOPPINGS = [
    { id: 'berry', x: 26, side: -1, pair: 'mint' },
    { id: 'mint', x: 58, side: 1, pair: 'berry' },
    { id: 'chips', x: 90, side: 1 },
    { id: 'straw', x: 122, side: 1, pair: 'wafer' },
    { id: 'wafer', x: 154, side: -1, pair: 'straw' },
];
export const TOPPING_Y = 211;
