import { VERSION } from './version.js?v=0.10.0';
import { createChatAdapter, getContext } from './st/chat.js?v=0.10.0';

const MODULE_NAME = 'Stryapnya';
const DEFAULTS = Object.freeze({ reduceMotion: false, chatSuggestions: true });
let chatAdapter = null;
let closeWindow = null;
let menuTimer = null;

function addStylesheet() {
    if (document.querySelector('link[rel="stylesheet"][data-str-own]')) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.dataset.strOwn = '1';
    link.href = new URL(`../style.css?v=${VERSION}`, import.meta.url).href;
    document.head.append(link);
}

function getSettings(context = getContext()) {
    const settings = context?.extensionSettings;
    if (!settings) return DEFAULTS;
    if (!settings[MODULE_NAME] || typeof settings[MODULE_NAME] !== 'object') settings[MODULE_NAME] = {};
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

async function openGame({ scene, quickReply, restaurant, orderRequest } = {}) {
    try {
        const adapter = chatAdapter;
        const game = await import('./ui/window.js?v=0.10.0');
        if (!adapter || adapter !== chatAdapter) return;
        const settings = getSettings();
        game.openGame({
            reduceMotion: settings.reduceMotion,
            scene,
            quickReply,
            restaurant,
            orderRequest,
            openRestaurant: () => {
                const orders = adapter.restaurant();
                if (orders) openGame({ restaurant: orders });
            },
            quickOrder: adapter.quickOrder,
            chatSuggestions: { enabled: settings.chatSuggestions, setEnabled: setChatSuggestions },
        });
        closeWindow = game.closeGame;
    } catch (e) {
        if (quickReply) chatAdapter?.quickOrder.release(quickReply);
        console.error('[Stryapnya] не удалось открыть окно', e);
        globalThis.toastr?.error(String(e?.message || e).slice(0, 300), 'Стряпня: окно не открылось');
    }
}

function addMenuItem() {
    const menu = document.getElementById('extensionsMenu');
    if (!menu) return false;
    if (menu.querySelector('.str-menu-item[data-str-own]')) return true;
    const item = document.createElement('div');
    item.className = 'list-group-item flex-container flexGap5 str-menu-item';
    item.dataset.strOwn = '1';
    const icon = document.createElement('div');
    icon.className = 'extensionsMenuExtensionButton';
    icon.textContent = '🍳';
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

export function enable() {
    if (chatAdapter) return;
    try {
        addStylesheet();
        getSettings();
        chatAdapter = createChatAdapter({
            suggestionsEnabled: () => getSettings().chatSuggestions,
            openScene: scene => openGame({ scene }),
            openQuick: quickReply => openGame({ quickReply }),
            openRestaurant: (restaurant, orderRequest) => openGame({ restaurant, orderRequest }),
        });
        window.addEventListener('pagehide', onPageHide);
        if (!addMenuItem()) {
            let tries = 0;
            menuTimer = setInterval(() => {
                if (addMenuItem() || ++tries > 120) {
                    clearInterval(menuTimer);
                    menuTimer = null;
                }
            }, 500);
        }
    } catch (error) {
        disable();
        console.error('[Stryapnya] ошибка запуска', error);
    }
}

export function disable() {
    clearInterval(menuTimer);
    menuTimer = null;
    window.removeEventListener('pagehide', onPageHide);
    closeWindow?.();
    closeWindow = null;
    chatAdapter?.dispose();
    chatAdapter = null;
    document.querySelector('.str-menu-item[data-str-own]')?.remove();
    document.querySelector('link[rel="stylesheet"][data-str-own]')?.remove();
}

enable();
