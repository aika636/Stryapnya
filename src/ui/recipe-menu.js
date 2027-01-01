import { albumVariant } from '../core/album.js?v=0.13.2';
import { FAMILIES } from '../data/catalog.js?v=0.13.2';
import { MENU_CATEGORIES } from '../data/menu-categories.js?v=0.13.2';
import { selectionFor } from '../data/catalog-selection.js?v=0.13.2';
import { TEMPLATES } from '../data/templates.js?v=0.13.2';
import { button, el } from './dom.js?v=0.13.2';
import { menuIcon } from './menu-icon.js?v=0.13.2';
import { portionName } from './portions.js?v=0.13.2';

function normalize(text) {
    return text.toLowerCase().replaceAll('ё', 'е').trim();
}

// Краткие названия начинок для строки вариантов и поиска.
const SHORT_NAMES = {
    condensed_milk: 'сгущёнка', cherry_tomato: 'черри', sesame_chili: 'кунжут и чили',
    ham_cheese: 'ветчина и сыр', cheesecake_berry: 'ягодный соус',
};

function plural(count, one, few, many) {
    const tail = count % 100;
    if (tail > 10 && tail < 15) return many;
    if (count % 10 === 1) return one;
    return count % 10 > 1 && count % 10 < 5 ? few : many;
}

function variantsOf(family) {
    return family.variants.map(({ recipeId, label, ...options }) => {
        const selection = selectionFor(recipeId, options);
        const { recipe, id } = albumVariant(selection.recipeId, selection);
        return { selection, label, recipe, id };
    });
}

// Общий шаблон значит, что начинку меняют на экране блюда.
function cardGroups(variants) {
    const groups = new Map();
    for (const variant of variants) {
        const { templateId } = variant.selection;
        const key = TEMPLATES[templateId] ? templateId : variant.id;
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(variant);
    }
    return [...groups.values()];
}

// Основа — то, что есть во всех вариантах, из которых ничего не убрано.
function baseIngredients(variants) {
    const full = variants.filter(variant => !variant.selection.remove.length);
    return full[0].recipe.ingredients.filter(id => full.every(variant => variant.recipe.ingredients.includes(id)));
}

function variantName({ recipe }, base) {
    const own = recipe.ingredients.find(id => !base.includes(id));
    return own && (SHORT_NAMES[own] ?? portionName(own).toLowerCase());
}

function variantsLine(variants, base) {
    const names = variants.map(variant => variantName(variant, base)).filter(Boolean);
    const word = plural(variants.length, 'вариант', 'варианта', 'вариантов');
    const more = names.length > 3 ? '…' : '';
    return `${variants.length} ${word}: ${names.slice(0, 3).join(', ')}${more}`;
}

function additionsLine({ selection, recipe }) {
    const additions = TEMPLATES[selection.templateId]?.additions.filter(item =>
        !item.included && !recipe.ingredients.includes(item.product) && item.withLabel) ?? [];
    if (!additions.length) return;
    const names = additions.slice(0, 3).map(item => item.withLabel);
    const more = additions.length > names.length ? '…' : '';
    const preposition = /^[сзшж][^аеёиоуыэюя]/.test(names[0]) ? 'со' : 'с';
    return `Можно ${preposition} ${names.join(', ')}${more}`;
}

function recipeCard(variants, family, search, pick) {
    const [first] = variants;
    const single = variants.length === 1;
    const base = baseIngredients(variants);
    const title = single ? first.recipe.name : family.name;
    let target = first;
    const card = button('str-recipe', '', () => {
        search.card = first.id;
        pick(target.selection);
    });
    const picture = el('span', 'str-menu-picture');
    picture.setAttribute('aria-hidden', 'true');
    const details = el('span', 'str-recipe-details');
    details.append(el('span', 'str-recipe-name', title));
    const { label } = first;
    if (single && family.variants.length > 1 && label && !normalize(title).includes(normalize(label))) {
        details.append(el('span', 'str-menu-variant', label));
    }
    details.append(el('span', 'str-cap', (single ? first.recipe.ingredients : base).map(portionName).join(' · ')));
    // Число вариантов называем, когда они заменяют друг друга в основе; иначе — что можно добавить.
    const { forms, choices } = TEMPLATES[first.selection.templateId] ?? {};
    const options = !single && (forms || choices) ? variantsLine(variants, base) : additionsLine(first);
    if (options) details.append(el('span', 'str-menu-options', options));
    const arrow = el('span', 'str-menu-arrow');
    arrow.setAttribute('aria-hidden', 'true');
    card.append(picture, details, arrow);
    const terms = variants.map(variant => normalize([
        family.name, variant.recipe.name, variant.label, ...variant.recipe.ingredients.map(portionName),
        single ? '' : variantName(variant, base),
    ].join(' ')));
    // Карточка открывает первый вариант, а при поиске — первый подходящий под запрос.
    function match(words) {
        const found = terms.findIndex(text => words.every(word => text.includes(word)));
        target = variants[Math.max(found, 0)];
        const { selection } = target;
        card.dataset.strRecipe = target.recipe.id;
        for (const [name, values] of [['strAdd', selection.add], ['strRemove', selection.remove]]) {
            if (values.length) card.dataset[name] = values.join(',');
            else delete card.dataset[name];
        }
        return found >= 0;
    }
    match([]);
    return { card, picture, id: first.id, match };
}

