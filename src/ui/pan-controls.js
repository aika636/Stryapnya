import { lastPanSide, pancakeBubbles, panHasSparks, panSideResult } from '../core/verbs/turn.js?v=0.11.0';
import { DISH_OUTCOMES } from '../data/dish-outcomes.js?v=0.11.0';
import { button, el, updateElement } from './dom.js?v=0.11.0';

export const PAN_HINT = 'Держи — подсмотри низ · вверх — перевернуть · вниз — снять';
const UNDERSIDE = { pale: 'бледный', golden: 'румяный', overdone: 'тёмный', burnt: 'подгорел' };

export function panHint(state, compact) {
    if (state.product === 'wok') return lastPanSide(state)
        ? 'Сдвинь вок вниз, когда лапша прогреется'
        : 'Проведи вверх, чтобы подбросить лапшу';
    if (state.product === 'shashlik') {
        return lastPanSide(state) ? 'Сдвинь шампур с огня' : 'Проведи вверх, чтобы повернуть шампур';
    }
    if (state.phase === 'ready') return 'Коснись сковороды, чтобы разбить яйцо';
    if (state.windows.length === 1 && DISH_OUTCOMES.pan[state.product]) return 'Сдвинь сковороду с огня, когда будет готово';
    if (['fried_potatoes', 'pilaf_zirvak'].includes(state.product)) return lastPanSide(state)
        ? 'Сдвинь сковороду с огня, когда появится корочка'
        : 'Подбрось сковороду вверх, чтобы перемешать';
    if (state.product === 'steak_vegetables') return lastPanSide(state)
        ? 'Сними овощи, когда подрумянятся'
        : 'Коротко сдвинь сковороду вверх, чтобы перемешать овощи';
    if (state.product === 'tacos') return lastPanSide(state)
        ? 'Сдвинь сковороду с огня, когда фарш подрумянится'
        : 'Коротко сдвинь сковороду вверх, чтобы перемешать фарш';
    if (!compact) return PAN_HINT;
    return lastPanSide(state) ? 'Держи — подсмотри низ · сдвинь, чтобы снять'
        : 'Держи — подсмотри низ · флик вверх — переворот';
}

function statusText(state) {
    if (state.phase === 'ready') return 'Яйцо в скорлупе';
    if (panHasSparks(state)) return state.product === 'shashlik' ? 'Угли искрят!' : 'Со сковороды вылетели искры!';
    if (pancakeBubbles(state)) return state.elapsed >= state.windows[0].start
        ? 'Пузырьки лопаются · переворачивай' : 'Появляются пузырьки';
    const labels = DISH_OUTCOMES.pan[state.product]?.labels;
    if (state.product === 'wok') {
        if (state.flight) return 'Лапша в воздухе!';
        const stage = panSideResult(state).outcome;
        if (stage === 'pale') return lastPanSide(state) ? 'Прогревай лапшу' : 'Обжаривай овощи';
        if (stage === 'golden') return lastPanSide(state) ? 'Пора снимать' : 'Подбрось лапшу!';
        return labels[stage];
    }
    if (state.product === 'steak_vegetables') {
        if (state.flight) return 'Перемешиваем овощи';
        if (state.held) return labels[panSideResult(state).outcome];
        return lastPanSide(state) ? 'Овощи перемешаны · дождись румянца' : 'Обжариваем перец и спаржу';
    }
    if (state.product === 'tacos') {
        if (state.flight) return 'Перемешиваем фарш';
        if (state.held) return labels[panSideResult(state).outcome];
        return lastPanSide(state) ? 'Фарш перемешан · дождись корочки' : 'Обжариваем фарш';
    }
    if (state.windows.length === 1 && labels) return labels[panSideResult(state).outcome];
    if (state.flight && state.product === 'steak') return 'Переворачиваем стейк';
    if (state.flight && state.product === 'taco_shells') return 'Переворачиваем лепёшки';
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
    const crack = button('str-btn str-pan-crack', 'Разбить яйцо', () => action({ crack: true }));
    row.append(crack, lift, flip, remove);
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
            const ready = state?.phase === 'ready';
            const singleSide = Boolean(state && DISH_OUTCOMES.pan[state.product]);
            updateElement(row, { hidden: !state });
            updateElement(status, { hidden: !state });
            updateElement(crack, { disabled: disabled || !ready, hidden: !ready });
            updateElement(lift, { disabled: disabled || ready, hidden: ready });
            let flipLabel = 'Перевернуть';
            if (['fried_potatoes', 'pilaf_zirvak', 'tacos', 'steak_vegetables'].includes(state?.product)) flipLabel = 'Перемешать';
            if (state?.product === 'wok') flipLabel = 'Подбросить';
            if (state?.product === 'shashlik') flipLabel = 'Повернуть';
            if (state?.product === 'sprat_toast') flipLabel = 'Перевернуть ломтики';
            if (state?.product === 'meatballs') flipLabel = 'Перевернуть тефтели';
            if (state?.product === 'blini') flipLabel = 'Перевернуть блин';
            updateElement(flip, { textContent: flipLabel, disabled: disabled || lastPanSide(state),
                hidden: ready || (compact || singleSide) && Boolean(state) && lastPanSide(state) });
            const removeLabel = { sprat_toast: 'Снять гренки', meatballs: 'Снять тефтели', blini: 'Снять блин' };
            updateElement(remove, { textContent: removeLabel[state?.product] ?? 'Снять', disabled: disabled || ready || !lastPanSide(state),
                hidden: ready || compact && Boolean(state) && !lastPanSide(state) });
            if (state) {
                const text = statusText(state);
                if (status.textContent !== text) status.textContent = text;
            }
        },
    };
}
