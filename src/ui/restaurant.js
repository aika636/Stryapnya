import { MAX_ORDER_PORTIONS, MAX_RECIPIENT_CHARS, WAITING_ORDER_LIMIT, recipientName } from '../core/orders.js?v=0.9.0';
import { resolveOrderSelection } from '../core/recognize.js?v=0.9.0';
import { CATALOG, FAMILIES } from '../data/catalog.js?v=0.9.0';
import { recipeForSelection, selectionFor } from '../data/catalog-selection.js?v=0.9.0';
import { TEMPLATES } from '../data/templates.js?v=0.9.0';
import { button, el } from './dom.js?v=0.9.0';
import { portionName } from './portions.js?v=0.9.0';

export const ORDER_MESSAGES = {
    changed: 'Заказы другого чата',
    unavailable: 'Не удалось открыть заказы этого чата',
    full: `Уже ждут ${WAITING_ORDER_LIMIT} заказов. Начните или отмените один из них.`,
    missing: 'Этот заказ уже недоступен',
    invalid: 'Укажите получателя, блюдо и число порций',
    save: 'Не удалось сохранить заказ. Попробуйте ещё раз.',
    busy: 'Предыдущий заказ ещё сохраняется. Попробуйте ещё раз.',
};

const STATUS = { waiting: 'Ожидает', active: 'Готовится', done: 'Подан' };
const CATALOG_RECIPES = [...new Set(FAMILIES.flatMap(family => family.variants.map(variant => variant.recipeId)))];

function selectField(title, values, selected, change) {
    const label = el('label', 'str-order-field', title);
    const select = el('select');
    select.setAttribute('aria-label', title);
    for (const [value, text] of values) {
        const option = el('option', null, text);
        option.value = value;
        select.append(option);
    }
    select.value = selected;
    select.addEventListener('change', () => change(select.value));
    label.append(select);
    return { label, select };
}

function toggleButton(text, checked, change) {
    const control = button('str-btn str-btn-alt str-composition-chip', text, () => {
        const enabled = control.getAttribute('aria-pressed') !== 'true';
        control.setAttribute('aria-pressed', String(enabled));
        change(enabled);
    });
    control.setAttribute('aria-pressed', String(checked));
    return control;
}

export function portionCount(portions) {
    return `${portions} ${portions === 1 ? 'порция' : 'порции'}`;
}

