import { lastPanSide, panSideResult } from '../core/verbs/turn.js?v=0.10.0';
import { button, el, updateElement } from './dom.js?v=0.10.0';

export const PAN_HINT = 'Держи — подсмотри низ · вверх — перевернуть · вниз — снять';
const UNDERSIDE = { pale: 'бледный', golden: 'румяный', overdone: 'тёмный', burnt: 'подгорел' };

function statusText(state) {
    if (state.flight) return state.flight.tossed ? 'Кусочек выпрыгнул!' : 'Переворот!';
    const side = `Сторона ${state.side + 1} из ${state.windows.length}`;
    if (state.held) return `${side} · низ ${UNDERSIDE[panSideResult(state).outcome]}`;
    return lastPanSide(state) ? `${side} · сними, когда низ румяный` : side;
}

export function createPanControls(action) {
    const row = el('div', 'str-pan-actions');
    const status = el('div', 'str-pan-status');
    status.setAttribute('role', 'status');
    const lift = button('str-btn str-pan-lift', 'Приподнять');
    const flip = button('str-btn str-pan-flip', 'Перевернуть', () => action({ flip: true }));
    const remove = button('str-btn str-pan-remove', 'Снять', () => action({ remove: true }));
    row.append(lift, flip, remove);
    let pointer = null;
    let key = null;

    function release() {
        const captured = pointer;
        pointer = key = null;
        if (captured !== null && lift.hasPointerCapture?.(captured)) lift.releasePointerCapture(captured);
        if (lift.getAttribute('aria-pressed') !== 'false') lift.setAttribute('aria-pressed', 'false');
    }

    lift.addEventListener('pointerdown', event => {
        if (lift.disabled || pointer !== null || event.button !== 0) return;
        pointer = event.pointerId;
        lift.setPointerCapture?.(pointer);
        lift.setAttribute('aria-pressed', 'true');
    });
    for (const eventName of ['pointerup', 'pointercancel', 'lostpointercapture']) {
        lift.addEventListener(eventName, event => { if (event.pointerId === pointer) release(); });
    }
    lift.addEventListener('keydown', event => {
        if (lift.disabled || (event.key !== ' ' && event.key !== 'Enter')) return;
        event.preventDefault();
        key = event.key;
        lift.setAttribute('aria-pressed', 'true');
    });
    lift.addEventListener('keyup', event => { if (event.key === key) release(); });
    lift.addEventListener('blur', release);
    release();

    return {
        row, status, release,
        get held() { return pointer !== null || key !== null; },
        refresh(state, paused, compact = false) {
            const disabled = paused || !state || Boolean(state.flight);
            updateElement(row, { hidden: !state });
            updateElement(status, { hidden: !state });
            updateElement(lift, { disabled });
            updateElement(flip, { disabled: disabled || lastPanSide(state), hidden: compact && Boolean(state) && lastPanSide(state) });
            updateElement(remove, { disabled: disabled || !lastPanSide(state), hidden: compact && Boolean(state) && !lastPanSide(state) });
            if (state) {
                const text = statusText(state);
                if (status.textContent !== text) status.textContent = text;
            }
        },
    };
}
