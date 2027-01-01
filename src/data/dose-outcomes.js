import { THIRTEEN_BASE_COMMENTS } from './party-thirteen-outcomes.js?v=0.13.1';
import { CUPCAKE_OUTCOMES, DOUGHNUT_OUTCOMES, DISH_OUTCOMES, PANCAKE_OUTCOMES, TRIFLE_OUTCOMES } from './dish-outcomes.js?v=0.13.1';

const labels = { low: 'Мало', exact: 'Точно до метки', high: 'Многовато', overflow: 'Перелил' };
const MILKSHAKE = {
    labels,
    titles: { low: ['Половина удовольствия'], exact: ['Клубника в облаках'], high: ['До самого края'], overflow: ['Розовый прилив'] },
    comments: {
        low: ['В стакане осталось место ещё для пары шариков пломбира.'],
        exact: ['Между пенкой и краем стакана осталось как раз место для сливок.'],
        high: ['Сливкам придётся держаться за соломинку.'],
        overflow: ['У стакана появилась розовая лужица. Соломинка до неё не дотянется.'],
    },
};

const COFFEE = {
    labels: { low: 'Печенье едва намокло', exact: 'Кофе впитался', high: 'Печенье слишком влажное', overflow: 'Печенье размокло' },
    titles: { low: ['Кофе не дошёл до середины'], exact: ['Савоярди пропитались'], high: ['Лишние капли кофе'],
        overflow: ['Печенье размокло'] },
    comments: {
        low: ['Кофе смочил поверхность печенья, внутри оно осталось сухим.'],
        exact: ['Савоярди впитали кофе и сохранили форму.'],
        high: ['Печенье стало слишком мягким, на дне осталось немного кофе.'],
        overflow: ['Савоярди почти расползлись от кофе.'],
    },
};

const spills = { water: 'Водопад', syrup: 'Сиропный потоп', punch: 'Пунш ушёл через край', milk: 'Молочное озеро', semolina: 'Манный бархан', batter: 'Половник без дна', sugar: 'Сахарный сугроб' };
const overflowComments = {
    water: 'Кружки лимона устроили заплыв.',
    syrup: 'Стакан поставил на стол липкую печать.',
    punch: 'Даже колечко дыма пролилось через край.',
    milk: 'Кастрюля обзавелась собственным озером. У ручки можно открывать пляж.',
    semolina: 'Манка насыпала бархан. Ложке понадобится карта пустыни.',
    batter: 'Тесто заполнило сковороду так основательно, что у блина появился второй этаж.',
    sugar: 'Сахар лёг сугробом. Нужно ждать весны или брать ложку.',
};

