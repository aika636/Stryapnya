import { readVoice, VOICE_FIELDS } from '../core/character-comment.js?v=0.13.0';
import { commentCharacter, commentProfiles } from '../st/character-comment.js?v=0.13.0';
import { el } from './dom.js?v=0.13.0';

const VOICE_EXAMPLES = {
    manner: 'Ёмко, с юмором',
    attitude: 'Тепло и с иронией',
    phrase: '«Вот это обед!»',
};

export function createCommentSettings(getContext, getSettings, cancelPending) {
    const panel = el('fieldset', 'str-settings-group str-comment-settings');
    const checkbox = el('input');
    checkbox.type = 'checkbox';
    const note = el('p', 'str-comment-note', 'После подачи Таверна один раз попросит модель написать комментарий.');
    note.id = 'str-comment-cost';
    checkbox.setAttribute('aria-describedby', note.id);
    const toggle = el('label', 'str-sound-setting');
    toggle.append(checkbox, el('span', null, 'Добавлять комментарий'));
    const options = el('div', 'str-comment-options');
    panel.append(el('legend', null, 'Комментарий персонажа'), toggle, note, options);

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
            options.append(el('div', 'str-comment-note', 'Открой чат с персонажем, чтобы настроить голос.'));
            return;
        }
        const { avatar, name } = character;
        const voice = readVoice(settings, avatar);
        const missing = el('p', 'str-comment-note', 'Если оставить поля пустыми, возьмём описание из карточки персонажа.');
        options.append(el('div', 'str-comment-voice', `Голос: ${name}`), missing);
        missing.hidden = Object.values(voice).some(Boolean);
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
                    missing.hidden = Object.values(readVoice(current, avatar)).some(Boolean);
                });
            });
            label.append(field);
            options.append(label);
        }
    }

    function refresh() {
        const context = getContext();
        const settings = getSettings(context);
        checkbox.checked = settings.characterComment;
        note.hidden = !checkbox.checked;
        options.replaceChildren();
        options.hidden = !checkbox.checked;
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
