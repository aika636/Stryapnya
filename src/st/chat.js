import { recognize } from '../core/recognize.js?v=0.7.0';
import { appendToDraft, isSafeSummary } from '../core/proposal.js?v=0.7.0';
import { deriveSeed } from '../core/rng.js?v=0.7.0';
import { matchLabel } from '../data/catalog-selection.js?v=0.7.0';
import { button } from '../ui/dom.js?v=0.7.0';
import { createQuickOrder } from './quick-order.js?v=0.7.0';

const RECENT_CHARACTER_MESSAGES = 3;
const MESSAGE_NODES = '#chat > .mes[mesid]';
const CHIP = '.str-chat-chip[data-str-own]';
const MANUAL = '.str-chat-manual[data-str-own]';
const CHANGE_EVENTS = [
    'USER_MESSAGE_RENDERED', 'MESSAGE_SWIPED', 'MESSAGE_EDITED',
    'MESSAGE_UPDATED', 'MESSAGE_DELETED', 'MORE_MESSAGES_LOADED',
];

export const getContext = () => globalThis.SillyTavern?.getContext?.();

export function chatKey(context) {
    let id = context?.chatId;
    if (id == null || id === '') id = context?.getCurrentChatId?.();
    if (id == null || id === '') return null;
    if (context.groupId) return JSON.stringify(['group', String(context.groupId), String(id)]);
    return JSON.stringify(['character', String(context.characterId ?? ''), String(id)]);
}

export function messageKey(index, message) {
    const contents = typeof message.mes === 'string' ? message.mes : '';
    return JSON.stringify([index, message.swipe_id ?? 0, message.send_date ?? null, deriveSeed(0, contents)]);
}

function isPendingSwipe(message) {
    return Array.isArray(message.swipes) && message.swipe_id >= message.swipes.length;
}

export function selectChatChips(chat, pendingIndex = -1) {
    const chips = new Map();
    let remaining = RECENT_CHARACTER_MESSAGES;
    for (let index = chat.length - 1; index >= 0 && remaining > 0; index--) {
        const message = chat[index];
        if (!message || message.is_user || message.is_system ||
            index === pendingIndex || isPendingSwipe(message)) continue;
        remaining--;
        const match = recognize(message.mes).matches.find(candidate => candidate.confidence === 'sure');
        if (match) chips.set(index, match);
    }
    return chips;
}

export function isSourceChat(sourceKey, context) {
    return Boolean(sourceKey) && sourceKey === chatKey(context);
}

