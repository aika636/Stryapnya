import { VERSION } from './version.js?v=0.13.2';
import { createChatAdapter, getContext } from './st/chat.js?v=0.13.2';
import { button, el } from './ui/dom.js?v=0.13.2';
import { onSoundChange, setSoundEnabled, soundEnabled } from './ui/sound.js?v=0.13.2';
import { readAlbum } from './core/album.js?v=0.13.2';
import { COMMENT_DEFAULTS, createCharacterComments } from './st/character-comment.js?v=0.13.2';
import { createCommentSettings } from './ui/comment-settings.js?v=0.13.2';

const MODULE_NAME = 'Stryapnya';
const DEFAULTS = Object.freeze({
    reduceMotion: false, chatSuggestions: true, sound: false, ...COMMENT_DEFAULTS,
});
const characterComments = createCharacterComments(getSettings);
let chatAdapter = null;
let closeWindow = null;
let controlsTimer = null;
let soundCheckbox = null;
let started = false;
let launch = null;
const STYLE_WAIT_MS = 3000;
let unsubscribeSound = null;
let commentSettings = null;

// Стили без версии в адресе подключает ST по закэшированному манифесту: они старые и не должны действовать.
function muteStaleStyles() {
    const own = new URL(`../style.css?v=${VERSION}`, import.meta.url).pathname;
    for (const link of document.querySelectorAll('link[rel="stylesheet"]')) {
        const url = new URL(link.href, import.meta.url);
        // media вместо удаления: ST всё ещё ждёт события load этой ссылки.
        if (url.pathname === own && !url.searchParams.has('v')) link.media = 'not all';
    }
}

// Элементы появляются после стилей; при ошибке или долгой загрузке — всё равно появляются.
function addStylesheet(ready) {
    muteStaleStyles();
    if (document.querySelector('link[rel="stylesheet"][data-str-own]')) return ready();
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.dataset.strOwn = '1';
    link.href = new URL(`../style.css?v=${VERSION}`, import.meta.url).href;
    let waiting = true;
    const done = () => {
        if (!waiting) return;
        waiting = false;
        clearTimeout(timer);
        ready();
    };
    const timer = setTimeout(done, STYLE_WAIT_MS);
    link.addEventListener('load', done);
    link.addEventListener('error', done);
    document.head.append(link);
}

function getSettings(context = getContext()) {
    const settings = context?.extensionSettings;
    if (!settings) return DEFAULTS;
    const stored = settings[MODULE_NAME];
    if (!stored || typeof stored !== 'object' || Array.isArray(stored)) settings[MODULE_NAME] = {};
    const current = settings[MODULE_NAME];
    for (const [key, value] of Object.entries(DEFAULTS)) {
        if (typeof current[key] !== typeof value) current[key] = value;
    }
    return current;
}

function setChatSuggestions(enabled) {
    const context = getContext();
    const settings = getSettings(context);
    if (settings === DEFAULTS) return;
    settings.chatSuggestions = enabled;
    chatAdapter?.refresh();
    context.saveSettingsDebounced?.();
}

function setReduceMotion(enabled) {
    const context = getContext();
    const settings = getSettings(context);
    if (settings === DEFAULTS) return;
    settings.reduceMotion = enabled;
    context.saveSettingsDebounced?.();
}

function saveSoundSetting() {
    const enabled = soundEnabled();
    if (soundCheckbox) soundCheckbox.checked = enabled;
    const context = getContext();
    const settings = getSettings(context);
    if (settings === DEFAULTS) return;
    settings.sound = enabled;
    context.saveSettingsDebounced?.();
}

const album = {
    read: () => readAlbum(getSettings().album),
    update(change) {
        const context = getContext();
        const settings = getSettings(context);
        if (settings === DEFAULTS) return null;
        const before = readAlbum(settings.album);
        const result = change(before);
        if (result.album !== before) {
            settings.album = result.album;
            context.saveSettingsDebounced?.();
        }
        return result;
    },
};

async function saveAlbumSettings(context) {
    if (typeof context.saveSettings === 'function') {
        await context.saveSettings();
        return;
    }

    // В ST 1.19 немедленное сохранение экспортируется из script.js.
    const { saveSettings } = await import('/script.js');
    const { eventSource } = context;
    const settingsUpdated = (context.eventTypes ?? context.event_types).SETTINGS_UPDATED;
    let saved = false;
    const markSaved = () => { saved = true; };
    eventSource.on(settingsUpdated, markSaved);
    try {
        await saveSettings();
    } finally {
        eventSource.removeListener(settingsUpdated, markSaved);
    }
    if (!saved) throw new Error('SillyTavern не подтвердил запись настроек');
}

function gameSetting(text, checked, setChecked) {
    const label = el('label', 'checkbox_label str-settings-row');
    const checkbox = el('input');
    checkbox.type = 'checkbox';
    checkbox.checked = checked;
    checkbox.addEventListener('change', () => setChecked(checkbox.checked));
    label.append(checkbox, el('span', null, text));
    return { label, checkbox };
}

