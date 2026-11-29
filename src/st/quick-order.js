import { BALANCE } from '../core/balance.js?v=0.9.0';
import { createReplyTracker, isReplyGeneration, updateReplyTracker } from '../core/quick.js?v=0.9.0';
import { button, el } from '../ui/dom.js?v=0.9.0';

function isReplyType(type, actual) {
    if (type === 'continue') return ['continue', 'append', 'appendFinal'].includes(actual);
    if (type === 'regenerate') return actual === 'regenerate' || actual === 'normal';
    return (type ?? 'normal') === actual;
}

function isCharacterMessage(message) {
    return Boolean(message && !message.is_user && !message.is_system);
}

function hasReply(message, previous) {
    if (!isCharacterMessage(message)) return false;
    const text = (message.mes ?? '').trim().slice(previous?.text.length ?? 0).trim();
    const mediaCount = message.extra?.media?.length ?? 0;
    return Boolean((text && text !== '...') || mediaCount > (previous?.mediaCount ?? 0));
}

export function createQuickOrder(openQuick, getContext) {
    let generation = null;
    let resume = null;
    let endTimer = null;
    let form = null;
    let controls = null;

    function createControls() {
        const row = el('div', 'str-quick-order');
        const order = button('str-quick-order-button', '', () => {
            if (resume) resume();
            else if (generation && stopVisible()) openQuick(generation);
        });
        const icon = el('span', null, '🍳');
        icon.setAttribute('aria-hidden', 'true');
        const label = el('span');
        order.append(icon, label);
        row.append(order);
        return { row, order, label };
    }

    function stopVisible() {
        const stop = form?.querySelector('#mes_stop');
        return !!stop?.getClientRects().length && getComputedStyle(stop).visibility === 'visible';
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
        const visible = !!generation && stopVisible();
        if (!form) return;
        const { row, label } = controls;
        const hidden = !resume && !visible;
        if (row.hidden !== hidden) row.hidden = hidden;
        const text = resume ? 'Продолжить готовку' : `Быстрый заказ · ~${BALANCE.quick.orderSec} с`;
        if (label.textContent !== text) label.textContent = text;
    }

    function transition(event) {
        if (!generation) return;
        generation.tracker = updateReplyTracker(generation.tracker, event);
        const { reply } = generation.tracker;
        if (reply === 'waiting') return;
        clearTimeout(endTimer);
        endTimer = null;
        const ticket = generation;
        generation = null;
        ticket.reply = reply;
        ticket.listener?.(reply);
        refresh();
    }

    function currentStream(context) {
        const stream = context?.streamingProcessor;
        if (stream && stream !== generation.previousStream &&
            isReplyType(generation.type, stream.type)) return stream;
        return null;
    }

    function finish(hasReply) {
        transition({ type: 'end', hasReply });
        const ticket = generation;
        // ST может отправить GENERATION_ENDED непосредственно перед GENERATION_STOPPED.
        endTimer = setTimeout(() => {
            if (generation === ticket) transition({ type: 'settle' });
        }, 0);
    }

    function matchesMessage(chat, index) {
        if (!Number.isInteger(index) || index < generation.firstIndex || !isCharacterMessage(chat?.[index])) return false;
        if (generation.type === 'continue' || generation.type === 'swipe') return index === generation.firstIndex;
        // ST может добавить сообщение игрока уже после GENERATION_AFTER_COMMANDS.
        return !chat.slice(generation.firstIndex, index).some(isCharacterMessage);
    }

    function streamReply(context, stream) {
        return !generation.signal?.aborted && stream.isFinished === true && !stream.isStopped &&
            !stream.abortController?.signal?.aborted && !stream.toolCalls?.length &&
            matchesMessage(context.chat, stream.messageId) &&
            hasReply(context.chat[stream.messageId], generation.previousReply);
    }

    function end() {
        if (!generation || generation.tracker.ended) return true;
        const context = getContext();
        const stream = currentStream(context);
        // ENDED не сообщает тип запроса. Остановка нашего потока видна в его процессоре.
        if (generation.overlapped && !stream?.isStopped) return false;
        // ST снимает блокировку после записи финального текста, до CHARACTER_MESSAGE_RENDERED.
        const completed = stream ? streamReply(context, stream) : undefined;
        finish(generation.signal?.aborted ? false : completed);
        return true;
    }

    const observer = typeof MutationObserver === 'function' ? new MutationObserver(refresh) : null;
    refresh();

    return {
        refresh,
        start(type, options, dryRun) {
            if (!isReplyGeneration(type, options, dryRun)) {
                if (generation && dryRun !== true) generation.overlapped = true;
                return;
            }
            if (generation?.tracker.ended) transition({ type: 'settle' });
            if (generation && !generation.tracker.followup) transition({ type: 'interrupted' });
            const context = getContext();
            if (generation) transition({ type: 'stage' });
            else generation = { reply: 'waiting', tracker: createReplyTracker(), listener: null };
            generation.type = type;
            generation.signal = options?.signal;
            generation.previousStream = context?.streamingProcessor;
            const length = context?.chat?.length ?? 0;
            const replacesMessage = ['swipe', 'continue', 'regenerate'].includes(type);
            generation.firstIndex = replacesMessage ? Math.max(0, length - 1) : length;
            const previous = type === 'continue' ? context?.chat?.[generation.firstIndex] : null;
            generation.previousReply = previous ? {
                text: (previous.mes ?? '').trim(),
                mediaCount: previous.extra?.media?.length ?? 0,
            } : null;
            refresh();
        },
        message(index, type) {
            if (!generation || generation.tracker.ended || generation.tracker.followup ||
                !isReplyType(generation.type, type)) return false;
            const context = getContext();
            if (!matchesMessage(context?.chat, index)) return false;
            const stream = currentStream(context);
            if (stream && (!generation.overlapped || stream.messageId !== index || stream.toolCalls?.length ||
                !stream.isFinished && !stream.isStopped)) return false;
            const completed = stream ? streamReply(context, stream)
                : !generation.signal?.aborted && hasReply(context.chat[index], generation.previousReply);
            if (!generation.overlapped) {
                transition({ type: 'message', hasReply: completed });
                return false;
            }
            finish(completed);
            return true;
        },
        end,
        stop() { transition({ type: 'stop' }); },
        followup() { transition({ type: 'followup' }); },
        setResume(callback) {
            resume = callback;
            refresh();
            if (resume) controls?.order.focus({ preventScroll: true });
        },
        scrollToReply() {
            const chat = document.getElementById('chat');
            if (chat) chat.scrollTop = chat.scrollHeight;
        },
        dispose() {
            observer?.disconnect();
            clearTimeout(endTimer);
            controls?.row.remove();
        },
    };
}
