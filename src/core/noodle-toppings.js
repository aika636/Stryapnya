export const NOODLE_NAME = 'Домашнее хрючево';

export const NOODLE_TOPPINGS = [
    { id: 'egg', with: 'яйцом', aliases: ['яйцо', 'яйцами'] },
    { id: 'sausage_round', with: 'сосисками кружками',
        aliases: ['сосисками', 'сосиской', 'сосиски', 'сосисками кружочками'] },
    { id: 'sausage_bias', with: 'сосисками наискосок',
        aliases: ['сосисками наискось', 'сосисками по диагонали'] },
    { id: 'mushrooms', with: 'грибами', aliases: ['грибы', 'грибочками', 'шампиньонами'] },
    { id: 'chicken', with: 'курицей', aliases: ['курица', 'курочкой'] },
    { id: 'sesame', with: 'кунжутом', aliases: ['кунжут'] },
    { id: 'onion', with: 'зелёным луком', aliases: ['луком', 'зелёный лук', 'луком зелёным'] },
    { id: 'corn', with: 'кукурузой', aliases: ['кукуруза'] },
    { id: 'bok_choy', with: 'бок-чоем', aliases: ['бок-чой', 'пак-чоем', 'пак-чой', 'бок чой'] },
];

export const NOODLE_LIMIT = NOODLE_TOPPINGS.length;

export function validNoodleToppings(items) {
    return Array.isArray(items) && items.length <= NOODLE_LIMIT && new Set(items).size === items.length &&
        [...items].every(id => NOODLE_TOPPINGS.some(item => item.id === id));
}

// В прежних карточках и заказах добавки были вариантами рецепта.
export function legacyNoodleToppings(variant) {
    if (variant === 'vegetables') return ['onion', 'corn', 'bok_choy'];
    const oldVariants = ['egg', 'sausage_round', 'sausage_bias', 'mushrooms', 'chicken', 'sesame'];
    return oldVariants.includes(variant) ? [variant] : [];
}

const list = new Intl.ListFormat('ru');

export function noodleName(toppings = []) {
    if (!toppings.length) return NOODLE_NAME;
    const bothCuts = toppings.includes('sausage_round') && toppings.includes('sausage_bias');
    const sausage = toppings.find(id => id === 'sausage_round' || id === 'sausage_bias');
    const additions = toppings
        .filter(id => !bothCuts || id === sausage || (id !== 'sausage_round' && id !== 'sausage_bias'))
        .map(id => bothCuts && id === sausage ? 'сосисками кружками и наискосок' :
            NOODLE_TOPPINGS.find(item => item.id === id).with);
    return NOODLE_NAME + ' с ' + list.format(additions);
}

export function servedName(recipe, dish) {
    if (recipe.id !== 'spicy_cream_noodles') return recipe.name;
    const plate = dish.assemblies?.find(item => item.result?.layout === 'thirteen_noodles_serve');
    return plate ? noodleName(plate.result.toppings) : recipe.name;
}
