import { albumVariant } from '../core/album.js?v=0.13.1';
import { FAMILIES } from '../data/catalog.js?v=0.13.1';
import { MENU_CATEGORIES } from '../data/menu-categories.js?v=0.13.1';
import { selectionFor } from '../data/catalog-selection.js?v=0.13.1';
import { TEMPLATES } from '../data/templates.js?v=0.13.1';
import { button, el } from './dom.js?v=0.13.1';
import { menuIcon } from './menu-icon.js?v=0.13.1';
import { portionName } from './portions.js?v=0.13.1';

function normalize(text) {
    return text.toLowerCase().replaceAll('ё', 'е').trim();
}

function recipeCard(selection, label, family, pick) {
    const { recipe, id } = albumVariant(selection.recipeId, selection);
    const card = button('str-recipe', '', () => pick(selection));
    card.dataset.strRecipe = recipe.id;
    if (selection.add.length) card.dataset.strAdd = selection.add.join(',');
    if (selection.remove.length) card.dataset.strRemove = selection.remove.join(',');
    const picture = el('span', 'str-menu-picture');
    picture.setAttribute('aria-hidden', 'true');
    const details = el('span', 'str-recipe-details');
    const ingredients = recipe.ingredients.map(portionName).join(' · ');
    const title = recipe.name;
    details.append(el('span', 'str-recipe-name', title));
    if (family.variants.length > 1 && label && (selection.remove.length || !normalize(title).includes(normalize(label)))) {
        const variant = el('span', 'str-menu-variant', label);
        if (selection.remove.length) variant.classList.add('str-menu-variant-without');
        details.append(variant);
    }
    details.append(el('span', 'str-cap', ingredients));
    const additions = TEMPLATES[selection.templateId]?.additions.filter(item =>
        !item.included && !recipe.ingredients.includes(item.product) && item.withLabel) ?? [];
    if (additions.length) {
        const names = additions.slice(0, 3).map(item => item.withLabel);
        const more = additions.length > names.length ? '…' : '';
        const preposition = /^[сзшж][^аеёиоуыэюя]/.test(names[0]) ? 'со' : 'с';
        details.append(el('span', 'str-menu-options', `Можно ${preposition} ${names.join(', ')}${more}`));
    }
    const arrow = el('span', 'str-menu-arrow');
    arrow.setAttribute('aria-hidden', 'true');
    card.append(picture, details, arrow);
    const terms = normalize([family.name, title, label, ingredients].join(' '));
    return { card, picture, id, terms };
}

function recipeGroup(family, pick) {
    const group = el('section', 'str-recipe-family');
    const cards = family.variants.map(({ recipeId, label, ...options }) =>
        recipeCard(selectionFor(recipeId, options), label, family, pick));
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

function addCategories(strip, choices, pick, select) {
    const families = new Map(FAMILIES.map(family => [family.id, family]));
    return MENU_CATEGORIES.map(({ id, name, families: members }) => {
        const { control, picture } = categoryButton(id, name, select);
        strip.append(control);
        const heading = el('h3', 'str-category-heading', name);
        choices.append(heading);
        const groups = members.map(member => {
            const family = recipeGroup(families.get(member), pick);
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
        for (const { card, terms } of cards) {
            card.hidden = (!active && selected !== 'all') || !words.every(word => terms.includes(word));
            if (card.hidden) continue;
            group.hidden = false;
            found++;
        }
    }
    category.heading.hidden = selected !== 'all' || !found;
    return found;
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
    const categories = addCategories(strip, choices, pick, select);

    function filter() {
        search.query = input.value;
        const words = normalize(search.query).split(/\s+/);
        all.control.setAttribute('aria-pressed', String(search.category === 'all'));
        let found = 0;
        for (const category of categories) found += filterCategory(category, search.category, words);
        count.textContent = found ? 'Вариантов · ' + found : 'Ничего не найдено';
        choices.scrollTop = 0;
    }

    function select(id) {
        search.category = id;
        filter();
        const active = id === 'all' ? all : categories.find(category => category.id === id);
        active.control.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    }

    input.addEventListener('input', filter);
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
