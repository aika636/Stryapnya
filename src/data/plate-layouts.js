// Центры и радиусы в логических пикселях сцены 180×240.
export const PLATE = { x: 90, y: 156, radiusX: 47, radiusY: 28 };
export const POPCORN_BOWL_OPENING = { x: PLATE.x, y: 132, radiusX: 40, radiusY: 16 };
export const AVOCADO_BOARD = { frame: 'serve.bread_board', x: PLATE.x, y: PLATE.y + 27 };
export const AVOCADO_BOARD_FOOD = { x: AVOCADO_BOARD.x - 16, y: AVOCADO_BOARD.y - 13 };
const MAIN = { id: 'main', x: PLATE.x, y: PLATE.y, radiusX: 33, radiusY: 19 };
const HOME = { x: 90, y: 207 };
const RING_HOME = { ...HOME, x: 49, y: 211 };
const CAKE_HOME = { ...HOME, x: 58, y: 211 };
const WORLD_SERVING_HOME = { ...HOME, y: 203 };
const BREAD_HOME = { x: 90, y: 190 };
const SALAD_HOME = { x: 122, y: 218 };
const WOK_HOME = { x: 72, y: HOME.y };
const BAKERY_HOME = { x: 43, y: 207 };
const PIROZHKI_TRAY_HOME = { x: 78, y: 216 };
const PIROZHKI_PLATE_WELL = { ...MAIN, y: PLATE.y + 5 };
const SMALL_CONDIMENT_HOMES = [BAKERY_HOME, { x: 105, y: 208 }, { x: 147, y: 216 }];
const CUPCAKE_CONDIMENT_HOMES = [
    { x: 43, y: 211 }, { x: 108, y: 213 }, { x: 146, y: 213 }, { x: 161, y: 190 },
];
const single = (frame, tool, label, hint) => ({ frame, tools: [tool], label, hint, zones: [MAIN], homes: [HOME] });

const plate = 'serve.plate';
const bowl = 'serve.bowl';
const dinnerPlate = 'serve.plate.ivory';
const meat = single(dinnerPlate, 'meat', 'Выложить мясо', 'Перенеси мясо на тарелку');

const LAYER_HOMES = [{ x: 52, y: HOME.y }, { x: 128, y: HOME.y }];
const LAYER_ZONES = [MAIN, { ...MAIN, id: 'topping' }];

function withTopping(label, hints) {
    return {
        frame: 'serve.plate.staples', label, hint: hints[0], hints, zones: [MAIN, { ...MAIN, id: 'topping', y: MAIN.y - 7 }],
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
    if (tools[0] === 'ladle') {
        homes[0] = LADLE_HOME;
        homes[1] = { x: 161, y: 205 };
        if (secondTopping) homes[2] = { x: 161, y: 160 };
    }
    return { ...main, ordered: true, zones, homes, tools, labels, hints };
}

const LADLE_HOME = { x: 62, y: 170 };
function ladleDish(frame, label, hint) {
    return { ...single(frame, 'ladle', label, hint), homes: [LADLE_HOME] };
}

const porridge = ladleDish('serve.bowl.plated', 'Налить кашу', 'Перенеси кашу в глубокую тарелку');
const moonPorridge = ladleDish('serve.moon_bowl', 'Налить кашу', 'Перенеси кашу в тёмную миску');
const TRIFLE_HOME_Y = 191;
const trifle = {
    ...single('serve.trifle_glass', null, 'Подать десерт', 'Поставь стакан с десертом на стол'),
    homes: [{ x: 39, y: TRIFLE_HOME_Y }],
};
const trifleTopped = plateToppings(trifle, 'Положи ягоды на десерт');
trifleTopped.homes[0] = trifle.homes[0];
const TRIFLE_BISCUIT = { x: 54, y: HOME.y };
const TRIFLE_CREAM = { x: 126, y: HOME.y };
const TRIFLE_RIM = { ...MAIN, y: 139, radiusX: 24, radiusY: 15 };
const blini = { ...single(plate, null, 'Выложить блины', 'Перенеси стопку на тарелку'), homes: [BAKERY_HOME] };

const pelmeni = single('serve.plate.dumplings', null, 'Выложить пельмени', 'Перенеси пельмени на тарелку');
const syrniki = single('serve.plate.dumplings', null, 'Выложить сырники', 'Перенеси стопку на тарелку');
const jam = { id: 'jam', label: 'Положить варенье', hint: 'Положи варенье к сырникам' };
const porridgeJam = { ...jam, hint: 'Положи варенье на кашу' };
const bliniJam = { ...jam, hint: 'Положи варенье на блины' };
const dill = { id: 'dill', label: 'Посыпать укропом', hint: 'Посыпь пельмени укропом' };

const cookies = single(plate, null, 'Выложить печенье', 'Перенеси горку печенья на тарелку');
const lemonade = {
    ...single('serve.glass', null, 'Подать лимонад', 'Поставь стакан с лимонадом на стол'),
    homes: [{ x: 52, y: HOME.y }],
    zones: [{ ...MAIN, y: 145, radiusX: 24, radiusY: 28 }],
};
const dragonPunch = {
    ...single('serve.shadow', null, 'Подать кружку пунша', 'Поставь налитую кружку на стол'),
    homes: [{ x: 96, y: 191 }],
    zones: [{ ...MAIN, x: 74, y: 145, radiusX: 19, radiusY: 9 }],
};
const chickenBroth = {
    frame: bowl, label: 'Добавить лапшу', hint: 'Перенеси лапшу в бульон',
    zones: [MAIN, { ...MAIN, id: 'topping', y: 145, radiusX: 34, radiusY: 15 }],
    homes: [null, HOME], tools: [null, null], preplaced: 1,
};

const ROLL_HOME_X = [30, 70, 110, 150];
const ROLL_HOME_Y = [210, 124];
export const PIZZA_ASSEMBLY_Y = 145;
const PIZZA_HOMES = [
    { x: 90, y: 193 }, { x: 22, y: 209 }, { x: 158, y: 209 }, { x: 22, y: 180 },
    { x: 22, y: 149 }, { x: 158, y: 149 }, { x: 22, y: 120 }, { x: 158, y: 180 },
];
const BURGER_HOME_X = [24, 57, 90, 123, 156];
const BURGER_HOME_Y = [182, 203];
const OVEN_SERVING_HOME = { x: 49, y: 212 };
const pizza = {
    ...single('serve.pizza_board', null, 'Переложить пиццу', 'Перенеси пиццу с противня на доску'),
    homes: [OVEN_SERVING_HOME],
};
const burger = single('serve.burger_board', null, 'Подать бургер', 'Перенеси бургер на доску');
const SALAD_SERVING_HOME = { x: 63, y: 207 };
const PILAF_POT_HOME = { x: 54, y: 206 };
const olivier = { ...single('serve.olivier_bowl', null, 'Подать оливье', 'Перенеси салат в салатник'),
    homes: [SALAD_SERVING_HOME] };
const pancakes = { ...single('serve.pancakes_plate', null, 'Подать панкейк', 'Перенеси панкейк на тарелку'),
    homes: [BAKERY_HOME] };

function gridHomes(columns, rows) {
    return rows.flatMap(y => columns.map(x => ({ x, y })));
}

function tableLayouts(prefix, sizes, frame, homes, hint, ordered, hintsByPortion, centerY = MAIN.y) {
    return Object.fromEntries(sizes.map(size => {
        const slots = Array.from({ length: size }, (_, index) => index);
        const layout = {
            zone: 'table', frame, hint, hintsByPortion, ordered, label: ordered ? 'Положить следующий слой' : 'Сложить следующий слой',
            zones: slots.map(index => ({ ...MAIN, id: `layer_${index}`, y: centerY })),
            homes: homes.slice(0, size),
            tools: slots.map(() => null),
            ...(!ordered && { layers: slots }),
        };
        return [`${prefix}_${size}`, layout];
    }));
}

const carbonara = single('serve.carbonara_plate', null, 'Подать карбонару', 'Переложи гнездо спагетти на тарелку');
const friedPotatoes = {
    ...single('serve.fried_potatoes_pan', null, 'Подать картошку', 'Подай картошку в сковороде'),
    serveInVessel: true,
};

const HOMESTYLE_HOME_X = [30, 70, 110, 150];
const WIDE_PLATE_HOME_X = [22, 55, 89, 123, 154];
const MASH_SERVING_HOMES = [
    { ...HOME, x: 38 }, { ...HOME, x: 108 }, { ...HOME, x: 153 },
    { x: 154, y: 180 }, { x: 28, y: 179 },
];
const VARENIKI_SERVING_HOMES = [{ ...HOME, x: 47 }, { ...HOME, x: 101 }, { ...HOME, x: 151 }];

function homestylePlates(family, sizes, hints, servingHomes, hintsByPortion) {
    return Object.fromEntries(sizes.map(size => {
        const slots = Array.from({ length: size }, (_, index) => index);
        const homeX = size > HOMESTYLE_HOME_X.length ? WIDE_PLATE_HOME_X : HOMESTYLE_HOME_X;
        return [family + '_' + size, {
            frame: `serve.${family}_plate`, ordered: true,
            zones: slots.map(index => ({ ...MAIN, id: `portion_${index}` })),
            homes: slots.map(index => servingHomes?.[index] ?? { x: homeX[index], y: HOME.y }),
            tools: slots.map(() => null),
            label: 'Перенести следующую порцию', hint: hints[0], hints, hintsByPortion,
        }];
    }));
}

const shakeGlass = single(plate, null, 'Поставить стакан', 'Поставь коктейль на блюдце');
export const SHAKE_RIM_Y = PLATE.y - 20;
export const SHAKE_CREAM_GUIDE = { id: 'topping', x: PLATE.x, y: SHAKE_RIM_Y, radiusX: 16, radiusY: 8 };
export const SHAKE_SAUCER = { x: PLATE.x - 26, y: PLATE.y + 16, w: 52, h: 25 };
export const SHAKE_SAUCER_GUIDE = {
    ...MAIN,
    x: SHAKE_SAUCER.x + SHAKE_SAUCER.w / 2,
    y: SHAKE_SAUCER.y + Math.floor(SHAKE_SAUCER.h / 2),
    radiusX: SHAKE_SAUCER.w / 2,
    radiusY: SHAKE_SAUCER.h / 2,
};
const cocoa = single(plate, null, 'Поставить кружку', 'Поставь кружку на блюдце');
const cocoaTopped = plateToppings(cocoa, 'Положи маршмеллоу в какао');
cocoaTopped.zones[1] = { ...MAIN, id: 'topping', x: 85, y: 138, radiusX: 22, radiusY: 12 };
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
    homes: [{ ...WORLD_SERVING_HOME, x: 38 }, { ...WORLD_SERVING_HOME, x: 125 }],
    zones: [{ ...MAIN, id: 'meat', x: 73 }, { ...MAIN, id: 'vegetables', x: 114, radiusX: 23, radiusY: 17 }],
};

