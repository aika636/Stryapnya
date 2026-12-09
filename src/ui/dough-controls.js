import { BALANCE } from '../core/balance.js?v=0.11.0';
import { COOKIE_FORMS } from '../core/verbs/shape.js?v=0.11.0';
import { OVEN_TRAY, ovenCanRotate } from '../core/oven.js?v=0.11.0';

export function shapeHint(state) {
    const count = `${state.pressure.length + 1}/${state.presses}`;
    if (state.form === 'sushi_roll') return `Прижми коврик, отпусти на зелёном · ${count}`;
    if (state.form === 'pizza') return `Прижми и раскатай до зелёного контура · ${count}`;
    if (state.form === 'cutlet') return `Прижми фарш до зелёного контура · ${count}`;
    if (['pelmeni', 'vareniki'].includes(state.form)) return `Прижми шов, отпусти на зелёном · ${count}`;
    if (state.form === 'doughnut') return `Прижми вырубку, отпусти на зелёном · ${count}`;
    if (COOKIE_FORMS.includes(state.form)) return `Прижми формочку, отпусти на зелёном · ${count}`;
    return `Нажми до контура и отпусти · ${count}`;
}

export function ovenHint(state) {
    if (state.phase === 'ready') return 'Задвинь противень вверх';
    if (ovenCanRotate(state)) return 'Один край темнеет · проведи по противню вбок';
    if (state.zone === 'golden') return 'Корочка готова · потяни противень вниз';
    if (state.zone === 'overdone' || state.zone === 'burnt') return 'Доставай, пока корочка не сгорела';
    if (state.t > state.rotateUntil && !state.rotated) return 'Корочка неровная · дождись золотой зоны';
    return 'Следи за корочкой в окошке';
}

export function hitsOvenTray(point, phase) {
    const center = phase === 'ready' ? OVEN_TRAY.rest : OVEN_TRAY.inside;
    return Math.abs(point.x - center.x) <= OVEN_TRAY.hitX && Math.abs(point.y - center.y) <= OVEN_TRAY.hitY;
}

export function ovenIntent(start, end, phase) {
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    if (phase === 'ready') return dy <= -BALANCE.oven.trayTravelPx && Math.abs(dy) > Math.abs(dx) ? { lower: true } : null;
    if (dy >= BALANCE.oven.trayTravelPx && Math.abs(dy) > Math.abs(dx)) return { lift: true };
    if (Math.abs(dx) >= BALANCE.oven.rotateTravelPx && Math.abs(dx) >= Math.abs(dy)) return { rotate: true };
    return null;
}
