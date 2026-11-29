import { isSafeSummary } from '../core/proposal.js?v=0.6.0';
import { button, el } from './dom.js?v=0.6.0';
import { portionName } from './portions.js?v=0.6.0';

const DRAFT_MESSAGES = {
    changed: 'Чат сменился — итог не вставлен',
    missing: 'Поле сообщения недоступно',
    invalid: 'Введите итог без угловых скобок и макросов.',
    inserted: 'Итог в черновике',
};

export function renderSceneConfirmation(container, recipe, change, cook) {
    const panel = el('div', 'str-confirm');
    const actions = el('div', 'str-confirm-actions');
    const start = button('str-btn', 'Готовить', cook);
    actions.append(button('str-btn str-btn-alt', 'Изменить', change), start);
    panel.append(el('h2', 'str-heading', `${recipe.name} из этой сцены`),
        el('p', 'str-composition', recipe.ingredients.map(portionName).join(' · ')), actions);
    container.replaceChildren(panel);
    return start;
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
    const insert = button('str-btn', 'Вставить итог в сообщение', () => {
        if (inserted) return;
        inserted = draft.insert(source.chatKey, textarea.value) === 'inserted';
        textarea.readOnly = inserted;
        refresh();
    });

    function refresh() {
        let status = draft.status(source.chatKey);
        if (status === 'ready') {
            if (inserted) status = 'inserted';
            else if (!isSafeSummary(textarea.value)) status = 'invalid';
        }
        insert.disabled = status !== 'ready';
        const message = DRAFT_MESSAGES[status] ?? '';
        if (feedback.textContent !== message) feedback.textContent = message;
        feedback.hidden = !message;
    }

    textarea.addEventListener('input', refresh);
    panel.append(label, insert, feedback);
    const dispose = draft.subscribe(refresh);
    refresh();
    return { panel, dispose };
}
