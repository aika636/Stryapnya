import { recognize, recognizeOrders } from '../core/recognize.js?v=0.9.0';
import { appendToDraft, isSafeSummary } from '../core/proposal.js?v=0.9.0';
import { deriveSeed } from '../core/rng.js?v=0.9.0';
import { matchLabel } from '../data/catalog-selection.js?v=0.9.0';
import { button } from '../ui/dom.js?v=0.9.0';
import { createQuickOrder } from './quick-order.js?v=0.9.0';
import { createOrderStore, recipientOptions } from './restaurant.js?v=0.9.0';

const RECENT_CHARACTER_MESSAGES = 3;
const MESSAGE_NODES = '#chat > .mes[mesid]';
const CHIP = '.str-chat-chip[data-str-own]';
const MANUAL = '.str-chat-manual[data-str-own]';
const ORDER_MANUAL = '.str-chat-order[data-str-own]';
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

export function createChatAdapter({ suggestionsEnabled, openScene, openQuick, openRestaurant }) {
    const subscriptions = [];
    const draftListeners = new Set();
    let continuingIndex = -1;
    let disposed = false;
    let activeChatKey = null;
    const quickOrder = createQuickOrder(openQuick);
    const orderStore = createOrderStore(getContext, chatKey);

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

    function restaurant(sourceKey = chatKey(getContext())) {
        if (!sourceKey) return null;
        return { ...orderStore.forChat(sourceKey), draft };
    }

    function pendingMessage(context, chat) {
        const stream = context?.streamingProcessor;
        if (stream && !stream.isFinished && !stream.isStopped && stream.type !== 'impersonate') {
            return stream.messageId >= 0 ? stream.messageId : chat.length - 1;
        }
        return continuingIndex;
    }

    function activateMessage(node, sourceKey, { expectedKey, suggested, order } = {}) {
        const context = getContext();
        if (!node.isConnected || !isSourceChat(sourceKey, context)) return;
        const index = Number(node.getAttribute('mesid'));
        const message = context.chat?.[index];
        if (!message) return;
        const key = messageKey(index, message);
        if (suggested && (key !== expectedKey || index === pendingMessage(context, context.chat) ||
            isPendingSwipe(message) || !suggestionsEnabled())) return;
        if (order) {
            const requested = recognizeOrders(message.mes);
            const matches = requested.length ? requested : recognize(message.mes).matches;
            openRestaurant?.(restaurant(sourceKey), {
                sourceMessageKey: key, matches, names: recipientOptions(context, message.is_system ? undefined : message.name),
            });
        } else {
            const matches = recognize(message.mes).matches;
            openScene({ chatKey: sourceKey, messageKey: key, matches, suggested, draft });
        }
    }

    function addManualButtons(node, sourceKey) {
        const menu = node.querySelector('.mes_buttons .extraMesButtons');
        if (!menu) return;
        if (!sourceKey) {
            for (const control of menu.querySelectorAll(`${MANUAL}, ${ORDER_MANUAL}`)) control.remove();
            return;
        }
        function add(selector, classes, label, order) {
            if (menu.querySelector(selector)) return;
            const control = button(`mes_button fa-solid ${classes}`, '', () => activateMessage(node, sourceKey, { order }));
            control.title = label;
            control.setAttribute('aria-label', label);
            menu.append(control);
        }
        add(MANUAL, 'fa-utensils str-chat-manual', 'Приготовить…', false);
        if (openRestaurant) add(ORDER_MANUAL, 'fa-receipt str-chat-order', 'Добавить заказ', true);
    }

    function updateChip(node, index, sourceKey, message, match, order) {
        const chip = node.querySelector(CHIP);
        const text = match && node.querySelector('.mes_text');
        if (!text) {
            chip?.remove();
            return;
        }
        const key = messageKey(index, message);
        const intent = order ? 'order' : 'cook';
        if (chip?.dataset.strMessageKey === key && chip.dataset.strIntent === intent) return;
        chip?.remove();
        const name = matchLabel(match);
        let label = `Приготовить ${name.toLocaleLowerCase('ru')}`;
        if (match.unavailable) label = `Варианты для блюда «${name}»`;
        if (order) label = `Добавить заказ: ${name.toLocaleLowerCase('ru')}`;
        const next = button('str-chat-chip', label,
            () => activateMessage(node, sourceKey, { expectedKey: key, suggested: match, order }));
        next.dataset.strMessageKey = key;
        next.dataset.strIntent = intent;
        text.after(next);
    }

    function refresh() {
        if (disposed) return;
        const context = getContext();
        const sourceKey = chatKey(context);
        if (sourceKey !== activeChatKey) {
            removeControls();
            activeChatKey = sourceKey;
            if (sourceKey) orderStore.forChat(sourceKey).read();
        }
        const chat = Array.isArray(context?.chat) ? context.chat : [];
        const showSuggestions = sourceKey && suggestionsEnabled();
        const pending = pendingMessage(context, chat);
        const chips = showSuggestions ? selectChatChips(chat, pending) : new Map();
        for (const node of document.querySelectorAll(MESSAGE_NODES)) {
            const index = Number(node.getAttribute('mesid'));
            const message = chat[index];
            addManualButtons(node, message ? sourceKey : null);
            const order = showSuggestions && openRestaurant && message && !message.is_system &&
                index !== pending && !isPendingSwipe(message) ? recognizeOrders(message.mes)[0] : null;
            updateChip(node, index, sourceKey, message, order ?? chips.get(index), Boolean(order));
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
        for (const control of document.querySelectorAll(`${CHIP}, ${MANUAL}, ${ORDER_MANUAL}`)) control.remove();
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

    return { refresh, dispose, quickOrder, restaurant };
}