function addSettingsPanel() {
    if (soundCheckbox?.isConnected) return;
    const container = document.getElementById('extensions_settings');
    if (!container) return;
    // Раскрывает раздел штатный обработчик ST на .inline-drawer-toggle.
    const panel = el('div', 'str-settings extension_container');
    const drawer = el('div', 'inline-drawer');
    const header = el('div', 'inline-drawer-toggle inline-drawer-header');
    const icon = el('div', 'inline-drawer-icon fa-solid fa-circle-chevron-down down interactable');
    icon.tabIndex = 0;
    icon.setAttribute('role', 'button');
    icon.setAttribute('aria-label', 'Стряпня');
    icon.setAttribute('aria-expanded', 'false');
    header.append(el('b', null, '🍳 Стряпня'), icon);
    const content = el('div', 'inline-drawer-content');
    const settings = getSettings();
    const sound = gameSetting('Звуки', soundEnabled(), setSoundEnabled);
    soundCheckbox = sound.checkbox;
    const suggestions = gameSetting('Подсказывать блюда в чате', settings.chatSuggestions, setChatSuggestions);
    const motion = gameSetting('Меньше движения', settings.reduceMotion, setReduceMotion);
    const feedback = el('div', 'str-album-settings-status');
    feedback.setAttribute('role', 'status');
    const clear = button('menu_button str-clear-album', 'Очистить альбом', async () => {
        if (!window.confirm('Очистить альбом? Лучшие результаты, титулы и избранное будут удалены.')) return;
        const context = getContext();
        const settings = getSettings(context);
        if (settings === DEFAULTS) return;
        const previous = settings.album;
        const empty = readAlbum();
        clear.disabled = true;
        feedback.textContent = 'Сохраняем…';
        settings.album = empty;
        try {
            await saveAlbumSettings(context);
            feedback.textContent = 'Альбом очищен.';
        } catch (error) {
            if (settings.album === empty) settings.album = previous;
            feedback.textContent = 'Не удалось очистить альбом. Попробуй ещё раз.';
            console.error('[Stryapnya] ошибка сохранения альбома', error);
        } finally {
            clear.disabled = false;
        }
    });
    commentSettings = createCommentSettings(getContext, getSettings, characterComments.cancelPending);
    let expanded = false;
    header.addEventListener('click', () => {
        expanded = !expanded;
        icon.setAttribute('aria-expanded', String(expanded));
        if (!expanded) return;
        const current = getSettings();
        suggestions.checkbox.checked = current.chatSuggestions;
        motion.checkbox.checked = current.reduceMotion;
        commentSettings?.refresh();
    });
    content.append(sound.label, suggestions.label, motion.label, commentSettings.panel, clear, feedback);
    drawer.append(header, content);
    panel.append(drawer);
    container.append(panel);
}

async function openGame({ scene, restaurant, orderRequest } = {}) {
    try {
        const adapter = chatAdapter;
        const game = await import('./ui/window.js?v=0.13.2');
        if (!adapter || adapter !== chatAdapter) return;
        const settings = getSettings();
        game.openGame({
            reduceMotion: settings.reduceMotion,
            scene,
            restaurant,
            orderRequest,
            openRestaurant: () => {
                const orders = adapter.restaurant();
                if (orders) openGame({ restaurant: orders });
            },
            chatSuggestions: { enabled: settings.chatSuggestions, setEnabled: setChatSuggestions },
            album,
            characterComments,
        });
        closeWindow = game.closeGame;
    } catch (e) {
        console.error('[Stryapnya] не удалось открыть окно', e);
        globalThis.toastr?.error(String(e?.message || e).slice(0, 300), 'Стряпня: окно не открылось');
    }
}

function addMenuItem() {
    const menu = document.getElementById('extensionsMenu');
    if (!menu) return false;
    if (menu.querySelector('.str-menu-item[data-str-own]')) return true;
    const item = document.createElement('div');
    item.className = 'list-group-item flex-container flexGap5 interactable str-menu-item';
    item.dataset.strOwn = '1';
    item.tabIndex = 0;
    const icon = document.createElement('div');
    icon.className = 'fa-solid fa-fw extensionsMenuExtensionButton str-menu-icon';
    const emoji = document.createElement('span');
    emoji.textContent = '🍳';
    icon.append(emoji);
    const label = document.createElement('span');
    label.textContent = 'Стряпня';
    item.append(icon, label);
    item.addEventListener('click', () => openGame());
    menu.append(item);
    return true;
}

function onPageHide(event) {
    if (!event.persisted) disable();
}

function addControls() {
    addSettingsPanel();
    return addMenuItem();
}

function start() {
    try {
        setSoundEnabled(getSettings().sound);
        unsubscribeSound = onSoundChange(saveSoundSetting);
        chatAdapter = createChatAdapter({
            suggestionsEnabled: () => getSettings().chatSuggestions,
            openScene: scene => openGame({ scene }),
            openRestaurant: (restaurant, orderRequest) => openGame({ restaurant, orderRequest }),
            onChatChanged: () => {
                characterComments.cancelPending();
                commentSettings?.refresh();
            },
        });
        window.addEventListener('pagehide', onPageHide);
        if (!addControls()) {
            let tries = 0;
            controlsTimer = setInterval(() => {
                if (addControls() || ++tries > 120) {
                    clearInterval(controlsTimer);
                    controlsTimer = null;
                }
            }, 500);
        }
    } catch (error) {
        disable();
        console.error('[Stryapnya] ошибка запуска', error);
    }
}

export function enable() {
    if (started) return;
    started = true;
    const current = launch = {};
    try {
        addStylesheet(() => {
            if (launch === current) start();
        });
    } catch (error) {
        disable();
        console.error('[Stryapnya] ошибка запуска', error);
    }
}

export function disable() {
    started = false;
    launch = null;
    clearInterval(controlsTimer);
    controlsTimer = null;
    window.removeEventListener('pagehide', onPageHide);
    closeWindow?.();
    closeWindow = null;
    chatAdapter?.dispose();
    chatAdapter = null;
    characterComments.cancelPending();
    commentSettings = null;
    unsubscribeSound?.();
    unsubscribeSound = null;
    document.querySelector('.str-settings[data-str-own]')?.remove();
    soundCheckbox = null;
    document.querySelector('.str-menu-item[data-str-own]')?.remove();
    document.querySelector('link[rel="stylesheet"][data-str-own]')?.remove();
}

enable();
