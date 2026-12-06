import { DISH_OUTCOMES, PANCAKE_OUTCOMES, TRIFLE_OUTCOMES } from './dish-outcomes.js?v=0.11.0';

const labels = { low: 'Мало', exact: 'Точно до метки', high: 'Многовато', overflow: 'Перелил' };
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
    if (source === 'chocolate') return { ...TRIFLE_OUTCOMES, labels: { ...labels, ...TRIFLE_OUTCOMES.labels } };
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