function recipeGroup(family, search, pick) {
    const group = el('section', 'str-recipe-family');
    const cards = cardGroups(variantsOf(family)).map(variants => recipeCard(variants, family, search, pick));
    for (const { card } of cards) group.append(card);
    return { group, cards };
}

function categoryButton(id, name, select) {
    const control = button('str-menu-category', '', () => select(id));
    control.dataset.category = id;
    const picture = el('span', 'str-category-icon');
    picture.setAttribute('aria-hidden', 'true');
    control.append(picture, el('span', 'str-category-name', name));
    return { control, picture };
}

function addCategories(strip, choices, search, pick, select) {
    const families = new Map(FAMILIES.map(family => [family.id, family]));
    return MENU_CATEGORIES.map(({ id, name, families: members }) => {
        const { control, picture } = categoryButton(id, name, select);
        strip.append(control);
        const heading = el('h3', 'str-category-heading', name);
        choices.append(heading);
        const groups = members.map(member => {
            const family = recipeGroup(families.get(member), search, pick);
            choices.append(family.group);
            return family;
        });
        // Значок раздела совпадает с первой подачей в нём.
        const icon = { picture, id: groups[0].cards[0].id };
        return { id, control, heading, groups, icon };
    });
}

function filterCategory(category, selected, words) {
    const active = selected === category.id;
    category.control.setAttribute('aria-pressed', String(active));
    let found = 0;
    for (const { group, cards } of category.groups) {
        group.hidden = true;
        for (const { card, match } of cards) {
            card.hidden = !match(words) || (!active && selected !== 'all');
            if (card.hidden) continue;
            group.hidden = false;
            found++;
        }
    }
    category.heading.hidden = selected !== 'all' || !found;
    return found;
}

// Место в меню, чтобы вернуться туда же; вызывается до замены содержимого списка.
export function rememberMenu(choices, search) {
    const strip = choices.querySelector('.str-menu-categories');
    if (!strip) return;
    search.scroll = choices.scrollTop;
    search.rail = strip.scrollLeft;
}

export function restoreMenu(choices, search) {
    choices.scrollTop = search.scroll ?? 0;
    const strip = choices.querySelector('.str-menu-categories');
    if (strip) strip.scrollLeft = search.rail ?? 0;
}

export function renderRecipeMenu(choices, { pick, search }) {
    const bar = el('div', 'str-menu-search');
    const input = el('input', 'str-menu-query');
    input.type = 'search';
    input.placeholder = 'Блюдо или ингредиент';
    input.setAttribute('aria-label', input.placeholder);
    input.value = search.query;
    const count = el('output', 'str-menu-count');
    const rail = el('div', 'str-scroll-edge');
    const strip = el('div', 'str-menu-categories');
    strip.setAttribute('role', 'group');
    strip.setAttribute('aria-label', 'Категории блюд');
    const all = categoryButton('all', 'Все блюда', select);
    strip.append(all.control);
    rail.append(strip);
    bar.append(input, rail, count);
    choices.append(bar);
    const categories = addCategories(strip, choices, search, pick, select);

    function filter() {
        search.query = input.value;
        const words = normalize(search.query).split(/\s+/);
        all.control.setAttribute('aria-pressed', String(search.category === 'all'));
        let found = 0;
        for (const category of categories) found += filterCategory(category, search.category, words);
        count.textContent = found ? 'Блюд · ' + found : 'Ничего не найдено';
    }

    // Наверх список уходит только после смены запроса или категории.
    function restart() {
        search.card = null;
        filter();
        choices.scrollTop = 0;
    }

    function select(id) {
        search.category = id;
        restart();
        const active = id === 'all' ? all : categories.find(category => category.id === id);
        active.control.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    }

    input.addEventListener('input', restart);
    filter();
    const cards = categories.flatMap(category => category.groups.flatMap(group => group.cards));
    return [...cards, ...categories.map(category => category.icon)];
}

export function drawMenuIcons(atlas, cards) {
    for (const { picture, id } of cards) {
        const frame = menuFrame(atlas, id);
        if (frame) picture.replaceChildren(menuIcon(atlas, frame));
    }
}

export function menuFrame(atlas, id) {
    return [`depth.album.${id}`, `album.${id}`].find(frame => atlas.has(frame));
}
