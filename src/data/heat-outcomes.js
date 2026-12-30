import { ELEVEN_HEAT_LABELS } from './party-eleven-outcomes.js?v=0.11.0';
import { KHINKALI_HEAT, NUGGETS_HEAT } from './oven-and-snack-outcomes.js?v=0.11.0';
import { OVEN_OUTCOMES } from './baking-outcomes.js?v=0.11.0';
import { CUPCAKE_OUTCOMES, DOUGHNUT_OUTCOMES, DISH_OUTCOMES } from './dish-outcomes.js?v=0.11.0';

/** Подписи и титулы нагрева: сначала посуда, затем продукт на выходе шага. */
export const HEAT_OUTCOMES = {
    waffle_iron: { waffles: {
        labels: { pale: 'Бледные', golden: 'Золотистые', overdone: 'Пересушены', burnt: 'Вафли пригорели', waffles_overflow: 'Тесто вытекло' },
        titles: {
            pale: ['Ещё минутку под крышкой'], golden: ['Хрустящие соты'],
            overdone: ['Хруст на всю кухню'], burnt: ['Уголь в клеточку'],
        },
    } },
    oven: {
        ...OVEN_OUTCOMES, cupcakes: CUPCAKE_OUTCOMES,
        gingerbread: {
            labels: { pale: 'Пряники не допеклись', golden: 'Румяные края', overdone: 'Края пригорели', burnt: 'Пряники сгорели' },
            titles: { pale: ['Ещё минутка в духовке'], golden: ['Румяные фигурки'], overdone: ['Тёмные лучи звезды'], burnt: ['Пряники сгорели'] },
        },
        medovik: {
            labels: { pale: 'Корж сыроват', golden: 'Корж подрумянился', overdone: 'Корж пригорел', burnt: 'Корж сгорел' },
            titles: { pale: ['Светлый корж'], golden: ['Медовый румянец'], overdone: ['Тёмный край'], burnt: ['Корж подгорел'] },
        },
    },
    fryer: { nuggets: NUGGETS_HEAT, doughnuts: DOUGHNUT_OUTCOMES, potato: {
        labels: { golden: 'Золотистая', pale: 'Бледновата', overdone: 'Пережарена', burnt: 'Уголь', monolith: 'Монолит', clumped: 'Слиплась', escaped: 'Одна сбежала' },
        titles: {
            golden: ['Золотой запас', 'Подозрительно вкусно'], clumped: ['Почти без жертв'],
            escaped: ['Одна сбежала, остальные золотые'], pale: ['Снаружи убедительно', 'Бледная тень картошки'],
            overdone: ['Ужин археолога', 'Хруст на грани'], burnt: ['Пожарная тревога одобряет'], monolith: ['Картофельный монолит'],
        },
    } },
    pan: {
        ...DISH_OUTCOMES.pan,
        toast: {
            labels: { pale: 'Бледновата', golden: 'Хрустящая', overdone: 'С подпалинами', burnt: 'Сгорела', auto_remove: 'Автоснятие' },
            titles: { pale: ['Гренка на полпути'], golden: ['Хруст на завтрак'], overdone: ['Гренка с загаром'], burnt: ['Тост для датчика дыма'] },
        },
        plain_toast: {
            labels: { pale: 'Бледноваты', golden: 'Хрустящие', overdone: 'С подпалинами', burnt: 'Сгорели', auto_remove: 'Автоснятие' },
            titles: { golden: ['Хруст на завтрак'], pale: ['Хлеб на полпути'], burnt: ['Тост для датчика дыма'] },
        },
        sandwich: {
            labels: { pale: 'Бледноват', golden: 'Румяный', overdone: 'С подпалинами', burnt: 'Сгорел', auto_remove: 'Автоснятие', tossed: 'Подпрыгнул' },
            titles: { pale: ['Сыр ещё держит форму'], golden: ['Сыр тянется'], overdone: ['Хлеб перестарался'], burnt: ['Уголь с сыром'] },
        },
        egg: {
            labels: { pale: 'Жидковат', golden: 'Пышный', overdone: 'Подгорел', burnt: 'Подошва', monolith: 'Подошва',
                auto_remove: 'Автоснятие', tossed: 'Подпрыгнул' },
            titles: { pale: ['Омлет в раздумьях'], golden: ['Облако на завтрак'], overdone: ['Завтрак с корочкой'], burnt: ['Омлет для сапожника'], monolith: ['Омлет для сапожника'] },
        },
        meat: {
            labels: { pale: 'С кровью', golden: 'Румяное', overdone: 'Пересушено', burnt: 'Шайба', monolith: 'Шайба',
                auto_remove: 'Автоснятие', tossed: 'Кусочек вернулся' },
            titles: { done: ['Мясо к столу'], pale: ['Мясо торопится к столу'], golden: ['Румяный ужин'], overdone: ['Мясо на выдержку'], burnt: ['Шайба к ужину'], monolith: ['Шайба к ужину'] },
        },
    },
    pot: {
        herring_coat: {
            labels: { pale: 'Свёкла сырая', golden: 'Овощи сварились', overdone: 'Овощи разварились', burnt: 'Вода выкипела', monolith: 'Вода выкипела' },
            titles: { pale: ['Твёрдая свёкла'], golden: ['Овощи для шубы'], overdone: ['Мягче, чем нужно'], burnt: ['Сухая кастрюля'], monolith: ['Сухая кастрюля'] },
        },
        mulled_drink: {
            labels: { pale: 'Вино недогрето', golden: 'Согрелся без кипения',
                overdone: 'Вскипел и помутнел', burnt: 'Вскипел и помутнел', monolith: 'Вскипел и помутнел' },
            titles: { pale: ['Согреться не вышло'], golden: ['Тепло в кружке'], overdone: ['Пена вместо пара'],
                burnt: ['Кружка после кипения'], monolith: ['Кружка после кипения'] },
        },
        medovik: {
            labels: { pale: 'Масло ещё кусочками', golden: 'Мёд с маслом растаяли', overdone: 'Долго грелось',
                burnt: 'Перегрелось', monolith: 'Перегрелось' },
            titles: { pale: ['Масло ещё тает'], golden: ['Мёд с маслом'], overdone: ['Лишняя минута на пару'],
                burnt: ['Мёд перегрелся'], monolith: ['Мёд перегрелся'] },
        },
        khinkali: KHINKALI_HEAT,
        ...DISH_OUTCOMES.pot,
        compote: {
            labels: { pale: 'Недоварен', golden: 'Фруктовый', overdone: 'Яблоки разварились', burnt: 'Выкипел', monolith: 'Выкипел' },
            titles: { golden: ['Яблоки в своей стихии'], pale: ['Яблоки ещё хрустят'], burnt: ['Компот ушёл паром'], monolith: ['Компот ушёл паром'] },
        },
        beet_soup: {
            labels: { pale: 'Недоварен', golden: 'Наваристый', overdone: 'Переварен', burnt: 'Выкипел', monolith: 'Выкипел' },
            titles: { golden: ['Свекольный цвет удался'], burnt: ['Суп покинул кастрюлю'], monolith: ['Суп покинул кастрюлю'] },
        },
        soup: {
        labels: { pale: 'Недоварен', golden: 'Наваристый', overdone: 'Переварен', burnt: 'Выкипел', monolith: 'Выкипел' },
        titles: { pale: ['Суп на полпути'], golden: ['Тепло в каждой ложке'], overdone: ['Овощи сдались'], burnt: ['Суп покинул кастрюлю'], monolith: ['Суп покинул кастрюлю'] },
    } },
};