export function createChatAdapter({ suggestionsEnabled, openScene, openQuick }) {
    const subscriptions = [];
    const draftListeners = new Set();
    let continuingIndex = -1;
    let disposed = false;
    let activeChatKey = null;
    const quickOrder = createQuickOrder(openQuick);

    const draftStatus = sourceKey => {
        if (!isSourceChat(sourceKey, getContext())) return 'changed';
        return document.querySelector('textarea#send_textarea') ? 'ready' : 'missing';
    };

    function insertDraft(sourceKey, text) {
        const status = draftStatus(sourceKey);
        if (status !== 'ready') return status;
        if (!isSafeSummary(text)) return 'invalid';
        const textarea = document.querySelector('textarea#send_textarea');
        const next = appendToDraft(textarea.value, text);
        if (next !== textarea.value) {
            textarea.value = next;
            textarea.dispatchEvent(new Event('input', { bubbles: true }));
        }
        return 'inserted';
    }

    const draft = {
        status: draftStatus,
        insert: insertDraft,
        subscribe(listener) {
            draftListeners.add(listener);
            return () => draftListeners.delete(listener);
        },
    };

    function pendingMessage(context, chat) {
        const stream = context?.streamingProcessor;
        if (stream && !stream.isFinished && !stream.isStopped && stream.type !== 'impersonate') {
            return stream.messageId >= 0 ? stream.messageId : chat.length - 1;
        }
        return continuingIndex;
    }

    function activateMessage(node, sourceKey, expectedKey, suggested) {
        const context = getContext();
        if (!node.isConnected || !isSourceChat(sourceKey, context)) return;
        const index = Number(node.getAttribute('mesid'));
        const message = context.chat?.[index];
        if (!message) return;
        const key = messageKey(index, message);
        if (suggested && (key !== expectedKey || index === pendingMessage(context, context.chat) ||
            isPendingSwipe(message) || !suggestionsEnabled())) return;
        const matches = recognize(message.mes).matches;
        openScene({ chatKey: sourceKey, messageKey: key, matches, suggested, draft });
    }

    function addManualButton(node, sourceKey) {
        const menu = node.querySelector('.mes_buttons .extraMesButtons');
        if (!menu) return;
        const previous = menu.querySelector(MANUAL);
        if (!sourceKey) {
            previous?.remove();
            return;
        }
        if (previous) return;
        const control = button('mes_button fa-solid fa-utensils str-chat-manual', '', () => activateMessage(node, sourceKey));
        control.title = 'Приготовить…';
        control.setAttribute('aria-label', control.title);
        menu.append(control);
    }

    function updateChip(node, index, sourceKey, message, match) {
        const chip = node.querySelector(CHIP);
        const text = match && node.querySelector('.mes_text');
        if (!text) {
            chip?.remove();
            return;
        }
        const key = messageKey(index, message);
        if (chip?.dataset.strMessageKey === key) return;
        chip?.remove();
        const name = matchLabel(match);
        const label = match.unavailable ? `Варианты для блюда «${name}»` : `Приготовить ${name.toLocaleLowerCase('ru')}`;
        const next = button('str-chat-chip', label,
            () => activateMessage(node, sourceKey, key, match));
        next.dataset.strMessageKey = key;
        text.after(next);
    }

    function refresh() {
        if (disposed) return;
        const context = getContext();
        const sourceKey = chatKey(context);
        if (sourceKey !== activeChatKey) {
            removeControls();
            activeChatKey = sourceKey;
        }
        const chat = Array.isArray(context?.chat) ? context.chat : [];
        const chips = sourceKey && suggestionsEnabled() ? selectChatChips(chat, pendingMessage(context, chat)) : new Map();
        for (const node of document.querySelectorAll(MESSAGE_NODES)) {
            const index = Number(node.getAttribute('mesid'));
            const message = chat[index];
            addManualButton(node, message ? sourceKey : null);
            updateChip(node, index, sourceKey, message, chips.get(index));
        }
        for (const listener of draftListeners) listener();
    }

    function onGenerationStarted(type, options, dryRun) {
        quickOrder.start(type, options, dryRun);
        if (type !== 'continue' || dryRun === true) return;
        continuingIndex = (getContext()?.chat?.length ?? 0) - 1;
        refresh();
    }

    function onGenerationEnded() {
        continuingIndex = -1;
        refresh();
    }

    const { eventSource: source, eventTypes, event_types: legacyEventTypes } = getContext() ?? {};
    const removeListener = source?.off ?? source?.removeListener;
    function subscribe(event, listener) {
        const type = eventTypes?.[event] ?? legacyEventTypes?.[event];
        if (!type || !source?.on || !removeListener) return;
        subscriptions.push([type, listener]);
        source.on(type, listener);
    }

    function observeChat() {
        observer?.disconnect();
        const chat = document.getElementById('chat');
        if (chat) observer?.observe(chat, { childList: true });
    }

    // Служебные сообщения тоже могут появиться через прямое добавление в #chat.
    const observer = typeof MutationObserver === 'function' ? new MutationObserver(refresh) : null;
    for (const event of CHANGE_EVENTS) subscribe(event, refresh);
    subscribe('MESSAGE_RECEIVED', (index, type) => {
        quickOrder.message(index, type);
        refresh();
    });
    subscribe('APP_READY', () => {
        observeChat();
        quickOrder.refresh();
        refresh();
    });
    subscribe('CHAT_CHANGED', () => {
        quickOrder.stop();
        observeChat();
        onGenerationEnded();
    });
    subscribe('CHARACTER_MESSAGE_RENDERED', (index, type) => {
        quickOrder.message(index, type);
        if (type !== 'quiet') onGenerationEnded();
    });
    subscribe('GENERATION_STARTED', onGenerationStarted);
    subscribe('GENERATION_AFTER_COMMANDS', quickOrder.start);
    subscribe('GENERATION_ENDED', () => {
        quickOrder.end();
        onGenerationEnded();
    });
    subscribe('GENERATION_STOPPED', () => {
        quickOrder.stop();
        onGenerationEnded();
    });
    observeChat();
    refresh();

    function removeControls() {
        for (const control of document.querySelectorAll(`${CHIP}, ${MANUAL}`)) control.remove();
    }

    function dispose() {
        if (disposed) return;
        disposed = true;
        observer?.disconnect();
        quickOrder.dispose();
        for (const [type, listener] of subscriptions) removeListener.call(source, type, listener);
        draftListeners.clear();
        removeControls();
    }

    return { refresh, dispose, quickOrder };
}
