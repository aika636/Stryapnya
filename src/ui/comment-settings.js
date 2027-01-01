import { readVoice, VOICE_FIELDS } from '../core/character-comment.js?v=0.13.2';
import { commentCharacter, commentProfiles } from '../st/character-comment.js?v=0.13.2';
import { button, el } from './dom.js?v=0.13.2';

const VOICE_EXAMPLES = {
    manner: 'Ёмко, с юмором',
    attitude: 'Тепло и с иронией',
    phrase: '«Вот это обед!»',
};

export function createCommentSettings(getContext, getSettings, cancelPending) {
    const panel = el('div', 'str-comment-settings');
    const checkbox = el('input');
    checkbox.type = 'checkbox';
    const note = el('small', 'str-comment-note', 'Один запрос к модели после подачи. Голос берётся из карточки персонажа.');
    note.id = 'str-comment-cost';
    checkbox.setAttribute('aria-describedby', note.id);
    const toggle = el('label', 'checkbox_label str-settings-row');
    toggle.append(checkbox, el('span', null, 'Комментарий персонажа'));
    const more = el('details', 'str-comment-more');
    const summary = el('summary', null, 'Дополнительно');
    const own = el('small', 'str-comment-own', 'свой голос');
    summary.append(own);
    const options = el('div', 'str-comment-options');
    more.append(summary, options);
    panel.append(toggle, note, more);

    function save(change) {
        const context = getContext();
        if (!context?.extensionSettings) return;
        change(getSettings(context));
        context.saveSettingsDebounced?.();
    }

    function renderConnections(context, current) {
        const profiles = commentProfiles(context);
        if (!profiles.length && !current) return;
        const label = el('label', 'str-comment-field', 'Подключение');
        const select = el('select', 'text_pole');
        function option(value, text) {
            const item = el('option', null, text);
            item.value = value;
            select.append(item);
            return item;
        }
        option('', 'Основное подключение');
        for (const profile of profiles) option(profile.id, profile.name);
        if (current && !profiles.some(profile => profile.id === current)) {
            option(current, 'Профиль недоступен').disabled = true;
        }
        select.value = current;
        select.addEventListener('change', () => {
            save(settings => { settings.commentConnection = select.value; });
            cancelPending();
        });
        label.append(select);
        options.append(label);
    }

    function renderVoice(context, settings) {
        const character = commentCharacter(context);
        if (!character) {
            options.append(el('small', 'str-comment-note', 'Открой чат с персонажем, чтобы настроить голос.'));
            return;
        }
        const { avatar, name } = character;
        const voice = readVoice(settings, avatar);
        const fields = [];
        const reset = button('menu_button str-comment-reset', 'Использовать карточку', () => {
            save(current => {
                const voices = { ...current.commentVoices };
                delete voices[avatar];
                current.commentVoices = voices;
            });
            for (const { key, field } of fields) voice[key] = field.value = '';
            mark();
            fields[0].field.focus();
        });
        const mark = () => { own.hidden = reset.hidden = !Object.values(voice).some(Boolean); };
        options.append(el('div', 'str-comment-voice', `Голос: ${name}`));
        for (const { key, label: caption, maxLength } of VOICE_FIELDS) {
            const label = el('label', 'str-comment-field', caption);
            const field = el('input', 'text_pole');
            field.type = 'text';
            field.maxLength = maxLength;
            field.placeholder = `Например: ${VOICE_EXAMPLES[key]}`;
            field.value = voice[key];
            field.addEventListener('input', () => {
                voice[key] = field.value;
                save(current => {
                    current.commentVoices = { ...current.commentVoices, [avatar]: { ...voice } };
                });
                mark();
            });
            fields.push({ key, field });
            label.append(field);
            options.append(label);
        }
        options.append(reset);
        mark();
    }

    function refresh() {
        const context = getContext();
        const settings = getSettings(context);
        checkbox.checked = settings.characterComment;
        note.hidden = more.hidden = !checkbox.checked;
        own.hidden = true;
        options.replaceChildren();
        if (!checkbox.checked) return;
        renderConnections(context, settings.commentConnection);
        renderVoice(context, settings);
    }

    checkbox.addEventListener('change', () => {
        save(settings => { settings.characterComment = checkbox.checked; });
        cancelPending();
        refresh();
    });
    refresh();
    return { panel, refresh };
}