export function dosePresentation(step) {
    if (step?.verb !== 'dose') return;
    const source = step.params.source ?? 'milk';
    if (['kvass', 'kefir', 'mineral_water'].includes(source)) {
        const { golden, overdone } = THIRTEEN_BASE_COMMENTS.okroshka;
        return { labels, comments: {
            golden, overdone, exact: golden, overflow: overdone,
            low: ['Заливка едва покрыла дно.'], high: ['Нарезка ушла под заливку.'],
        } };
    }
    if (source === 'chocolate') return { ...TRIFLE_OUTCOMES, labels: { ...labels, ...TRIFLE_OUTCOMES.labels } };
    if (source === 'latte_milk') return {
        labels: { low: 'Мало молока', exact: 'Молоко до метки', high: 'Много молока', overflow: 'Молоко перелилось',
            weak_coffee: 'Кофе не заварился', bitter_coffee: 'Кофе горчит', cold_milk: 'Молоко холодное',
            scalded_milk: 'Молоко перегрелось', coarse_foam: 'Неровная пена' },
        titles: { low: ['Крепкий латте'], exact: ['Рисунок на пене'], high: ['Молочный вкус'], overflow: ['Через край'],
            weak_coffee: ['Кофе на полпути'], bitter_coffee: ['Горький глоток'], cold_milk: ['Латте остыл'],
            scalded_milk: ['Питчер у огня'], coarse_foam: ['Пена с пузырями'] },
        comments: {
            low: ['Кофе почти не посветлел.', 'Можно добавить ещё молока.'],
            exact: ['У кофе мягкий молочный вкус.', 'На поверхности ровный слой пены.'],
            high: ['Молоко перебивает вкус кофе.'],
            overflow: ['Молоко перетекло через край чашки.'],
            weak_coffee: ['Кофе сняли слишком рано.'],
            bitter_coffee: ['Долгий нагрев дал лишнюю горечь.'],
            cold_milk: ['Молоко осталось холодным.'],
            scalded_milk: ['Молоко слишком долго грелось.'],
            coarse_foam: ['Пена легла крупными пузырями.'],
        },
    };
    if (source === 'waffle_batter') return {
        labels: { ...labels, overflow: 'Тесто вытекло' },
        titles: { low: ['Вафли с дырками'], exact: ['Ячейка к ячейке'], high: ['Щедрая порция'], overflow: ['Через край'] },
        comments: {
            low: ['По краям остались пустые ячейки.'], exact: ['Тесто покрыло обе половинки формы.'],
            high: ['Тесто поднялось до самого края.'], overflow: ['Тесто потекло по стенке вафельницы.'],
        },
    };
    if (source === 'milkshake') return MILKSHAKE;
    if (source === 'coffee') return COFFEE;
    if (source === 'soy_sauce') return {
        ...DISH_OUTCOMES.pan.wok,
        labels: { ...DISH_OUTCOMES.pan.wok.labels, low: 'Мало соуса', exact: 'Соуса в меру', high: 'Много соуса', overflow: 'Пересолено' },
    };
    if (source === 'ramen_broth') return {
        labels: { low: 'Мало бульона', exact: 'Бульона в меру', high: 'До краёв', overflow: 'Бульон через край' },
        titles: { low: ['Лапша на мели'], exact: ['Рамен с тясю'], high: ['Осторожнее с миской'], overflow: ['Бульон на столе'] },
        comments: {
            low: ['Бульон едва виден под лапшой.'],
            exact: ['У лапши осталось место для пары ломтиков свинины и яйца.'],
            high: ['Ещё капля, и придётся нести миску на цыпочках.'],
            overflow: ['Стол тоже попробовал бульон.'],
        },
    };
    if (source === 'sushi_rice') return {
        labels,
        titles: { low: ['Неполная миска'], exact: ['Ровно по метке'], high: ['Щедрая горка'], overflow: ['Миска с верхом'] },
        comments: { low: ['Риса не хватило до метки.'], exact: ['Зёрна легли ровно по метке.'],
            high: ['Над меткой осталась лишняя горстка.'], overflow: ['С лишней горкой рис при варке слипнется.'] },
    };
    if (source === 'buttercream') return { ...CUPCAKE_OUTCOMES, labels: { ...labels, ...CUPCAKE_OUTCOMES.labels } };
    if (source === 'donut_glaze') return { ...DOUGHNUT_OUTCOMES, labels: { ...labels, ...DOUGHNUT_OUTCOMES.labels } };
    if (source === 'maple') return { ...PANCAKE_OUTCOMES, labels: { ...labels, ...PANCAKE_OUTCOMES.labels } };
    const punch = source === 'punch' ? DISH_OUTCOMES.pot.dragon_punch : null;
    return {
        labels: { ...punch?.labels, ...labels },
        titles: { ...punch?.titles, low: ['Чуть-чуть'], exact: ['Ровно по метке'], high: ['Щедрая рука'], overflow: [spills[source] ?? 'Щедрая порция'] },
        comments: {
            ...punch?.comments,
            low: [source === 'batter' ? 'Тесто легло островками. Первый блин будет дырявым.' : 'До отметки ещё видно просвет.'],
            exact: ['Последняя капля легла точно к метке.'],
            high: [source === 'batter' ? 'Тесто легло толстым слоем.' : 'Последние капли перевалили за отметку.'],
            overflow: [overflowComments[source] ?? 'Лишняя порция добралась до края.'],
        },
    };
}
