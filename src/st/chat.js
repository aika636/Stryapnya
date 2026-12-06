import { recognize, recognizeOrders } from '../core/recognize.js?v=0.11.0';
import { appendToDraft, isSafeSummary } from '../core/proposal.js?v=0.11.0';
import { deriveSeed } from '../core/rng.js?v=0.11.0';
import { matchLabel } from '../data/catalog-selection.js?v=0.11.0';
import { button } from '../ui/dom.js?v=0.11.0';
import { createQuickOrder } from './quick-order.js?v=0.11.0';
import { createOrderStore, recipientOptions } from './restaurant.js?v=0.11.0';

const RECENT_CHARACTER_MESSAGES = 3;
const MESSAGE_NODE = '.mes[mesid]';
const CHIP = '.str-chat-chip[data-str-own]';
const MANUAL = '.str-chat-manual[data-str-own]';
const ORDER_MANUAL = '.str-chat-order[data-str-own]';
const CHANGE_EVENTS = [
    'USER_MESSAGE_RENDERED', 'MESSAGE_SWIPED', 'MESSAGE_EDITED',
    'MESSAGE_UPDATED',
];

export const getContext = () => globalThis.SillyTavern?.getContext?.();

function scopedChatKey(kind, owner, id) {
    return JSON.stringify([kind, String(owner ?? ''), String(id)]);
}

export function chatKey(context) {
    let id = context?.chatId;
    if (id == null || id === '') id = context?.getCurrentChatId?.();
    if (id == null || id === '') return null;
    if (context.groupId) return scopedChatKey('group', context.groupId, id);
    const owner = context.characters?.[context.characterId]?.avatar ?? context.characterId;
    return scopedChatKey('character', owner, id);
}

function visibleMessageText(message, original = message.mes) {
    const display = message.extra?.display_text;
    if (typeof display === 'string' && display) return display;
    return typeof original === 'string' ? original : '';
}

export function messageKey(index, message, visible, original = message.mes) {
    const text = visible ?? visibleMessageText(message, original);
    const originalText = typeof original === 'string' ? original : '';
    const key = [index, message.swipe_id ?? 0, message.send_date ?? null, deriveSeed(0, text)];
    if (originalText !== text) key.push(deriveSeed(0, originalText));
    return JSON.stringify(key);
}

function isPendingSwipe(message) {
    return Array.isArray(message.swipes) && message.swipe_id >= message.swipes.length;
}

function recentMessages(chat, pendingIndex) {
    const recent = new Set();
    for (let index = chat.length - 1; index >= 0 && recent.size < RECENT_CHARACTER_MESSAGES; index--) {
        const message = chat[index];
        if (!message || message.is_user || message.is_system ||
            index === pendingIndex || isPendingSwipe(message)) continue;
        recent.add(index);
    }
    return recent;
}

function sureMatch(matches) {
    return matches.find(candidate => candidate.confidence === 'sure');
}

export function selectChatChips(chat, pendingIndex = -1) {
    const chips = new Map();
    for (const index of recentMessages(chat, pendingIndex)) {
        const match = sureMatch(recognize(visibleMessageText(chat[index])).matches);
        if (match) chips.set(index, match);
    }
    return chips;
}

export function isSourceChat(sourceKey, context) {
    return Boolean(sourceKey) && sourceKey === chatKey(context);
}

function sourceMessageVersion(context, sourceKey) {
    const [index] = JSON.parse(sourceKey);
    const message = context.chat?.[index];
    return message ? messageKey(index, message) : null;
}

