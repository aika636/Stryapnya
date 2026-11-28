import { BALANCE } from '../core/balance.js';
import { RECIPES } from '../data/recipes.js';
import { createSession, takeIngredient, startStep, stepActive, runStub, serve } from '../core/session.js';
import { createGesture, gripDown, gripMove, gripUp, gripCancel, press, settle } from '../core/gesture.js';
import { scoreDish, starsText } from '../core/score.js';
import { titleForDish, LABELS_RU } from '../core/titles.js';
import { commentFor, COMMENT_CAPTION } from '../core/comments.js';
import { createAtlas } from './atlas.js';
import { createScene, W, H } from './scene.js';

const U = BALANCE.ui;
let current = null, atlas = null;

const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
};
const vibrate = () => { try { navigator.vibrate?.(10); } catch { /* нет */ } };
const newSeed = () => (Math.random() * 4294967296) >>> 0;
const RECIPE = RECIPES.fries;
const newRound = seed => startStep(runStub(takeIngredient(createSession(RECIPE, seed), 'potato'), 'cut_potato'), 'fry_potato');
const stateOf = s => (s.active ? s.active.state : s.last.state);

/** Открыть окно игры; возвращает функцию закрытия. Одно окно за раз. */
export function openGame({ reduceMotion = false } = {}) {
    if (current) return current.close;
    atlas ||= createAtlas();
    atlas.load();
    const reduce = reduceMotion || !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const root = el('div', 'str-root'); root.dataset.strOwn = '1';
    const win = el('div', 'str-win'); win.setAttribute('role', 'dialog'); win.setAttribute('aria-label', 'Стряпня');
    const bar = el('div', 'str-bar');
    const title = el('div', 'str-title', 'Фритюр');
    const pauseBtn = el('button', 'str-ibtn', '⏸'); pauseBtn.type = 'button'; pauseBtn.setAttribute('aria-label', 'Пауза');
    const closeBtn = el('button', 'str-ibtn', '✕'); closeBtn.type = 'button'; closeBtn.setAttribute('aria-label', 'Закрыть');
    bar.append(title, pauseBtn, closeBtn);

    const body = el('div', 'str-body');
    const stage = el('div', 'str-stage');
    const canvas = el('canvas', 'str-canvas'); canvas.width = W; canvas.height = H;
    const shakeBtn = el('button', 'str-shake', 'Встряхнуть'); shakeBtn.type = 'button'; shakeBtn.hidden = true;
    const pauseBox = el('div', 'str-pause'); pauseBox.hidden = true;
    const contBtn = el('button', 'str-btn', 'Продолжить'); contBtn.type = 'button';
    pauseBox.append(el('div', 'str-pause-t', 'Пауза'), contBtn);
    stage.append(canvas, shakeBtn, pauseBox);
    const hint = el('div', 'str-hint');
    const act = el('button', 'str-act'); act.type = 'button';
    const card = el('div', 'str-card'); card.hidden = true;
    body.append(stage, hint, act, card);
    win.append(bar, body); root.append(win);

    const ctx = canvas.getContext('2d'); ctx.imageSmoothingEnabled = false;
    const scene = createScene(atlas, { reduce, finaleSec: U.finaleSec });
    let sess = newRound(newSeed()), st = stateOf(sess), dish = null;
    let g = createGesture();
    let paused = false, pending = {}, last = 0, raf = 0, closed = false, stopped = false;
    const cache = {};
    const setText = (k, node, v) => { if (cache[k] !== v) { cache[k] = v; node.textContent = v; } };

    function fit() {
        const s = Math.max(1, Math.floor(Math.min(stage.clientWidth / W, stage.clientHeight / H)));
        canvas.style.width = W * s + 'px'; canvas.style.height = H * s + 'px';
    }

    function syncUI() {
        const fr = st.phase === 'frying', clump = fr && !!st.clump;
        setText('act', act, st.phase === 'ready' ? 'Опустить' : fr ? 'Вытащить' : '…');
        setText('hint', hint, st.phase === 'ready' ? 'Потяни корзину вниз'
            : clump ? 'Слиплось! Потряси корзину'
            : fr ? 'Тяни вверх в золотой зоне' : 'Готово!');
        act.disabled = st.phase === 'done';
        shakeBtn.hidden = !clump;
    }

    function setPaused(v) {
        if (paused === v || stopped) return;
        paused = v; last = 0;
        if (v) { g = gripCancel(g, st.phase); gs = null; }
        pauseBox.hidden = !v;
        pauseBtn.textContent = v ? '▶' : '⏸';
        pauseBtn.setAttribute('aria-label', v ? 'Продолжить' : 'Пауза');
    }

    function frame(ts) {
        if (closed) return;
        const dt = paused || !last ? 0 : Math.min((ts - last) / 1000, U.dtMax);
        last = ts;
        if (!paused) {
            g = settle(g, dt);
            if (st.phase === 'done' && (g.grabbed || g.target !== 0)) g = { ...g, grabbed: false, target: 0 };
            if (st.phase !== 'done') {
                const prev = st;
                sess = stepActive(sess, dt, pending); st = stateOf(sess);
                if (dt > 0) pending = {};
                if (st !== prev) {
                    scene.events(st.events);
                    if (prev.phase === 'ready' && st.phase === 'frying' || st.events.some(e => e.type === 'shaken')) vibrate();
                    if (st.phase === 'done' && prev.phase !== 'done') { sess = runStub(sess, 'plate'); dish = serve(sess); scene.startFinale(st.result); }
                }
            }
            scene.update(dt, st, g);
        }
        scene.draw(ctx, st);
        syncUI();
        if (scene.finaleDone) { stopped = true; showCard(); return; }
        raf = requestAnimationFrame(frame);
    }

    function showCard() {
        const r = st.result, { stars } = scoreDish(RECIPE, dish);
        card.replaceChildren();
        const labels = el('div', 'str-labels');
        for (const l of r.labels) labels.append(el('span', 'str-chip', LABELS_RU[l] || l));
        const q = el('div', 'str-quote'); q.append(el('div', 'str-cap', COMMENT_CAPTION), el('div', null, commentFor(r, st.seed)));
        const row = el('div', 'str-row');
        const again = el('button', 'str-btn', 'Ещё раз'), done = el('button', 'str-btn str-btn-alt', 'Закрыть');
        again.type = done.type = 'button';
        again.addEventListener('click', restart); done.addEventListener('click', close);
        row.append(again, done);
        const starsEl = el('div', 'str-stars', starsText(stars));
        starsEl.setAttribute('aria-label', `Звёзд: ${stars} из 5`);
        card.append(el('div', 'str-ctitle', titleForDish(dish, stars, st.seed)), starsEl, labels, q, row);
        card.hidden = false; act.hidden = true; hint.hidden = true; shakeBtn.hidden = true;
        again.focus();
    }

    function restart() {
        sess = newRound(newSeed()); st = stateOf(sess); dish = null;
        g = createGesture(); gs = null;
        scene.reset(); pending = {}; last = 0; stopped = false; paused = false;
        pauseBox.hidden = true; pauseBtn.textContent = '⏸';
        card.hidden = true; act.hidden = false; hint.hidden = false;
        for (const k in cache) delete cache[k];
        raf = requestAnimationFrame(frame);
        act.focus();
    }

    const doAct = () => {
        if (paused || stopped) return;
        if (st.phase === 'ready') { pending.lower = true; g = press(g, 'lower'); }
        else if (st.phase === 'frying') { pending.lift = true; g = press(g, 'lift'); }
    };
    const doShake = () => { if (!paused && !stopped) { pending.shake = true; scene.bump(); } };

    act.addEventListener('click', doAct);
    shakeBtn.addEventListener('click', doShake);
    pauseBtn.addEventListener('click', () => { if (!stopped) setPaused(!paused); });
    contBtn.addEventListener('click', () => setPaused(false));
    closeBtn.addEventListener('click', close);

    // Ведение корзины: палец двигает её относительно точки касания.
    let gs = null;
    const now = () => performance.now() / 1000;
    const apply = evs => {
        for (const e of evs) {
            if (e.type === 'lower') pending.lower = true;
            else if (e.type === 'lift') pending.lift = true;
            else if (e.type === 'shake') { pending.shake = true; scene.bump(); }
            else if (e.type === 'overshake') { pending.escaped = true; scene.escape(); }
        }
    };
    canvas.addEventListener('pointerdown', e => {
        if (paused || stopped || gs || st.phase === 'done') return;
        gs = { id: e.pointerId, sx: e.clientX, sy: e.clientY, lx: e.clientX, ly: e.clientY, moved: 0 };
        g = gripDown(g);
        try { canvas.setPointerCapture(e.pointerId); } catch { /* не критично */ }
    });
    canvas.addEventListener('pointermove', e => {
        if (!gs || e.pointerId !== gs.id || paused) return;
        const sc = (canvas.getBoundingClientRect().width / W) || 1;
        gs.moved = Math.max(gs.moved, Math.hypot(e.clientX - gs.sx, e.clientY - gs.sy));
        const [g2, evs] = gripMove(g, (e.clientX - gs.lx) / sc, (e.clientY - gs.ly) / sc, now(), st.phase);
        gs.lx = e.clientX; gs.ly = e.clientY; g = g2; apply(evs);
    });
    const up = e => {
        if (!gs || e.pointerId !== gs.id) return;
        const tap = e.type === 'pointerup' && gs.moved < U.tapPx;
        gs = null;
        if (e.type === 'pointercancel') { g = gripCancel(g, st.phase); return; }
        const [g2, evs] = gripUp(g, st.phase); g = g2; apply(evs);
        if (tap && st.phase === 'ready') doAct();
    };
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);

    const onKey = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } };
    const onVis = () => { if (document.hidden) setPaused(true); };
    document.addEventListener('keydown', onKey, true);
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('resize', fit);
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(fit) : null;

    function close() {
        if (closed) return;
        closed = true;
        cancelAnimationFrame(raf);
        document.removeEventListener('keydown', onKey, true);
        document.removeEventListener('visibilitychange', onVis);
        window.removeEventListener('resize', fit);
        ro?.disconnect();
        root.remove();
        current = null;
    }

    document.body.append(root);
    ro?.observe(stage); fit();
    if (document.hidden) setPaused(true);
    syncUI();
    raf = requestAnimationFrame(frame);
    act.focus();
    current = { close };
    return close;
}
