import { VERSION } from './version.js?v=0.2.0';

const MODULE_NAME = 'Stryapnya';
const DEFAULTS = Object.freeze({ reduceMotion: false });

function addStylesheet() {
    if (document.querySelector('link[rel="stylesheet"][data-str-own]')) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.dataset.strOwn = '1';
    link.href = new URL(`../style.css?v=${VERSION}`, import.meta.url).href;
    document.head.append(link);
}

function getSettings() {
    const ctx = SillyTavern.getContext();
    const all = ctx.extensionSettings;
    const cur = all[MODULE_NAME] && typeof all[MODULE_NAME] === 'object' ? all[MODULE_NAME] : (all[MODULE_NAME] = {});
    for (const k of Object.keys(DEFAULTS)) {
        if (typeof cur[k] !== typeof DEFAULTS[k]) cur[k] = DEFAULTS[k];
    }
    return cur;
}

async function openGame() {
    try {
        const { openGame: open } = await import('./ui/window.js?v=0.2.0');
        open({ reduceMotion: getSettings().reduceMotion });
    } catch (e) {
        console.error('[Stryapnya] не удалось открыть окно', e);
        globalThis.toastr?.error(String(e?.message || e).slice(0, 300), 'Стряпня: окно не открылось');
    }
}

function addMenuItem() {
    const menu = document.getElementById('extensionsMenu');
    if (!menu) return false;
    if (menu.querySelector('[data-str-own]')) return true;
    const item = document.createElement('div');
    item.className = 'list-group-item flex-container flexGap5';
    item.dataset.strOwn = '1';
    const icon = document.createElement('div');
    icon.className = 'extensionsMenuExtensionButton';
    icon.textContent = '🍳';
    const label = document.createElement('span');
    label.textContent = 'Стряпня';
    item.append(icon, label);
    item.addEventListener('click', openGame);
    menu.append(item);
    return true;
}

try {
    addStylesheet();
    getSettings();
    if (!addMenuItem()) {
        let tries = 0;
        const timer = setInterval(() => {
            if (addMenuItem() || ++tries > 120) clearInterval(timer);
        }, 500);
    }
} catch (e) {
    console.error('[Stryapnya] ошибка запуска', e);
}
