import { BALANCE } from '../core/balance.js?v=0.13.1';
import { COOKIE_FORMS } from '../core/verbs/shape.js?v=0.13.1';
import { OVEN_TRAY, ovenCanRotate } from '../core/oven.js?v=0.13.1';

const ELEVEN_SHAPE_HINTS = {
    mimosa_open: 'Подними крышку консервы',
    mimosa_fish: 'Разомни рыбу вилкой',
    mimosa_grate: 'Натри овощи и белок',
    sprat_open: 'Открой банку шпрот',
    sprat_rub: 'Натри гренки чесноком',
    sprat_lift: 'Подхвати шпроты вилкой',
    meatballs: 'Скатай тефтели',
    blini_fold: 'Сложи блин',
};

export function shapeHint(state) {
    if (state.form === 'mimosa_yolk') {
        return `Отпусти у метки · ${state.pressure.length + 1} из ${state.presses}`;
    }
    const hint = ELEVEN_SHAPE_HINTS[state.form];
    if (hint) {
        return `${hint} · отпусти у метки · ${state.pressure.length + 1} из ${state.presses}`;
    }
    const count = `${state.pressure.length + 1}/${state.presses}`;
    if (state.form === 'herring_grate') {
        const vegetables = ['свёклу', 'картофель', 'морковь'];
        return `Натри ${vegetables[state.pressure.length]} · отпусти на зелёной метке · ${count}`;
    }
    if (state.form === 'ginger_roll' || state.form === 'medovik_roll') return `Прокати скалку, отпусти на зелёном · ${count}`;
    if (state.form === 'ginger_stamp') {
        const cutters = ['ёлку', 'звезду', 'человечка'];
        return `Прижми ${cutters[state.pressure.length]}, отпусти на зелёном · ${count}`;
    }
    if (state.form === 'taco_shells') {
        return `Прижми ${state.pressure.length ? 'вторую' : 'первую'} лепёшку, отпусти на зелёном · ${count}`;
    }
    if (state.form === 'khachapuri') {
        const actions = ['Раскатай овал', 'Заверни бортики', 'Защипни кончики'];
        return `${actions[state.pressure.length]} · отпусти на зелёном · ${count}`;
    }
    if (state.form === 'gnome_pockets') {
        const actions = ['Раскатай тесто', 'Разложи грибы', 'Сложи клапаны и защипни края'];
        return `${actions[state.pressure.length]} · отпусти на зелёном · ${count}`;
    }
    if (state.form === 'chebureki') {
        const actions = ['Раскатай тесто', 'Распредели фарш', 'Защипни край'];
        return `${actions[state.pressure.length]} до зелёной метки · ${count}`;
    }
    if (state.form === 'shawarma') {
        const folds = ['Подогни края', 'Накрой начинку', 'Сверни лаваш'];
        return `${folds[state.pressure.length]} · отпусти на зелёном · ${count}`;
    }
    if (state.form === 'shashlik') return `Нанижи мясо, отпусти на зелёном · ${count}`;
    if (state.form === 'sushi_roll') return `Прижми коврик, отпусти на зелёном · ${count}`;
    if (state.form === 'pizza') return `Прижми и раскатай до зелёного контура · ${count}`;
    if (state.form === 'cutlet') return `Прижми фарш до зелёного контура · ${count}`;
    if (['pelmeni', 'vareniki', 'khinkali'].includes(state.form)) return `Прижми шов, отпусти на зелёном · ${count}`;
    if (state.form === 'doughnut') return `Прижми вырубку, отпусти на зелёном · ${count}`;
    if (COOKIE_FORMS.includes(state.form)) return `Прижми формочку, отпусти на зелёном · ${count}`;
    return `Нажми до контура и отпусти · ${count}`;
}

export function ovenHint(state, product) {
    const inDish = ['lasagna', 'roast_chicken', 'fondant'].includes(product);
    const vessel = inDish ? 'форму' : 'противень';
    if (state.phase === 'ready') return `Задвинь ${vessel} вверх`;
    if (ovenCanRotate(state)) {
        const surface = inDish ? 'форме' : 'противню';
        return `Один край темнеет · проведи по ${surface} вбок`;
    }
    if (product === 'fondant' && state.zone === 'golden') return 'Края схватились · достань форму, пока центр текучий';
    if (product === 'fondant' && state.zone === 'overdone') return 'Серединка уже схватилась · доставай форму';
    if (product === 'baked_mussels' && state.zone === 'overdone') return 'Сыр подгорает · вынимай противень';
    if (product === 'baked_mussels' && state.zone === 'burnt') return 'Мидии пересыхают · вынимай противень';
    if (state.zone === 'golden') return `Корочка готова · потяни ${vessel} вниз`;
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
    if (phase === 'ready') {
        if (dy > -BALANCE.oven.trayTravelPx || Math.abs(dy) <= Math.abs(dx)) return null;
        return { lower: true, trayMoved: true };
    }
    if (dy >= BALANCE.oven.trayTravelPx && dy > Math.abs(dx)) return { lift: true, trayMoved: true };
    if (Math.abs(dx) >= BALANCE.oven.rotateTravelPx && Math.abs(dx) >= Math.abs(dy)) return { rotate: true };
    return null;
}