export function renderOrderDraft(container, { names, matches, sourceMessageKey }, accept) {
    const match = matches[0];
    let selection = match?.recipeId ? selectionFor(match.recipeId, match.variant) : null;
    let portions = 1;
    let recipient = '';
    let notes = (match?.adjustments ?? []).map(text => ({ kind: 'unsupported', text }));
    const panel = el('div', 'str-confirm str-order-draft');
    const nameInput = el('input');
    nameInput.type = 'text';
    nameInput.maxLength = MAX_RECIPIENT_CHARS;
    const manualName = el('label', 'str-order-field', 'Имя получателя');
    manualName.append(nameInput);
    manualName.hidden = true;
    const recipientField = selectField('Получатель',
        [['', 'Выбрать получателя'], ...names.map((name, index) => [String(index), name]), ['manual', 'Ввести имя…']],
        '', value => {
            manualName.hidden = value !== 'manual';
            recipient = value === 'manual' ? nameInput.value : names[Number.parseInt(value, 10)] ?? '';
            updateAccept();
            if (value === 'manual') nameInput.focus();
        });
    nameInput.addEventListener('input', () => {
        recipient = nameInput.value;
        updateAccept();
    });
    const dishName = el('p', 'str-order-dish');
    const ingredients = el('p', 'str-order-ingredients');
    const features = el('div', 'str-order-features');
    features.hidden = Boolean(selection);
    const notesView = el('div', 'str-order-notes');
    const composition = el('div', 'str-order-controls');
    const preferences = el('div', 'str-order-controls');
    const dishField = selectField('Блюдо', [['', 'Выбрать блюдо'], ...CATALOG_RECIPES.map(recipeId =>
        [recipeId, recipeForSelection(selectionFor(recipeId)).name])], selection?.recipeId ?? '', value => {
        const updated = value ? resolveOrderSelection(value, match?.wishes ?? []) : null;
        selection = updated?.selection ?? null;
        notes = notes.filter(note => note.kind === 'disliked');
        for (const text of updated?.adjustments ?? []) notes.push({ kind: 'unsupported', text });
        renderDish();
    });
    const portionsField = selectField('Порции', Array.from({ length: MAX_ORDER_PORTIONS },
        (_, index) => [String(index + 1), portionCount(index + 1)]), '1', value => {
        portions = Number(value);
        updateDishLabel();
    });
    features.append(dishField.label, portionsField.label, composition, preferences);
    const edit = button('str-btn str-btn-alt', 'Исправить', () => {
        features.hidden = !features.hidden;
        edit.setAttribute('aria-expanded', String(!features.hidden));
        if (!features.hidden) dishField.select.focus();
    });
    edit.setAttribute('aria-expanded', String(!features.hidden));
    const feedback = el('p', 'str-order-feedback');
    feedback.setAttribute('role', 'status');
    feedback.hidden = true;
    const submit = button('str-btn', 'Принять', async () => {
        feedback.hidden = true;
        const catalogId = CATALOG.find(item => item.recipeId === selection.recipeId)?.id ?? selection.recipeId;
        const error = await accept({
            recipient, catalogId, variant: selection, portions, notes, sourceMessageKey,
        });
        if (error) {
            feedback.hidden = false;
            feedback.textContent = ORDER_MESSAGES[error];
        }
    });

    function updateAccept() {
        submit.disabled = !selection || !recipientName(recipient);
    }

    function updateDishLabel() {
        const recipe = selection && recipeForSelection(selection);
        dishName.textContent = recipe ? `${recipe.name} · ${portionCount(portions)}` : 'Выберите вариант из каталога';
        ingredients.textContent = recipe?.ingredients.map(portionName).join(' · ') ?? '';
        ingredients.hidden = !recipe;
        const dislikes = notes.filter(note => note.kind === 'disliked').map(note => portionName(note.ingredient));
        const unsupported = notes.filter(note => note.kind === 'unsupported').map(note => note.text);
        notesView.replaceChildren(...unsupported.map(text => el('p', null, text)));
        if (dislikes.length) notesView.append(el('p', null, `Нелюбимые продукты — ${dislikes.join(', ')}`));
        notesView.hidden = !notesView.childElementCount;
    }

    function renderPreferences() {
        preferences.replaceChildren();
        if (!selection) return;
        const recipe = recipeForSelection(selection);
        const dislikes = notes.filter(note => note.kind === 'disliked').map(note => note.ingredient);
        const optional = TEMPLATES[selection.templateId]?.additions.map(item => item.product) ?? [];
        const products = new Set([...recipe.ingredients, ...optional, ...dislikes]);
        const controls = el('div', 'str-composition-chips');
        for (const product of products) {
            controls.append(toggleButton(portionName(product), dislikes.includes(product), enabled => {
                notes = notes.filter(note => note.ingredient !== product);
                if (enabled) notes.push({ kind: 'disliked', ingredient: product });
                updateDishLabel();
            }));
        }
        preferences.append(el('p', null, 'Нелюбимые продукты'), controls);
    }

    function renderDish() {
        updateDishLabel();
        updateAccept();
        composition.replaceChildren();
        const template = TEMPLATES[selection?.templateId];
        if (template) {
            const controls = el('div', 'str-composition-chips');
            for (const item of template.additions) {
                const exclusion = template.exclusions.includes(item.product);
                if (item.included && !exclusion) continue;
                const field = exclusion ? 'remove' : 'add';
                const label = exclusion ? `Без ${item.withoutLabel}` : `С ${item.withLabel}`;
                controls.append(toggleButton(label, selection[field].includes(item.product), enabled => {
                    const values = selection[field].filter(product => product !== item.product);
                    if (enabled) values.push(item.product);
                    selection = { ...selection, [field]: values };
                    updateDishLabel();
                    renderPreferences();
                }));
            }
            if (controls.childElementCount) composition.append(el('p', null, 'Состав по заказу'), controls);
        }
        renderPreferences();
    }

    const actions = el('div', 'str-confirm-actions');
    actions.append(edit, submit);
    panel.append(el('h2', 'str-heading', 'Добавить заказ'), recipientField.label, manualName, dishName,
        ingredients, notesView, features, feedback, actions);
    renderDish();
    container.replaceChildren(panel);
    return recipientField.select;
}

export function renderOrderStrip(container, orders, pick) {
    container.replaceChildren();
    for (const order of orders) {
        if (order.status === 'done') continue;
        const recipe = recipeForSelection(order.variant);
        const familyId = CATALOG.find(item => item.id === order.catalogId)?.family;
        const shortName = FAMILIES.find(family => family.id === familyId)?.name ?? recipe.name;
        const control = button('str-order-ticket', `${order.recipient}: ${shortName.toLocaleLowerCase('ru')}`, () => pick(order));
        control.dataset.strOrder = order.status;
        control.title = `${order.recipient} · ${recipe.name} · ${STATUS[order.status]}`;
        control.setAttribute('aria-label', control.title);
        if (order.status === 'active') control.setAttribute('aria-current', 'true');
        container.append(control);
    }
}

export function ticketDetails(order) {
    const recipe = recipeForSelection(order.variant);
    const details = el('div', 'str-ticket-details');
    details.append(el('strong', null, order.recipient), el('div', null, recipe.name),
        el('div', null, `${portionCount(order.portions)} · ${STATUS[order.status]}`),
        el('div', null, recipe.ingredients.map(portionName).join(' · ')));
    for (const note of order.notes) {
        const text = note.kind === 'disliked' ? `Нелюбимый продукт — ${portionName(note.ingredient)}` : note.text;
        details.append(el('div', null, text));
    }
    if (order.result) details.append(el('p', null, order.result.summary));
    return details;
}

export function orderCheckLabel(check) {
    if (check.kind === 'unsupported') return `✗ Не удалось выполнить: ${check.text}`;
    const product = portionName(check.ingredient);
    if (check.kind === 'disliked') {
        return check.met ? `✓ Нелюбимый продукт отсутствует: ${product}` : `✗ Нелюбимый продукт в блюде: ${product}`;
    }
    if (check.present) return check.met ? `✓ В блюде: ${product}` : `✗ Не хватает: ${product}`;
    return check.met ? `✓ Исключение соблюдено: ${product}` : `✗ Добавлено вопреки просьбе: ${product}`;
}