const tomYumLoad = {
    zone: 'table', ordered: true, frame: 'depth.station.pot',
    label: 'Загрузить кастрюлю', hint: 'Добавь основу, грибы и креветки по очереди',
    hints: ['Перенеси пряную основу в кастрюлю', 'Добавь нарезанные грибы', 'Добавь креветки'],
    zones: ['stock', 'mushrooms', 'shrimp'].map(id => ({ ...MAIN, id, y: 139, radiusX: 21, radiusY: 12 })),
    homes: [42, 90, 138].map(x => ({ ...WORLD_SERVING_HOME, x })),
    tools: [null, null, null],
};

function holidayLayers(frame, layers, positions, labels) {
    return {
        zone: 'table', frame, layers, labels, label: labels[0],
        zones: layers.map((_, index) => ({ ...MAIN, id: `layer_${index}` })),
        homes: positions.map(position => typeof position === 'number' ? { ...HOME, x: position } : position),
        tools: layers.map(() => null),
    };
}

const herringLayers = holidayLayers('herring.layer.0', [0, 0, 1, 2, 1, 2, 1, 2],
    [27, 68, 108, 153, { x: 27, y: 169 }, 153, { x: 153, y: 169 }, 153],
    ['Сельдь', 'Лук', 'Картофель', 'Майонез', 'Морковь', 'Майонез', 'Свёкла', 'Майонезная сетка']);
const medovikLayers = holidayLayers('medovik.stack.0', [0, 1, 0, 1, 0, 1], [57, 123, 57, 123, 57, 123],
    ['Первый корж', 'Сметанный крем', 'Второй корж', 'Сметанный крем', 'Третий корж', 'Сметанный крем']);

const mimosaLayers = holidayLayers('mimosa.layer.0', [0, 1, 2, 3, 3, 2, 3],
    [25, 68, 112, 155, { x: 155, y: 168 }, 112, { x: 25, y: 168 }],
    ['Распределить рыбу', 'Посыпать луком', 'Добавить майонез', 'Выложить картофель',
        'Выложить морковь', 'Смазать морковь майонезом', 'Выложить белок']);

function prepLayers(frame, label, baseHint, addition, additionHint) {
    return { ...plateToppings(single(frame, null, label, baseHint), additionHint),
        zone: 'table', labels: [label, addition], showPortionResult: true };
}

