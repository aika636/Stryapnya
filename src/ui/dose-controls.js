import { BALANCE } from '../core/balance.js?v=0.11.0';
import { doseWarning } from '../core/verbs/dose.js?v=0.11.0';
import { button, el, updateElement } from './dom.js?v=0.11.0';

const rules = BALANCE.dose;
export const DOSE_GRIP = { x: 56, y: 117, width: 64, height: 48 };
const BATTER_GRIP = { right: 88, bottom: 158 };
const MOON_MILK_GRIP = { right: 96, bottom: 156 };
const TRIFLE_SYRUP_GRIP = { right: 110, bottom: 148 };
const SOURCE_HINT = {
    fondant_batter: 'Наклони миску и заполни форму до метки',
    latte_milk: 'Наклони питчер и оставь немного пены для рисунка',
    soy_sauce: 'Наклони бутылку · лей соевый соус до метки',
    ramen_broth: 'Налей бульон в миску с лапшой до риски',
    milkshake: 'Налей клубничный коктейль до метки',
    mash_milk: 'Налей молоко к картофелю до риски',
    donut_glaze: 'Наклони кувшин · полей пончики глазурью до риски',
    waffle_batter: 'Разлей тесто по двум половинкам до метки',
    cupcake_batter: 'Разлей тесто по трём формочкам до риски',
    buttercream: 'Потяни мешок вниз · отпусти, когда спирали дойдут до риски',
    peas: 'Наклони ёмкость · всыпь горошек до риски',
    mayonnaise: 'Наклони пакет · добавь майонез до риски',
    coffee: 'Пропитай савоярди кофе до метки',
    pancake_batter: 'Налей тесто кругом · размер зависит от дозы',
    maple: 'Полей стопку кленовым сиропом до риски',
    milk: 'Тяни кувшин вниз · лей до риски',
    chocolate: 'Наклони кувшин · полей десерт до риски',
    semolina: 'Наклони пакет слегка · нужна тонкая струйка',
    batter: 'Наклони миску с тестом · лей до риски',
    sugar: 'Потяни пакет вниз до метки',
    water: 'Наклони кувшин с водой · лей до риски',
    syrup: 'Наклони кувшинчик с сиропом · лей до риски',
    punch: 'Наклони котелок · наполни две кружки',
};

export function hitsDoseSource(point, { source, rice, vessel } = {}) {
    let bounds;
    if (source === 'batter') bounds = BATTER_GRIP;
    if (source === 'milk' && rice) bounds = MOON_MILK_GRIP;
    if (source === 'chocolate' && vessel === 'trifle') bounds = TRIFLE_SYRUP_GRIP;
    const top = DOSE_GRIP.y - DOSE_GRIP.height / 2;
    const left = DOSE_GRIP.x - DOSE_GRIP.width / 2;
    const right = bounds?.right ?? DOSE_GRIP.x + DOSE_GRIP.width / 2;
    const bottom = bounds?.bottom ?? DOSE_GRIP.y + DOSE_GRIP.height / 2;
    return point.x >= left && point.x <= right &&
        point.y >= top && point.y <= bottom;
}

export function doseTilt(start, point) {
    const travel = point.y - start.y - rules.tiltDeadZonePx;
    return Math.max(0, Math.min(1, travel / rules.tiltTravelPx));
}

export function doseHint(state) {
    if (state.phase === 'dripping') return 'Последние капли';
    if (state.amount >= rules.overFrom) return 'Через край · отпусти';
    if (state.amount > rules.exactThrough) return 'Выше метки · отпусти';
    if (state.amount >= rules.lowBelow) return 'У метки · отпусти';
    if (doseWarning(state)) return 'Струя слабеет · метка близко';
    if (state.used) return 'Можно долить или нажать «Готово»';
    return SOURCE_HINT[state.source];
}

export function createDoseControls(canHold, finish, cancel, onHold) {
    const row = el('div', 'str-dose-actions');
    const status = el('div', 'str-dose-status');
    const hold = button('str-btn str-btn-alt str-dose-hold', 'Лить');
    const done = button('str-btn str-dose-done', 'Готово', finish);
    let pointer = null;
    let key = null;
    row.append(hold, done);

    function release() {
        const captured = pointer;
        pointer = null;
        key = null;
        if (captured !== null && hold.hasPointerCapture?.(captured)) hold.releasePointerCapture(captured);
        hold.setAttribute('aria-pressed', 'false');
    }

    hold.addEventListener('pointerdown', event => {
        if (hold.disabled || !canHold() || pointer !== null || key !== null || event.button !== 0) return;
        pointer = event.pointerId;
        hold.setPointerCapture(pointer);
        hold.setAttribute('aria-pressed', 'true');
        onHold();
    });
    hold.addEventListener('pointerup', event => { if (pointer === event.pointerId) release(); });
    for (const name of ['pointercancel', 'lostpointercapture']) {
        hold.addEventListener(name, event => {
            if (pointer !== event.pointerId) return;
            release();
            cancel();
        });
    }
    hold.addEventListener('keydown', event => {
        if (![' ', 'Enter'].includes(event.key)) return;
        event.preventDefault();
        if (hold.disabled || !canHold() || pointer !== null || key !== null) return;
        key = event.key;
        hold.setAttribute('aria-pressed', 'true');
        onHold();
    });
    hold.addEventListener('keyup', event => { if (key === event.key) release(); });
    hold.addEventListener('blur', () => {
        if (key === null) return;
        release();
        cancel();
    });
    release();

    return {
        row, status, release,
        get held() { return pointer !== null || key !== null; },
        refresh(state, paused) {
            updateElement(row, { hidden: !state });
            updateElement(status, { hidden: !state });
            updateElement(hold, { disabled: paused || !state || state.phase === 'dripping' });
            updateElement(done, { disabled: paused || !state || this.held || state.phase !== 'dry' });
            if (state) {
                const count = state.used + Number(state.phase !== 'dripping');
                const text = `Доза ${count} из ${state.doses}`;
                if (status.textContent !== text) status.textContent = text;
            }
        },
    };
}
