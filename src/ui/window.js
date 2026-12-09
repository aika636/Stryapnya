import { BALANCE } from '../core/balance.js?v=0.11.0';
import { albumVariant, captureAlbumCard, recordAlbumResult } from '../core/album.js?v=0.11.0';
import { CATALOG, FAMILIES } from '../data/catalog.js?v=0.11.0';
import { matchLabel, recipeForSelection, selectForm, selectionFor } from '../data/catalog-selection.js?v=0.11.0';
import { TEMPLATES } from '../data/templates.js?v=0.11.0';
import { QUICK_RECIPES, RECIPES } from '../data/recipes.js?v=0.11.0';
import { createQuickParty, updateQuickParty } from '../core/quick.js?v=0.11.0';
import { createProposal, summaryLine } from '../core/proposal.js?v=0.11.0';
import { acceptOrder as acceptTicket, activateOrder, cancelOrder, completeOrder, orderSummary, repeatOrder, scoreOrder } from '../core/orders.js?v=0.11.0';
import { createSession, takeIngredient, startStep, stepActive, serve } from '../core/session.js?v=0.11.0';
import { isServingStep } from '../core/recipe.js?v=0.11.0';
import { nextHint, prepareIngredients, stepsForZone, ZONES } from '../core/flow.js?v=0.11.0';
import { createGesture, createGestureQueue, gripDown, gripMove, gripUp, gripCancel, press, settle,
    createKnifeGesture, knifeDown, knifeMove, knifeUp, knifeCancel, panDown, panMove, panSlide, panUp,
    potDown, potMove, potUp, SKIM } from '../core/gesture.js?v=0.11.0';
import { canFlipDoughnuts } from '../core/fryer.js?v=0.11.0';
import { ovenCanRotate } from '../core/oven.js?v=0.11.0';
import { COOKIE_FORMS, shape, SHAPE_BOARD } from '../core/verbs/shape.js?v=0.11.0';
import { hitsOvenTray, ovenHint, ovenIntent, shapeHint } from './dough-controls.js?v=0.11.0';
import { canSkimPot, potHasFoam, potHasFoamCap, moonPhase } from '../core/pot.js?v=0.11.0';
import { cut } from '../core/verbs/cut.js?v=0.11.0';
import { CUT_ART_TIMING } from './cut-art-geometry.js?v=0.11.0';
import { knifeContact, knifeHandleOffset } from './cut-knife.js?v=0.11.0';
import { mix } from '../core/verbs/mix.js?v=0.11.0';
import { PLATE_LAYOUTS } from '../data/plate-layouts.js?v=0.11.0';
import { lastPanSide, panHasSparks, panSideResult } from '../core/verbs/turn.js?v=0.11.0';
import { DISH_OUTCOMES } from '../data/dish-outcomes.js?v=0.11.0';
import { portionGarnishes } from '../data/portion-frames.js?v=0.11.0';
import { scoreDish, starsText } from '../core/score.js?v=0.11.0';
import { titleForDish, labelsForDish, labelFor } from '../core/titles.js?v=0.11.0';
import { commentFor, commentForDish, COMMENT_CAPTION } from '../core/comments.js?v=0.11.0';
import { createAtlas, MENU_SOURCES, sourcesForRecipe } from './atlas.js?v=0.11.0';
import { createScene, W, H } from './scene.js?v=0.11.0';
import { resetScene, sizeSceneCanvas } from './scene-canvas.js?v=0.11.0';
import { el, button, updateAttribute, updateElement, vibrate } from './dom.js?v=0.11.0';
import { icon, portionFrame, portionName } from './portions.js?v=0.11.0';
import { createFridge } from './fridge.js?v=0.11.0';
import { drawStation, stationBackdrop } from './station.js?v=0.11.0';
import { createPanMotion, hitsPan } from './pan-scene.js?v=0.11.0';
import { createPanControls, panHint } from './pan-controls.js?v=0.11.0';
import { createBowlControls, bowlFeedback } from './bowl-controls.js?v=0.11.0';
import { onSoundChange, playFinalSound, playStepSound, setSoundEnabled, soundEnabled, stopSounds,
    stopStationSound, updateStationSound, wakeSound } from './sound.js?v=0.11.0';
import { createDoseControls, doseHint, doseTilt, hitsDoseSource } from './dose-controls.js?v=0.11.0';
import { createPlateControls } from './plate-controls.js?v=0.11.0';
import { hasBreadFilling } from './dish-art.js?v=0.11.0';
import { sceneLayout } from './layout.js?v=0.11.0';
import { drawAnimatedFinale, drawFinale, finaleComment, finalePlate } from './finale.js?v=0.11.0';
import { saveFinalePng } from './finale-export.js?v=0.11.0';
import { createResultEditor, renderSceneConfirmation, renderUnavailable } from './roleplay.js?v=0.11.0';
import { ORDER_MESSAGES, orderCheckLabel, portionCount, renderOrderDraft, renderOrderStrip, ticketDetails } from './restaurant.js?v=0.11.0';
import { albumFavoriteButton, createAlbumView } from './album.js?v=0.11.0';

const U = BALANCE.ui;
const TABLE_VERBS = { cut, mix, shape };
const QUEUED_VERBS = new Set(['cut', 'mix', 'assemble']);
const VIBRATION_EVENTS = new Set(['shaken', 'cut', 'crack', 'flip', 'remove', 'sparks', 'pressed', 'rotated',
    'glow', 'float', 'flare', 'moon', 'skimmed', 'foam_cap']);
const CUT_MOTION_SEC = Math.max(CUT_ART_TIMING.settleSec, BALANCE.cut.splitSec, BALANCE.cut.impactSec);
const RESULT_SEC = { cut: U.cutResultSec, turn: BALANCE.turn.resultSec, mix: BALANCE.mix.resultSec, shape: BALANCE.shape.resultSec, dose: BALANCE.dose.resultSec };
const QUICK_NOTICES = { ready: 'Ответ готов', stopped: 'Ответ отменён', failed: 'Ответ не пришёл' };
const EMPTY_TRAY = {
    cut: 'Продукты на доске',
    mix: 'Продукты в миске',
    heat: 'Продукты на плите',
    shape: 'Тесто на доске',
    dose: 'Ёмкость у посуды',
    turn: 'Продукты на сковороде',
    assemble: 'Всё на столе подачи',
};
const newSeed = () => (Math.random() * 4294967296) >>> 0;
let current = null, defaultAtlas = null;

function potHint(state, step) {
    if (state?.phase !== 'frying') return state?.flares ? 'Перетащи котелок на конфорку' : 'Перетащи кастрюлю на конфорку';
    if (state.moon) {
        const phase = moonPhase(state);
        if (phase === 'golden') return 'Полнолуние · сними кастрюлю';
        if (phase === 'overdone' || phase === 'burnt') return 'Лунный свет гаснет';
        return phase === 'crescent' ? 'Серебряный серп · дождись полной луны' : 'Луна растёт · дождись полной';
    }
    if (state.flares) {
        if (state.zone === 'golden') return 'Пунш вспыхнул · сними котелок';
        if (state.zone === 'overdone') return 'Пунш выкипает · пора снимать';
        if (state.zone === 'burnt') return 'В котелке маленький костёр';
        return 'Дождись вспышки огненных ягод';
    }
    if (state.glows) {
        if (state.zone === 'golden') return 'Грибы засияли · сними кастрюлю с огня';
        if (state.zone === 'overdone') return 'Свечение тускнеет · сними кастрюлю';
        if (state.zone === 'burnt') return 'Грибы ушли спать';
        return 'Подожди, пока грибы засияют';
    }
    if (state.floats) {
        const name = step.output === 'vareniki.boiled' ? 'Вареники' : 'Пельмени';
        if (state.zone === 'golden') return `${name} всплыли · сними кастрюлю`;
        if (state.zone === 'overdone') return 'Тесто расползается · пора снимать';
        if (state.zone === 'burnt') return `${name} слиплись`;
        return 'Дождись, пока всплывут';
    }
    if (state.skim) {
        if (potHasFoamCap(state)) return 'Пенная шапка! Пена лезет через край';
        if (canSkimPot(state) && state.skim.islands.length) return 'Проведи шумовкой по пене';
        if (state.zone === 'golden') return 'Готово · сдвинь кастрюлю с огня';
        if (state.t > state.we) return 'Пора снимать · держи за ручку';
        return 'Дождись пены на поверхности';
    }
    if (step.output === 'buckwheat.boiled') {
        if (state.zone === 'overdone') return 'Гречка слипается · пора снимать';
        if (state.zone === 'burnt') return 'Гречка пригорает · сними кастрюлю';
    } else if (step.output !== 'compote.boiled' && potHasFoam(state)) {
        return 'Пена через край · пора снимать';
    }
    if (state.zone === 'golden') return 'Готово · сдвинь кастрюлю с огня';
    return 'Помешай кругом · снимай за ручку';
}

function fryerHint(state) {
    if (canFlipDoughnuts(state)) return 'Встряхни корзину, чтобы перевернуть пончики';
    if (state?.clump) return 'Слиплось! Встряхни порцию';
    return state?.phase === 'frying' ? 'Тяни вверх в золотой зоне' : 'Потяни корзину вниз';
}

function cutInstruction(step, state) {
    const plan = state.p.products[state.productIndex];
    const count = plan.stages.reduce((total, stage) => total + stage.positions.length, 0);
    const parts = [step.label];
    if (state.p.products.length > 1) parts.push(portionName(plan.product));
    parts.push(`${state.cuts.length}/${count}`);
    if (plan.stages.length > 1) parts.push(`этап ${state.stage + 1}/${plan.stages.length}`);
    return parts.join(' · ');
}

export function closeGame() {
    while (current) current.close();
}

