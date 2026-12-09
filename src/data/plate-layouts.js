// Центры и радиусы в логических пикселях сцены 180×240.
export const PLATE = { x: 90, y: 156, radiusX: 47, radiusY: 28 };
const MAIN = { id: 'main', x: PLATE.x, y: PLATE.y, radiusX: 33, radiusY: 19 };
const HOME = { x: 90, y: 207 };
const single = (frame, tool, label, hint) => ({ frame, tools: [tool], label, hint, zones: [MAIN], homes: [HOME] });

const plate = 'serve.plate';
const bowl = 'serve.bowl';
const meat = single(plate, 'meat', 'Выложить мясо', 'Перенеси мясо на тарелку');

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
const trifle = single('serve.trifle_glass', null, 'Подать десерт', 'Поставь стакан с десертом на стол');
const TRIFLE_BISCUIT = { x: 54, y: HOME.y };
const TRIFLE_CREAM = { x: 126, y: HOME.y };
const TRIFLE_RIM = { ...MAIN, y: 139, radiusX: 24, radiusY: 15 };
const blini = single(plate, null, 'Выложить блины', 'Перенеси стопку на тарелку');

const pelmeni = single('serve.plate.dumplings', null, 'Выложить пельмени', 'Перенеси пельмени на тарелку');
const syrniki = single('serve.plate.dumplings', null, 'Выложить сырники', 'Перенеси стопку на тарелку');
const jam = { id: 'jam', label: 'Положить варенье', hint: 'Положи варенье на тарелку' };
const dill = { id: 'dill', label: 'Посыпать укропом', hint: 'Посыпь пельмени укропом' };

const cookies = single(plate, null, 'Выложить печенье', 'Перенеси горку печенья на тарелку');
const lemonade = {
    ...single('serve.glass', null, 'Подать лимонад', 'Перенеси лимонад в стакан'),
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
const BURGER_HOME_X = [18, 54, 90, 126, 162];
const BURGER_HOME_Y = [210, 103];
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

export const PLATE_LAYOUTS = {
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
    ...tableLayouts('rolls_build', [4, 5, 6, 7], 'serve.roll_mat', PIZZA_HOME_X, PIZZA_HOME_Y,
        'Выложи нори, затем рис, сливочный сыр и начинку', true),
    pizza,
    burger,
    olivier,
    pancakes,
    pancakes_topped_1: plateToppings(pancakes, 'Добавь к стопке'),
    pancakes_topped_2: plateToppings(pancakes, 'Положи ягоды на стопку', { id: 'butter', label: 'Положить масло', hint: 'Положи масло на стопку' }),
    ...tableLayouts('pizza_build', [4, 5, 6, 7, 8], 'serve.pizza_board', PIZZA_HOME_X, PIZZA_HOME_Y,
        'Перенеси круг теста на доску, затем соус, сыр и начинку', true),
    ...tableLayouts('burger_stack', [6, 7, 8, 9], 'serve.burger_board', BURGER_HOME_X, BURGER_HOME_Y,
        'Снизу вверх: низ булочки, салат, котлета, сыр, овощи, добавки и верх булочки', false),
    moon_porridge: moonPorridge,
    moon_porridge_topped: plateToppings(moonPorridge, 'Посыпь кашу звёздным сахаром'),
    cookie_trifle: trifle,
    cookie_trifle_topped: plateToppings(trifle, 'Положи ягоды на десерт'),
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
    charlotte: single(plate, null, 'Подать шарлотку', 'Перенеси клин шарлотки на тарелку'),
    charlotte_dusted: {
        ordered: true, frame: plate,
        labels: ['Выложить шарлотку', 'Посыпать пудрой'],
        hints: ['Перенеси клин шарлотки на тарелку', 'Посыпь шарлотку сахарной пудрой'],
        zones: LAYER_ZONES, homes: LAYER_HOMES, tools: [null, null],
    },
    pirozhki: single(plate, null, 'Подать пирожки', 'Перенеси пирожки на тарелку'),
    home_bread: single('serve.bread_board', null, 'Подать хлеб', 'Перенеси хлеб на доску'),
    fries: single(plate, 'basket', 'Высыпать фри', 'Перенеси корзину к тарелке'),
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
        ...single(plate, 'tomato', 'Положить помидоры', 'Перенеси помидоры на омлет'),
        zones: [MAIN, { ...MAIN, id: 'filling' }],
        homes: [null, HOME],
        tools: [null, 'tomato'],
        preplaced: 1,
    },
    omelette_single: single(plate, 'omelette', 'Переложить омлет', 'Перенеси омлет на тарелку'),
    buckwheat: withTopping('Подать гречку с грибами', 'Выложи гречку и грибы с луком на тарелку'),
    pasta: withTopping('Подать макароны с сыром', 'Выложи макароны и сыр на тарелку'),
    fried_egg: single(plate, null, 'Переложить глазунью', 'Перенеси глазунью на тарелку'),
    dragon_egg: single('serve.plate.dragon', null, 'Подать драконью яичницу', 'Перенеси драконью яичницу на большую тарелку'),
    soup: single(bowl, 'ladle', 'Налить суп', 'Перенеси половник к миске'),
    glowcap_soup: single('serve.glowcap_bowl', 'ladle', 'Налить светосуп', 'Перенеси половник к миске'),
    salad: single(bowl, 'salad', 'Выложить салат', 'Перенеси салат в миску'),
    toast: single(plate, 'bread', 'Подать гренки', 'Перенеси гренки на тарелку'),
    sandwich: single(plate, 'bread', 'Положить начинку', 'Перенеси начинку на хлеб'),
    compote: {
        ...single(null, 'ladle', 'Налить компот', 'Перенеси половник к стакану'),
        zones: [{ ...MAIN, y: 151, radiusX: 25, radiusY: 23 }],
    },
};
