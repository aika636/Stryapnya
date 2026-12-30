import { BALANCE } from '../core/balance.js?v=0.12.0';
import { doseWarning } from '../core/verbs/dose.js?v=0.12.0';
import { button, el, updateElement } from './dom.js?v=0.12.0';

const rules = BALANCE.dose;
export const DOSE_GRIP = { x: 56, y: 117, width: 64, height: 48 };
const OKROSHKA_GRIP = { x: 43, y: 177, width: 44, height: 46 };
export const WINE_GRIP = { x: 48, y: 163, width: 36, height: 52 };
const LOW_VESSEL_GRIPS = new Set(['cupcake_batter', 'waffle_batter', 'pancake_batter', 'caesar_dressing', 'donut_glaze',
    'punch', 'milk', 'coffee', 'ramen_broth', 'milkshake', 'syrup', 'water', 'peas', 'sushi_rice', 'semolina', 'sugar',
    'mayonnaise', 'buttercream', 'maple', 'soy_sauce', 'batter']);
const LOW_VESSEL_BOUNDS = { left: 7, right: 88, top: 93, bottom: 202 };
const MASH_MILK_GRIP = { x: 54, y: 170, width: 56, height: 45 };
const MOON_MILK_GRIP = { right: 96, bottom: 156 };
const TRIFLE_SYRUP_GRIP = { right: 110, bottom: 148 };
const OKROSHKA_LABELS = { kvass: 'Влить квас', kefir: 'Влить кефир', mineral_water: 'Добавить минералку' };
const SOURCE_HINT = {
    kvass: 'Наклони бутылку с квасом и лей до метки',
    kefir: 'Наклони пачку с кефиром и лей до метки',
    mineral_water: 'Добавь минеральную воду до метки',
    red_wine: 'Наклони открытую бутылку над кастрюлей и лей до метки',
    mulled_ladle: 'Потяни половник вниз · зачерпни и лей до метки',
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
    if (LOW_VESSEL_GRIPS.has(source) && !rice) {
        const { left, right, top, bottom } = LOW_VESSEL_BOUNDS;
        return point.x >= left && point.x <= right && point.y >= top && point.y <= bottom;
    }
    const grip = Object.hasOwn(OKROSHKA_LABELS, source) ? OKROSHKA_GRIP
        : { red_wine: WINE_GRIP, mash_milk: MASH_MILK_GRIP }[source] ?? DOSE_GRIP;
    let bounds;
    if (source === 'milk' && rice) bounds = MOON_MILK_GRIP;
    if (source === 'chocolate' && vessel === 'trifle') bounds = TRIFLE_SYRUP_GRIP;
    const top = grip.y - grip.height / 2;
    const left = grip.x - grip.width / 2;
    const right = bounds?.right ?? grip.x + grip.width / 2;
    const bottom = bounds?.bottom ?? grip.y + grip.height / 2;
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
    if (state.used) return 'Можно долить или закончить наливать';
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
        refresh(state, paused, stepId) {
            updateElement(row, { hidden: !state });
            updateElement(status, { hidden: !state });
            updateElement(hold, { disabled: paused || !state || state.phase === 'dripping' });
            const pourLabel = stepId === 'pour_blini' ? 'Налить тесто' : OKROSHKA_LABELS[state?.source] ?? 'Лить';
            const finishLabel = stepId === 'pour_blini' ? 'Закончить наливать тесто' : 'Готово';
            updateElement(hold, { textContent: pourLabel });
            updateElement(done, { textContent: finishLabel, disabled: paused || !state || this.held || state.phase !== 'dry' });
            if (state) {
                const count = state.used + Number(state.phase !== 'dripping');
                const text = `Доза ${count} из ${state.doses}`;
                if (status.textContent !== text) status.textContent = text;
            }
        },
    };
}
