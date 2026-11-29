import { BALANCE } from '../core/balance.js?v=0.7.0';
import { isReplyGeneration } from '../core/quick.js?v=0.7.0';
import { button, el } from '../ui/dom.js?v=0.7.0';

export function createQuickOrder(openQuick) {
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
        if (visible) generation.seenStop = true;
        else if (generation?.seenStop) endSoon();
        if (!form) return;
        const { row, label } = controls;
        const hidden = !resume && !visible;
        if (row.hidden !== hidden) row.hidden = hidden;
        const text = resume ? 'Продолжить готовку' : `Быстрый заказ · ~${BALANCE.quick.orderSec} с`;
        if (label.textContent !== text) label.textContent = text;
    }

    function finish(reply) {
        clearTimeout(endTimer);
        endTimer = null;
        const ticket = generation;
        generation = null;
        if (ticket) {
            ticket.reply = reply;
            ticket.listener?.(reply);
        }
        refresh();
    }

    function endSoon() {
        if (!generation || endTimer !== null) return;
        // ST может отправить GENERATION_ENDED непосредственно перед GENERATION_STOPPED.
        endTimer = setTimeout(() => finish('ready'), 0);
    }

    const observer = typeof MutationObserver === 'function' ? new MutationObserver(refresh) : null;
    refresh();

    return {
        refresh,
        start(type, options, dryRun) {
            if (!isReplyGeneration(type, options, dryRun)) {
                // STARTED также приходит перед обработкой слэш-команд, которые могут отменить запуск.
                if (dryRun !== true && generation && !generation.seenStop) finish('cancelled');
                return;
            }
            if (endTimer !== null) finish('ready');
            generation ??= { reply: 'waiting', seenStop: false, listener: null };
            refresh();
        },
        message(_index, type) {
            if (type !== 'first_message' && isReplyGeneration(type)) endSoon();
        },
        end: endSoon,
        stop() { finish('cancelled'); },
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
