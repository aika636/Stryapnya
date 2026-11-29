import { RECIPES } from './recipes.js?v=0.6.0';

const forms = (stem, endings) => endings.map(ending => stem + ending);
const followedBy = (heads, tails) => heads.flatMap(head => tails.map(tail => `${head} ${tail}`));
const omelette = forms('омлет', ['', 'а', 'у', 'ом', 'е']);
const potato = [...forms('картошк', ['а', 'у', 'и', 'е', 'ой', 'ою']), ...forms('картофел', ['ь', 'я', 'ю', 'ем', 'е'])];
const meat = forms('мяс', ['о', 'а', 'у', 'ом', 'е']);
const soup = forms('суп', ['', 'а', 'у', 'ом', 'е']);

export const CATALOG = [
    {
        id: 'fries', recipeId: 'fries', name: RECIPES.fries.name, family: 'fryer',
        accusative: 'картошку фри',
        synonyms: followedBy(potato, ['фри']),
        withCooking: ['фри'],
    },
    {
        id: 'meat_with_fries', recipeId: 'meat_with_fries', name: RECIPES.meat_with_fries.name, family: 'meat',
        synonyms: followedBy([
            ...meat,
            ...followedBy(forms('кусочк', ['и', 'ов', 'ам', 'ами', 'ах']), ['мяса']),
            ...followedBy(meat, ['кусочками']),
            'жареное мясо кусочками', 'жареное мясо', 'жареного мяса', 'жареным мясом',
        ], ['с фри', 'с картошкой фри', 'с картофелем фри', 'с картошкой', 'с картофелем']),
        needsClarify: meat,
    },
    {
        id: 'omelette', recipeId: 'omelette', name: RECIPES.omelette.name, family: 'omelette',
        synonyms: followedBy(omelette, ['с помидором', 'с помидорами', 'с томатом', 'с томатами']),
    },
    {
        id: 'omelette_plain', recipeId: 'omelette_plain', name: RECIPES.omelette_plain.name, family: 'omelette',
        synonyms: omelette,
        clarifyBefore: ['с', 'со', 'без'],
    },
    {
        id: 'veg_soup', recipeId: 'veg_soup', name: RECIPES.veg_soup.name, family: 'soup',
        synonyms: [
            'овощной суп', 'овощного супа', 'овощному супу', 'овощным супом', 'овощном супе',
            ...followedBy(soup, ['из овощей']),
        ],
        needsClarify: soup,
    },
];

const cookingEndings = ['ить', 'ю', 'ишь', 'ит', 'им', 'ите', 'ят', 'ил', 'ила', 'ило', 'или', 'ь', 'ьте'];
export const COOKING_WORDS = [
    ...['жар', 'пожар', 'поджар', 'обжар', 'вар', 'свар'].flatMap(stem => forms(stem, cookingEndings)),
    ...['готов', 'приготов'].flatMap(stem => forms(stem, [
        'ить', 'лю', 'ишь', 'ит', 'им', 'ите', 'ят', 'ил', 'ила', 'ило', 'или', 'ь', 'ьте',
    ])),
    ...['реж', 'нареж'].flatMap(stem => forms(stem, ['у', 'ешь', 'ет', 'ем', 'ете', 'ут', 'ь', 'ьте'])),
    ...['нарез', 'взбив', 'смешив'].flatMap(stem => forms(stem, ['ать', 'аю', 'аешь', 'ает', 'аем', 'аете', 'ают', 'ал', 'ала', 'ало', 'али'])),
    'резать', 'резал', 'резала', 'резали', 'взбить', 'взобью', 'взобьет', 'взобьют', 'взбил', 'взбила', 'взбили',
    'смешать', 'смешаю', 'смешает', 'смешал', 'смешала', 'испечь', 'испеку', 'испечет', 'испек', 'испекла', 'испекли',
];

export const NEGATION_WORDS = ['не', 'нет', 'ни', 'нельзя', 'никогда', 'вряд'];
export const PAST_WORDS = [
    'вчера', 'позавчера', 'вчерашний', 'вчерашняя', 'вчерашнего', 'вчерашним', 'вчерашнем',
    'тогда', 'когда-то', 'давно', 'раньше', 'прежде', 'некогда', 'назад', 'прошлый', 'прошлую', 'прошлой',
    ...forms('вспомина', ['л', 'ла', 'ли']),
    'вспомнил', 'вспомнила', 'вспомнили', 'вспоминает', 'вспоминаю',
];
