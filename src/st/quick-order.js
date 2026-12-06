import { BALANCE } from '../core/balance.js?v=0.11.0';
import { isReplyGeneration, replyStatus } from '../core/quick.js?v=0.11.0';
import { button, el } from '../ui/dom.js?v=0.11.0';

const REPLY_CHECK_MS = 500;
const REPLY_IDLE_MS = 2 * REPLY_CHECK_MS;
const REPLACED_MESSAGE_TYPES = new Set(['swipe', 'continue', 'regenerate']);

function messageSnapshot(message) {
    return {
        text: message?.mes?.trim() ?? '',
        mediaCount: message?.extra?.media?.length ?? 0,
        swipeCount: message?.swipes?.length ?? 0,
        sentAt: message?.send_date,
    };
}

function replyPresent(chat, { firstIndex, previous, type }, incompleteIndex) {
    // После системной записи инструмента ищем только реплики следующего шага.
    for (let index = chat.length - 1; index >= firstIndex; index--) {
        const message = chat[index];
        if (message?.extra?.tool_invocations) break;
        if (!message || message.is_user || message.is_system || index === incompleteIndex) continue;
        const current = messageSnapshot(message);
        const baseline = index === firstIndex ? previous : null;
        if (baseline && type === 'continue') {
            const added = current.text.slice(baseline.text.length).trim();
            if ((added && added !== '...') || current.mediaCount > baseline.mediaCount) return true;
            continue;
        }
        const nonempty = (current.text && current.text !== '...') || current.mediaCount > 0;
        if (nonempty && (!baseline || current.text !== baseline.text || current.sentAt !== baseline.sentAt ||
            current.swipeCount !== baseline.swipeCount || current.mediaCount !== baseline.mediaCount)) return true;
    }
    return false;
}