export function heatProduct(step) {
    const stationProduct = step?.params?.product;
    return Object.hasOwn(ELEVEN_HEAT_LABELS, stationProduct) || ['taco_shells', 'steak_vegetables'].includes(stationProduct)
        ? stationProduct : step?.output?.split('.')[0];
}

// Исходы продуктов, у которых нет своих титулов и реплик: [pale, golden, overdone, burnt].
const PLAIN_HEAT_LABELS = {
    thirteen_noodles_boil: ['Жёсткая', 'Упругая', 'Разварена', 'Разварилась в кашу'],
    thirteen_cheesecake_bake: ['Сырой в середине', 'Пропёкся', 'Треснул сверху', 'Подгорел'],
    thirteen_okroshka_boil: ['Твёрдый картофель', 'Картофель сварен', 'Картофель разварился', 'Вода выкипела'],
    thirteen_okroshka_boil_egg: ['Яйца недоварены', 'Яйца вкрутую', 'Серый желток', 'Вода выкипела'],
    thirteen_avocado_toast_bread: ['Хлеб бледный', 'Хлеб румяный', 'Хлеб подгорел', 'Хлеб сгорел'],
    thirteen_avocado_toast_poach: ['Белок не схватился', 'Желток жидкий', 'Желток вкрутую', 'Вода выкипела'],
    fondant_chocolate: ['Шоколад ещё кусочками', 'Шоколад растоплен', 'Шоколад перегрет', 'Шоколад пригорел'],
    latte_coffee: ['Кофе слабый', 'Кофе сварен', 'Кофе горчит', 'Кофе пригорел'],
    latte_milk: ['Молоко холодное', 'Молоко тёплое', 'Молоко перегрето', 'Молоко пригорело'],
};
const PAN_EVENT_LABELS = { auto_remove: 'Автоснятие', tossed: 'Высокий бросок' };
const FRYER_EVENT_LABELS = {
    nuggets: { clumped: 'Слиплись', escaped: 'Один сбежал' },
    doughnuts: { clumped: 'Слиплись', escaped: 'Один сбежал' },
};

function namedStages([pale, golden, overdone, burnt]) {
    return { labels: { pale, golden, overdone, burnt } };
}

export function heatPresentation(step) {
    const product = heatProduct(step);
    const vessel = step?.params?.vessel;
    // У картофеля фри свой полный набор: он же запасной для вызовов без шага.
    if (vessel === 'fryer' && product === 'potato') return HEAT_OUTCOMES.fryer.potato;
    const own = ELEVEN_HEAT_LABELS[product] ?? PLAIN_HEAT_LABELS[step?.params?.product];
    const presentation = own ? namedStages(own) : HEAT_OUTCOMES[vessel]?.[product];
    if (!presentation) return;
    const { burnt } = presentation.labels;
    const events = vessel === 'pan' ? PAN_EVENT_LABELS : FRYER_EVENT_LABELS[product];
    return { ...presentation, labels: { monolith: burnt, ...(own && { auto_remove: burnt }), ...events,
        ...presentation.labels } };
}
