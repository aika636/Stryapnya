import { selectedForm } from '../data/catalog-selection.js?v=0.10.0';
import { isSafeSummary } from '../core/proposal.js?v=0.10.0';
import { button, el } from './dom.js?v=0.10.0';
import { portionName } from './portions.js?v=0.10.0';

const DRAFT_MESSAGES = {
    changed: 'Чат сменился — итог не вставлен',
    missing: 'Поле сообщения недоступно',
    invalid: 'Введите непустой итог без макросов и команды в начале строки.',
    command: 'Убери команду из начала черновика, чтобы вставить итог.',
    inserted: 'Итог в черновике',
};

export function renderSceneConfirmation(container, { recipe, fromScene, template, selection, toggle, change, cook, adjustments, focusProduct }) {
    const panel = el('div', 'str-confirm');
    const heading = recipe.name + (fromScene ? ' из этой сцены' : '');
    const name = adjustments?.length ? `${recipe.name} (${adjustments.join('. ')})` : heading;
    panel.append(el('h2', 'str-heading', name),
        el('p', 'str-composition', recipe.ingredients.map(portionName).join(' · ')));
    if (selection.remove.length) {
        panel.append(el('p', 'str-composition', `Без ${selection.remove.map(product =>
            template.additions.find(addition => addition.product === product).withoutLabel).join(' и ')}`));
    }
    const actions = el('div', template ? 'str-confirm-actions' : 'str-confirm-actions str-confirm-single');
    const start = button('str-btn', 'Готовить', cook);
    if (template) {
        const chips = el('div', 'str-composition-chips');
        chips.hidden = !focusProduct;
        const edit = button('str-btn str-btn-alt', 'Изменить', () => {
            chips.hidden = !chips.hidden;
            edit.setAttribute('aria-expanded', String(!chips.hidden));
            if (!chips.hidden) chips.querySelector('button')?.focus();
        });
        edit.setAttribute('aria-expanded', String(!chips.hidden));
        for (const item of template.additions) {
            const { product } = item;
            if (item.included && !template.exclusions.includes(product)) continue;
            const chip = button('str-btn str-btn-alt str-composition-chip', item.label ?? portionName(product), () => toggle(product));
            chip.dataset.strAddition = product;
            let selected = selection.add.includes(product);
            if (item.included) selected = !selection.remove.includes(product);
            if (item.form) selected = selectedForm(template, selection.add) === product;
            chip.setAttribute('aria-pressed', String(selected));
            chips.append(chip);
        }
        panel.append(chips);
        actions.append(edit);
    }
    actions.append(start);
    panel.append(actions, button('str-btn str-btn-alt str-choose-other', 'Выбрать другое', change));
    container.replaceChildren(panel);
    return focusProduct ? panel.querySelector(`[data-str-addition="${focusProduct}"]`) : start;
}

export function renderUnavailable(container, { unavailable, similar, versions, change }) {
    const panel = el('div', 'str-confirm');
    panel.append(el('h2', 'str-heading', unavailable.name),
        el('p', 'str-composition', unavailable.notice ?? 'Такого блюда на кухне нет. Можно выбрать:'));
    const options = el('div', 'str-unavailable-options');
    for (const { name, pick } of similar) options.append(button('str-btn str-btn-alt', `Похожее: ${name}`, pick));
    for (const { name, pick } of versions) options.append(button('str-btn str-btn-alt', `Игровая версия: ${name} (упрощено)`, pick));
    options.append(button('str-btn str-btn-alt', 'Выбрать другое', change));
    panel.append(options);
    container.replaceChildren(panel);
    return options.querySelector('button');
}

export function createResultEditor(draft, source, line) {
    const panel = el('section', 'str-result-editor');
    const label = el('label', 'str-result-label', 'Итог для сообщения');
    const textarea = el('textarea', 'str-result-text');
    textarea.value = line;
    textarea.rows = 3;
    label.append(textarea);
    const feedback = el('div', 'str-result-feedback');
    feedback.setAttribute('role', 'status');
    let inserted = false;
    let blockedByCommand = false;
    let confirmedVersion;
    const insert = button('str-btn', 'Вставить итог в сообщение', () => {
        if (inserted) return;
        const { status, version } = draft.insert(source, textarea.value, confirmedVersion);
        blockedByCommand = status === 'command';
        confirmedVersion = version;
        inserted = status === 'inserted';
        textarea.readOnly = inserted;
        refresh();
    });

    function refresh() {
        let status = draft.status(source.chatKey);
        if (status !== 'ready') confirmedVersion = undefined;
        if (status === 'ready') {
            if (inserted) status = 'inserted';
            else if (!isSafeSummary(textarea.value)) status = 'invalid';
        }
        insert.disabled = status !== 'ready';
        const label = confirmedVersion === undefined ? 'Вставить итог в сообщение' : 'Сцена изменилась — всё равно вставить?';
        if (insert.textContent !== label) insert.textContent = label;
        const feedbackStatus = status === 'ready' && blockedByCommand ? 'command' : status;
        const message = DRAFT_MESSAGES[feedbackStatus] ?? '';
        if (feedback.textContent !== message) feedback.textContent = message;
        feedback.hidden = !message;
    }

    textarea.addEventListener('input', refresh);
    panel.append(label, insert, feedback);
    const dispose = draft.subscribe(refresh);
    refresh();
    return { panel, dispose };
}
