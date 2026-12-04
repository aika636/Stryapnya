const labels = { low: 'Мало', exact: 'Точно до метки', high: 'Многовато', overflow: 'Перелил' };
const spills = { milk: 'Молочное озеро', semolina: 'Манный бархан', batter: 'Половник без дна', sugar: 'Сахарный сугроб' };
const overflowComments = {
    milk: 'Кастрюля обзавелась собственным озером. У ручки можно открывать пляж.',
    semolina: 'Манка насыпала бархан. Ложке понадобится карта пустыни.',
    batter: 'Тесто заполнило сковороду так основательно, что у блина появился второй этаж.',
    sugar: 'Сахар лёг сугробом. Нужно ждать весны или брать ложку.',
};

export function dosePresentation(step) {
    if (step?.verb !== 'dose') return;
    const source = step.params.source ?? 'milk';
    return {
        labels,
        titles: { low: ['Чуть-чуть'], exact: ['Ровно по метке'], high: ['Щедрая рука'], overflow: [spills[source]] },
        comments: {
            low: [source === 'batter' ? 'Тесто легло островками. Первый блин будет дырявым.' : 'До отметки ещё видно просвет.'],
            exact: ['Последняя капля легла точно к метке.'],
            high: [source === 'batter' ? 'Тесто легло толстым слоем.' : 'Последние капли перевалили за отметку.'],
            overflow: [overflowComments[source]],
        },
    };
}
