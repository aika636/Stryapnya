import { BALANCE } from '../core/balance.js?v=0.9.0';
import { CATALOG, FAMILIES } from '../data/catalog.js?v=0.9.0';
import { matchLabel, recipeForSelection, selectionFor } from '../data/catalog-selection.js?v=0.9.0';
import { TEMPLATES } from '../data/templates.js?v=0.9.0';
import { QUICK_RECIPES, RECIPES } from '../data/recipes.js?v=0.9.0';
import { createQuickParty, updateQuickParty } from '../core/quick.js?v=0.9.0';
import { createProposal, summaryLine } from '../core/proposal.js?v=0.9.0';
import { activateOrder, addOrder, cancelOrder, completeOrder, orderSummary, repeatOrder, scoreOrder } from '../core/orders.js?v=0.9.0';
import { createSession, takeIngredient, startStep, stepActive, serve } from '../core/session.js?v=0.9.0';
import { nextHint, stepsForZone, ZONES } from '../core/flow.js?v=0.9.0';
import { createGesture, gripDown, gripMove, gripUp, gripCancel, press, settle,
    createKnifeGesture, knifeDown, knifeMove, knifeUp, knifeCancel, panDown, panMove, panSlide, panUp,
    potDown, potMove, potUp } from '../core/gesture.js?v=0.9.0';
import { potHasFoam } from '../core/pot.js?v=0.9.0';
import { cut } from '../core/verbs/cut.js?v=0.9.0';
import { mix } from '../core/verbs/mix.js?v=0.9.0';
import { canServePlate, isMessyPlate } from '../core/verbs/assemble.js?v=0.9.0';
import { lastPanSide } from '../core/verbs/turn.js?v=0.9.0';
import { portionGarnishes } from '../data/portion-frames.js?v=0.9.0';
import { CUT_LABELS } from '../data/cut-outcomes.js?v=0.9.0';
import { scoreDish, starsText } from '../core/score.js?v=0.9.0';
import { titleForDish, labelsForDish, labelFor } from '../core/titles.js?v=0.9.0';
import { commentFor, commentForDish, COMMENT_CAPTION } from '../core/comments.js?v=0.9.0';
import { createAtlas } from './atlas.js?v=0.9.0';
import { createScene, W, H } from './scene.js?v=0.9.0';
import { el, button, vibrate } from './dom.js?v=0.9.0';
import { icon, portionFrame, portionName } from './portions.js?v=0.9.0';
import { createFridge } from './fridge.js?v=0.9.0';
import { drawStation } from './station.js?v=0.9.0';
import { hitsPan } from './pan-scene.js?v=0.9.0';
import { createPanControls, PAN_HINT } from './pan-controls.js?v=0.9.0';
import { createBowlControls, bowlFeedback } from './bowl-controls.js?v=0.9.0';
import { createPlateControls } from './plate-controls.js?v=0.9.0';
import { sceneLayout } from './layout.js?v=0.9.0';
import { drawFinale, FINAL_PLATE } from './finale.js?v=0.9.0';
import { saveFinalePng } from './finale-export.js?v=0.9.0';
import { createResultEditor, renderSceneConfirmation, renderUnavailable } from './roleplay.js?v=0.9.0';
import { ORDER_MESSAGES, orderCheckLabel, portionCount, renderOrderDraft, renderOrderStrip, ticketDetails } from './restaurant.js?v=0.9.0';

const U = BALANCE.ui;
const TABLE_VERBS = { cut, mix };
const QUEUED_VERBS = new Set(['cut', 'mix', 'assemble']);
const RESULT_SEC = { cut: U.cutResultSec, turn: BALANCE.turn.resultSec, mix: BALANCE.mix.resultSec };
const QUICK_NOTICES = { ready: 'Ответ готов', cancelled: 'Ответ отменён', failed: 'Ответ не пришёл' };
const newSeed = () => (Math.random() * 4294967296) >>> 0;
let current = null, atlas = null;

function potHint(state) {
    if (state?.phase !== 'frying') return 'Перетащи кастрюлю на конфорку';
    if (potHasFoam(state)) return 'Пена через край · пора снимать';
    if (state.zone === 'golden') return 'Готово · сдвинь кастрюлю с огня';
    return 'Помешай кругом · снимай за ручку';
}

function fryerHint(state) {
    if (state?.clump) return 'Слиплось! Встряхни порцию';
    return state?.phase === 'frying' ? 'Тяни вверх в золотой зоне' : 'Потяни корзину вниз';
}

export function closeGame() {
    while (current) current.close();
}