export function createChatAdapter({ suggestionsEnabled, openScene, openQuick, openRestaurant, onChatChanged }) {
    const subscriptions = [];
    const draftListeners = new Set();
    const recognition = new Map();
    const dirtyMessages = new Set();
    let chatNode = null;
    let recent = new Set();
    let pendingIndex = -1;
    let chatLength = 0;
    let fullRefresh = true;
    let scheduled = false;
    let continuingIndex = -1;
    let disposed = false;
    let activeChatKey = null;
    let chatChanged = false;
    const quickOrder = createQuickOrder(openQuick, getContext, chatKey);
    const orderStore = createOrderStore(getContext, chatKey, schedule);

    const draftStatus = (sourceKey, context = getContext()) => {
        if (!isSourceChat(sourceKey, context)) return 'changed';
        return document.querySelector('textarea#send_textarea') ? 'ready' : 'missing';
    };

    function insertDraft(source, text, confirmedVersion) {
        const context = getContext();
        const status = draftStatus(source.chatKey, context);
        if (status !== 'ready') return { status };
        if (!isSafeSummary(text)) return { status: 'invalid' };
        if (source.messageKey) {
            const version = sourceMessageVersion(context, source.messageKey);
            if (version !== source.messageKey && version !== confirmedVersion) return { status: 'scene-changed', version };
        }
        const textarea = document.querySelector('textarea#send_textarea');
        if (textarea.value.trimStart().startsWith('/')) return { status: 'command' };
        const next = appendToDraft(textarea.value, text.replace(/\s+/gu, ' '));
        if (next !== textarea.value) {
            textarea.value = next;
            textarea.dispatchEvent(new Event('input', { bubbles: true }));
        }
        return { status: 'inserted' };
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

    function renameOrders({ avatarId, groupId, oldFileName, newFileName }) {
        const owner = groupId || avatarId;
        if (!owner || !oldFileName || !newFileName) return;
        const kind = groupId ? 'group' : 'character';
        const fileId = name => name.replace(/\.jsonl$/u, '');
        const oldId = fileId(oldFileName);
        const newId = fileId(newFileName);
        if (oldId !== newId) void orderStore.rename(scopedChatKey(kind, owner, oldId), scopedChatKey(kind, owner, newId));
    }

    function pendingMessage(context, chat) {
        const stream = context?.streamingProcessor;
        if (stream && !stream.isFinished && !stream.isStopped && stream.type !== 'impersonate') {
            return stream.messageId >= 0 ? stream.messageId : chat.length - 1;
        }
        return continuingIndex;
    }

    function cachedRecognition(index, message) {
        const original = message.mes ?? '';
        const text = visibleMessageText(message, original);
        const swipe = message.swipe_id ?? 0;
        const date = message.send_date;
        let entry = recognition.get(index);
        if (!entry || entry.text !== text || entry.original !== original || entry.swipe !== swipe || entry.date !== date) {
            entry = { text, original, swipe, date, key: messageKey(index, message, text, original) };
            recognition.set(index, entry);
        }
        return entry;
    }

    function activateMessage(node, sourceKey, { expectedKey, suggested, order } = {}) {
        const context = getContext();
        if (!node.isConnected || !isSourceChat(sourceKey, context)) return;
        const index = Number(node.getAttribute('mesid'));
        const message = context.chat?.[index];
        if (!message) return;
        const entry = cachedRecognition(index, message);
        const { key, text } = entry;
        if (suggested && (key !== expectedKey || index === pendingMessage(context, context.chat) ||
            isPendingSwipe(message) || !suggestionsEnabled())) return;
        if (order) {
            const requested = entry.orders ??= recognizeOrders(text);
            const matches = requested.length ? requested : (entry.matches ??= recognize(text).matches);
            openRestaurant?.(restaurant(sourceKey), {
                sourceMessageKey: key, matches, names: recipientOptions(context, message.is_system ? undefined : message.name),
            });
        } else {
            const matches = entry.matches ??= recognize(text).matches;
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

    function updateChip(node, key, sourceKey, match, order) {
        const chip = node.querySelector(CHIP);
        const text = match && node.querySelector('.mes_text');
        if (!text) {
            chip?.remove();
            return;
        }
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

    function updateMessage(node, chat, sourceKey, showSuggestions) {
        const index = Number(node.getAttribute('mesid'));
        const message = chat[index];
        addManualButtons(node, message ? sourceKey : null);
        let entry;
        let order;
        let match;
        if (showSuggestions && message && !message.is_system && index !== pendingIndex && !isPendingSwipe(message)) {
            if (openRestaurant || recent.has(index)) entry = cachedRecognition(index, message);
            if (openRestaurant) {
                entry.orders ??= recognizeOrders(entry.text);
                order = entry.orders[0];
            }
            if (!order && recent.has(index)) {
                entry.matches ??= recognize(entry.text).matches;
                match = sureMatch(entry.matches);
            }
        }
        updateChip(node, entry?.key, sourceKey, order ?? match, Boolean(order));
    }

    function flush() {
        scheduled = false;
        if (disposed) return;
        collectMutations(observer?.takeRecords() ?? []);
        const context = getContext();
        const sourceKey = chatKey(context);
        if (chatChanged || sourceKey !== activeChatKey) {
            removeControls();
            chatChanged = false;
            activeChatKey = sourceKey;
            recognition.clear();
            fullRefresh = true;
        }
        const chat = Array.isArray(context?.chat) ? context.chat : [];
        const showSuggestions = sourceKey && suggestionsEnabled();
        const pending = pendingMessage(context, chat);
        const nextRecent = showSuggestions ? recentMessages(chat, pending) : new Set();
        for (const index of recent) if (!nextRecent.has(index)) dirtyMessages.add(index);
        for (const index of nextRecent) if (!recent.has(index)) dirtyMessages.add(index);
        if (pending !== pendingIndex) {
            dirtyMessages.add(pendingIndex);
            dirtyMessages.add(pending);
        }
        pendingIndex = pending;
        recent = nextRecent;
        if (chat.length < chatLength) {
            for (const index of recognition.keys()) if (index >= chat.length) recognition.delete(index);
        }
        chatLength = chat.length;
        if (fullRefresh) {
            for (const node of chatNode?.querySelectorAll(`:scope > ${MESSAGE_NODE}`) ?? []) {
                updateMessage(node, chat, sourceKey, showSuggestions);
            }
        } else {
            for (const index of dirtyMessages) {
                if (index < 0) continue;
                const node = chatNode?.querySelector(`:scope > .mes[mesid="${index}"]`);
                if (node) updateMessage(node, chat, sourceKey, showSuggestions);
            }
        }
        fullRefresh = false;
        dirtyMessages.clear();
        for (const listener of draftListeners) listener();
    }

    function schedule() {
        if (scheduled || disposed) return;
        scheduled = true;
        queueMicrotask(flush);
    }

    function refresh() {
        fullRefresh = true;
        schedule();
    }

    function messageChanged(index) {
        if (index != null && Number.isInteger(Number(index))) dirtyMessages.add(Number(index));
        schedule();
    }

    function onGenerationStarted(type, dryRun) {
        if (type !== 'continue' || dryRun === true) return;
        continuingIndex = (getContext()?.chat?.length ?? 0) - 1;
        schedule();
    }

    function onGenerationEnded() {
        continuingIndex = -1;
        schedule();
    }

    function replyChanged(index) {
        quickOrder.refresh();
        messageChanged(index);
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
        chatNode = document.getElementById('chat');
        if (chatNode) observer?.observe(chatNode, {
            childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['mesid'],
        });
    }

    function markNode(node) {
        if (node.nodeType === 1 && node.matches(MESSAGE_NODE)) {
            dirtyMessages.add(Number(node.getAttribute('mesid')));
        }
    }

    function collectMutations(records) {
        for (const { type, target, addedNodes, removedNodes } of records) {
            if (target === chatNode) {
                for (const node of addedNodes) markNode(node);
                for (const node of removedNodes) markNode(node);
                continue;
            }
            if (type === 'childList' && [...addedNodes, ...removedNodes]
                .every(node => node.nodeType === 1 && node.hasAttribute('data-str-own'))) continue;
            const element = target.nodeType === 1 ? target : target.parentElement;
            const message = element?.closest(MESSAGE_NODE);
            if (message?.parentElement === chatNode) markNode(message);
        }
    }

    // Перевод и служебные реплики могут обновить DOM без события ST.
    const observer = typeof MutationObserver === 'function' ? new MutationObserver(records => {
        collectMutations(records);
        if (dirtyMessages.size) schedule();
    }) : null;
    for (const event of CHANGE_EVENTS) subscribe(event, messageChanged);
    subscribe('MESSAGE_DELETED', schedule);
    subscribe('MORE_MESSAGES_LOADED', refresh);
    subscribe('MESSAGE_RECEIVED', replyChanged);
    subscribe('APP_READY', () => {
        observeChat();
        quickOrder.refresh();
        void orderStore.recover();
        refresh();
    });
    subscribe('CHAT_CHANGED', () => {
        onChatChanged?.();
        quickOrder.chatChanged();
        void orderStore.chatChanged();
        observeChat();
        chatChanged = true;
        onGenerationEnded();
    });
    subscribe('CHAT_RENAMED', renameOrders);
    subscribe('CHARACTER_MESSAGE_RENDERED', replyChanged);
    subscribe('GENERATION_STARTED', quickOrder.generationStarted);
    subscribe('GENERATION_AFTER_COMMANDS', (type, options, dryRun) => {
        quickOrder.start(type, options, dryRun);
        onGenerationStarted(type, dryRun);
    });
    subscribe('TOOL_CALLS_PERFORMED', quickOrder.toolsPerformed);
    subscribe('TOOL_CALLS_RENDERED', quickOrder.refresh);
    subscribe('GROUP_WRAPPER_STARTED', quickOrder.groupStarted);
    subscribe('GROUP_MEMBER_DRAFTED', quickOrder.groupMemberDrafted);
    subscribe('GROUP_WRAPPER_FINISHED', quickOrder.groupFinished);
    subscribe('GENERATION_ENDED', () => {
        quickOrder.refresh();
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
