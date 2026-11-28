import { pickIdx } from './rng.js';

const TITLES = {
    golden: ['Золотой запас', 'Подозрительно вкусно'],
    clumped: ['Почти без жертв'],
    escaped: ['Одна сбежала, остальные золотые'],
    pale: ['Снаружи убедительно', 'Бледная тень картошки'],
    overdone: ['Ужин археолога', 'Хруст на грани'],
    burnt: ['Пожарная тревога одобряет'],
    monolith: ['Картофельный монолит'],
};

export const LABELS_RU = {
    golden: 'Золотистая', pale: 'Бледновата', overdone: 'Пережарена',
    burnt: 'Уголь', monolith: 'Монолит', clumped: 'Слиплась', escaped: 'Одна сбежала',
};

/** Титул по исходу, детерминированно по seed. */
export function titleFor(result, seed) {
    const g = result.outcome === 'golden';
    const key = g && result.missed ? 'clumped' : g && result.escaped ? 'escaped' : result.outcome;
    const list = TITLES[key] || TITLES.pale;
    return list[pickIdx(seed, list.length, 1)];
}

const GENERIC = [[2, 'Съедобно, если очень постараться'], [4, 'Вполне прилично'], [5, 'Шедевр без свидетелей']];

/** Титул блюда по самой заметной черте: провал основы, затем её метка, затем общий по звёздам. */
export function titleForDish(dish, stars, seed) {
    const bases = dish.components.filter(c => c.role === 'base');
    if (bases.some(c => c.required && !c.produced)) return 'Обед без главного';
    const known = c => c.produced && TITLES[c.result?.outcome];
    const pick = bases.find(c => c.critical && known(c)) ?? bases.find(known);
    if (pick) return titleFor(pick.result, seed);
    return GENERIC.find(([max]) => stars <= max)[1];
}