/** Одна оболочка сессии; browser API используются только при открытии. */
export function openGame({ reduceMotion = false, scene, chatSuggestions, quickReply, quickOrder,
    restaurant, orderRequest, openRestaurant } = {}) {
    if (restaurant && current && !current.minimized()) current.close();
    const previousGame = (scene || restaurant) && current?.minimized() ? current : null;
    if (current && !previousGame) {
        current.resume?.();
        return current.close;
    }
    atlas ||= createAtlas();
    const reduce = reduceMotion || !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const previousFocus = document.activeElement;
    const root = el('div', 'str-root'), win = el('div', 'str-win');
    win.setAttribute('role', 'dialog'); win.setAttribute('aria-modal', 'true');
    const bar = el('div', 'str-bar');
    const back = button('str-back', '‹ Кухня', () => {
        if (restaurant) showOrderLobby();
        else if (screen === 'confirmation') {
            if (unavailableMatch) showMatch(unavailableMatch);
            else showChoices();
        } else if (!sess || screen === 'final') choose();
        else confirm('Бросить блюдо?', 'Бросить', choose);
    });
    const title = el('div', 'str-title', 'Стряпня');
    title.id = previousGame ? 'str-window-title-foreground' : 'str-window-title';
    win.setAttribute('aria-labelledby', title.id);
    const pauseBtn = button('str-ibtn', '⏸', () => togglePause()); pauseBtn.setAttribute('aria-label', 'Пауза');
    const closeBtn = button('str-ibtn', '✕', close); closeBtn.setAttribute('aria-label', 'Закрыть');
    const minimizeBtn = button('str-back str-minimize', 'Свернуть', () => minimize('minimize'));
    const ticketBtn = button('str-back str-ticket-button', 'Тикет', () => showTicket(sessionOrder));
    ticketBtn.hidden = true;
    bar.append(back, title, ticketBtn, pauseBtn, minimizeBtn, closeBtn);
    const orderRow = el('div', 'str-order-row');
    const orderStrip = el('div', 'str-order-strip');
    orderStrip.setAttribute('aria-label', 'Заказы');
    orderRow.append(el('span', 'str-order-strip-label', 'Заказы'), orderStrip);
    const orderAlert = el('div', 'str-order-alert');
    orderAlert.setAttribute('role', 'status');
    orderAlert.hidden = true;
    const quickRow = el('div', 'str-quick-row');
    const quickProgress = el('div', 'str-quick-progress');
    const notice = el('div', 'str-quick-notice');
    const noticeText = el('span');
    noticeText.setAttribute('role', 'status');
    const readBtn = button('str-btn str-btn-alt', 'Читать ответ', () => minimize('read'));
    const playBtn = button('str-btn', 'Доиграть', () => updateParty('dismiss'));
    notice.append(noticeText, readBtn, playBtn);
    quickRow.append(quickProgress, notice);
    const choices = el('div', 'str-choices');
    const kitchen = el('div', 'str-body');
    const nowRow = el('div', 'str-now-row'), nowBtn = button('str-now', '', showRecipe);
    const orderHeading = el('span', 'str-order-heading');
    const nowLabel = el('span', 'str-order-now');
    if (restaurant) nowBtn.append(orderHeading, nowLabel);
    nowRow.append(nowBtn);
    const stage = el('div', 'str-stage'), viewport = el('div', 'str-viewport');
    const canvas = el('canvas', 'str-canvas'); canvas.width = W; canvas.height = H;
    canvas.setAttribute('aria-label', 'Кухонная станция: перетаскивай продукты или пользуйся кнопками');
    const hint = el('div', 'str-hint'); hint.setAttribute('aria-live', 'polite');
    const cutProgress = el('div', 'str-cut-progress');
    cutProgress.setAttribute('role', 'status');
    const shakeBtn = button('str-shake', 'Встряхнуть', shake);
    const panControls = createPanControls(input => {
        if (!paused() && !pan && activeStep()?.verb === 'turn') Object.assign(pending, input);
    });
    const bowlControls = createBowlControls(mixAction);
    const plateControls = createPlateControls(input => {
        if (!paused() && !transition && activeStep()?.verb === 'assemble') actionInputs.push(input);
    });
    const pauseBox = el('div', 'str-pause'), contBtn = button('str-btn', 'Продолжить', resume);
    pauseBox.append(el('div', 'str-pause-t', 'Пауза'), contBtn);
    viewport.append(canvas, hint, shakeBtn, panControls.status, bowlControls.status); stage.append(viewport, cutProgress, pauseBox);
    const act = button('str-act', '', doAct);
    const tray = el('div', 'str-tray'); tray.setAttribute('aria-label', 'Поднос');
    const tabs = el('nav', 'str-tabs'); tabs.setAttribute('aria-label', 'Станции кухни');
    const tabButtons = {};
    for (const [id, name] of Object.entries(ZONES)) {
        const b = button('str-tab', name, () => setZone(id)); b.dataset.strZone = id;
        tabs.append(b); tabButtons[id] = b;
    }
    const orderNav = el('nav', 'str-order-nav');
    orderNav.setAttribute('aria-label', 'Станции кухни');
    orderNav.append(button('str-btn str-btn-alt', 'Кухня ≡', showZones),
        button('str-btn', 'Следующий шаг', () => setZone(nextHint(sess, recipe).zone)));
    kitchen.append(nowRow, stage, act, panControls.row, bowlControls.row, plateControls.row, tray, tabs, orderNav);
    const final = el('div', 'str-final');
    const sheet = el('div', 'str-sheet'); sheet.hidden = true;
    win.append(bar, orderRow, orderAlert, quickRow, choices, kitchen, final, sheet); root.append(win);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('[Stryapnya] Canvas 2D недоступен');
    ctx.imageSmoothingEnabled = false;
    const fryer = createScene(atlas, { reduce, finaleSec: U.finaleSec });
    const fridge = createFridge(atlas, id => {
        sess = takeIngredient(sess, id); vibrate(); refresh();
    }, { reduce });
    let screen = 'choices', recipe = null, sess = null, zone = 'stocks', pending = {}, transition = null;
    let knife = createKnifeGesture(), actionInputs = [];
    let pan = null, panRemoval = null;
    let potGrip = null, potRemoval = null;
    let g = createGesture(), grip = null, last = 0, time = 0, raf = 0, closed = false;
    let layout = sceneLayout(360, 480), pauses = new Set(), sheetReturn = null, trayKey = '';
    let finale = null;
    let unavailableMatch = null, showCandidates = true, source = null, resultEditor = null;
    let suggestionsEnabled = chatSuggestions?.enabled;
    let quickParty = quickReply ? createQuickParty(quickReply.reply) : null;
    let quickExit = null;
    let quickChoice = quickReply ? Math.floor(Math.random() * QUICK_RECIPES.length) : 0;
    let focusBeforeMinimize = null;
    let orders = [];
    let sessionOrder = null;
    let restaurantStatus = 'ready';
    let unreadOrders = 0;
    let savingOrder = false;
    let selectingOrder = false;
    let queuedOrderId = null;
    let orderError;
    const activeStep = () => recipe?.steps.find(s => s.id === sess?.active?.stepId);
    const currentStep = () => {
        if (quickParty && transition) return null;
        return activeStep()?.zone === zone ? activeStep() : stepsForZone(sess, recipe, zone)[0];
    };
    const paused = () => pauses.size > 0;
    const canServePaused = () => zone === 'serve' && pauses.size === 1 && pauses.has('away');

    function fit() {
        if (screen !== 'kitchen') return;
        layout = sceneLayout(stage.clientWidth, stage.clientHeight);
        viewport.style.width = layout.width + 'px'; viewport.style.height = layout.height + 'px';
        canvas.style.width = layout.width + 'px'; canvas.style.height = H * layout.scale + 'px';
    }

    function releaseGrip() {
        const captured = grip;
        grip = null;
        if (captured) { try { canvas.releasePointerCapture(captured.id); } catch { /* Захват мог быть отменён браузером. */ } }
        pan = panRemoval = null;
        potGrip = potRemoval = null;
        panControls.release();
        bowlControls.release();
        plateControls.release();
        fridge.cancel(); knife = knifeCancel(); g = gripCancel(g, sess?.active?.state.phase);
        if (sess?.active?.state.phase === 'ready') g = { ...g, lowered: false, target: 0 };
        pending = {}; actionInputs = [];
    }

    function pause(reason, value) {
        if (value) { pauses.add(reason); releaseGrip(); } else pauses.delete(reason);
        last = 0;
    }

    function togglePause() {
        if (screen !== 'kitchen' || !sheet.hidden) return;
        if (paused()) resume(); else { pause('manual', true); refresh(); }
    }

    function resume() {
        if (document.hidden || !sheet.hidden || restaurantStatus !== 'ready') return;
        if (sess?.active && activeStep().zone !== zone) { setZone(activeStep().zone); }
        pauses.delete('manual'); pauses.delete('away'); pauses.delete('hidden'); last = 0; refresh();
    }

    function updateParty(event) {
        if (!quickParty) return;
        quickParty = updateQuickParty(quickParty, event);
        refreshQuick();
    }

    function minimize(event) {
        if (!quickOrder || quickParty?.minimized) return;
        updateParty(event);
        if (!quickParty?.minimized) return;
        focusBeforeMinimize = document.activeElement;
        pause('minimized', true);
        root.hidden = true;
        cancelAnimationFrame(raf);
        quickOrder.setResume(resumeWindow);
        if (event === 'read') quickOrder.scrollToReply();
    }

    function resumeWindow() {
        if (!quickParty?.minimized || current?.close !== close) return;
        updateParty('resume');
        quickOrder.setResume(null);
        root.hidden = false;
        pause('minimized', false);
        refresh();
        fit();
        const control = focusBeforeMinimize?.getClientRects().length ? focusBeforeMinimize : minimizeBtn;
        control.focus({ preventScroll: true });
        raf = requestAnimationFrame(tick);
    }

    function setZone(id) {
        if (!sess || screen !== 'kitchen' || restaurantStatus !== 'ready') return;
        releaseGrip(); zone = id;
        pause('away', !!sess.active && activeStep().zone !== zone);
        refresh();
    }

    function prepare() {
        if (screen !== 'kitchen' || sess.active || paused() || transition) return;
        const step = stepsForZone(sess, recipe, zone)[0];
        if (step?.verb === 'assemble') {
            sess = startStep(sess, step.id);
            return;
        }
        if (step?.verb !== 'heat' && step?.verb !== 'turn') return;
        sess = startStep(sess, step.id); knife = createKnifeGesture(); g = createGesture(); fryer.reset(); pending = {};
    }

    function choose() {
        scene = null;
        showCandidates = true;
        source = null;
        showChoices();
    }

    function clearResultEditor() {
        resultEditor?.dispose();
        resultEditor?.panel.remove();
        resultEditor = null;
    }

    function showChoices() {
        unavailableMatch = null;
        clearResultEditor();
        finale = null;
        releaseGrip(); sess = recipe = null; pauses.clear(); transition = null;
        hideSheet();
        screen = 'choices';
        title.textContent = quickParty ? 'Быстрая партия' : 'Стряпня';
        title.title = '';
        renderChoices();
        choices.scrollTop = 0;
        refresh();
        (choices.querySelector('button') ?? closeBtn).focus();
    }

    function renderRecipeCard(selection, label) {
        const dishRecipe = recipeForSelection(selection);
        const card = button('str-recipe', '', () => {
            if (scene || selection.templateId) showConfirmation(selection);
            else begin(dishRecipe);
        });
        card.dataset.strRecipe = selection.recipeId;
        if (selection.add.length) card.dataset.strAdd = selection.add.join(',');
        if (selection.remove.length) card.dataset.strRemove = selection.remove.join(',');
        const details = el('span', 'str-recipe-details');
        details.append(el('span', 'str-recipe-name', label ?? dishRecipe.name),
            el('span', 'str-cap', dishRecipe.ingredients.map(portionName).join(' · ')));
        card.append(details, icon(atlas, { id: dishRecipe.components[0].result }));
        return card;
    }

    function renderChoices() {
        if (quickParty) {
            renderQuickChoice();
            return;
        }
        const candidates = scene && showCandidates ? scene.matches : [];
        const heading = scene ? 'Блюдо из этой сцены' : 'Что приготовим?';
        choices.replaceChildren(el('h2', 'str-heading', heading));
        if (!scene && openRestaurant) {
            choices.append(button('str-btn str-btn-alt', 'Заказы в этом чате', openRestaurant));
        }
        if (candidates.length) {
            choices.append(el('h3', 'str-choice-label', 'Кандидаты из сцены'));
            for (const match of candidates) {
                const card = button('str-recipe str-recipe-candidate', matchLabel(match), () => showMatch(match));
                card.dataset.strCandidate = match.catalogId;
                choices.append(card);
            }
            choices.append(el('h3', 'str-choice-label', 'Весь каталог'));
        }
        for (const family of FAMILIES) {
            const group = el('section', 'str-recipe-family');
            group.append(el('h3', 'str-choice-label', family.name));
            for (const { recipeId, label, add, remove } of family.variants) {
                const selection = selectionFor(recipeId, { ...(add && { add }), ...(remove && { remove }) });
                group.append(renderRecipeCard(selection, label));
            }
            const short = CATALOG.find(dish => dish.family === family.id && dish.quickId);
            if (!scene && short) group.append(renderRecipeCard(selectionFor(short.quickId), `Быстро · ${RECIPES[short.quickId].name}`));
            choices.append(group);
        }
        if (!scene && chatSuggestions) {
            const label = el('label', 'str-chat-setting');
            const checkbox = el('input');
            checkbox.type = 'checkbox';
            checkbox.checked = suggestionsEnabled;
            checkbox.addEventListener('change', () => {
                suggestionsEnabled = checkbox.checked;
                chatSuggestions.setEnabled(suggestionsEnabled);
            });
            label.append(checkbox, el('span', null, 'Подсказывать блюда в чате'));
            choices.append(label);
        }
    }

    function renderQuickChoice() {
        const dish = QUICK_RECIPES[quickChoice];
        const actions = el('div', 'str-confirm-actions');
        const start = button('str-btn', 'Начать', () => begin(dish));
        const another = button('str-btn str-btn-alt str-quick-another', 'Другой', () => {
            quickChoice = (quickChoice + 1) % QUICK_RECIPES.length;
            renderQuickChoice();
            choices.querySelector('.str-quick-another').focus();
        });
        actions.append(start, another);
        const ingredients = el('div', 'str-ingredients');
        for (const id of dish.ingredients) ingredients.append(icon(atlas, portionFrame({ id }), 2));
        const card = el('div', 'str-confirm str-quick-choice');
        card.dataset.strRecipe = dish.id;
        card.append(el('h2', 'str-heading', dish.name), ingredients,
            el('p', 'str-composition', dish.ingredients.map(portionName).join(' · ')), actions);
        choices.replaceChildren(card);
    }

    function chooseOther() {
        showCandidates = false;
        showChoices();
    }

    function showMatch(match) {
        unavailableMatch = null;
        if (!match.unavailable) {
            showConfirmation(selectionFor(match.recipeId, match.variant), match);
            return;
        }
        screen = 'confirmation';
        const { unavailable } = match;
        const similar = unavailable.similar.map(id => ({
            name: RECIPES[id].name,
            pick: () => showConfirmation(selectionFor(id), match),
        }));
        const versions = unavailable.versions.map(({ recipeId, templateId, description }) => ({
            name: description,
            pick: () => showConfirmation(selectionFor(recipeId, { templateId, ...match.variant }), match),
        }));
        const focus = renderUnavailable(choices, { unavailable, similar, versions, change: chooseOther });
        choices.scrollTop = 0;
        refresh();
        focus.focus();
    }

    function showConfirmation(selection, match, focusProduct) {
        unavailableMatch = match?.unavailable ? match : null;
        const dishRecipe = recipeForSelection(selection);
        const template = TEMPLATES[selection.templateId];
        screen = 'confirmation';
        function toggle(product) {
            const field = template.exclusions.includes(product) ? 'remove' : 'add';
            const values = selection[field];
            const next = values.includes(product) ? values.filter(value => value !== product) : [...values, product];
            showConfirmation({ ...selection, [field]: next }, match, product);
        }
        const start = renderSceneConfirmation(choices, {
            recipe: dishRecipe, template, selection, fromScene: Boolean(scene), focusProduct,
            adjustments: match?.adjustments, toggle, change: chooseOther,
            cook: () => {
                source = scene ? createProposal({ ...scene, match, selection }) : null;
                begin(dishRecipe);
            },
        });
        if (!focusProduct) choices.scrollTop = 0;
        refresh();
        start.focus({ preventScroll: Boolean(focusProduct) });
    }

    function begin(r) {
        clearResultEditor();
        finale = null;
        releaseGrip(); recipe = r; sess = createSession(r, newSeed());
        zone = 'stocks'; screen = 'kitchen'; pauses.clear(); transition = null;
        if (r.quick) {
            quickParty ??= createQuickParty();
            for (const ingredient of r.ingredients) sess = takeIngredient(sess, ingredient);
            zone = nextHint(sess, r).zone;
        }
        if (document.hidden) pauses.add('hidden');
        g = createGesture(); fryer.reset(); fridge.reset(); trayKey = '';
        if (quickParty) title.textContent = 'Быстрая партия';
        else if (sessionOrder) {
            title.textContent = 'Ресторан';
            orderHeading.textContent = `${sessionOrder.recipient} · ${r.name}`;
        } else title.textContent = r.name === RECIPES.meat_with_fries.name ? 'Мясо с фри' : r.name;
        title.title = sessionOrder ? orderHeading.textContent : r.name;
        hideSheet(); refresh(); fit(); act.focus();
    }

    function refreshOrderAlert() {
        const error = restaurantStatus !== 'ready' ? restaurantStatus : orderError;
        const warning = unreadOrders === 1 ? 'Один заказ не прочитан' : `Не прочитано заказов: ${unreadOrders}`;
        const message = ORDER_MESSAGES[error] ?? (savingOrder ? 'Сохраняем заказ…' : unreadOrders ? warning : '');
        if (orderAlert.textContent !== message) orderAlert.textContent = message;
        orderAlert.hidden = !message;
    }

    function setOrders(updated) {
        if (updated === orders) return;
        orders = updated;
        renderOrderStrip(orderStrip, orders, selectOrder);
        if (screen === 'order-lobby') renderOrderLobby();
    }

    function syncRestaurant() {
        const { orders: updated, unread = 0, error } = restaurant.read();
        const status = error ?? 'ready';
        if (restaurantStatus !== status) {
            restaurantStatus = status;
            orderError = undefined;
            if (error) {
                queuedOrderId = null;
                hideSheet();
            }
            pause('restaurant-chat', Boolean(error));
        }
        unreadOrders = unread;
        if (updated) setOrders(updated);
        refreshOrderAlert();
        refresh();
    }

    async function updateOrders(change) {
        if (savingOrder) return { error: 'busy' };
        const focus = document.activeElement;
        savingOrder = true;
        orderError = undefined;
        pause('order-save', true);
        refreshOrderAlert();
        refresh();
        const result = await restaurant.update(change);
        if (result.error === 'save') {
            globalThis.toastr?.error?.(ORDER_MESSAGES.save, 'Стряпня');
        }
        if (closed) return { error: 'changed' };
        savingOrder = false;
        pause('order-save', false);
        syncRestaurant();
        if (restaurantStatus !== 'ready') return { error: restaurantStatus };
        if (result.error) {
            if (screen !== 'order-confirmation') orderError = result.error;
            refreshOrderAlert();
            fit();
            focus?.focus({ preventScroll: true });
        }
        return result;
    }

    function saveBatch() {
        if (screen !== 'kitchen' || !sessionOrder) return;
        releaseGrip();
        const reasons = [...pauses].filter(reason => !['sheet', 'restaurant-chat', 'order-save'].includes(reason));
        restaurant.batches.set(sessionOrder.id, { sess, zone, transition, g, knife, reasons });
    }

    function openBatch(order, prepareSet = false) {
        saveBatch();
        sessionOrder = order;
        const saved = restaurant.batches.get(order.id);
        restaurant.batches.delete(order.id);
        begin(recipeForSelection(order.variant));
        if (saved) {
            ({ sess, zone, transition, g, knife } = saved);
            for (const reason of saved.reasons) pauses.add(reason);
        } else if (prepareSet) {
            for (const ingredient of recipe.ingredients) sess = takeIngredient(sess, ingredient);
            zone = nextHint(sess, recipe).zone;
        }
        refresh();
        fit();
    }

    async function selectOrder(order) {
        if (restaurantStatus !== 'ready') return;
        if (selectingOrder) {
            queuedOrderId = order.id;
            return;
        }
        if (savingOrder) return;
        if (screen === 'kitchen' && sessionOrder?.id === order.id) {
            showTicket(order);
            return;
        }
        selectingOrder = true;
        let orderId = order.id;
        let selected;
        do {
            queuedOrderId = null;
            const result = await updateOrders(current => activateOrder(current, orderId));
            selected = result.order ?? selected;
            orderId = queuedOrderId;
        } while (orderId && orderId !== selected?.id && !closed && restaurantStatus === 'ready');
        selectingOrder = false;
        if (selected && !closed && restaurantStatus === 'ready') openBatch(selected);
    }

    function renderOrderLobby() {
        const heading = el('h2', 'str-heading', 'Ресторан');
        const open = orders.some(order => order.status !== 'done');
        const help = open ? 'Нажми на заказ над кухней, чтобы готовить.'
            : 'Добавь заказ из сообщения в чате.';
        choices.replaceChildren(heading, el('p', 'str-order-help', help), button('str-btn str-btn-alt', 'К чату', close));
        const complete = orders.filter(order => order.status === 'done').reverse();
        if (!complete.length) return;
        choices.append(el('h3', 'str-choice-label', 'Поданные заказы'));
        for (const order of complete) {
            const name = recipeForSelection(order.variant).name;
            choices.append(button('str-recipe str-recipe-candidate', `${order.recipient} · ${name}`, () => showTicket(order)));
        }
    }

    function showOrderLobby() {
        saveBatch();
        clearResultEditor();
        hideSheet();
        screen = 'order-lobby';
        sessionOrder = null;
        sess = null;
        recipe = null;
        transition = null;
        finale = null;
        pauses.clear();
        title.textContent = 'Стряпня';
        title.title = '';
        renderOrderLobby();
        refresh();
        choices.scrollTop = 0;
        (orderStrip.querySelector('button') ?? choices.querySelector('button')).focus();
    }

    function orderIdentity() {
        const createdAt = Date.now();
        return { id: `${createdAt}-${newSeed()}`, createdAt };
    }

    async function acceptOrder(draftOrder) {
        const result = await updateOrders(current => addOrder(current, { ...draftOrder, ...orderIdentity() }));
        if (result.error) return result.error;
        const active = orders.find(order => order.status === 'active');
        if (active) openBatch(active);
        else showOrderLobby();
    }

    async function prepareSameSet(order) {
        const result = await updateOrders(current => {
            const repeated = repeatOrder(current, order.id, orderIdentity());
            return repeated.error ? repeated : activateOrder(repeated.orders, repeated.order.id);
        });
        if (result.order) openBatch(result.order, true);
        else dismissSheet();
    }

    async function discardOrder(order) {
        const result = await updateOrders(current => cancelOrder(current, order.id));
        if (result.error) return;
        restaurant.batches.delete(order.id);
        sessionOrder = null;
        showOrderLobby();
    }

    function showTicket(order) {
        if (!order || restaurantStatus !== 'ready') return;
        showSheet('Тикет');
        const details = ticketDetails(order);
        const done = button('str-btn', 'Закрыть тикет', dismissSheet);
        const action = order.status === 'done'
            ? button('str-btn str-btn-alt', 'Подготовить тот же набор', () => prepareSameSet(order))
            : button('str-btn str-btn-alt', 'Отменить заказ', () =>
                confirm('Отменить этот заказ?', 'Отменить заказ', () => discardOrder(order)));
        sheet.append(details, done, action);
        done.focus();
    }

    function showZones() {
        showSheet('Кухня');
        for (const [id, name] of Object.entries(ZONES)) {
            sheet.append(button('str-btn str-btn-alt', name, () => {
                hideSheet();
                setZone(id);
            }));
        }
        const cancel = button('str-btn', 'Продолжить', dismissSheet);
        sheet.append(cancel);
        cancel.focus();
    }

    function refreshQuick() {
        root.classList.toggle('str-quick', !!quickParty);
        minimizeBtn.hidden = !quickParty || !quickOrder;
        if (!quickParty) {
            quickRow.hidden = true;
            return;
        }
        const { reply, noticeDismissed } = quickParty;
        const text = QUICK_NOTICES[reply];
        const showNotice = !noticeDismissed && Boolean(text);
        quickRow.hidden = !showNotice && screen !== 'kitchen';
        notice.hidden = !showNotice;
        quickProgress.hidden = showNotice || screen !== 'kitchen';
        readBtn.hidden = reply !== 'ready';
        if (showNotice && noticeText.textContent !== text) noticeText.textContent = text;
        if (screen === 'final' && quickExit) {
            const label = reply === 'ready' ? 'К ответу' : 'К чату';
            if (quickExit.textContent !== label) quickExit.textContent = label;
        }
        if (!quickProgress.hidden) {
            const stepIndex = recipe.steps.indexOf(transition?.step ?? currentStep());
            const text = `${stepIndex + 1}/${recipe.steps.length} · ${recipe.name}`;
            if (quickProgress.textContent !== text) quickProgress.textContent = text;
        }
    }

    function refreshTray(force = false) {
        let emptyText = 'Пока пусто';
        if (sess.active) emptyText = activeStep().verb === 'assemble' ? 'Всё на столе подачи' : 'Порция на станции';
        const key = JSON.stringify([sess.tray, emptyText]);
        if (!force && key === trayKey) return;
        trayKey = key; tray.replaceChildren(el('span', 'str-tray-label', 'Поднос:'));
        if (!sess.tray.length) tray.append(el('span', 'str-tray-empty', emptyText));
        for (const p of sess.tray) {
            const ready = recipe.components.some(c => c.result === p.id) || p.id === 'dish';
            const b = button('str-portion', '', () => {
                const next = recipe.steps.find(s => !sess.done[s.id] && s.inputs.includes(p.id));
                setZone(next?.zone ?? 'serve');
            });
            b.dataset.strPortion = p.id;
            const toppings = portionGarnishes(p.id, p.ingredients).map(portionName);
            b.title = [portionName(p.id), ...toppings].join(' · ');
            b.setAttribute('aria-label', b.title + (ready ? ', готово' : ''));
            b.append(icon(atlas, p, 2, recipe), el('span', 'str-portion-name', portionName(p.id)));
            if (ready) b.append(el('span', 'str-ready', '✓'));
            tray.append(b);
        }
    }

    function refresh() {
        if (closed) return;
        choices.hidden = !['choices', 'confirmation', 'order-lobby', 'order-confirmation'].includes(screen);
        kitchen.hidden = screen !== 'kitchen'; final.hidden = screen !== 'final';
        back.hidden = screen === 'choices';
        if (quickParty) back.hidden = true;
        back.textContent = screen === 'confirmation' || screen === 'choices' ? '‹ Блюда' : '‹ Кухня';
        pauseBtn.hidden = screen !== 'kitchen';
        tabs.hidden = tray.hidden = !!quickParty;
        orderRow.hidden = !restaurant || restaurantStatus !== 'ready' || screen === 'order-confirmation' ||
            !orderStrip.childElementCount;
        ticketBtn.hidden = !sessionOrder || restaurantStatus !== 'ready';
        orderNav.hidden = !restaurant;
        if (restaurant) {
            const blocked = restaurantStatus !== 'ready' || savingOrder;
            back.hidden = screen === 'order-lobby';
            back.textContent = '‹ Заказы';
            back.disabled = blocked;
            closeBtn.disabled = savingOrder;
            ticketBtn.disabled = blocked;
            pauseBtn.disabled = blocked;
            orderStrip.inert = restaurantStatus !== 'ready' || (savingOrder && !selectingOrder);
            choices.inert = blocked;
            kitchen.inert = blocked;
            final.inert = savingOrder;
            sheet.inert = savingOrder;
            pauseBtn.hidden = screen !== 'kitchen' || restaurantStatus !== 'ready';
            tabs.hidden = true;
            if (screen === 'final') final.querySelector('.str-repeat-order').disabled = restaurantStatus !== 'ready';
        }
        if (quickParty && screen === 'kitchen' && !transition && !sess.active) zone = nextHint(sess, recipe).zone;
        refreshQuick();
        if (screen !== 'kitchen') return;
        prepare();
        const next = nextHint(sess, recipe), step = currentStep();
        const state = sess.active?.state ?? TABLE_VERBS[step?.verb]?.create(step.params);
        const shownStep = transition?.step.zone === zone ? transition.step : null;
        let now = next.text;
        if (quickParty) now = shownStep?.label ?? next.label;
        else if (shownStep) now = `${shownStep.label} · ${ZONES[zone]}`;
        const instruction = restaurant ? nowLabel : nowBtn;
        const nowText = `Сейчас: ${now}`;
        if (instruction.textContent !== nowText) instruction.textContent = nowText;
        nowBtn.title = restaurant ? `${orderHeading.textContent} · ${nowText}` : now;
        for (const [id, b] of Object.entries(tabButtons)) {
            b.classList.toggle('str-tab-active', id === zone); b.classList.toggle('str-tab-next', id === next.zone);
            b.setAttribute('aria-current', id === zone ? 'true' : 'false');
            b.setAttribute('aria-label', ZONES[id] + (id === next.zone ? ', следующий шаг' : ''));
        }
        pauseBox.hidden = !paused() || !sheet.hidden || restaurantStatus !== 'ready';
        contBtn.textContent = sess.active && activeStep().zone !== zone ? `Продолжить · ${ZONES[activeStep().zone]}` : 'Продолжить';
        pauseBtn.textContent = paused() ? '▶' : '⏸'; pauseBtn.setAttribute('aria-label', paused() ? 'Продолжить' : 'Пауза');
        const cutFeedback = transition?.step.zone === zone && transition.step.verb === 'cut';
        const panFeedback = transition?.step.zone === zone && transition.step.verb === 'turn';
        const mixFeedback = transition?.step.zone === zone && transition.step.verb === 'mix';
        const potFeedback = transition?.step.zone === zone && transition.step.params?.vessel === 'pot';
        const panState = step?.verb === 'turn' && !transition ? state : null;
        const mixState = step?.verb === 'mix' && !transition ? state : null;
        const plateState = step?.verb === 'assemble' && !transition ? state : null;
        panControls.refresh(panState, paused(), !!quickParty);
        bowlControls.refresh(mixState, step, paused());
        plateControls.refresh(plateState, paused());
        act.hidden = !!(panState || mixState || plateState);
        hint.classList.toggle('str-hint-turn', !!panState || !!panFeedback);
        hint.classList.toggle('str-hint-turn-result', !!panFeedback);
        hint.classList.toggle('str-hint-mix', !!(mixState || mixFeedback));
        hint.classList.toggle('str-hint-mix-result', !!mixFeedback);
        const cutState = cutFeedback ? transition.state : step?.verb === 'cut' && !transition ? state : null;
        cutProgress.hidden = !cutState;
        if (!cutProgress.hidden) {
            const plan = cutState.p.products[cutState.productIndex];
            const count = plan.stages.reduce((sum, stage) => sum + stage.positions.length, 0);
            const progress = `${portionName(plan.product)} · разрезы ${cutState.cuts.length} из ${count}\nэтап ${cutState.stage + 1} из ${plan.stages.length}`;
            if (cutProgress.textContent !== progress) cutProgress.textContent = progress;
        }
        hint.classList.toggle('str-hint-cut-result', !!cutFeedback);
        shakeBtn.hidden = paused() || !step || step.verb !== 'heat' || !state?.clump;
        if (zone === 'stocks') {
            hint.textContent = fridge.selected ? `${portionName(fridge.selected)} → на нижний стол` : 'Перетащи продукт на нижний стол';
            act.textContent = 'На поднос'; act.disabled = paused() || !fridge.selected;
        } else if (cutFeedback) {
            act.textContent = CUT_LABELS[transition.state.result.outcome]; act.disabled = true;
            hint.textContent = commentFor(transition.state.result, sess.seed, transition.step);
        } else if (panFeedback) {
            const { result } = transition.state;
            act.textContent = labelFor(result.outcome, transition.step); act.disabled = true;
            hint.textContent = commentFor(result, sess.seed, transition.step);
        } else if (mixFeedback) {
            const feedback = bowlFeedback(transition.state.result, transition.step, sess.seed);
            act.textContent = feedback.label; act.disabled = true;
            if (hint.textContent !== feedback.hint) hint.textContent = feedback.hint;
        } else if (potFeedback) {
            act.textContent = labelFor(transition.state.result.outcome, transition.step);
            act.disabled = true;
            hint.textContent = `${portionName(transition.step.output)} на подносе`;
        } else if (step) {
            if (step.verb === 'heat') {
                const isFryer = step.params.vessel === 'fryer', frying = state?.phase === 'frying';
                act.textContent = frying ? (isFryer ? 'Вытащить' : 'Снять') : (isFryer ? 'Опустить' : 'Поставить на огонь');
                const instruction = isFryer ? fryerHint(state) : potHint(state);
                if (hint.textContent !== instruction) hint.textContent = instruction;
            } else if (step.verb === 'turn') {
                let instruction = PAN_HINT;
                if (quickParty) instruction = lastPanSide(state)
                    ? 'Держи — подсмотри низ · сдвинь, чтобы снять'
                    : 'Держи — подсмотри низ · флик вверх — переворот';
                if (hint.textContent !== instruction) hint.textContent = instruction;
            } else if (step.verb === 'mix') {
                const instruction = bowlControls.hint(step);
                if (hint.textContent !== instruction) hint.textContent = instruction;
            } else if (plateState) {
                let text = 'Перетащи на тарелку';
                if (plateControls.selected) text = `${portionName(plateControls.selected)} · нажми на тарелку`;
                else if (isMessyPlate(plateState)) {
                    let message = 'можно переложить';
                    if (plateState.layout === 'bowl') message = 'плеснуло на борт';
                    else if (plateState.placements.some(item => item?.zone === 'rim')) message = 'порция на краю';
                    text = `${labelFor('messy', step)} · ${message}`;
                } else if (canServePlate(plateState)) text = 'Всё на тарелке';
                if (hint.textContent !== text) hint.textContent = text;
            } else if (step.verb === 'cut') {
                act.textContent = 'Резать';
                const plan = state.p.products[state.productIndex];
                hint.textContent = `Проведи ножом по пунктиру · этап ${state.stage + 1} из ${plan.stages.length}`;
            }
            act.disabled = paused() || !!transition;
        } else {
            hint.textContent = transition ? 'Готово! Порция на подносе' : sess.active ? `Продолжи готовку: ${ZONES[activeStep().zone]}`
                : next.kind === 'ingredient' ? `Сначала ${next.label.toLocaleLowerCase('ru')}` : `Дальше: ${next.text}`;
            act.textContent = zone === 'serve' ? 'Подать как есть' : `Перейти: ${ZONES[next.zone]}`;
            act.disabled = (paused() && !canServePaused()) || !!transition;
        }
        if (!quickParty) refreshTray();
    }

    function doAct() {
        if (screen !== 'kitchen' || (paused() && !canServePaused()) || transition) return;
        if (zone === 'stocks') { fridge.takeSelected(); refresh(); return; }
        const step = currentStep();
        if (!step) {
            if (zone === 'serve') requestServe(); else setZone(nextHint(sess, recipe).zone);
            return;
        }
        if (step.verb === 'turn' || step.verb === 'mix') return;
        if (step.verb === 'heat') {
            const kind = sess.active.state.phase === 'ready' ? 'lower' : 'lift';
            if (potGrip) return;
            pending[kind] = true;
            if (step.params.vessel === 'fryer') g = press(g, kind);
        } else if (step.verb === 'cut') {
            if (!sess.active) { sess = startStep(sess, step.id); knife = createKnifeGesture(); }
            actionInputs.push({ auto: true });
        }
    }

    function mixAction(input) {
        if (screen !== 'kitchen' || paused() || transition) return;
        const step = currentStep();
        if (step?.verb !== 'mix') return;
        if (!sess.active) sess = startStep(sess, step.id);
        actionInputs.push(input);
    }

    function shake() {
        if (screen !== 'kitchen' || paused() || !sess.active || !sess.active.state.clump) return;
        pending.shake = true; fryer.bump();
    }

    function requestServe() {
        const missing = recipe.steps.some(s => !sess.done[s.id]);
        if (missing) confirm('Обязательные шаги ещё не сделаны. Подать как есть?', 'Подать', finish);
        else finish();
    }

    async function finish() {
        const platedRecipe = recipe, dish = serve(sess);
        const score = sessionOrder ? scoreOrder(sessionOrder, platedRecipe, dish) : scoreDish(platedRecipe, dish);
        const { stars, R, T, composition } = score;
        const incomplete = recipe.steps.some(s => !sess.done[s.id]);
        let restaurantLine;
        if (sessionOrder) {
            restaurantLine = orderSummary(sessionOrder, recipe, dish, composition, { early: incomplete });
            const result = await updateOrders(current => completeOrder(current, sessionOrder.id, {
                summary: restaurantLine, ingredients: dish.ingredients, stars, R, T, checks: composition,
            }));
            if (result.error) return;
            sessionOrder = result.order;
            restaurant.batches.delete(sessionOrder.id);
        }
        releaseGrip(); pauses.clear(); hideSheet(); screen = 'final';
        const metrics = el('div', 'str-score-details');
        const fitLabel = sessionOrder ? 'Соответствие заказу' : 'Соответствие просьбе';
        metrics.append(el('div', null, `${fitLabel}: ${Math.round(R * 100)}%`),
            el('div', null, `Техника: ${Math.round(T * 100)}%`));
        if (sessionOrder) {
            for (const check of composition) metrics.append(el('div', null, orderCheckLabel(check)));
        } else for (const item of composition.filter(check => !check.met)) {
            const product = portionName(item.ingredient);
            metrics.append(el('div', null, item.present ? `Не хватает: ${product}` : `Добавлено вопреки просьбе: ${product}`));
        }
        final.replaceChildren();
        const plate = el('canvas', 'str-final-plate');
        plate.width = FINAL_PLATE.width;
        plate.height = FINAL_PLATE.height;
        plate.setAttribute('aria-label', recipe.name);
        const pc = plate.getContext('2d');
        finale = pc ? { ctx: pc, dish, time: 0 } : null;
        if (pc) drawFinale(pc, atlas, recipe, dish, 0, reduce);
        const card = el('div', 'str-card'), labels = el('div', 'str-labels');
        const allLabels = labelsForDish(dish, recipe).slice(0, incomplete ? 2 : 3);
        if (incomplete) allLabels.push('Не всё готово');
        for (const l of allLabels) labels.append(el('span', 'str-chip', l));
        const starsEl = el('div', 'str-stars', starsText(stars)); starsEl.setAttribute('aria-label', `Звёзд: ${stars} из 5`);
        const dishTitle = titleForDish(dish, stars, sess.seed, recipe);
        if (quickParty) {
            quickExit = button('str-btn', '', () => {
                close();
                if (quickParty.reply === 'ready') quickOrder?.scrollToReply();
            });
            card.append(el('div', 'str-ctitle', recipe.name), starsEl, metrics, labels, quickExit);
            final.append(plate, card);
            final.scrollTop = 0;
            refresh();
            quickExit.focus({ preventScroll: true });
            return;
        }
        const save = button('str-btn str-save-png', 'Сохранить картинку',
            () => saveFinalePng(atlas, platedRecipe, dish, { stars, title: dishTitle, labels: allLabels }));
        const again = button('str-btn str-btn-alt', 'Ещё раз', () => begin(platedRecipe));
        const finalName = sessionOrder ? `Заказ — ${recipe.name}` : recipe.name;
        card.append(el('div', 'str-final-name', finalName), el('div', 'str-ctitle', dishTitle), starsEl, metrics, labels);
        if (sessionOrder) {
            card.prepend(el('div', 'str-final-recipient', `${sessionOrder.recipient} · ${portionCount(sessionOrder.portions)}`));
        }
        if (recipe.showComposition && dish.ingredients.length) {
            card.append(el('div', 'str-final-composition', dish.ingredients.map(portionName).join(' · ')));
        }
        if (!sessionOrder) {
            const quote = el('div', 'str-quote');
            const comment = commentForDish(dish, stars, sess.seed, recipe);
            quote.append(el('div', 'str-cap', COMMENT_CAPTION), el('div', null, comment));
            card.append(quote);
        }
        if (sessionOrder) {
            resultEditor = createResultEditor(restaurant.draft, restaurant, restaurantLine);
            card.append(resultEditor.panel, save,
                button('str-btn str-btn-alt str-repeat-order', 'Подготовить тот же набор', () => prepareSameSet(sessionOrder)),
                button('str-btn str-btn-alt', 'К заказам', showOrderLobby));
        } else if (source) {
            resultEditor = createResultEditor(scene.draft, source, summaryLine(dish, recipe, { early: incomplete }));
            card.append(resultEditor.panel);
        }
        if (!sessionOrder) card.append(save, again, button('str-btn str-btn-alt', 'Другое блюдо', choose));
        final.append(plate, card);
        final.scrollTop = 0;
        refresh();
        save.focus({ preventScroll: true });
    }

    function showSheet(heading) {
        sheetReturn = document.activeElement; pause('sheet', true);
        sheet.replaceChildren(el('h2', 'str-heading', heading)); sheet.hidden = false; refresh();
    }
    function hideSheet() {
        sheet.hidden = true; pauses.delete('sheet'); last = 0;
        if (sheetReturn?.isConnected) sheetReturn.focus(); sheetReturn = null;
    }
    function dismissSheet() { hideSheet(); refresh(); }
    function confirm(text, label, action) {
        showSheet(text);
        const cancel = button('str-btn str-btn-alt', 'Продолжить готовить', dismissSheet);
        sheet.append(button('str-btn', label, () => { hideSheet(); action(); }), cancel); cancel.focus();
    }
    function showRecipe() {
        if (screen !== 'kitchen') return;
        showSheet(recipe.name);
        const list = el('ol', 'str-recipe-steps');
        for (const s of recipe.steps) list.append(el('li', null, `${sess.done[s.id] ? '✓ ' : sess.active?.stepId === s.id ? '▶ ' : ''}${s.label} · ${ZONES[s.zone]}`));
        const b = button('str-btn', 'Продолжить', dismissSheet); sheet.append(list, b); b.focus();
    }

    function frame(ts) {
        if (closed) return;
        const dt = paused() || !last ? 0 : Math.min((ts - last) / 1000, U.dtMax); last = ts;
        if (screen === 'kitchen') {
            time += dt; fridge.update(dt); g = settle(g, dt);
            const step = currentStep();
            if (sess.active && !paused() && dt > 0) {
                const prev = sess.active.state;
                if (QUEUED_VERBS.has(step.verb)) {
                    const inputs = actionInputs.splice(0);
                    if (!inputs.length) sess = stepActive(sess, dt);
                    for (const input of inputs) {
                        if (!sess.active) break;
                        sess = stepActive(sess, dt / inputs.length, input);
                    }
                } else if (step.verb === 'turn') {
                    sess = stepActive(sess, dt, { ...pending, hold: !!pan || panControls.held });
                } else sess = stepActive(sess, dt, pending);
                pending = {};
                const state = sess.active?.state ?? sess.last.state;
                if (step.verb === 'cut' && !knife.grabbed && state.lastImpact && state.events.some(e => e.type === 'cut' || e.type === 'knock')) {
                    const impact = state.lastImpact;
                    const axis = state.cuts.at(-1)?.axis;
                    knife = { ...knife, x: impact.x, y: impact.y, angle: axis === 'x' ? Math.PI / 2 : 0 };
                }
                if (step.params.vessel === 'fryer') { fryer.events(state.events); fryer.update(dt, state, g); }
                if (prev.phase === 'ready' && state.phase === 'frying' ||
                    state.events.some(event => ['shaken', 'cut', 'flip', 'remove'].includes(event.type))) vibrate();
                if (!sess.active && step.verb === 'assemble') finish();
                else if (!sess.active) {
                    const slide = state.result?.auto ? null : panRemoval;
                    const potPosition = state.result?.auto ? null : potRemoval;
                    releaseGrip();
                    transition = { step, state, age: 0, slide, potPosition, portion: sess.tray.find(p => p.id === step.output) };
                }
            }
            if (transition && !paused()) {
                transition.age += dt;
                const duration = quickParty ? BALANCE.quick.resultSec : RESULT_SEC[transition.step.verb] ?? 0.4;
                if (transition.age >= duration) transition = null;
            }
            if (screen === 'kitchen') {
                ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H);
                if (zone === 'stocks') fridge.draw(ctx, sess, time, layout.viewTop);
                else if (step?.params.vessel === 'fryer' && sess.active) fryer.draw(ctx, sess.active.state, layout.viewTop);
                else drawStation(ctx, atlas, { zone, step, inputs: sess.active && activeStep().zone === zone ? sess.active.inputs
                    : (step?.inputs ?? []).map(id => sess.tray.find(p => p.id === id)).filter(Boolean), state: step ? sess.active?.state : null, knife,
                    panSlide: pan && lastPanSide(sess.active.state) ? panSlide(pan) : null, whisk: bowlControls.tip, plateControls,
                    recipe, time, viewTop: layout.viewTop, transition: transition?.step.zone === zone ? transition : null, potGrip, reduce });
                refresh();
            }
        }
        if (screen === 'final' && finale) {
            finale.time += document.hidden ? 0 : dt;
            drawFinale(finale.ctx, atlas, recipe, finale.dish, finale.time, reduce);
        }
        raf = requestAnimationFrame(tick);
    }

    function tick(ts) {
        try { frame(ts); } catch (error) {
            console.error('[Stryapnya] ошибка кухни', error);
            pause('error', true);
            hint.textContent = 'Ошибка кухни. Закрой окно и открой снова.';
            act.disabled = true;
        }
    }

    const point = e => {
        const r = canvas.getBoundingClientRect();
        return { x: (e.clientX - r.left) / layout.scale, y: (e.clientY - r.top) / layout.scale };
    };
    const eventTime = event => event.timeStamp / 1000;
    const apply = events => {
        for (const e of events) {
            if (e.type === 'overshake') { pending.escaped = true; fryer.escape(); }
            else { pending[e.type] = true; if (e.type === 'shake') fryer.bump(); }
        }
    };
    canvas.addEventListener('pointerdown', e => {
        if (screen !== 'kitchen' || paused() || grip || transition || e.button !== 0) return;
        const p = point(e), step = currentStep();
        if (zone === 'stocks') fridge.down(p, sess, layout.scale, layout.viewTop);
        else if (step?.verb === 'cut') {
            if (!sess.active) { sess = startStep(sess, step.id); knife = createKnifeGesture(); }
            knife = knifeDown(knife, p);
        } else if (step?.verb === 'turn') {
            if (panControls.held || sess.active.state.flight || !hitsPan(p)) return;
            pan = panDown(p, eventTime(e));
        } else if (step?.verb === 'mix') {
            if (!bowlControls.down(p, eventTime(e))) return;
            if (!sess.active) sess = startStep(sess, step.id);
        } else if (step?.verb === 'assemble') {
            if (!plateControls.down(p, sess.active.state, layout.scale)) return;
        } else if (step?.params.vessel === 'pot' && sess.active) {
            potGrip = potDown(p, sess.active.state.phase);
            if (!potGrip) return;
        } else if (step?.params.vessel !== 'fryer' || !sess.active) return;
        else g = gripDown(g);
        grip = { id: e.pointerId, start: p, last: p, moved: 0 };
        try { canvas.setPointerCapture(e.pointerId); } catch { /* Pointer capture необязателен при тапе. */ }
        refresh();
    });
    canvas.addEventListener('pointermove', e => {
        if (!grip || grip.id !== e.pointerId || paused()) return;
        const p = point(e); grip.moved = Math.max(grip.moved, Math.hypot(p.x - grip.start.x, p.y - grip.start.y) * layout.scale);
        if (zone === 'stocks') fridge.move(p);
        else if (activeStep()?.verb === 'cut') knife = knifeMove(knife, p);
        else if (activeStep()?.verb === 'mix') bowlControls.move(p, eventTime(e));
        else if (activeStep()?.verb === 'assemble') plateControls.move(p, grip.moved < U.tapPx);
        else if (pan) pan = panMove(pan, p, eventTime(e));
        else if (potGrip) {
            const [moved, input] = potMove(potGrip, p);
            potGrip = moved;
            Object.assign(pending, input);
        }
        else { const [next, events] = gripMove(g, p.x - grip.last.x, p.y - grip.last.y, performance.now() / 1000, sess.active.state.phase); g = next; apply(events); }
        grip.last = p;
    });
    function up(e) {
        if (!grip || grip.id !== e.pointerId) return;
        const end = point(e);
        const travel = Math.hypot(end.x - grip.start.x, end.y - grip.start.y) * layout.scale;
        const tap = e.type === 'pointerup' && Math.max(grip.moved, travel) < U.tapPx;
        grip = null;
        if (zone === 'stocks') fridge.up(point(e), e.type !== 'pointerup');
        else if (sess.active && activeStep().verb === 'cut') {
            if (e.type === 'pointerup') {
                const [next, input] = knifeUp(knife, point(e), U.tapPx / layout.scale);
                knife = next; actionInputs.push(input);
            } else knife = knifeCancel();
        } else if (activeStep()?.verb === 'mix') {
            bowlControls.up(point(e), eventTime(e), e.type !== 'pointerup');
        } else if (activeStep()?.verb === 'assemble') {
            plateControls.up(end, tap, e.type !== 'pointerup');
        } else if (pan) {
            if (e.type === 'pointerup') {
                const intent = panUp(pan, end, eventTime(e), lastPanSide(sess.active.state));
                if (intent.flick) pending.flick = intent.flick;
                if (intent.remove) {
                    pending.remove = true;
                    panRemoval = panSlide(panMove(pan, end, eventTime(e)));
                }
            }
            pan = null;
        } else if (potGrip) {
            if (e.type === 'pointerup') {
                const input = potUp(potGrip, end);
                if (input.lift) potRemoval = potMove(potGrip, end)[0].position;
                Object.assign(pending, input);
            }
            potGrip = null;
        } else if (sess.active) {
            if (e.type !== 'pointerup') g = gripCancel(g, sess.active.state.phase);
            else { const [next, events] = gripUp(g, sess.active.state.phase); g = next; apply(events); if (tap && sess.active.state.phase === 'ready') doAct(); }
        }
        refresh();
    }
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('lostpointercapture', e => { if (grip?.id === e.pointerId) { releaseGrip(); refresh(); } });
    const onVis = () => { if (screen === 'kitchen' && document.hidden) { pause('hidden', true); refresh(); } };
    const onKey = e => {
        if (quickParty?.minimized) return;
        if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            if (savingOrder) return;
            if (!sheet.hidden) dismissSheet();
            else close();
        }
        if (e.key === 'Tab') {
            const container = sheet.hidden ? win : sheet;
            const nodes = [...container.querySelectorAll('button:not(:disabled), input:not(:disabled), textarea:not(:disabled), select:not(:disabled)')]
                .filter(control => control.getClientRects().length && !control.closest('[inert]'));
            const first = nodes[0], end = nodes.at(-1);
            if (e.shiftKey && (document.activeElement === first || !container.contains(document.activeElement))) { e.preventDefault(); end?.focus(); }
            else if (!e.shiftKey && (document.activeElement === end || !container.contains(document.activeElement))) { e.preventDefault(); first?.focus(); }
        }
    };
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(fit) : null;
    const unsubscribeRestaurant = restaurant?.draft.subscribe(syncRestaurant);
    function close() {
        if (closed) return;
        if (restaurant) saveBatch();
        unsubscribeRestaurant?.();
        clearResultEditor();
        closed = true; releaseGrip(); cancelAnimationFrame(raf); ro?.disconnect();
        if (quickReply) quickReply.listener = null;
        if (quickParty?.minimized) quickOrder?.setResume(null);
        document.removeEventListener('visibilitychange', onVis); document.removeEventListener('keydown', onKey, true);
        window.removeEventListener('resize', fit); root.remove(); current = previousGame;
        if (previousFocus?.isConnected && previousFocus.id !== 'send_textarea') previousFocus.focus();
    }
    document.body.append(root);
    if (quickReply) quickReply.listener = updateParty;
    if (restaurant) {
        root.classList.add('str-restaurant');
        syncRestaurant();
        if (orderRequest && restaurantStatus === 'ready') {
            screen = 'order-confirmation';
            const select = renderOrderDraft(choices, orderRequest, acceptOrder);
            refresh();
            select.focus();
        } else {
            const active = orders.find(order => order.status === 'active');
            if (active) openBatch(active);
            else showOrderLobby();
        }
    } else if (scene?.suggested) showMatch(scene.suggested);
    else showChoices();
    document.addEventListener('visibilitychange', onVis); document.addEventListener('keydown', onKey, true);
    window.addEventListener('resize', fit); ro?.observe(stage);
    atlas.load().then(() => {
        if (closed) return;
        if (screen === 'choices') {
            const focused = document.activeElement;
            const controls = [...choices.querySelectorAll('button, input')];
            const focusIndex = controls.indexOf(focused);
            renderChoices();
            choices.querySelectorAll('button, input')[focusIndex]?.focus({ preventScroll: true });
        } else if (screen === 'kitchen' && !quickParty) refreshTray(true);
    });
    raf = requestAnimationFrame(tick);
    current = { close, resume: resumeWindow, minimized: () => Boolean(quickParty?.minimized) };
    return close;
}