/** Одна оболочка сессии; browser API используются только при открытии. */
export function openGame({ reduceMotion = false, scene, chatSuggestions, quickReply, quickOrder,
    restaurant, orderRequest, openRestaurant, spriteAtlas, album, characterComments } = {}) {
    if (restaurant && current && !current.minimized()) current.close();
    const previousGame = (scene || restaurant) && current?.minimized() ? current : null;
    if (current && !previousGame) {
        if (quickReply) quickOrder?.release?.(quickReply);
        current.resume?.();
        return current.close;
    }
    const atlas = spriteAtlas ?? (defaultAtlas ??= createAtlas());
    const reduce = reduceMotion || !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const previousFocus = document.activeElement;
    const root = el('div', 'str-root'), win = el('div', 'str-win');
    win.setAttribute('role', 'dialog'); win.setAttribute('aria-modal', 'true');
    const bar = el('div', 'str-bar');
    const back = button('str-back', '‹ Кухня', () => {
        if (restaurant) showOrderLobby();
        else if (screen === 'album') {
            if (!albumView.back()) showChoices();
        } else if (screen === 'confirmation') {
            if (unavailableMatch) showMatch(unavailableMatch);
            else showChoices();
        } else if (!sess || screen === 'final') choose();
        else confirm('Бросить блюдо?', 'Бросить', choose);
    });
    const title = el('div', 'str-title', 'Стряпня');
    title.id = previousGame ? 'str-window-title-foreground' : 'str-window-title';
    win.setAttribute('aria-labelledby', title.id);
    const pauseBtn = button('str-ibtn', '⏸', togglePause);
    pauseBtn.setAttribute('aria-label', 'Пауза');
    const soundBtn = button('str-ibtn str-sound-button', '', event => {
        setSoundEnabled(!soundEnabled());
        if (event.isTrusted) wakeSound();
    });
    soundBtn.setAttribute('aria-label', 'Звуки');
    const closeBtn = button('str-ibtn', '✕', close); closeBtn.setAttribute('aria-label', 'Закрыть');
    const minimizeBtn = button('str-back str-minimize', 'Свернуть', () => minimize('minimize'));
    const ticketBtn = button('str-back str-ticket-button', 'Заказ', () => showTicket(sessionOrder));
    ticketBtn.hidden = true;
    bar.append(back, title, ticketBtn, pauseBtn, minimizeBtn, soundBtn, closeBtn);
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
    const albumPanel = el('div', 'str-album');
    const albumView = album && createAlbumView(albumPanel, {
        atlas, store: album, onNavigate: refresh,
        cook(variant) {
            pickRecipe(variant.selection);
        },
    });
    const kitchen = el('div', 'str-body');
    const artStatus = el('div', 'str-art-status');
    artStatus.setAttribute('role', 'status');
    artStatus.hidden = true;
    const nowRow = el('div', 'str-now-row'), nowBtn = button('str-now', '', showRecipe);
    const orderHeading = el('span', 'str-order-heading');
    const nowLabel = el('span', 'str-order-now');
    if (restaurant) nowBtn.append(orderHeading, nowLabel);
    nowRow.append(nowBtn);
    const stage = el('div', 'str-stage'), viewport = el('div', 'str-viewport');
    const sceneArea = el('div', 'str-scene-area');
    const sceneFrame = el('div', 'str-scene-frame');
    const backdrop = el('canvas', 'str-scene-backdrop');
    backdrop.setAttribute('aria-hidden', 'true');
    const canvas = el('canvas', 'str-canvas');
    sizeSceneCanvas(backdrop, W, H);
    sizeSceneCanvas(canvas, W, H);
    canvas.setAttribute('role', 'img');
    const hint = el('div', 'str-hint');
    const cutResult = el('div', 'str-cut-result');
    const shakeBtn = button('str-shake', 'Встряхнуть', shake);
    const skimBtn = button('str-skim', 'Снять пену', () => {
        if (paused() || grip || !canSkimPot(sess.active?.state)) return;
        commands.add({ skimNearest: SKIM.rest });
        syncFrame();
    });
    const rotateTray = button('str-oven-rotate', 'Повернуть', () => {
        if (activeStep()?.params.vessel !== 'oven' || paused() || grip) return;
        commands.add({ rotate: true });
        syncFrame();
    });
    const panControls = createPanControls(input => {
        if (paused() || pan || activeStep()?.verb !== 'turn') return;
        commands.add(input);
        syncFrame();
    });
    const bowlControls = createBowlControls(mixAction, reduce);
    const doseControls = createDoseControls(
        () => !grip && !paused() && activeStep()?.verb === 'dose' && sess.active.state.phase === 'dry',
        () => {
            if (grip || paused() || activeStep()?.verb !== 'dose') return;
            commands.add({ done: true });
            syncFrame();
        }, () => {
            cancelDose();
            refresh();
        }, syncFrame);
    const panMotion = reduce ? null : createPanMotion();
    const plateControls = createPlateControls((input, gestureToken) => {
        if (paused() || transition || activeStep()?.verb !== 'assemble') return;
        commands.add(input, gestureToken);
        syncFrame();
    });
    const pauseBox = el('div', 'str-pause'), contBtn = button('str-btn', 'Продолжить', resume);
    pauseBox.append(el('div', 'str-pause-t', 'Пауза'), contBtn);
    viewport.append(backdrop, canvas, hint, shakeBtn, rotateTray, panControls.status, bowlControls.status, doseControls.status);
    sceneArea.append(viewport);
    stage.append(sceneArea, sceneFrame, pauseBox);
    const act = button('str-act', '', () => doAct());
    const stationActions = el('div', 'str-station-actions');
    stationActions.append(act, skimBtn);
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
        button('str-btn', 'Следующий шаг', () => {
            transition = null;
            setZone(nextHint(sess, recipe).zone);
        }));
    kitchen.append(artStatus, nowRow, stage, cutResult, stationActions, panControls.row, bowlControls.row, doseControls.row, plateControls.row, tray, tabs, orderNav);
    const final = el('div', 'str-final');
    const sheet = el('div', 'str-sheet'); sheet.hidden = true;
    const announcement = el('div', 'str-announcement');
    announcement.setAttribute('role', 'status');
    win.append(bar, orderRow, orderAlert, quickRow, choices, albumPanel, kitchen, final, sheet, announcement);
    root.append(win);
    const ctx = canvas.getContext('2d');
    const backdropContext = backdrop.getContext('2d');
    if (!ctx) throw new Error('[Stryapnya] Canvas 2D недоступен');
    let backdropFrame;
    let backdropRevision;
    const fryer = createScene(atlas, { reduce });
    const fridge = createFridge(atlas, id => {
        sess = takeIngredient(sess, id); vibrate(); refresh();
    }, { reduce });
    const commands = createGestureQueue();
    let screen = 'choices', recipe = null, sess = null, zone = 'stocks', transition = null;
    let activeAlbumVariant = null;
    let knife = createKnifeGesture(), pan = null, panOffset = null, potGrip = null;
    let fryerGrip = createGesture();
    let grip = null, last = null, time = 0, raf = 0, closed = false;
    let shapeButton = null;
    let shapeTravel = 0;
    let pouringTilt = 0;
    let layout = sceneLayout(360, 480), pauses = new Set(), sheetReturn = null, trayKey = '';
    let pauseReturn = null;
    let finale = null;
    let commentChatKey = null;
    let finalCommentRequest = null;
    let artRequest = null;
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
    let orderDraft;
    let needsKitchenSync = true;
    const repeatAttempts = new Map();
    const menuFrames = new WeakMap();
    const activeStep = () => recipe?.steps.find(s => s.id === sess?.active?.stepId);
    const currentStep = () => {
        if (transition && (quickParty || transition.step.verb === 'cut')) return null;
        return activeStep()?.zone === zone ? activeStep() : stepsForZone(sess, recipe, zone)[0];
    };
    const lemonadeStep = step => step?.verb === 'mix' && step.params.product === 'lemonade';
    const orderSaving = () => savingOrder || Boolean(restaurant?.saving());
    const paused = () => pauses.size > 0 || orderSaving();
    const canServePaused = () => !orderSaving() && zone === 'serve' && pauses.size === 1 && pauses.has('away');
    const guided = () => Boolean(scene || restaurant);
    const canReadReply = () => quickOrder?.canReadReply?.(quickReply);

    function fit() {
        if (screen !== 'kitchen') return;
        layout = sceneLayout(sceneArea.clientWidth, sceneArea.clientHeight);
        updateElement(sceneFrame.style, {
            width: `calc(${layout.width}px + 2 * var(--str-frame-edge))`,
            height: `calc(${layout.height}px + 2 * var(--str-frame-edge))`,
        });
        updateElement(viewport.style, { width: `${layout.width}px`, height: `${layout.height}px` });
        const sceneSize = { width: `${layout.width}px`, height: `${H * layout.scale}px` };
        updateElement(canvas.style, sceneSize);
        updateElement(backdrop.style, sceneSize);
        drawKitchen();
    }

    function cancelDose() {
        if (activeStep()?.verb !== 'dose') return;
        sess = stepActive(sess, Number.EPSILON, { cancel: true });
    }

    function releaseCanvas() {
        const captured = grip;
        grip = null;
        if (captured) { try { canvas.releasePointerCapture(captured.id); } catch { /* Захват мог быть отменён браузером. */ } }
        pan = panOffset = potGrip = null;
        shapeTravel = 0;
        pouringTilt = 0;
        if (captured) cancelDose();
        if (activeStep()?.verb === 'shape') sess = stepActive(sess, Number.EPSILON, { cancel: true });
        bowlControls.release();
        plateControls.release();
        fridge.cancel();
        knife = knifeCancel();
        const state = sess?.active?.state;
        if (activeStep()?.params.vessel === 'fryer') fryerGrip = gripCancel(fryerGrip, state.phase, state.escaped);
    }

    function releaseGrip() {
        releaseCanvas();
        const captured = shapeButton;
        shapeButton = null;
        if (typeof captured === 'number' && act.hasPointerCapture?.(captured)) act.releasePointerCapture(captured);
        panControls.release();
        doseControls.release();
        cancelDose();
        commands.clear();
    }

    function pause(reason, value) {
        if (value) {
            pauses.add(reason);
            stopSounds();
            releaseGrip();
        } else pauses.delete(reason);
        last = null;
    }

    function togglePause() {
        if (screen !== 'kitchen' || !sheet.hidden) return;
        if (paused()) {
            resume();
            return;
        }
        pauseReturn = document.activeElement;
        pause('manual', true);
        refresh();
        contBtn.focus({ preventScroll: true });
    }

    function resume() {
        if (document.hidden || !sheet.hidden || restaurantStatus !== 'ready' || artRequest) return;
        const restoreFocus = document.activeElement === contBtn;
        if (sess?.active && activeStep().zone !== zone) { setZone(activeStep().zone); }
        pauses.delete('manual'); pauses.delete('away'); pauses.delete('hidden'); last = null; refresh();
        if (restoreFocus && pauseBox.hidden) {
            const target = win.contains(pauseReturn) && !pauseReturn.disabled && pauseReturn.getClientRects().length
                ? pauseReturn : pauseBtn;
            target.focus({ preventScroll: true });
        }
        pauseReturn = null;
    }

    function updateParty(event) {
        if (!quickParty) return;
        quickParty = updateQuickParty(quickParty, event);
        refreshQuick();
    }

    function minimize(event) {
        if (!quickOrder || quickParty?.minimized) return;
        if (event === 'read' && !canReadReply()) return;
        updateParty(event);
        if (!quickParty?.minimized) return;
        focusBeforeMinimize = document.activeElement;
        pause('minimized', true);
        root.hidden = true;
        syncFrame();
        quickOrder.setResume(resumeWindow);
        if (event === 'read') quickOrder.scrollToReply(quickReply);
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
    }

    function setZone(id) {
        if (!sess || screen !== 'kitchen' || restaurantStatus !== 'ready') return;
        if (zone !== id) {
            stopSounds();
            releaseGrip();
            if (transition?.step.verb === 'cut') transition = null;
            zone = id;
            pause('away', Boolean(sess.active) && activeStep().zone !== zone);
        }
        refresh();
    }

    function prepare() {
        if (screen !== 'kitchen' || sess.active || paused() || transition) return;
        const step = stepsForZone(sess, recipe, zone)[0];
        if (step?.verb === 'assemble' || step?.verb === 'shape' || step?.verb === 'dose') {
            sess = startStep(sess, step.id);
            return;
        }
        if (step?.verb !== 'heat' && step?.verb !== 'turn') return;
        sess = startStep(sess, step.id);
        knife = createKnifeGesture();
        fryerGrip = createGesture();
        fryer.reset();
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

    function cancelFinalComment() {
        finalCommentRequest?.cancel();
        finalCommentRequest = null;
    }

    function showChoices() {
        leaveAlbum();
        unavailableMatch = null;
        clearResultEditor();
        cancelFinalComment();
        finale = null;
        final.replaceChildren();
        stopSounds();
        releaseGrip(); sess = recipe = null; pauses.clear(); transition = null;
        hideSheet();
        screen = 'choices';
        artRequest = null;
        title.textContent = quickParty ? 'Быстрая партия' : 'Стряпня';
        title.title = '';
        renderChoices();
        choices.scrollTop = 0;
        refresh();
        (choices.querySelector('button') ?? closeBtn).focus();
        loadMenuArt();
    }

    function showAlbum() {
        screen = 'album';
        title.textContent = 'Альбом';
        albumView.open();
    }

    function leaveAlbum() {
        if (screen === 'album') albumView.close();
    }

    async function loadMenuArt() {
        if (atlas.hasSources(MENU_SOURCES)) return;
        const failed = await atlas.load(MENU_SOURCES);
        if (closed || screen !== 'choices' || failed.length) return;
        for (const card of choices.querySelectorAll('.str-recipe')) {
            const frame = menuFrames.get(card);
            if (frame && atlas.has(frame) && !card.querySelector('.str-icon')) card.append(icon(atlas, frame));
        }
    }

    function pickRecipe(selection) {
        if (scene || selection.templateId) showConfirmation(selection);
        else begin(recipeForSelection(selection), { selection });
    }

    function renderRecipeCard(selection, label) {
        const dishRecipe = recipeForSelection(selection);
        const card = button('str-recipe', '', () => pickRecipe(selection));
        card.dataset.strRecipe = selection.recipeId;
        if (selection.add.length) card.dataset.strAdd = selection.add.join(',');
        if (selection.remove.length) card.dataset.strRemove = selection.remove.join(',');
        const details = el('span', 'str-recipe-details');
        details.append(el('span', 'str-recipe-name', label ?? dishRecipe.name),
            el('span', 'str-cap', dishRecipe.ingredients.map(portionName).join(' · ')));
        card.append(details);
        const frame = portionFrame({ id: dishRecipe.components[0].result });
        menuFrames.set(card, frame);
        if (atlas.has(frame)) card.append(icon(atlas, frame));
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
        if (albumView) choices.append(button('str-btn str-btn-alt str-open-album', 'Альбом', showAlbum));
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
        for (const id of dish.ingredients) ingredients.append(icon(atlas, portionFrame({ id })));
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
        leaveAlbum();
        unavailableMatch = match?.unavailable ? match : null;
        const dishRecipe = recipeForSelection(selection);
        const template = TEMPLATES[selection.templateId];
        screen = 'confirmation';
        function toggle(product) {
            const field = template.exclusions.includes(product) ? 'remove' : 'add';
            const values = selection[field];
            const form = Object.hasOwn(template.forms ?? {}, product);
            let next;
            if (form) next = selectForm(template, values, product);
            else if (template.choices) next = [product];
            else next = values.includes(product) ? values.filter(value => value !== product) : [...values, product];
            showConfirmation({ ...selection, [field]: next }, match, product);
        }
        const start = renderSceneConfirmation(choices, {
            recipe: dishRecipe, template, selection, fromScene: Boolean(scene), focusProduct,
            adjustments: match?.adjustments, toggle, change: chooseOther,
            cook: () => {
                source = scene ? createProposal({ ...scene, match, selection }) : null;
                begin(dishRecipe, { selection });
            },
        });
        if (!focusProduct) choices.scrollTop = 0;
        refresh();
        start.focus({ preventScroll: Boolean(focusProduct) });
    }

    function begin(dishRecipe, { saved, selection } = {}) {
        leaveAlbum();
        orderDraft = null;
        clearResultEditor();
        cancelFinalComment();
        commentChatKey = restaurant?.chatKey ?? source?.chatKey ?? characterComments?.chatKey();
        finale = null;
        final.replaceChildren();
        stopSounds();
        releaseGrip();
        bowlControls.begin();
        recipe = dishRecipe;
        activeAlbumVariant = album ? albumVariant(recipe.id, selection) : null;
        screen = 'kitchen';
        pauses.clear();
        if (recipe.quick) quickParty ??= createQuickParty();
        if (saved) {
            ({ sess, zone, transition, fryerGrip, knife } = saved);
            if (transition?.step.verb === 'mix') bowlControls.begin(transition.state);
            else if (activeStep()?.verb === 'mix') bowlControls.begin(sess.active.state);
            for (const reason of saved.reasons) pauses.add(reason);
        } else {
            sess = createSession(recipe, newSeed());
            zone = 'stocks';
            transition = null;
            fryerGrip = createGesture();
            if (recipe.quick || guided()) {
                sess = prepareIngredients(sess);
                zone = nextHint(sess, recipe).zone;
            }
        }
        if (document.hidden) pauses.add('hidden');
        fryer.reset();
        fridge.reset();
        trayKey = '';
        if (quickParty) title.textContent = 'Быстрая партия';
        else if (sessionOrder) {
            title.textContent = 'Ресторан';
            orderHeading.textContent = `${sessionOrder.recipient} · ${recipe.name}`;
        } else title.textContent = recipe.name === RECIPES.meat_with_fries.name ? 'Мясо с фри' : recipe.name;
        title.title = sessionOrder ? orderHeading.textContent : recipe.name;
        hideSheet();
        loadDishArt(dishRecipe);
        refresh();
        fit();
        (artRequest || act.hidden ? nowBtn : act).focus();
    }

    async function loadDishArt(dishRecipe) {
        const names = sourcesForRecipe(dishRecipe);
        artRequest = null;
        artStatus.hidden = true;
        if (atlas.hasSources(names)) return;

        const request = Symbol();
        artRequest = request;
        pauses.add('art');
        updateElement(artStatus, { hidden: false, textContent: 'Загружаем картинки для блюда…' });
        const failed = await atlas.load(names);
        if (closed || screen !== 'kitchen' || artRequest !== request) return;
        artRequest = null;
        pauses.delete('art');
        updateElement(artStatus, { hidden: !failed.length, textContent: 'Некоторые картинки не загрузились. Готовить можно.' });
        trayKey = '';
        refresh();
        if (!root.hidden) fit();
    }

    function refreshOrderAlert() {
        let error = restaurantStatus !== 'ready' ? restaurantStatus : orderError;
        if (restaurant.pending?.()) {
            if (error === 'changed') error = 'pending';
            else if (!error && !orderSaving()) error = 'save';
        }
        const warning = unreadOrders === 1 ? 'Один заказ не прочитан' : `Не прочитано заказов: ${unreadOrders}`;
        const message = ORDER_MESSAGES[error] ?? (orderSaving() ? 'Сохраняем заказ…' : unreadOrders ? warning : '');
        if (orderAlert.textContent !== message) orderAlert.textContent = message;
        orderAlert.hidden = !message;
    }

    function setOrders(updated) {
        if (updated === orders) return;
        orders = updated;
        orderDraft?.refresh();
        renderOrderStrip(orderStrip, orders, selectOrder);
        if (screen === 'order-lobby') renderOrderLobby();
    }

    function syncRestaurant(reconcileKitchen = true) {
        const { orders: updated, unread = 0, error } = restaurant.read();
        const status = error ?? 'ready';
        if (restaurantStatus !== status) {
            restaurantStatus = status;
            orderError = undefined;
            if (error) {
                queuedOrderId = null;
                needsKitchenSync = true;
                hideSheet();
            }
            pause('restaurant-chat', Boolean(error));
        }
        if (orderError === 'save' && restaurant.pending && !restaurant.pending()) orderError = undefined;
        unreadOrders = unread;
        if (updated) setOrders(updated);
        if (reconcileKitchen && updated && !orderSaving() && !selectingOrder) {
            const active = orders.find(order => order.status === 'active');
            if (screen === 'kitchen') {
                if (!active) showOrderLobby();
                else if (active.id !== sessionOrder.id) openBatch(active);
                else sessionOrder = active;
            } else if (needsKitchenSync && active && (screen === 'order-lobby' || screen === 'final')) {
                openBatch(active);
            }
            needsKitchenSync = false;
        }
        refreshOrderAlert();
        refresh();
    }

    function canShowOrderChange() {
        return !closed && restaurant.status() === 'ready';
    }

    async function updateOrders(change, operationId) {
        if (orderSaving()) return { error: 'busy' };
        const focus = document.activeElement;
        savingOrder = true;
        orderError = undefined;
        pause('order-save', true);
        refreshOrderAlert();
        refresh();
        const result = await restaurant.update(change, operationId);
        if (result.error === 'save') {
            globalThis.toastr?.error?.(ORDER_MESSAGES.save, 'Стряпня');
        }
        if (closed) return result;
        savingOrder = false;
        pause('order-save', false);
        // Окно, запустившее запись, само открывает финал или следующий тикет.
        syncRestaurant(false);
        if (result.error === 'pending' && canShowOrderChange()) {
            void restaurant.recover?.();
            syncRestaurant();
        } else if (result.error && canShowOrderChange()) {
            if (screen !== 'order-confirmation') orderError = result.error;
            refreshOrderAlert();
            fit();
            focus?.focus({ preventScroll: true });
        }
        return result;
    }

    function saveBatch() {
        if (screen !== 'kitchen' || !orders.some(order => order.id === sessionOrder?.id && order.status !== 'done')) return;
        releaseGrip();
        const reasons = [...pauses].filter(reason => !['sheet', 'restaurant-chat', 'order-save', 'art'].includes(reason));
        restaurant.batches.set(sessionOrder.id, { sess, zone, transition, fryerGrip, knife, reasons });
    }

    function openBatch(order) {
        saveBatch();
        sessionOrder = order;
        const saved = restaurant.batches.get(order.id);
        restaurant.batches.delete(order.id);
        begin(recipeForSelection(order.variant), { saved, selection: order.variant });
    }

    async function selectOrder(order) {
        if (restaurantStatus !== 'ready') return;
        if (selectingOrder) {
            queuedOrderId = order.id;
            return;
        }
        if (orderSaving()) return;
        if (screen === 'kitchen' && sessionOrder?.id === order.id) {
            showTicket(order);
            return;
        }
        selectingOrder = true;
        let orderId = order.id;
        let selectedId;
        do {
            queuedOrderId = null;
            const result = await updateOrders(current => activateOrder(current, orderId));
            selectedId = result.order?.id ?? selectedId;
            orderId = queuedOrderId;
        } while (orderId && orderId !== selectedId && !closed && restaurantStatus === 'ready');
        selectingOrder = false;
        if (closed) return;
        if (selectedId) needsKitchenSync = true;
        syncRestaurant();
    }

    function renderOrderLobby() {
        const heading = el('h2', 'str-heading', 'Ресторан');
        const open = orders.some(order => order.status !== 'done');
        const help = open ? 'Выбери заказ в верхней строке, чтобы начать готовить.'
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
        stopSounds();
        saveBatch();
        orderDraft = null;
        clearResultEditor();
        cancelFinalComment();
        hideSheet();
        screen = 'order-lobby';
        artRequest = null;
        sessionOrder = null;
        sess = null;
        recipe = null;
        transition = null;
        finale = null;
        pauses.clear();
        if (restaurantStatus !== 'ready') pause('restaurant-chat', true);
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
        const result = await updateOrders(current => acceptTicket(current, { ...draftOrder, ...orderIdentity() }));
        if (result.error) return result.error;
        if (!canShowOrderChange()) return;
        const active = orders.find(order => order.status === 'active');
        if (active) openBatch(active);
        else showOrderLobby();
    }

    async function prepareSameSet(order) {
        const identity = repeatAttempts.get(order.id) ?? orderIdentity();
        repeatAttempts.set(order.id, identity);
        const operationId = identity.id;
        const result = await updateOrders(current => {
            const repeated = repeatOrder(current, order.id, { ...identity, operationId });
            return repeated.error ? repeated : activateOrder(repeated.orders, repeated.order.id);
        }, operationId);
        if (result.error) return;
        repeatAttempts.delete(order.id);
        if (!canShowOrderChange()) return;
        if (result.order?.status === 'active') openBatch(result.order);
        else dismissSheet();
    }

    async function discardOrder(order) {
        const result = await updateOrders(current => cancelOrder(current, order.id));
        if (result.error || !canShowOrderChange()) return;
        sessionOrder = null;
        showOrderLobby();
    }

    function showTicket(order) {
        if (!order || restaurantStatus !== 'ready') return;
        showSheet('Заказ');
        const details = ticketDetails(order);
        const done = button('str-btn', 'Назад', dismissSheet);
        const action = order.status === 'done'
            ? button('str-btn str-btn-alt', 'Повторить заказ', () => prepareSameSet(order))
            : button('str-btn str-btn-alt', 'Отменить заказ', () =>
                confirm('Отменить этот заказ?', 'Отменить заказ', () => discardOrder(order)));
        sheet.append(details, done, action);
        done.focus();
    }

    function showZones() {
        showSheet('Кухня');
        for (const [id, name] of Object.entries(ZONES)) {
            const station = button('str-btn str-btn-alt', name, () => {
                hideSheet();
                setZone(id);
            });
            station.setAttribute('aria-pressed', String(id === zone));
            sheet.append(station);
        }
        const cancel = button('str-btn', 'Продолжить', dismissSheet);
        sheet.append(cancel);
        cancel.focus();
    }

    function refreshQuick() {
        root.classList.toggle('str-quick', !!quickParty);
        updateElement(minimizeBtn, { hidden: !quickParty || !quickOrder });
        if (!quickParty) {
            updateElement(quickRow, { hidden: true });
            return;
        }
        const { reply, noticeDismissed } = quickParty;
        const readyHere = reply === 'ready' && canReadReply();
        const text = QUICK_NOTICES[reply];
        const showNotice = !noticeDismissed && Boolean(text) && (reply !== 'ready' || readyHere);
        updateElement(quickRow, { hidden: !showNotice && screen !== 'kitchen' });
        updateElement(notice, { hidden: !showNotice });
        updateElement(quickProgress, { hidden: showNotice || screen !== 'kitchen' });
        updateElement(readBtn, { hidden: !readyHere });
        if (showNotice && noticeText.textContent !== text) noticeText.textContent = text;
        if (screen === 'final' && quickExit) {
            const label = readyHere ? 'К ответу' : 'К чату';
            if (quickExit.textContent !== label) quickExit.textContent = label;
        }
        if (!quickProgress.hidden) {
            const stepIndex = recipe.steps.indexOf(transition?.step ?? currentStep());
            const text = `${stepIndex + 1}/${recipe.steps.length} · ${recipe.name}`;
            if (quickProgress.textContent !== text) quickProgress.textContent = text;
        }
    }

    function refreshTray() {
        const cutOnBoard = transition?.step.verb === 'cut' && transition.step.zone === zone;
        const portions = cutOnBoard ? sess.tray.filter(portion => portion !== transition.portion) : sess.tray;
        const step = activeStep();
        const verb = cutOnBoard ? 'cut' : step?.verb;
        let emptyText = EMPTY_TRAY[verb] ?? 'Пока пусто';
        if (step?.params.vessel === 'oven') emptyText = 'На противне';
        if (step?.params.layout === 'cake_tin') emptyText = 'Продукты у формы';
        const key = JSON.stringify([portions, emptyText]);
        if (key === trayKey) return;
        trayKey = key; tray.replaceChildren(el('span', 'str-tray-label', 'Поднос:'));
        if (!portions.length) tray.append(el('span', 'str-tray-empty', emptyText));
        for (const p of portions) {
            const ready = recipe.components.some(c => c.result === p.id) || p.id === 'dish';
            const b = button('str-portion', '', () => {
                const next = recipe.steps.find(s => !sess.done[s.id] && s.inputs.includes(p.id));
                setZone(next?.zone ?? 'serve');
            });
            b.dataset.strPortion = p.id;
            const toppings = portionGarnishes(p.id, p.ingredients).map(portionName);
            b.title = [portionName(p.id), ...toppings].join(' · ');
            b.setAttribute('aria-label', b.title + (ready ? ', готово' : ''));
            b.append(icon(atlas, p, recipe), el('span', 'str-portion-name', portionName(p.id)));
            if (ready) b.append(el('span', 'str-ready', '✓'));
            tray.append(b);
        }
    }

    function refresh() {
        refreshControls();
        syncFrame();
        if (screen === 'kitchen' && !raf) drawKitchen();
    }

    function refreshControls() {
        if (closed) return;
        updateElement(choices, { hidden: !['choices', 'confirmation', 'order-lobby', 'order-confirmation'].includes(screen) });
        updateElement(albumPanel, { hidden: screen !== 'album' });
        updateElement(kitchen, { hidden: screen !== 'kitchen' });
        updateElement(final, { hidden: screen !== 'final' });
        let backText = '‹ Кухня';
        if (screen === 'album') backText = albumView.backLabel();
        else if (screen === 'confirmation' || screen === 'choices') backText = '‹ Блюда';
        updateElement(back, { hidden: Boolean(quickParty) || screen === (restaurant ? 'order-lobby' : 'choices'),
            textContent: restaurant ? '‹ Заказы' : backText });
        updateElement(pauseBtn, { hidden: screen !== 'kitchen' || restaurantStatus !== 'ready' || Boolean(artRequest) });
        updateElement(tabs, { hidden: Boolean(quickParty) || guided() });
        updateElement(tray, { hidden: Boolean(quickParty) });
        updateElement(orderRow, { hidden: !restaurant || restaurantStatus !== 'ready' || screen === 'order-confirmation' ||
            !orderStrip.childElementCount });
        updateElement(ticketBtn, { hidden: !sessionOrder || restaurantStatus !== 'ready' });
        updateElement(orderNav, { hidden: !guided() });
        if (restaurant) {
            const saving = orderSaving();
            const blocked = restaurantStatus !== 'ready' || saving;
            for (const control of [back, ticketBtn, pauseBtn]) updateElement(control, { disabled: blocked });
            updateElement(orderStrip, { inert: restaurantStatus !== 'ready' || saving && !selectingOrder });
            for (const panel of [choices, kitchen]) updateElement(panel, { inert: blocked });
            for (const panel of [final, sheet]) updateElement(panel, { inert: saving });
            if (screen === 'final') updateElement(final.querySelector('.str-repeat-order'), { disabled: restaurantStatus !== 'ready' });
        }
        if (quickParty && screen === 'kitchen' && !transition && !sess.active) zone = nextHint(sess, recipe).zone;
        refreshQuick();
        if (screen !== 'kitchen') {
            if (screen !== 'final') updateElement(announcement, { textContent: '' });
            return;
        }
        prepare();
        const next = nextHint(sess, recipe), step = artRequest ? null : currentStep();
        const state = sess.active?.state ?? TABLE_VERBS[step?.verb]?.create(step.params);
        if (!transition && !sess.active && lemonadeStep(step)) bowlControls.begin(state);
        const shownStep = transition?.step.zone === zone ? transition.step : null;
        const cutFeedback = shownStep?.verb === 'cut';
        const isNextCut = !shownStep && step?.verb === 'cut' && step.id === next.stepId;
        const cutState = cutFeedback ? transition.state : isNextCut && state;
        let now = next.text;
        if (quickParty) now = shownStep?.label ?? next.label;
        else if (shownStep) now = `${shownStep.label} · ${ZONES[zone]}`;
        const instruction = restaurant ? nowLabel : nowBtn;
        const nowText = cutState ? cutInstruction(shownStep ?? step, cutState) : `Сейчас: ${now}`;
        if (instruction.textContent !== nowText) instruction.textContent = nowText;
        updateElement(nowBtn, { title: restaurant ? `${orderHeading.textContent} · ${nowText}` : cutState ? nowText : now });
        if (!tabs.hidden) for (const [id, tab] of Object.entries(tabButtons)) {
            tab.classList.toggle('str-tab-active', id === zone);
            tab.classList.toggle('str-tab-next', id === next.zone);
            const selected = String(id === zone);
            const label = ZONES[id] + (id === next.zone ? ', следующий шаг' : '');
            updateAttribute(tab, 'aria-current', selected);
            updateAttribute(tab, 'aria-pressed', selected);
            updateAttribute(tab, 'aria-label', label);
        }
        updateElement(pauseBox, { hidden: !paused() || !sheet.hidden || restaurantStatus !== 'ready' || orderSaving() || Boolean(artRequest) });
        updateElement(sceneArea, { inert: !pauseBox.hidden });
        const resumeText = sess.active && activeStep().zone !== zone ? `Продолжить · ${ZONES[activeStep().zone]}` : 'Продолжить';
        updateElement(contBtn, { textContent: resumeText });
        updateElement(pauseBtn, { textContent: paused() ? '▶' : '⏸' });
        updateAttribute(pauseBtn, 'aria-pressed', String(paused()));
        const panFeedback = transition?.step.zone === zone && transition.step.verb === 'turn';
        const mixFeedback = transition?.step.zone === zone && transition.step.verb === 'mix';
        const heatFeedback = shownStep?.verb === 'heat';
        const shapeFeedback = shownStep?.verb === 'shape';
        const doseFeedback = shownStep?.verb === 'dose';
        const doseState = step?.verb === 'dose' && !transition ? state : null;
        doseControls.refresh(doseState, paused());
        hint.classList.toggle('str-hint-dose', Boolean(doseState || doseFeedback));
        hint.classList.toggle('str-hint-dose-result', Boolean(doseFeedback));
        const shapeState = step?.verb === 'shape' && !transition ? state : null;
        const ovenState = step?.params.vessel === 'oven' && !transition ? state : null;
        act.classList.toggle('str-shape-press', Boolean(shapeState));
        hint.classList.toggle('str-hint-shape', Boolean(shapeState || shapeFeedback));
        if (shapeState) updateAttribute(act, 'aria-pressed', String(shapeButton !== null));
        else if (act.getAttribute('aria-pressed') != null) act.removeAttribute('aria-pressed');
        updateElement(rotateTray, { hidden: paused() || !ovenCanRotate(ovenState) });
        updateElement(skimBtn, { hidden: paused() || Boolean(transition) || !canSkimPot(state) || !state.skim.islands.length });
        const panState = step?.verb === 'turn' && !transition ? state : null;
        const mixState = step?.verb === 'mix' && !transition ? state : null;
        const plateState = step?.verb === 'assemble' && !transition ? state : null;
        panControls.refresh(panState, paused(), !!quickParty);
        bowlControls.refresh(mixState, step, paused());
        plateControls.refresh(plateState, paused());
        updateElement(act, { hidden: Boolean(panState || mixState || doseState || plateState || cutFeedback && !transition.toHeat) });
        hint.classList.toggle('str-hint-turn', !!panState || !!panFeedback);
        hint.classList.toggle('str-hint-turn-result', !!panFeedback);
        hint.classList.toggle('str-hint-mix', !!(mixState || mixFeedback));
        hint.classList.toggle('str-hint-mix-result', !!mixFeedback);
        hint.classList.toggle('str-hint-lemonade', mixState?.product === 'lemonade' || lemonadeStep(shownStep));
        hint.classList.toggle('str-hint-serve', !!plateState);
        const cutComment = cutFeedback ? commentFor(transition.state.result, sess.seed, shownStep) : '';
        updateElement(cutResult, { hidden: !cutFeedback, textContent: cutComment });
        const flipDoughnuts = canFlipDoughnuts(state);
        updateElement(shakeBtn, { hidden: paused() || !step || step.verb !== 'heat' || !state?.clump && !flipDoughnuts,
            textContent: flipDoughnuts ? 'Перевернуть' : 'Встряхнуть' });
        let hintText = '';
        let resultText = cutComment;
        let actionText = act.textContent;
        let actionDisabled = paused() || Boolean(transition);
        if (zone === 'stocks') {
            if (fridge.selected) hintText = `${portionName(fridge.selected)} → на нижний стол`;
            else if (sess.used.length === recipe.ingredients.length) hintText = 'Все продукты взяты';
            else hintText = 'Перетащи продукт на нижний стол';
            actionText = 'На поднос';
            actionDisabled = paused() || !fridge.selected;
        } else if (cutFeedback) {
            actionText = 'К огню';
            actionDisabled = paused() || !transition.toHeat;
        } else if (panFeedback) {
            const { result } = transition.state;
            actionText = labelFor(result.outcome, transition.step);
            resultText = actionText;
            hintText = commentFor(result, sess.seed, transition.step);
        } else if (mixFeedback || shapeFeedback || doseFeedback) {
            const feedback = bowlFeedback(transition.state.result, transition.step, sess.seed);
            actionText = feedback.label;
            resultText = actionText;
            hintText = feedback.hint;
        } else if (transition?.state.layout === 'trifle_layers') {
            actionText = transition.state.result.outcome === 'scrambled' ? 'Слои перепутаны' : 'Слои собраны';
            resultText = actionText;
            hintText = 'Дальше полей шоколадным сиропом';
        } else if (heatFeedback) {
            actionText = labelFor(transition.state.result.outcome, transition.step);
            resultText = actionText;
            hintText = `${portionName(transition.step.output)} на подносе`;
            if (shownStep.params.vessel === 'oven' || transition.state.skim) {
                hintText = transition.state.result.labels.map(label => labelFor(label, shownStep)).join(' · ');
            } else if (transition.state.glows || transition.state.flares || transition.state.moon) hintText = commentFor(transition.state.result, sess.seed, shownStep);
        } else if (step) {
            if (step.verb === 'heat') {
                const frying = state?.phase === 'frying';
                if (ovenState) {
                    actionText = frying ? 'Достать' : 'Задвинуть';
                    hintText = ovenHint(ovenState);
                } else if (step.params.vessel === 'fryer') {
                    actionText = frying ? 'Вытащить' : 'Опустить';
                    hintText = fryerHint(state);
                } else {
                    actionText = frying ? 'Снять' : 'Поставить на огонь';
                    hintText = potHint(state, step);
                }
            } else if (step.verb === 'turn') {
                hintText = panHint(state, !!quickParty);
            } else if (step.verb === 'mix') {
                hintText = bowlControls.hint(step);
            } else if (doseState) {
                hintText = doseHint(doseState);
            } else if (shapeState) {
                actionText = 'Давить';
                if (['pelmeni', 'vareniki'].includes(shapeState.form)) actionText = 'Защипнуть';
                if (COOKIE_FORMS.includes(shapeState.form) || shapeState.form === 'doughnut') actionText = 'Прижать формочку';
                hintText = shapeHint(shapeState);
            } else if (plateState) {
                const { hint: placementHint, hints } = PLATE_LAYOUTS[plateState.layout];
                hintText = hints?.[plateState.placements.indexOf(null)] ?? placementHint;
                if (plateState.layout === 'toast' && hasBreadFilling(sess.active.inputs[0])) hintText = 'Перенеси начинку на гренки';
                if (plateControls.selected) hintText = 'Нажми на выделенное место';
            } else if (step.verb === 'cut') {
                actionText = 'Резать';
                if (!cutState.hits) hintText = 'Проведи ножом по пунктиру';
            }
        } else {
            if (transition) hintText = 'Готово! Порция на подносе';
            else if (sess.active) hintText = `Продолжи готовку: ${ZONES[activeStep().zone]}`;
            else if (next.kind === 'ingredient') hintText = `Сначала ${next.label.toLocaleLowerCase('ru')}`;
            else hintText = `Дальше: ${next.text}`;
            actionText = zone === 'serve' ? 'Подать как есть' : `Перейти: ${ZONES[next.zone]}`;
            actionDisabled = (paused() && !canServePaused()) || Boolean(transition);
        }
        updateElement(stationActions, { hidden: act.hidden && skimBtn.hidden });
        updateElement(act, { textContent: actionText, disabled: actionDisabled });
        updateElement(hint, { textContent: hintText, hidden: !hintText });
        if (shownStep?.verb === 'assemble' && !resultText) {
            const labels = transition.state.result.labels.map(label => labelFor(label, shownStep));
            resultText = labels.join(' · ') || 'Порции разложены';
        }
        const cutProgress = cutState && !cutFeedback ? nowText : '';
        updateSceneDescription(shownStep ?? step, next, { hintText, resultText, cutProgress });
        if (!quickParty) refreshTray();
    }

    function updateSceneDescription(step, next, { hintText, resultText, cutProgress }) {
        let task = step?.label ?? next.label;
        if (zone === 'stocks' && next.zone !== 'stocks') task = 'Продукты для блюда';
        const description = `${ZONES[zone]} · ${task}`;
        updateAttribute(canvas, 'aria-label', description);
        if (!sheet.hidden) return;
        const messages = [cutProgress || description, resultText, hintText].filter(Boolean);
        const text = pauseBox.hidden ? [...new Set(messages)].join('. ') : 'Пауза';
        updateElement(announcement, { textContent: text });
    }

    function doAct(gestureToken) {
        if (screen !== 'kitchen' || (paused() && !canServePaused())) return;
        if (transition) {
            if (transition.toHeat) setZone('heat');
            return;
        }
        if (zone === 'stocks') { fridge.takeSelected(); refresh(); return; }
        const step = currentStep();
        if (!step) {
            if (zone === 'serve') requestServe(); else setZone(nextHint(sess, recipe).zone);
            return;
        }
        if (['turn', 'mix', 'shape', 'dose'].includes(step.verb)) return;
        if (step.verb === 'heat') {
            const kind = sess.active.state.phase === 'ready' ? 'lower' : 'lift';
            if (potGrip || step.params.vessel === 'oven' && grip) return;
            commands.add({ [kind]: true }, gestureToken);
            syncFrame();
        } else if (step.verb === 'cut') {
            if (!sess.active) { sess = startStep(sess, step.id); knife = createKnifeGesture(); }
            commands.add({ auto: true }, gestureToken);
            refresh();
        }
    }

    function mixAction(input, gestureToken) {
        if (screen !== 'kitchen' || paused() || transition) return;
        const step = currentStep();
        if (step?.verb !== 'mix') return;
        if (!sess.active) {
            sess = startStep(sess, step.id);
            bowlControls.begin(sess.active.state);
        }
        commands.add(input, gestureToken);
        syncFrame();
    }

    function shake() {
        if (screen !== 'kitchen' || paused() || !sess.active || !sess.active.state.clump && !canFlipDoughnuts(sess.active.state)) return;
        commands.add({ shake: true });
    }

    function requestServe() {
        const missing = recipe.steps.some(s => !sess.done[s.id]);
        if (missing) confirm('Обязательные шаги ещё не сделаны. Подать как есть?', 'Подать', finish);
        else finish();
    }

    async function finish() {
        if (screen !== 'kitchen') return;
        const platedRecipe = recipe, dish = serve(sess);
        const seed = sess.seed;
        const variant = activeAlbumVariant;
        const score = sessionOrder ? scoreOrder(sessionOrder, platedRecipe, dish) : scoreDish(platedRecipe, dish);
        const { stars, R, T, composition } = score;
        const incomplete = recipe.steps.some(s => !sess.done[s.id]);
        const allLabels = labelsForDish(dish, platedRecipe).slice(0, incomplete ? 2 : 3);
        if (incomplete) allLabels.push('Не всё готово');
        const dishTitle = titleForDish(dish, stars, seed, platedRecipe);
        let restaurantLine;
        if (sessionOrder) {
            restaurantLine = orderSummary(sessionOrder, recipe, dish, composition, { early: incomplete });
            const result = await updateOrders(current => completeOrder(current, sessionOrder.id, {
                summary: restaurantLine, ingredients: dish.ingredients, stars, R, T, checks: composition,
            }));
            if (result.error) return;
            sessionOrder = result.order;
        }
        const albumResult = rememberDish(variant, dish, { stars, technique: T, title: dishTitle, labels: allLabels, seed });
        if (sessionOrder && !canShowOrderChange()) return;
        releaseGrip(); pauses.clear(); hideSheet(); screen = 'final';
        stopSounds();
        if (!root.hidden && !document.hidden) playFinalSound(stars);
        const metrics = el('div', 'str-score-details str-final-metrics');
        const fitLabel = sessionOrder ? 'Соответствие заказу' : 'Соответствие просьбе';
        metrics.append(el('div', null, `${fitLabel}: ${Math.round(R * 100)}%`),
            el('div', null, `Техника: ${Math.round(T * 100)}%`));
        if (sessionOrder) {
            for (const check of composition) {
                metrics.append(el('div', null, orderCheckLabel(check, sessionOrder.variant.templateId)));
            }
        } else for (const item of composition.filter(check => !check.met)) {
            const product = portionName(item.ingredient);
            metrics.append(el('div', null, item.present ? `Не хватает: ${product}` : `Добавлено вопреки просьбе: ${product}`));
        }
        final.replaceChildren();
        const plate = finalePlate(recipe.name);
        const pc = plate.getContext('2d');
        const animatePlate = !reduce && ['glowcap_soup', 'moon_porridge'].includes(dish.recipeId);
        if (pc && animatePlate) finale = drawAnimatedFinale(pc, atlas, recipe, dish);
        else if (pc) drawFinale(pc, atlas, recipe, dish);
        const card = el('div', 'str-card'), labels = el('div', 'str-labels');
        for (const l of allLabels) labels.append(el('span', 'str-chip', l));
        const starsLabel = `Звёзд: ${stars} из 5`;
        const starsEl = el('div', 'str-stars', starsText(stars));
        starsEl.setAttribute('aria-label', starsLabel);
        updateElement(announcement, { textContent: [recipe.name, dishTitle, starsLabel, ...allLabels].join('. ') });
        const favorite = albumResult && albumFavoriteButton(album, variant, albumResult.card);
        const heading = el('div', 'str-final-heading');
        heading.append(el('span', 'str-final-name', quickParty ? dishTitle : recipe.name));
        if (albumResult?.newTitle) {
            const badge = el('span', 'str-album-badge', 'Новый титул!');
            badge.setAttribute('role', 'status');
            heading.append(badge);
        }
        if (quickParty) {
            quickExit = button('str-btn', '', () => {
                close();
                if (quickParty.reply === 'ready') quickOrder?.scrollToReply(quickReply);
            });
            card.append(el('div', 'str-ctitle', recipe.name));
            if (favorite) card.append(heading);
            card.append(starsEl, metrics, labels);
            card.append(finaleActions(quickExit, favorite));
            final.append(plate, card);
            final.scrollTop = 0;
            refresh();
            quickExit.focus({ preventScroll: true });
            return;
        }
        const save = button('str-btn str-save-png', 'Сохранить картинку',
            () => saveFinalePng(atlas, platedRecipe, dish, { stars, title: dishTitle, labels: allLabels }));
        const albumSelection = variant?.selection;
        const again = button('str-btn str-btn-alt', 'Ещё раз', () => begin(platedRecipe, { selection: albumSelection }));
        card.append(heading, el('div', 'str-ctitle', dishTitle), starsEl, metrics, labels);
        if (sessionOrder) {
            card.prepend(el('div', 'str-final-recipient', `${sessionOrder.recipient} · ${portionCount(sessionOrder.portions)}`));
        }
        if (recipe.showComposition && dish.ingredients.length) {
            card.append(el('div', 'str-final-composition', dish.ingredients.map(portionName).join(' · ')));
        }
        const dishSummary = summaryLine(dish, recipe, { early: incomplete });
        finalCommentRequest = requestFinalComment(dish, dishSummary);
        if (!sessionOrder || finalCommentRequest) {
            card.append(finaleComment(COMMENT_CAPTION, commentForDish(dish, stars, seed, recipe), finalCommentRequest));
        }
        const saveActions = finaleActions(save, favorite);
        if (sessionOrder) {
            resultEditor = createResultEditor(restaurant.draft, restaurant, restaurantLine);
            card.append(resultEditor.panel, saveActions,
                button('str-btn str-btn-alt str-repeat-order', 'Повторить заказ', () => prepareSameSet(sessionOrder)),
                button('str-btn str-btn-alt', 'К заказам', showOrderLobby));
        } else if (source) {
            resultEditor = createResultEditor(scene.draft, source, dishSummary);
            card.append(resultEditor.panel);
        }
        if (!sessionOrder) card.append(saveActions, again, button('str-btn str-btn-alt', 'Другое блюдо', choose));
        final.append(plate, card);
        final.scrollTop = 0;
        refresh();
        save.focus({ preventScroll: true });
    }

    function requestFinalComment(dish, summary) {
        if (!characterComments) return null;
        const situation = sessionOrder ? 'Персонажу подали его заказ.' : 'Повар подал блюдо персонажу.';
        const ingredients = dish.ingredients.map(portionName).join(', ');
        return characterComments.start({
            sourceChatKey: commentChatKey,
            sourceMessageKey: sessionOrder?.sourceMessageKey ?? source?.messageKey,
            recipient: sessionOrder?.recipient,
            scene: situation,
            dish: ingredients ? `${summary} На тарелке: ${ingredients}.` : summary,
        });
    }

    function rememberDish(variant, dish, details) {
        if (!variant) return null;
        const card = captureAlbumCard(variant, dish, { ...details, date: Date.now() });
        if (!card) return null;
        const result = album.update(current => recordAlbumResult(current, variant, card));
        return result ? { card, newTitle: result.newTitle } : null;
    }

    function finaleActions(primary, favorite) {
        if (!favorite) return primary;
        const controls = el('div', 'str-final-actions');
        controls.append(primary, favorite);
        return controls;
    }

    function showSheet(heading) {
        if (sheet.hidden) sheetReturn = document.activeElement;
        pause('sheet', true);
        sheet.replaceChildren(el('h2', 'str-heading', heading)); sheet.hidden = false; refresh();
    }
    function hideSheet() {
        sheet.hidden = true; pauses.delete('sheet'); last = null;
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

    function drawBackdrop(frame) {
        if (!backdropContext) {
            atlas.draw(ctx, frame, 0, 0);
            return;
        }
        const revision = atlas.revision;
        if (frame === backdropFrame && revision === backdropRevision) return;
        backdropFrame = frame;
        backdropRevision = revision;
        resetScene(backdropContext);
        backdropContext.clearRect(0, 0, W, H);
        atlas.draw(backdropContext, frame, 0, 0);
    }

    function drawKitchen() {
        resetScene(ctx);
        ctx.clearRect(0, 0, W, H);
        if (zone === 'stocks') {
            drawBackdrop('bg.fridge');
            fridge.draw(ctx, sess, time, layout.viewTop, false);
            return;
        }
        const step = currentStep();
        const active = sess.active && activeStep().zone === zone ? sess.active : null;
        const shown = transition?.step.zone === zone ? transition : null;
        const fryerState = shown?.step.params.vessel === 'fryer' ? shown.state
            : step?.params.vessel === 'fryer' ? active?.state : null;
        if (fryerState) {
            drawBackdrop('bg.kitchen');
            fryer.draw(ctx, fryerState, layout.viewTop, false);
            return;
        }
        const inputs = active?.inputs ?? (step?.inputs ?? []).map(id => sess.tray.find(portion => portion.id === id)).filter(Boolean);
        drawBackdrop(stationBackdrop(zone, shown?.step ?? step, shown?.state ?? active?.state));
        drawStation(ctx, atlas, { zone, step, inputs, state: active?.state, knife, panSlide: panOffset, panMotion,
            whisk: bowlControls.tip, bowlMotion: active || shown || lemonadeStep(step) ? bowlControls.motion : undefined, plateControls,
            recipe, time, viewTop: layout.viewTop, transition: shown, potGrip, ovenGrip: grip, reduce, background: false });
    }

    function animate() {
        if (closed || root.hidden || document.hidden || paused()) return false;
        if (screen === 'final') return Boolean(finale);
        if (screen !== 'kitchen') return false;
        if (commands.pending()) return true;
        const step = activeStep();
        const state = sess.active?.state;
        if (!transition && !step && lemonadeStep(currentStep())) return bowlControls.animating;
        if (step?.verb === 'assemble') return false;
        if (step?.verb === 'cut') return state.t - (state.lastImpact?.at ?? -Infinity) < CUT_MOTION_SEC;
        if (step?.verb === 'mix') {
            return state.fire || bowlControls.animating || Boolean(state.splash) ||
                !reduce && state.product === 'moon_porridge' && state.uniformity > 0;
        }
        if (step?.verb === 'shape') return Boolean(grip) || shapeButton !== null;
        if (step?.verb === 'dose') return Boolean(grip) || doseControls.held || state.phase !== 'dry';
        const vessel = step?.params.vessel;
        if (step?.verb === 'turn' || vessel === 'oven' || vessel === 'pot') return state.phase === 'frying';
        const movingResult = transition && (!transition.toHeat || transition.age < CUT_ART_TIMING.partySec);
        return sess.active || movingResult || zone === 'stocks' && (fridge.animating || !reduce && sess.used.length < recipe.ingredients.length);
    }

    function syncFrame() {
        if (animate()) {
            if (!raf) raf = requestAnimationFrame(tick);
        } else {
            if (raf) cancelAnimationFrame(raf);
            raf = 0;
            last = null;
            if (!root.hidden) stopStationSound();
        }
    }

    function stationChanged(step, before, after) {
        if (before.phase !== after.phase) return true;
        if (step.verb === 'dose') return before.used !== after.used || doseHint(before) !== doseHint(after);
        if (step.verb === 'heat') {
            if (step.params.vessel === 'fryer') return Boolean(before.clump) !== Boolean(after.clump) ||
                canFlipDoughnuts(before) !== canFlipDoughnuts(after);
            if (step.params.vessel === 'oven') return ovenHint(before) !== ovenHint(after);
            return canSkimPot(before) !== canSkimPot(after) || potHint(before, step) !== potHint(after, step);
        }
        if (step.verb === 'mix' && before.fire !== after.fire) return true;
        if (step.verb === 'turn') {
            return before.held !== after.held || Boolean(before.flight) !== Boolean(after.flight) ||
                panHasSparks(before) !== panHasSparks(after) ||
                (after.held || DISH_OUTCOMES.pan[after.product]) && panSideResult(before).outcome !== panSideResult(after).outcome;
        }
        return false;
    }

    function advanceStep(dt) {
        const step = activeStep();
        const { state: before, inputs: stepInputs } = sess.active;
        const inputs = commands.pending() ? commands.drain() : null;
        if (!dt && !inputs) return false;
        // Команды применяются и на первом кадре, пока часы станции ещё стоят.
        const stepDt = dt || Number.EPSILON;
        const input = inputs ? Object.assign({}, ...inputs) : {};
        if (inputs && before.skim) input.skimStrokes = inputs.flatMap(command => command.skimStroke ? [command.skimStroke] : []);
        if (inputs && QUEUED_VERBS.has(step.verb)) {
            for (const command of inputs) {
                if (!sess.active) break;
                const previous = sess.active.state;
                if (step.verb === 'mix' && command.pass) bowlControls.sweep(previous);
                sess = stepActive(sess, stepDt / inputs.length, command);
                playStepSound(step, previous, sess.active?.state ?? sess.last.state);
            }
        } else {
            if (step.verb === 'turn') input.hold = Boolean(pan) || panControls.held;
            if (step.verb === 'dose') {
                input.tilt = doseControls.held ? BALANCE.dose.buttonTilt : pouringTilt;
                input.release = !grip && !doseControls.held;
            }
            if (step.verb === 'shape') {
                input.hold = Boolean(grip) || shapeButton !== null;
                input.travel ??= shapeTravel;
                shapeTravel = 0;
            }
            sess = stepActive(sess, stepDt, input);
            playStepSound(step, before, sess.active?.state ?? sess.last.state);
        }
        const state = sess.active?.state ?? sess.last.state;
        updateStationSound(step, state);
        if (step.params.vessel === 'fryer') {
            fryerGrip = settle(fryerGrip, dt);
            const lowered = before.phase === 'ready' && state.phase === 'frying';
            if (input.lower) fryerGrip = press(fryerGrip, 'lower');
            if (state.phase === 'done') fryerGrip = press(fryerGrip, 'lift');
            if (input.escaped && state.p.product !== 'doughnuts') fryer.escape(state.zone);
            if (input.shake && state.p.product !== 'doughnuts') fryer.bump(state.zone);
            fryer.events(state.events, { lowered, zone: state.zone });
            fryer.update(dt, state, fryerGrip);
        }
        if (before.phase === 'ready' && state.phase === 'frying' ||
            state.events.some(event => VIBRATION_EVENTS.has(event.type))) vibrate();
        if (sess.active) return Boolean(inputs) || stationChanged(step, before, state);
        if (isServingStep(step)) {
            finish();
            return false;
        }
        releaseGrip();
        const duration = quickParty ? BALANCE.quick.resultSec
            : step.params.vessel === 'oven' ? BALANCE.oven.resultSec : RESULT_SEC[step.verb] ?? U.portionResultSec;
        const toHeat = step.verb === 'cut' && nextHint(sess, recipe).zone === 'heat';
        transition = { step, state, age: 0, duration, toHeat, slide: input.panPosition, potPosition: input.potPosition,
            portion: sess.tray.find(portion => portion.id === step.output), inputs: stepInputs };
        return true;
    }

    function advanceKitchen(dt) {
        time += dt;
        fridge.update(dt);
        let changed = sess.active && advanceStep(dt);
        if (transition) {
            transition.age += dt;
            if (transition.step.params.vessel === 'fryer') {
                fryerGrip = settle(fryerGrip, dt);
                fryer.update(dt, transition.state, fryerGrip);
            }
            if (transition.step.verb === 'mix') bowlControls.advance(transition.state, dt);
            if (!transition.toHeat && transition.age >= transition.duration) {
                transition = null;
                changed = true;
            }
        } else if (activeStep()?.verb === 'mix') bowlControls.advance(sess.active.state, dt);
        else if (!sess.active && lemonadeStep(currentStep())) bowlControls.advance(undefined, dt);
        if (screen !== 'kitchen') return;
        if (changed) refreshControls();
        drawKitchen();
    }

    function tick(ts) {
        raf = 0;
        try {
            if (animate()) {
                const dt = last === null ? 0 : Math.min((ts - last) / 1000, U.dtMax);
                last = ts;
                if (screen === 'final') {
                    time += dt;
                    finale(time);
                } else advanceKitchen(dt);
            }
            syncFrame();
        } catch (error) {
            console.error('[Stryapnya] ошибка кухни', error);
            pause('error', true);
            syncFrame();
            updateElement(hint, { hidden: false, textContent: 'Ошибка кухни. Закрой окно и открой снова.' });
            act.disabled = true;
        }
    }

    const point = e => {
        const r = canvas.getBoundingClientRect();
        return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
    };
    const eventTime = event => event.timeStamp / 1000;
    const queueFryerEvents = (events, gestureToken) => {
        for (const { type } of events) {
            const command = type === 'overshake' ? 'escaped' : type;
            commands.add({ [command]: true }, gestureToken);
        }
    };
    function startShapeButton(key) {
        if (act.disabled || grip || shapeButton !== null || activeStep()?.verb !== 'shape' || commands.pending()) return false;
        shapeButton = key;
        act.setAttribute('aria-pressed', 'true');
        syncFrame();
        return true;
    }

    function endShapeButton(key, cancel = false) {
        if (shapeButton !== key) return;
        shapeButton = null;
        act.setAttribute('aria-pressed', 'false');
        commands.add(cancel ? { cancel: true } : { release: true });
        syncFrame();
    }

    act.addEventListener('pointerdown', event => {
        if (event.button === 0 && startShapeButton(event.pointerId)) act.setPointerCapture?.(event.pointerId);
    });
    act.addEventListener('pointerup', event => endShapeButton(event.pointerId));
    for (const name of ['pointercancel', 'lostpointercapture']) {
        act.addEventListener(name, event => endShapeButton(event.pointerId, true));
    }
    act.addEventListener('keydown', event => {
        if (activeStep()?.verb !== 'shape' || ![' ', 'Enter'].includes(event.key)) return;
        event.preventDefault();
        if (!event.repeat) startShapeButton(event.key);
    });
    act.addEventListener('keyup', event => endShapeButton(event.key));
    act.addEventListener('blur', () => { if (shapeButton !== null) endShapeButton(shapeButton, true); });

    canvas.addEventListener('pointerdown', e => {
        if (screen !== 'kitchen' || paused() || grip || transition || e.button !== 0) return;
        const p = point(e), step = currentStep();
        if (zone === 'stocks') fridge.down(p, sess, layout.scale, layout.viewTop);
        else if (step?.verb === 'cut') {
            if (!sess.active) { sess = startStep(sess, step.id); knife = createKnifeGesture(); }
            const offset = knifeHandleOffset(sess.active.state, p, layout.scale);
            knife = { ...knifeDown(knife, knifeContact(p, offset)), offset };
        } else if (step?.verb === 'turn') {
            if (panControls.held || sess.active.state.flight || !hitsPan(p)) return;
            pan = panDown(p, eventTime(e));
        } else if (step?.verb === 'mix') {
            if (!bowlControls.down(p, eventTime(e))) return;
            if (!sess.active) {
                sess = startStep(sess, step.id);
                bowlControls.begin(sess.active.state);
            }
        } else if (step?.verb === 'dose') {
            if (doseControls.held || sess.active.state.phase !== 'dry' || !hitsDoseSource(p)) return;
        } else if (step?.verb === 'shape') {
            const dx = (p.x - SHAPE_BOARD.x) / SHAPE_BOARD.radiusX;
            const dy = (p.y - SHAPE_BOARD.y) / SHAPE_BOARD.radiusY;
            if (shapeButton !== null || commands.pending() || dx * dx + dy * dy > 1) return;
        } else if (step?.params.vessel === 'oven') {
            if (!hitsOvenTray(p, sess.active.state.phase)) return;
        } else if (step?.verb === 'assemble') {
            if (!plateControls.down(p, sess.active.state, layout.scale)) return;
        } else if (step?.params.vessel === 'pot' && sess.active) {
            const state = sess.active.state;
            potGrip = potDown(p, state.phase, canSkimPot(state));
            if (!potGrip) return;
        } else if (step?.params.vessel !== 'fryer' || !sess.active) return;
        else fryerGrip = gripDown(fryerGrip);
        grip = { id: e.pointerId, token: Symbol(), start: p, last: p, moved: 0 };
        try { canvas.setPointerCapture(e.pointerId); } catch { /* Pointer capture необязателен при тапе. */ }
        refresh();
    });
    canvas.addEventListener('pointermove', e => {
        if (!grip || grip.id !== e.pointerId || paused()) return;
        const position = point(e);
        const distance = Math.hypot(position.x - grip.start.x, position.y - grip.start.y) * layout.scale;
        const increasedTravel = Math.max(0, distance - grip.moved) / layout.scale;
        grip.moved = Math.max(grip.moved, distance);
        if (zone === 'stocks') fridge.move(position);
        else if (activeStep()?.verb === 'cut') knife = knifeMove(knife, knifeContact(position, knife.offset));
        else if (activeStep()?.verb === 'mix') bowlControls.move(position, eventTime(e), grip.token);
        else if (activeStep()?.verb === 'dose') pouringTilt = doseTilt(grip.start, position);
        else if (activeStep()?.verb === 'shape') shapeTravel += increasedTravel;
        else if (activeStep()?.params.vessel === 'oven') {
            grip.last = position;
            if (!raf) drawKitchen();
            return;
        } else if (activeStep()?.verb === 'assemble') {
            const carrying = Boolean(plateControls.carry);
            plateControls.move(position, grip.moved < U.tapPx);
            if (!carrying && plateControls.carry) refreshControls();
        } else if (pan) {
            pan = panMove(pan, position, eventTime(e));
            if (lastPanSide(sess.active.state)) panOffset = panSlide(pan);
        } else if (potGrip) {
            const [moved, input] = potMove(potGrip, position);
            potGrip = moved;
            if (input.stir || input.skimStroke) commands.add(input, grip.token);
        } else {
            const [next, events] = gripMove(fryerGrip, position.x - grip.last.x, position.y - grip.last.y,
                eventTime(e), sess.active.state.phase);
            fryerGrip = next;
            queueFryerEvents(events, grip.token);
        }
        grip.last = position;
        if (!raf) {
            syncFrame();
            if (!raf) drawKitchen();
        }
    });
    function up(e) {
        if (!grip || grip.id !== e.pointerId) return;
        const end = point(e);
        const travel = Math.hypot(end.x - grip.start.x, end.y - grip.start.y) * layout.scale;
        const tap = Math.max(grip.moved, travel) < U.tapPx;
        const { token: gestureToken, start, moved } = grip;
        grip = null;
        if (zone === 'stocks') fridge.up(end);
        else if (sess.active && activeStep().verb === 'cut') {
            const [next, input] = knifeUp(knife, knifeContact(end, knife.offset), U.tapPx / layout.scale);
            knife = next;
            commands.add(input, gestureToken);
        } else if (activeStep()?.verb === 'mix') {
            bowlControls.up(end, eventTime(e), gestureToken);
        } else if (activeStep()?.verb === 'dose') {
            pouringTilt = 0;
        } else if (activeStep()?.verb === 'shape') {
            shapeTravel += Math.max(0, travel - moved) / layout.scale;
            commands.add({ release: true }, gestureToken);
        } else if (activeStep()?.params.vessel === 'oven') {
            const input = ovenIntent(start, end, sess.active.state.phase);
            if (input) commands.add(input, gestureToken);
        } else if (activeStep()?.verb === 'assemble') {
            plateControls.up(end, tap, gestureToken);
        } else if (pan) {
            if (sess.active.state.phase === 'ready') {
                if (tap && hitsPan(end)) commands.add({ crack: true }, gestureToken);
            } else {
                const intent = panUp(pan, end, eventTime(e), lastPanSide(sess.active.state));
                if (intent.flick) commands.add({ flick: intent.flick }, gestureToken);
                if (intent.remove) {
                    const panPosition = panSlide(panMove(pan, end, eventTime(e)));
                    commands.add({ remove: true, panPosition }, gestureToken);
                }
            }
            pan = panOffset = null;
        } else if (potGrip) {
            const input = potUp(potGrip, end);
            if (input.lift) input.potPosition = potMove(potGrip, end)[0].position;
            if (input.lift || input.lower || input.stir || input.skimStroke) commands.add(input, gestureToken);
            potGrip = null;
        } else if (sess.active) {
            const [next, events] = gripUp(fryerGrip, sess.active.state.phase);
            fryerGrip = next;
            queueFryerEvents(events, gestureToken);
            if (tap && sess.active.state.phase === 'ready') doAct(gestureToken);
        }
        refresh();
    }
    function cancelGrip(event) {
        if (grip?.id !== event.pointerId) return;
        commands.cancel(grip.token);
        releaseCanvas();
        refresh();
    }
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', cancelGrip);
    canvas.addEventListener('lostpointercapture', cancelGrip);
    function wakeFromPointer(event) {
        if (!event.isTrusted || event.button !== 0 || root.hidden || document.hidden) return;
        // Касание даёт браузеру активацию при отпускании пальца.
        if (event.type === 'pointerup' || event.pointerType === 'mouse') wakeSound();
    }
    root.addEventListener('pointerdown', wakeFromPointer, true);
    root.addEventListener('pointerup', wakeFromPointer, true);
    const onVis = () => {
        if (document.hidden && screen !== 'kitchen') stopSounds();
        if (restaurant && !document.hidden) {
            void restaurant.recover?.();
            syncRestaurant();
        }
        if (screen === 'kitchen' && document.hidden) {
            pause('hidden', true);
            refresh();
        } else syncFrame();
    };
    const onKey = e => {
        if (root.hidden || e.defaultPrevented) return;
        if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            if (!sheet.hidden && !orderSaving()) dismissSheet();
            else if (screen === 'kitchen' && !paused() && restaurantStatus === 'ready') togglePause();
            else close();
            return;
        }
        if (e.key !== 'Tab') return;
        const container = sheet.hidden || orderSaving() ? win : sheet;
        const controls = [...container.querySelectorAll('button, input, textarea, select')]
            .filter(control => !control.disabled && control.tabIndex >= 0 && control.getClientRects().length &&
                getComputedStyle(control).visibility === 'visible' && !control.closest('[inert]'));
        const boundary = e.shiftKey ? controls[0] : controls.at(-1);
        if (document.activeElement !== boundary && container.contains(document.activeElement)) return;
        e.preventDefault();
        const target = e.shiftKey ? controls.at(-1) : controls[0];
        target?.focus();
    };
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(fit) : null;
    const unsubscribeRestaurant = restaurant?.draft.subscribe(syncRestaurant);
    function refreshSoundButton() {
        const enabled = soundEnabled();
        soundBtn.textContent = enabled ? '🔊' : '🔇';
        soundBtn.setAttribute('aria-pressed', String(enabled));
    }
    refreshSoundButton();
    const unsubscribeSound = onSoundChange(refreshSoundButton);
    function close() {
        if (closed) return;
        stopSounds();
        unsubscribeSound();
        leaveAlbum();
        if (restaurant) saveBatch();
        unsubscribeRestaurant?.();
        clearResultEditor();
        cancelFinalComment();
        closed = true; releaseGrip(); cancelAnimationFrame(raf); ro?.disconnect();
        if (quickReply) {
            quickReply.listener = null;
            quickOrder?.release?.(quickReply);
        }
        if (quickParty?.minimized) quickOrder?.setResume(null);
        document.removeEventListener('visibilitychange', onVis); document.removeEventListener('keydown', onKey, true);
        window.removeEventListener('resize', fit); root.remove(); current = previousGame;
        if (previousFocus?.isConnected && previousFocus.id !== 'send_textarea') previousFocus.focus();
    }
    document.body.append(root);
    if (quickReply) quickReply.listener = updateParty;
    if (restaurant) {
        root.classList.add('str-restaurant');
        void restaurant.recover?.();
        syncRestaurant(false);
        if (orderRequest && restaurantStatus === 'ready') {
            screen = 'order-confirmation';
            orderDraft = renderOrderDraft(choices, orderRequest, acceptOrder, () => orders);
            refresh();
            orderDraft.select.focus();
        } else {
            const active = orders.find(order => order.status === 'active');
            if (active && !orderSaving()) {
                needsKitchenSync = false;
                openBatch(active);
            }
            else showOrderLobby();
        }
    } else if (scene?.suggested) showMatch(scene.suggested);
    else showChoices();
    document.addEventListener('visibilitychange', onVis); document.addEventListener('keydown', onKey, true);
    window.addEventListener('resize', fit); ro?.observe(stage);
    current = { close, resume: resumeWindow, minimized: () => Boolean(quickParty?.minimized) };
    return close;
}