function spratAssembly(label, hint, hintsByPortion) {
    return { ...prepLayers('serve.plate', label, hint, label, hint),
        preplaced: 1, homes: [null, LAYER_HOMES[1]], hintsByPortion };
}
const spratSpread = spratAssembly('Намазать майонезом', 'Смажь гренки майонезом');
const spratTop = spratAssembly('Выложить кружочки', 'Разложи кружочки на гренках', {
    'sprat_toasts.cucumber_sliced': 'Разложи кружочки огурца на гренках',
    'sprat_toasts.tomato_sliced': 'Разложи кружочки помидора на гренках',
    'sprat_toasts.egg_sliced': 'Разложи кружочки яйца на гренках',
});
const spratBuild = spratAssembly('Переложить шпроты на гренки', 'Переложи шпроты на гренки');
const SPRAT_PLATE_HOME_Y = 185;
const spratServe = { ...single('serve.plate', null, 'Подать гренки', 'Переложи гренки на тарелку'),
    homes: [{ ...HOME, y: SPRAT_PLATE_HOME_Y }] };
const BLINI_PLATE_HOME = { x: 48, y: 191 };
const FOLDED_BLINI_HOME_Y = 204;
const BLINI_FILL_HINTS = {
    sour_cream: 'Положи сметану на блин',
    jam: 'Выложи варенье на блин',
    condensed_milk: 'Выложи сгущёнку на блин',
    curd: 'Выложи творог на блин',
    ham_cheese: 'Выложи ветчину с сыром на блин',
};
function pancakeFill(product) {
    const label = product === 'sour_cream' ? 'Положить сметану' : 'Выложить начинку';
    return { ...prepLayers('serve.plate', 'Подвинуть тарелку', 'Подвинь тарелку с блином', label, BLINI_FILL_HINTS[product]),
        homes: [BLINI_PLATE_HOME, LAYER_HOMES[1]] };
}
const foldedBlini = { ...single('serve.plate', null, 'Подать блин', 'Переложи свёрнутый блин на тарелку'),
    homes: [{ x: LAYER_HOMES[0].x, y: FOLDED_BLINI_HOME_Y }] };
const STEW_HOME = { x: 61, y: 203 };
const meatballsMash = withTopping('Подать тефтели', [
    'Переложи тефтели с соусом на тарелку', 'Выложи картофельное пюре на тарелку',
]);
meatballsMash.homes[0] = STEW_HOME;
meatballsMash.homes[1] = { x: 139, y: 203 };
meatballsMash.labels = ['Переложить тефтели с соусом', 'Выложить картофельное пюре'];
meatballsMash.zones = [{ ...MAIN, id: 'meatballs', x: 106, radiusX: 22 },
    { ...MAIN, id: 'mash', x: 72, radiusX: 22 }];

function twelveLayout(frame, labels, hints, zone = 'table', { preplaced = 0, layers, positions } = {}) {
    const homes = labels.map((_, index) => {
        if (index < preplaced) return null;
        const x = positions?.[index] ?? (labels.length === 1 ? HOME.x : 52 + index * 38);
        return { x, y: HOME.y };
    });
    return { frame, zone, preplaced, layers, ordered: true, labels, label: labels[0], hint: hints[0],
        hints, homes, tools: labels.map(() => null),
        zones: labels.map((_, index) => ({ ...MAIN, id: `layer_${index}` })) };
}

const TWELVE_DISH_TARGET = { ...MAIN, y: 138, radiusX: 35, radiusY: 19 };
const TWELVE_GARNISH_TARGET = { ...TWELVE_DISH_TARGET, y: 131, radiusX: 21, radiusY: 13 };
const MUSSEL_LEMON_TARGET = { ...TWELVE_DISH_TARGET, y: 139, radiusX: 10, radiusY: 6 };
const MUSSEL_SHELLS = ['первую', 'вторую', 'третью', 'четвёртую', 'пятую', 'шестую', 'седьмую', 'восьмую'];
const MUSSEL_FILL_LABELS = MUSSEL_SHELLS.map(order => `Наполнить ${order} раковину`);
const MUSSEL_FILL_HINTS = MUSSEL_SHELLS.map(order => `Наполни ${order} раковину соусом`);
const MUSSEL_LOADING_TARGET = { ...MAIN, id: 'layer_0', y: 128 };
const NOODLE_BOWL_HOME = { ...HOME, x: 64 };

function twelveServing(frame, labels, hints, garnishTarget) {
    const layout = twelveLayout(frame, labels, hints, 'serve', { positions: labels.length > 1 ? [55, 142] : undefined });
    layout.zones = garnishTarget ? [TWELVE_DISH_TARGET, { ...garnishTarget, id: 'garnish' }] : [TWELVE_DISH_TARGET];
    return layout;
}

const TWELVE_LAYOUTS = {
    noodles_serve: {
        ...twelveServing('twelve.noodles.bowl.empty', ['Поставить миску с лапшой', 'Посыпать кунжутом и луком'],
            ['Поставь миску с лапшой', 'Посыпь лапшу кунжутом и луком'], TWELVE_GARNISH_TARGET),
        homes: [NOODLE_BOWL_HOME, { ...HOME, x: 142 }],
    },
    mussels_tray: {
        ...twelveLayout('twelve.mussels.tray.empty', ['Разложить половинки на противне'],
            ['Разложи половинки раковин на противне']),
        zones: [MUSSEL_LOADING_TARGET],
    },
    mussels_sauce: twelveLayout('twelve.mussels.tray.raw', [
        'Поставить противень с мидиями', ...MUSSEL_FILL_LABELS,
    ], ['Поставь противень с мидиями', ...MUSSEL_FILL_HINTS], 'table', { preplaced: 1, layers: [0, ...MUSSEL_FILL_LABELS.map(() => 1)],
        positions: [null, ...MUSSEL_FILL_LABELS.map(() => 132)] }),
    mussels_cheese: twelveLayout('twelve.mussels.tray.sauce', [
        'Поставить мидии с соусом', 'Посыпать тёртым пармезаном',
    ], ['Поставь мидии с соусом', 'Посыпь мидии тёртым пармезаном'], 'table', { preplaced: 1, positions: [null, 132] }),
    mussels_serve: {
        ...twelveServing('twelve.mussels.plate.empty', ['Поставить тарелку с мидиями', 'Положить дольку лимона'],
            ['Поставь тарелку с мидиями', 'Положи дольку лимона'], MUSSEL_LEMON_TARGET),
        homes: [{ x: 55, y: HOME.y }, { x: 153, y: HOME.y }],
        surface: { ...PLATE, y: 135, radiusX: 44, radiusY: 34 },
    },
    risotto_finish: twelveLayout('twelve.risotto.pan.toast', [
        'Поставить сковороду с ризотто', 'Вмешать пармезан', 'Вмешать сливочное масло',
    ], ['Поставь сковороду с ризотто', 'Вмешай пармезан', 'Вмешай сливочное масло'],
        'table', { preplaced: 1, positions: [null, 49, 130] }),
    risotto_serve: twelveServing('twelve.risotto.plate.empty', ['Поставить широкую тарелку с ризотто'],
        ['Поставь широкую тарелку с ризотто']),
    popcorn_oil: twelveLayout('twelve.popcorn.pot.empty', ['Налить растительное масло'], ['Налей растительное масло в кастрюлю']),
    popcorn_kernels: twelveLayout('twelve.popcorn.pot.oil', ['Поставить кастрюлю', 'Всыпать зёрна', 'Накрыть крышкой'],
        ['Поставь кастрюлю', 'Всыпь зёрна', 'Накрой кастрюлю крышкой'], 'table', { preplaced: 1, layers: [0, 1, 1], positions: [null, 57, 134] }),
    popcorn_salt: twelveLayout('twelve.popcorn.pot.golden', ['Поставить кастрюлю', 'Посолить хлопья'],
        ['Поставь кастрюлю', 'Посоли попкорн'], 'table', { preplaced: 1, positions: [null, 132] }),
    popcorn_serve: {
        ...twelveLayout('twelve.popcorn.bowl.empty', ['Пересыпать попкорн в миску'],
            ['Пересыпь попкорн в миску'], 'serve', { positions: [62] }),
        surface: { ...PLATE, y: POPCORN_BOWL_OPENING.y },
        zones: [{ ...POPCORN_BOWL_OPENING, id: 'layer_0' }],
    },
};

