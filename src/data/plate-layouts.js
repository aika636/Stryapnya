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
        frame: plate, label, hint, zones: [MAIN, { ...MAIN, id: 'topping', y: MAIN.y - 7 }],
        homes: [{ x: 54, y: HOME.y }, { x: 126, y: HOME.y }],
        tools: [null, null],
    };
}

function breakfastToppings(main, toppingHint, both = false) {
    const zones = [MAIN, { ...MAIN, id: 'topping' }];
    const homes = [...LAYER_HOMES];
    const labels = [main.label, 'Положить добавку'];
    const hints = [main.hint, toppingHint];
    const tools = [main.tools[0], null];
    if (both) {
        zones.push({ ...MAIN, id: 'jam' });
        homes.splice(0, homes.length, { x: 45, y: HOME.y }, HOME, { x: 135, y: HOME.y });
        labels.push('Положить варенье');
        hints.push('Положи варенье на тарелку');
        tools.push(null);
    }
    return { ...main, ordered: true, zones, homes, tools, labels, hints };
}

const porridge = single('serve.bowl.plated', 'ladle', 'Налить кашу', 'Перенеси кашу в глубокую тарелку');
const blini = single(plate, null, 'Выложить блины', 'Перенеси стопку на тарелку');

export const PLATE_LAYOUTS = {
    porridge,
    blini,
    porridge_topped: breakfastToppings(porridge, 'Перенеси добавку к каше'),
    blini_topped: breakfastToppings(blini, 'Перенеси добавку к блинам'),
    porridge_both: breakfastToppings(porridge, 'Положи масло на кашу', true),
    blini_both: breakfastToppings(blini, 'Положи сметану на блины', true),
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
