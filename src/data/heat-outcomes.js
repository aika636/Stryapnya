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
    oven: { ...OVEN_OUTCOMES, cupcakes: CUPCAKE_OUTCOMES },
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
    return ['taco_shells', 'steak_vegetables'].includes(stationProduct)
        ? stationProduct : step?.output?.split('.')[0];
}

export function heatPresentation(step) {
    return HEAT_OUTCOMES[step?.params?.vessel]?.[heatProduct(step)];
}