export function createQuickOrder(openQuick, getContext, chatKey) {
    let offer = null;
    let ticket = null;
    let resume = null;
    let pollTimer = null;
    let idleSince = null;
    let generationEpoch = 0;
    let groupGenerating = false;
    let toolMessage = null;
    let form = null;
    let controls = null;

    function stopVisible() {
        const stop = form?.querySelector('#mes_stop');
        return Boolean(stop?.getClientRects().length && getComputedStyle(stop).visibility === 'visible');
    }

    function isGenerating(context) {
        const stream = context?.streamingProcessor;
        return groupGenerating || stopVisible() || document.body?.dataset.generating === 'true' || context?.isGenerating === true ||
            Boolean(stream && !stream.isStopped && !stream.abortController?.signal?.aborted &&
                (!stream.isFinished || stream.toolCalls?.length));
    }

    function replyAfterGeneration(context) {
        if (ticket.groupMemberReply) return true;
        const stream = ticket.stream;
        const incomplete = stream?.isStopped || stream?.abortController?.signal?.aborted;
        return replyPresent(context?.chat ?? [], ticket, incomplete ? stream.messageId : undefined);
    }

    function openOffer() {
        if (resume) {
            resume();
            return;
        }
        if (!offer || ticket || !stopVisible() || offer.sourceKey !== chatKey(getContext())) return;
        ticket = { ...offer, reply: 'waiting', listener: null, stopped: false };
        offer = null;
        openQuick(ticket);
        refresh();
    }

    function canReadReply(replyTicket) {
        return replyTicket?.reply === 'ready' && replyTicket.sourceKey === chatKey(getContext());
    }

    function createControls() {
        const row = el('div', 'str-quick-order');
        const order = button('str-quick-order-button', '', openOffer);
        const icon = el('span', null, '🍳');
        icon.setAttribute('aria-hidden', 'true');
        const label = el('span');
        order.append(icon, label);
        row.append(order);
        return { row, order, label };
    }

    function stopPolling() {
        clearTimeout(pollTimer);
        pollTimer = null;
        idleSince = null;
    }

    function finish(status) {
        stopPolling();
        ticket.reply = status;
        ticket.listener?.(status);
    }

    function beginGeneration(context) {
        if (ticket?.reply === 'waiting' && ticket.epoch === generationEpoch) {
            ticket.previousEpochReply = (idleSince !== null || !isGenerating(context)) && replyAfterGeneration(context);
        }
        generationEpoch++;
        idleSince = null;
        offer = null;
    }

    function checkReply(context, generating) {
        if (ticket?.reply !== 'waiting' || document.hidden) {
            stopPolling();
            return;
        }
        if (ticket.sourceKey !== chatKey(context)) {
            finish('failed');
            return;
        }

        const currentEpoch = ticket.epoch === generationEpoch;
        const stream = context?.streamingProcessor;
        if (currentEpoch && stream && isReplyGeneration(stream.type)) ticket.stream = stream;
        if (generating) idleSince = null;
        else {
            idleSince ??= Date.now();
            // ST может снять блокировку на переходе между двумя шагами одной генерации.
            if (Date.now() - idleSince >= REPLY_IDLE_MS) {
                const hasReply = currentEpoch ? replyAfterGeneration(context) : ticket.previousEpochReply;
                finish(replyStatus({ generating, hasReply, stopped: ticket.stopped }));
                return;
            }
        }
        pollTimer ??= setTimeout(() => {
            pollTimer = null;
            refresh();
        }, REPLY_CHECK_MS);
    }

    function refresh() {
        const nextForm = document.getElementById('send_form');
        if (nextForm !== form) {
            observer?.disconnect();
            controls?.row.remove();
            form = nextForm;
            if (form) {
                controls ??= createControls();
                form.append(controls.row);
                observer?.observe(form, { subtree: true, childList: true, attributes: true, attributeFilter: ['style', 'class', 'hidden'] });
            }
        }
        const context = getContext();
        const generating = isGenerating(context);
        checkReply(context, generating);
        if (offer && !generating && replyPresent(context?.chat ?? [], offer)) offer = null;
        if (!form) return;
        const visible = Boolean(offer && !ticket && stopVisible());
        const { row, label } = controls;
        const hidden = !resume && !visible;
        if (row.hidden !== hidden) row.hidden = hidden;
        const text = resume ? 'Продолжить готовку' : `Быстрый заказ · ~${BALANCE.quick.orderSec} с`;
        if (label.textContent !== text) label.textContent = text;
    }

    const observer = typeof MutationObserver === 'function' ? new MutationObserver(refresh) : null;
    document.addEventListener('visibilitychange', refresh);
    refresh();

    return {
        refresh,
        generationStarted(type, _options, dryRun) {
            if (type === 'quiet' || dryRun === true) return;
            const context = getContext();
            // ST запускает продолжение после записи результата инструмента отдельным событием STARTED.
            const continuesTool = type === 'normal' && toolMessage && toolMessage === context?.chat?.at(-1) &&
                ticket?.sourceKey === chatKey(context);
            toolMessage = null;
            if (groupGenerating || continuesTool) {
                idleSince = null;
                return;
            }
            beginGeneration(context);
        },
        groupStarted({ type }) {
            if (type === 'quiet') return;
            beginGeneration(getContext());
            groupGenerating = true;
            refresh();
        },
        groupMemberDrafted() {
            const context = getContext();
            if (groupGenerating && ticket?.reply === 'waiting' && ticket.epoch === generationEpoch &&
                ticket.sourceKey === chatKey(context)) {
                // Запись инструмента следующего участника не должна скрыть готовую реплику предыдущего.
                ticket.groupMemberReply = replyAfterGeneration(context);
            }
            refresh();
        },
        groupFinished({ type }) {
            if (type === 'quiet') return;
            groupGenerating = false;
            refresh();
        },
        start(type, options, dryRun) {
            if (!ticket && isReplyGeneration(type, options, dryRun)) {
                const context = getContext();
                const chat = context?.chat ?? [];
                const replaces = REPLACED_MESSAGE_TYPES.has(type);
                const firstIndex = replaces ? Math.max(0, chat.length - 1) : chat.length;
                offer = { sourceKey: chatKey(context), epoch: generationEpoch, firstIndex, type,
                    previous: replaces ? messageSnapshot(chat[firstIndex]) : null };
            } else if (!isGenerating(getContext())) offer = null;
            refresh();
        },
        toolsPerformed() {
            const context = getContext();
            if (ticket?.reply === 'waiting' && ticket.epoch === generationEpoch && ticket.sourceKey === chatKey(context)) {
                const message = context?.chat?.at(-1);
                if (message?.is_system && message.extra?.tool_invocations) toolMessage = message;
            }
            refresh();
        },
        stop() {
            if (ticket?.reply === 'waiting' && ticket.epoch === generationEpoch) ticket.stopped = true;
            toolMessage = null;
            offer = null;
            refresh();
        },
        chatChanged() {
            groupGenerating = false;
            offer = null;
            toolMessage = null;
            if (ticket?.reply === 'waiting') finish('failed');
            else ticket?.listener?.('chat-changed');
            refresh();
        },
        release(closedTicket) {
            if (ticket !== closedTicket) return;
            ticket = null;
            toolMessage = null;
            refresh();
        },
        setResume(callback) {
            resume = callback;
            refresh();
            if (resume) controls?.order.focus({ preventScroll: true });
        },
        canReadReply,
        scrollToReply(closedTicket) {
            if (!canReadReply(closedTicket)) return;
            const chat = document.getElementById('chat');
            if (chat) chat.scrollTop = chat.scrollHeight;
        },
        dispose() {
            observer?.disconnect();
            document.removeEventListener('visibilitychange', refresh);
            stopPolling();
            controls?.row.remove();
        },
    };
}