function recipeTransfer(labels, frame, zone, hints, finishAction) {
    const homes = labels.map((_, index) => ({
        x: labels.length === 1 ? HOME.x : labels.length === 2 ? 43 + index * 94 : 27 + index % 4 * 42,
        y: labels.length > 4 ? (index < 4 ? 214 : 126) : HOME.y + 7,
    }));
    return {
        label: labels[0], hint: hints?.[0], hints, showTarget: Boolean(hints), labels, zone, frame, homes,
        ordered: true, zones: labels.map((_, index) => ({ ...MAIN, id: `portion_${index}` })),
        tools: labels.map(() => null), finishAction,
        ...(finishAction && { finishHint: 'Коснись пашота, чтобы разрезать яйцо' }),
    };
}

const toBowl = (labels, hints, zone = 'table') => recipeTransfer(labels, 'serve.bowl', zone, hints);
const toPlate = (labels, hints, finishAction) => recipeTransfer(labels, dinnerPlate, 'serve', hints, finishAction);
const toTin = (labels, hints) => recipeTransfer(labels, 'thirteen.cake.pan', 'table', hints);
const toBoard = (labels, hints) => recipeTransfer(labels, 'serve.bread_board', 'table', hints);

const CHEESECAKE_SAUCER_HOME = { x: 57, y: 220 };
const CHEESECAKE_SAUCE_HOME = { x: 147, y: 214 };
export const CHEESECAKE_SERVING_RISE_PX = 19;
export const NOODLE_SOURCE_SCALE = .90;
const CHEESECAKE_PLATE_WELL = { ...MAIN, y: PLATE.y - CHEESECAKE_SERVING_RISE_PX };

const NOODLE_POT_HOME = { x: 32, y: 219 };

export const PLATE_LAYOUTS = {
    noodles_drain: { ...toBowl(['Слить часть воды'], ['Слей часть воды из лапши в миску']),
        homes: [NOODLE_POT_HOME], zones: [{ ...MAIN, id: 'portion_0', x: 120, y: 174, radiusX: 24, radiusY: 10 }] },
    noodles_season: { ...toBowl(['Переложить лапшу', 'Добавить острую приправу', 'Влить сливки', 'Добавить сыр'],
        ['Переложи лапшу из кастрюли в миску', 'Добавь острую приправу к лапше',
            'Влей сливки в миску с лапшой', 'Добавь сыр в миску с лапшой']),
        homes: [NOODLE_POT_HOME, { x: 76, y: 219 }, { x: 113, y: 219 }, { x: 153, y: 219 }] },
    thirteen_noodles_serve: {
        ...toBowl(['Переложить лапшу в миску подачи'], ['Переложи лапшу в миску подачи'], 'serve'),
        homes: [{ x: 53, y: 228 }],
        zones: [{ ...MAIN, id: 'portion_0', y: PLATE.y - 9, radiusY: 15 }],
    },
    cheesecake_press: { ...toTin(['Пересыпать и утрамбовать крошку']), homes: [{ x: 43, y: 205 }],
        hint: 'Перенеси миску к форме' },
    cheesecake_fill: toTin(['Поставить форму с основой', 'Вылить начинку'],
        ['Перенеси форму с основой на доску', 'Вылей сырную начинку в форму с основой']),
    cheesecake_cool: toBoard(['Поставить остывать'], ['Перенеси форму с чизкейком на доску остывать']),
    cheesecake_release: toBoard(['Снять кольцо'], ['Перенеси форму с чизкейком на доску, чтобы снять кольцо']),
    thirteen_cake_serve: {
        ...toPlate(['Переложить кусок'], ['Переложи кусок чизкейка на тарелку']),
        homes: [CHEESECAKE_SAUCER_HOME],
        surface: { ...PLATE, y: CHEESECAKE_PLATE_WELL.y },
        zones: [{ ...CHEESECAKE_PLATE_WELL, id: 'portion_0' }],
    },
    thirteen_cake_topped: {
        ...toPlate(['Переложить кусок', 'Полить соусом'], ['Переложи кусок чизкейка на тарелку']),
        homes: [CHEESECAKE_SAUCER_HOME, CHEESECAKE_SAUCE_HOME],
        surface: { ...PLATE, y: CHEESECAKE_PLATE_WELL.y },
        zones: [{ ...CHEESECAKE_PLATE_WELL, id: 'portion_0' }, { ...CHEESECAKE_PLATE_WELL, id: 'portion_1' }],
        hintsByPortion: {
            cheesecake_berry: 'Полей чизкейк ягодным соусом',
            salted_caramel: 'Полей чизкейк солёной карамелью',
        },
    },
    okroshka_assemble: {
        ...toBowl(['Выложить картофель', 'Добавить яйца', 'Добавить огурец', 'Добавить редис',
            'Добавить колбасу', 'Посыпать укропом', 'Добавить зелёный лук'],
        ['Перенеси картофель в миску', 'Добавь яйца в миску', 'Добавь огурец в миску', 'Добавь редис в миску',
            'Добавь колбасу в миску', 'Посыпь нарезку в миске укропом', 'Добавь зелёный лук в миску']),
        homes: [{ x: 26, y: 205 }, { x: 67, y: 209 }, { x: 111, y: 209 }, { x: 153, y: 205 },
            { x: 25, y: 175 }, { x: 153, y: 173 }, { x: 153, y: 144 }],
    },
    thirteen_okroshka_serve: { ...toBowl(['Перелить окрошку'], ['Перелей окрошку в миску подачи'], 'serve'),
        homes: [{ x: 49, y: 232 }] },
    thirteen_okroshka_topped: { ...toBowl(['Перелить окрошку', 'Добавить сметану'],
        ['Перелей окрошку в миску подачи', 'Добавь сметану в миску с окрошкой'], 'serve'),
        homes: [{ x: 49, y: 232 }, { x: 143, y: 211 }] },
    avocado_toast_pit: { ...toBoard(['Поддеть косточку']), homes: [{ x: AVOCADO_BOARD_FOOD.x, y: AVOCADO_BOARD_FOOD.y - 10 }],
        hint: 'Перенеси половинки на доску' },
    avocado_toast_scoop: { ...toBowl(['Переложить мякоть'], ['Переложи мякоть авокадо в миску']), homes: [{ x: 71, y: 156 }],
        zones: [{ ...MAIN, id: 'portion_0', x: 129, y: 171 }] },
    avocado_toast_spread: { ...toBoard(['Положить тост', 'Намазать авокадо']),
        hint: 'Положи подсушенный ломоть на доску',
        hints: ['Положи подсушенный ломоть на доску', 'Возьми авокадо ложкой и размажь по хлебу'] },
    avocado_toast_place: { ...toBoard(['Переложить тост', 'Выложить яйцо'],
        ['Перенеси тост на доску', 'Выложи яйцо пашот на тост']),
        homes: [{ x: 48, y: 207 }, { x: 141, y: 184 }] },
    avocado_toast_place_salmon: { ...toBoard(['Переложить тост', 'Выложить лосося', 'Выложить яйцо'],
        ['Перенеси тост на доску', 'Выложи лосося на тост', 'Выложи яйцо пашот на тост']),
        homes: [{ x: 48, y: 207 }, { x: 111, y: 222 }, { x: 141, y: 182 }] },
    thirteen_toast_serve: { ...toPlate(['Подать тост'], ['Перенеси тост на тарелку'], 'Разрезать пашот'),
        homes: [{ x: HOME.x, y: 218 }] },
    thirteen_toast_topped: {
        ...toPlate(['Подать тост', 'Разложить добавку'], ['Перенеси тост на тарелку'], 'Разрезать пашот'),
        hintsByPortion: {
            'thirteen_toast.cherry': 'Разложи черри на тарелке рядом с тостом',
            sesame_chili: 'Посыпь тост кунжутом и чили',
        },
    },
    ...TWELVE_LAYOUTS,
    mimosa_layers: { ...mimosaLayers, ordered: true, hints: [
        'Распредели рыбу', 'Посыпь рыбу луком', 'Добавь майонез', 'Выложи картофель',
        'Выложи морковь', 'Смажь морковь майонезом', 'Выложи белок',
    ] },
    mimosa: { ...single('serve.plate', null, 'Переложить кольцо', 'Перенеси целый салат в кольце'),
        homes: [RING_HOME],
        finishAction: 'Снять кольцо', finishHint: 'Коснись кольца, чтобы открыть целый салат' },
    sprat_spread: spratSpread,
    sprat_top: spratTop,
    ...Object.fromEntries(['cucumber', 'tomato', 'egg'].flatMap(product =>
        [[`sprat_build_${product}`, spratBuild], [`sprat_serve_${product}`, spratServe]])),
    meatballs_mash: meatballsMash,
    ...Object.fromEntries(['sour_cream', 'jam', 'condensed_milk', 'curd', 'ham_cheese'].flatMap(product =>
        [[`blini_fill_${product}`, pancakeFill(product)],
            [`blini_serve_${product}`, foldedBlini]])),
    herring_layers: { ...herringLayers, hints: ['Выложи сельдь', 'Добавь лук', 'Выложи картофель',
        'Смажь картофель майонезом', 'Выложи морковь', 'Смажь морковь майонезом', 'Выложи свёклу',
        'Нанеси сетку из майонеза'] },
    medovik_stack: { ...medovikLayers, hints: ['Положи первый корж', 'Смажь корж сметанным кремом',
        'Положи второй корж', 'Смажь корж сметанным кремом', 'Положи третий корж', 'Покрой торт кремом'] },
    mulled_spice: {
        ...holidayLayers('mulled.pot.wine', [0, 1, 2], [35, 90, 145], ['Поставь кастрюлю', 'Добавь кружки апельсина', 'Добавь специи']),
        preplaced: 1, ordered: true,
        hints: ['', 'Добавь кружки апельсина', 'Добавь специи'],
        zones: Array.from({ length: 3 }, (_, index) => ({
            ...MAIN, id: `layer_${index}`, y: 137, radiusX: 28, radiusY: 16,
        })),
    },
    medovik_crumb: { ...single('medovik.stack.6', null, 'Обсыпать крошкой', 'Перенеси крошку из миски на торт'),
        zone: 'table', homes: [{ ...HOME, y: 200 }] },
    herring_coat: { ...single('serve.plate', null, 'Переложить салат', 'Перенеси кольцо на стол подачи'),
        homes: [RING_HOME], finishAction: 'Снять кольцо', finishHint: 'Коснись кольца, чтобы снять' },
    medovik: { ...single('serve.plate', null, 'Переложить торт', 'Перенеси торт на тарелку'),
        homes: [CAKE_HOME], finishAction: 'Отрезать кусочек', finishHint: 'Коснись торта, чтобы отрезать клин' },
    mulled_drink: { ...single('mulled.mug.empty', null, 'Поставить кружку', 'Поставь кружку на стол'),
        homes: [{ x: 39, y: HOME.y }],
        finishAction: 'Украсить апельсином', finishHint: 'Коснись кружки, чтобы надеть апельсиновый кружок на ободок' },
    gingerbread: {
        ...single('serve.plate', null, 'Выложить пряники', 'Веди пальцем по пряникам, чтобы рисовать глазурью'),
        zones: [MAIN, { ...MAIN, id: 'icing' }], homes: [HOME, { ...HOME, x: 146 }], tools: [null, null], preplaced: 1,
    },
    tom_yum_load: tomYumLoad,
    tacos_fill: tacoFill,
    roast_chicken_arrange: arrangeRoast,
    tacos: { ...single('world.plate', null, 'Подать тако', 'Перенеси тако на тарелку'), homes: [WORLD_SERVING_HOME] },
    roast_chicken: { ...single('world.plate', null, 'Подать курицу', 'Перенеси курицу с картошкой на тарелку'), homes: [WORLD_SERVING_HOME] },
    steak: steakPlate,
    tom_yum: { ...single('world.tom_yum.bowl', null, 'Подать том-ям', 'Перенеси суп в глубокую миску'),
        homes: [{ x: 56, y: 214 }] },
    lasagna_layers: {
        zone: 'table', frame: 'lasagna.layer.0', layers: LASAGNA_LAYERS, ordered: true,
        label: 'Собрать слои', hint: 'Выложи листы лазаньи в форму',
        hints: ['Выложи листы лазаньи в форму', 'Добавь мясной соус', 'Накрой соус листами лазаньи',
            'Добавь ещё мясного соуса', 'Посыпь лазанью сыром'],
        zones: LASAGNA_LAYERS.map((_, index) => ({ ...MAIN, id: `layer_${index}` })),
        homes: [LAYER_HOMES[0], HOME, LAYER_HOMES[0], HOME, LAYER_HOMES[1]],
        tools: LASAGNA_LAYERS.map(() => null),
    },
    nuggets_breading: prepareCoating('nuggets_breading', 'Панировать курицу', 'Перенеси сухари к курице'),
    wedges_seasoning: prepareCoating('wedges_seasoning', 'Приправить дольки', 'Добавь паприку к долькам'),
    lasagna: single(plate, null, 'Выложить лазанью', 'Перенеси порцию на тарелку'),
    khinkali: single(plate, null, 'Выложить хинкали', 'Перенеси хинкали на тарелку'),
    nuggets: {
        ...plateToppings(single(plate, 'basket', 'Выложить наггетсы', 'Переложи наггетсы на тарелку'),
            'Поставь кетчуп справа', { id: 'mustard', label: 'Поставить горчичный соус', hint: 'Поставь горчичный соус справа' }),
        zones: [MAIN, { ...MAIN, id: 'ketchup', x: 118, y: 145, radiusX: 15, radiusY: 10 },
            { ...MAIN, id: 'mustard', x: 115, y: 157, radiusX: 10, radiusY: 6 }],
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
        label: 'Сложить шарики', hint: 'Перенеси шарик в креманку',
        hintsByPortion: {
            vanilla_ice: 'Положи ванильный шарик в креманку',
            chocolate_ice: 'Положи шоколадный шарик в креманку',
            strawberry_ice: 'Положи клубничный шарик в креманку',
        },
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
    milkshake: { ...plateToppings(shakeGlass, 'Укрась коктейль взбитыми сливками'),
        surface: { ...PLATE, y: PLATE.y + 10, radiusY: 32 },
        zones: [SHAKE_SAUCER_GUIDE, SHAKE_CREAM_GUIDE] },
    fondant: { ...single(plate, null, 'Переложить на тарелку', 'Вынь фондан из формы на тарелку'),
        homes: [{ x: 39, y: 218 }] },
    latte: single('latte.cup.full', null, 'Поставить чашку', 'Поставь чашку для рисунка'),
    cocoa: cocoaTopped,
    tiramisu_build: {
        zone: 'table', frame: 'tiramisu.layer.0', layers: TIRAMISU_LAYERS,
        labels: ['Положить савоярди', 'Добавить крем', 'Положить савоярди', 'Добавить крем', 'Посыпать какао'],
        hint: 'Выложи печенье савоярди в форму',
        hints: ['Выложи печенье савоярди в форму', 'Покрой печенье кремом', 'Выложи второй слой печенья',
            'Покрой печенье кремом', 'Посыпь тирамису какао'],
        zones: TIRAMISU_LAYERS.map((_, index) => ({ ...MAIN, id: `layer_${index}` })),
        homes: [SAVOIARDI_HOME, HOME, SAVOIARDI_HOME, HOME, COCOA_HOME],
        tools: TIRAMISU_LAYERS.map(() => null),
    },
    tiramisu: single(plate, null, 'Подать тирамису', 'Перенеси кусочек на тарелку'),
    shawarma: single(plate, null, 'Подать шаурму', 'Переложи шаурму на тарелку'),
    gnome_pockets: single(plate, null, 'Выложить кармашки', 'Перенеси оба кармашка на тарелку'),
    chebureki: single(plate, null, 'Подать чебуреки', 'Выложи чебуреки на тарелку'),
    shashlik: single(plate, null, 'Подать шашлык', 'Переложи шашлык на тарелку'),
    wok: { ...single('wok.bowl', null, 'Подать вок', 'Переложи лапшу с курицей в миску'), homes: [WOK_HOME] },
    pilaf: { ...single(plate, null, 'Подать плов', 'Выложи плов горкой на блюдо'), homes: [PILAF_POT_HOME] },
    ...homestylePlates('mashed_potatoes', [2, 3, 4, 5], ['Выложи пюре на тарелку', 'Положи две котлеты рядом'],
        MASH_SERVING_HOMES, {
            gravy: 'Полей котлеты подливкой', pickle: 'Положи солёный огурец рядом с пюре', dill: 'Посыпь пюре укропом',
        }),
    ...homestylePlates('doughnuts', [1, 2, 3, 4], ['Переложи пончики на тарелку'], CUPCAKE_CONDIMENT_HOMES, {
        powdered_sugar: 'Посыпь пончики сахарной пудрой', dark_chocolate: 'Посыпь пончики шоколадом',
        sprinkles: 'Укрась пончики посыпкой',
    }),
    ...homestylePlates('cupcakes', [1, 2, 3, 4], ['Перенеси капкейки с противня на тарелку'],
        CUPCAKE_CONDIMENT_HOMES, {
            raspberry: 'Укрась капкейки малиной', dark_chocolate: 'Посыпь капкейки шоколадом',
            sprinkles: 'Укрась капкейки посыпкой',
        }),
    vareniki: homestylePlates('vareniki', [3], ['Выложи вареники', 'Добавь сметану', 'Добавь жареный лук'],
        VARENIKI_SERVING_HOMES).vareniki_3,
    rolls: single('serve.rolls_board', null, 'Подать роллы', 'Перенеси кусочки на доску к имбирю, васаби и соевому соусу'),
    carbonara_1: carbonara,
    carbonara_2: { ...plateToppings(carbonara, 'Приправь пасту'),
        homes: [{ x: 43, y: 211 }, { x: 125, y: 187 }] },
    carbonara_3: {
        ...plateToppings(carbonara, 'Добавь перец', { id: 'parmesan', label: 'Посыпать сыром', hint: 'Посыпь пасту пармезаном' }),
        homes: [{ x: 43, y: 211 }, { x: 125, y: 187 }, { x: 150, y: 217 }],
    },
    caesar: { ...single('serve.caesar_bowl', null, 'Подать цезарь', 'Перенеси цезарь в миску'),
        homes: [SALAD_SERVING_HOME] },
    fried_potatoes_1: { ...friedPotatoes, finishAction: friedPotatoes.label, finishHint: friedPotatoes.hint },
    fried_potatoes_2: { ...plateToppings(friedPotatoes, 'Посыпь картошку укропом'), preplaced: 1 },
    ...tableLayouts('rolls_build', [4, 5, 6, 7], 'serve.roll_mat', gridHomes(ROLL_HOME_X, ROLL_HOME_Y),
        'Положи лист нори на коврик', true, {
            nori: 'Положи лист нори на коврик', 'sushi_rice.boiled': 'Разложи рис по нори',
            cream_cheese: 'Выложи полоску сливочного сыра', 'cucumber.cut': 'Выложи огурец',
            'avocado.cut': 'Выложи авокадо', 'salmon.cut': 'Добавь лосось', sesame: 'Посыпь начинку кунжутом',
        }),
    pizza,
    burger,
    olivier,
    pancakes,
    pancakes_topped_1: {
        ...plateToppings(pancakes, 'Укрась панкейк'),
        hintsByPortion: { berries: 'Положи ягоды на панкейк', butter: 'Положи масло на панкейк' },
    },
    pancakes_topped_2: {
        ...plateToppings(pancakes, 'Положи ягоды на панкейк', { id: 'butter', label: 'Положить масло', hint: 'Положи масло на панкейк' }),
        homes: SMALL_CONDIMENT_HOMES,
    },
    ...tableLayouts('pizza_build', [4, 5, 6, 7, 8], 'serve.pizza_board', PIZZA_HOMES,
        'Перенеси круг теста на доску', true, {
            'pizza.shaped': 'Перенеси круг теста на доску', tomato_sauce: 'Распредели томатный соус',
            cheese: 'Посыпь пиццу сыром', 'tomato.cut': 'Разложи помидоры', 'pepperoni.cut': 'Разложи пепперони',
            'mushroom.cut': 'Разложи грибы', ham: 'Разложи ветчину', olives: 'Добавь оливки',
        }, PIZZA_ASSEMBLY_Y),
    ...tableLayouts('burger_stack', [6, 7, 8, 9], 'burger.assembly_board', gridHomes(BURGER_HOME_X, BURGER_HOME_Y),
        'Положи нижнюю половину булочки', false, {
            bun_bottom: 'Положи нижнюю половину булочки', lettuce: 'Положи лист салата', 'patty.fried': 'Положи котлету',
            cheese: 'Положи ломтик сыра', 'burger.vegetables': 'Выложи овощи', extra_cheese: 'Добавь ещё ломтик сыра',
            bacon: 'Добавь бекон', burger_sauce: 'Добавь соус', bun_top: 'Накрой верхней половиной булочки',
        }),
    moon_porridge: moonPorridge,
    moon_porridge_topped: plateToppings(moonPorridge, 'Посыпь кашу звёздным сахаром'),
    cookie_trifle: trifle,
    cookie_trifle_topped: trifleTopped,
    trifle_layers: {
        zone: 'table', frame: 'serve.trifle_glass', layers: [0, 1, 0],
        labels: ['Положить печенье', 'Добавить крем', 'Положить печенье'],
        hint: 'Выложи печенье в стакан',
        hints: ['Выложи печенье в стакан', 'Покрой печенье кремом', 'Добавь второй слой печенья'],
        zones: Array.from({ length: 3 }, (_, index) => ({ ...TRIFLE_RIM, id: `layer_${index}` })),
        homes: [TRIFLE_BISCUIT, TRIFLE_CREAM, TRIFLE_BISCUIT], tools: [null, null, null],
    },
    chicken_broth: chickenBroth,
    chicken_broth_herbs: {
        ...chickenBroth, ordered: true,
        labels: ['', 'Добавить лапшу', 'Посыпать зеленью'],
        hints: ['', chickenBroth.hint, 'Посыпь бульон зеленью'],
        zones: [...chickenBroth.zones, { ...chickenBroth.zones[1], id: 'herbs', snap: false }],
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
    pelmeni_topped: {
        ...plateToppings(pelmeni),
        hintsByPortion: { sour_cream: 'Положи сметану к пельменям', dill: dill.hint },
    },
    pelmeni_both: { ...plateToppings(pelmeni, 'Положи сметану к пельменям', dill), homes: SMALL_CONDIMENT_HOMES },
    syrniki_topped: {
        ...plateToppings(syrniki),
        hintsByPortion: { sour_cream: 'Положи сметану к сырникам', jam: jam.hint },
    },
    syrniki_both: { ...plateToppings(syrniki, 'Положи сметану к сырникам', jam), homes: SMALL_CONDIMENT_HOMES },
    porridge,
    blini,
    porridge_topped: {
        ...plateToppings(porridge),
        hintsByPortion: { butter: 'Положи масло на кашу', jam: porridgeJam.hint },
    },
    blini_topped: {
        ...plateToppings(blini),
        hintsByPortion: { sour_cream: 'Положи сметану на блины', jam: bliniJam.hint },
    },
    porridge_both: { ...plateToppings(porridge, 'Положи масло на кашу', porridgeJam), homes: SMALL_CONDIMENT_HOMES },
    blini_both: { ...plateToppings(blini, 'Положи сметану на блины', bliniJam), homes: SMALL_CONDIMENT_HOMES },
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
    pirozhki: { ...single(plate, null, 'Подать пирожки', 'Перенеси пирожки на тарелку'),
        zones: [PIROZHKI_PLATE_WELL], homes: [PIROZHKI_TRAY_HOME] },
    home_bread: { ...single('serve.bread_board', null, 'Подать хлеб', 'Перенеси хлеб на доску'), homes: [BAKERY_HOME] },
    fries: { ...single(dinnerPlate, 'basket', 'Высыпать фри', 'Перенеси фри на тарелку'), homes: [{ x: 50, y: HOME.y }] },
    meat,
    meat_with_fries: {
        ...meat, label: 'Выложить мясо и фри', hints: [meat.hint, 'Высыпь картофель фри на тарелку'],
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
    buckwheat: withTopping('Подать гречку с грибами', ['Выложи гречку на тарелку', 'Добавь грибы с луком']),
    pasta: withTopping('Подать макароны с сыром', ['Выложи макароны на тарелку', 'Посыпь макароны сыром']),
    fried_egg: single(dinnerPlate, null, 'Переложить глазунью', 'Перенеси глазунью на тарелку'),
    dragon_egg: single(dinnerPlate, null, 'Подать драконью яичницу', 'Перенеси драконью яичницу на большую тарелку'),
    soup: ladleDish(bowl, 'Налить суп', 'Перенеси половник к миске'),
    glowcap_soup: ladleDish('serve.glowcap_bowl', 'Налить светосуп', 'Налей светосуп в миску'),
    salad: { ...single(bowl, 'salad', 'Выложить салат', 'Перенеси салат на тарелку'), homes: [SALAD_HOME] },
    toast: { ...single(plate, 'bread', 'Подать гренки', 'Перенеси гренки со сковороды на тарелку'), homes: [WORLD_SERVING_HOME] },
    sandwich: { ...single(plate, 'bread', 'Подать бутерброд', 'Перенеси готовый бутерброд на тарелку'), homes: [BREAD_HOME] },
    compote: {
        ...ladleDish(null, 'Налить компот', 'Перенеси половник к стакану'),
        zones: [{ ...MAIN, y: 153, radiusX: 25, radiusY: 23 }],
        homes: [LADLE_HOME],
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

// Прежняя сетка зон подачи. Позиции жестов и сохранённой раскладки используют её и с новыми кадрами.
const SMALL_SERVING_SCALE = {
    burger: 1.48,
    sundae: 1.06,
    lemonade: 1.32,
    lemonade_mint: 1.32,
    cookie_trifle: 1.14,
    cookie_trifle_topped: 1.14,
};

const COMPACT_SERVING_WIDTH = {
    tacos: 82,
    steak: 78,
    tom_yum: 64,
    risotto_serve: 88,
    noodles_serve: 88,
    mussels_serve: 88,
    popcorn_serve: 88,
    cupcakes: 74,
    pizza: 87,
    olivier: 90,
    pancakes: 86,
    soup: 76,
    salad: 80,
    porridge: 76,
    moon_porridge: 75,
    chicken_broth: 76,
    glowcap_soup: 90,
};
const COMPACT_PLATE_TARGET_PX = 108;
const MAX_PLATE_SCALE = 1.42;

const SERVING_TABLE_FIT = {
    pizza: .78, cupcakes: .76, pancakes: .83, olivier: .88, caesar: .92, popcorn_serve: .88, tom_yum: .9,
};
const OVEN_PLATE_OFFSET = { x: 20, y: -11 };
const PIZZA_PLATE_OFFSET = { x: 20, y: -46 };
const PANCAKE_PLATE_OFFSET = { x: 25, y: -21 };
const TIRAMISU_PLATE_OFFSET = { x: 14, y: -25 };
const OKROSHKA_PLATE_OFFSET = { x: 20, y: -20 };
const TALL_PORTION_PLATE_OFFSET = { x: 14, y: -9 };
const POPCORN_PLATE_OFFSET = { x: 37, y: 23 };
const PIROZHKI_PLATE_OFFSET = { x: 0, y: -11 };
const CENTERED_PLATE_OFFSET = { x: 0, y: 0 };
const servingFamily = layout => layout.replace(/^cupcakes_\d+$/, 'cupcakes').replace(/^pancakes_topped_\d+$/, 'pancakes');

// Место под полную посуду на столе сборки. Альбом и итоговый кадр используют размер порции.
const TABLE_SETTING = {
    soup: [.79, 45, -35],
    glowcap_soup: [.79, 45, -35],
    porridge: [.79, 45, -37],
    moon_porridge: [.79, 45, -37],
    compote: [1, 51, -21],
    tom_yum: [.8, 42, -24],
    salad: [.8, 0, -34],
    pasta: [.83, 9, -35],
    omelette_single: [.8, 0, -31],
    fried_egg: [.82, 0, -32],
    dragon_egg: [.8, 0, -33],
    meat: [.8, 0, -34],
    meat_with_fries: [.8, 0, -34],
    steak: [.8, 0, -35],
    burger: [1, 13, -35],
    toast: [.96, 0, -32],
    wok: [.8, 0, -34],
    caesar: [.87, 0, -32],
    olivier: [.87, 0, -32],
    pilaf: [.84, 39, -36],
    meatballs_mash: [.8, 0, -33],
    home_bread: [1, 0, -34],
    sprat_serve: [.94, 0, -13],
    tacos: [.92, 0, -23],
    chebureki: [.94, 0, -22],
    vareniki: [.93, 0, -22],
    doughnuts: [.94, 0, -26],
    carbonara: [.93, 10, -20],
    herring_coat: [.94, 14, -18],
    mimosa: [.94, 14, -18],
    medovik: [.9, 15, -21],
    mussels_serve: [1, 13, -21],
    sandwich: [.94, 8, -20],
    waffles: [.83, 0, -18],
    shawarma: [.93, 0, -20],
    thirteen_noodles_serve: [.78, 0, -30],
    popcorn_serve: [.81, 43, -9],
};

// Здесь посуда во время подачи стоит на своём месте, а настройка стола применяется только к готовому блюду.
const PLATED_IN_PLACE = new Set(['thirteen_noodles_serve']);

function plateTransform(layout) {
    return PLATED_IN_PLACE.has(layout) ? { ...servingPlateOffset(layout), scale: 1 } : tableSetting(layout);
}

/** Точка сетки тарелки, в которой работает глагол, → точка сцены. */
export function tableScenePoint(layout, point) {
    const { x, y, scale } = plateTransform(layout);
    const offset = servingPlateOffset(layout);
    return { x: PLATE.x + x + (point.x - PLATE.x - offset.x) * scale,
        y: PLATE.y + y + (point.y - PLATE.y - offset.y) * scale };
}

/** Точка сцены под пальцем → сетка тарелки: обратное к tableScenePoint. */
export function tableInputPoint(layout, point) {
    const { x, y, scale } = plateTransform(layout);
    const offset = servingPlateOffset(layout);
    return { x: PLATE.x + offset.x + (point.x - PLATE.x - x) / scale,
        y: PLATE.y + offset.y + (point.y - PLATE.y - y) / scale };
}

export function tableSetting(layout) {
    const family = servingFamily(layout)
        .replace(/^(moon_porridge|porridge)_(topped|both)$/, '$1')
        .replace(/^sprat_serve_\w+$/, 'sprat_serve')
        .replace(/^(doughnuts|carbonara)_\d+$/, '$1');
    if (!TABLE_SETTING[family]) return { ...servingPlateOffset(layout), scale: 1 };
    const [scale, x, y] = TABLE_SETTING[family];
    return { scale, x, y };
}

export function servingPlateOffset(layout = '') {
    const family = servingFamily(layout);
    if (family === 'pizza') return PIZZA_PLATE_OFFSET;
    if (family === 'cupcakes') return OVEN_PLATE_OFFSET;
    if (family.startsWith('thirteen_okroshka_')) return OKROSHKA_PLATE_OFFSET;
    if (family === 'pancakes') return PANCAKE_PLATE_OFFSET;
    if (family === 'tiramisu') return TIRAMISU_PLATE_OFFSET;
    if (['caesar', 'olivier'].includes(family)) return TALL_PORTION_PLATE_OFFSET;
    if (family === 'popcorn_serve') return POPCORN_PLATE_OFFSET;
    if (family === 'pirozhki') return PIROZHKI_PLATE_OFFSET;
    return CENTERED_PLATE_OFFSET;
}

export function servingTableFit(layout) {
    return SERVING_TABLE_FIT[servingFamily(layout)] ?? 1;
}

export function servingScale(layout = '') {
    if (SMALL_SERVING_SCALE[layout]) return SMALL_SERVING_SCALE[layout];
    const width = COMPACT_SERVING_WIDTH[servingFamily(layout)];
    const plateScale = width ? Math.min(MAX_PLATE_SCALE, COMPACT_PLATE_TARGET_PX / width) : 1;
    return plateScale * servingTableFit(layout);
}
