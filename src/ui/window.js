import { CAESAR_LOAD_SEC } from '../core/mix.js?v=0.13.2';
import { CAKE_POUR_SEC } from './cake-pour.js?v=0.13.2';
import { CONDIMENT_TRANSFER_SEC, isServingCondiment } from './serving-additions.js?v=0.13.2';
import { FILLING_POUR_SEC, isFillingBowl } from './filling-bowls.js?v=0.13.2';
import { noodleTrayHint, TOPPING_SETTLE_SEC } from './noodle-tray.js?v=0.13.2';
import { servedName } from '../core/noodle-toppings.js?v=0.13.2';
import { CRUMB_SPOON_START, POACH_TRAY_RESULT_SEC, thirteenTransferSeconds } from './party-thirteen-scene.js?v=0.13.2';
import { hitsToaster, toasterHint, toasterIntent } from './toaster.js?v=0.13.2';
import { isThirteen, okroshkaState, THIRTEEN_HOT } from '../data/party-thirteen-art.js?v=0.13.2';
import { stationTransferDuration, twelveToolAt, twelveToolDrop } from './party-twelve-scene.js?v=0.13.2';
import { NOODLE_BOWL_MOVE_SEC, NOODLE_SPRINKLE_SEC } from './serving-layers.js?v=0.13.2';
import { MAYONNAISE_SPREAD_SEC, hitsMimosaGrater } from './party-eleven-scene.js?v=0.13.2';
import { TWELVE_PLATES } from '../data/party-twelve-art.js?v=0.13.2';
import { TOOL_MOTION_SEC, TWELVE_HEAT_ACTIONS, twelveHeatHint, twelveLiftNow, twelveTool, twelveToolLabel, usesWideStirPan } from '../core/party-twelve-heat.js?v=0.13.2';
import { BALANCE } from '../core/balance.js?v=0.13.2';
import { albumVariant, captureAlbumCard, recordAlbumResult } from '../core/album.js?v=0.13.2';
import { drawMenuIcons, rememberMenu, renderRecipeMenu, restoreMenu } from './recipe-menu.js?v=0.13.2';
import { matchLabel, recipeForSelection, selectionFor } from '../data/catalog-selection.js?v=0.13.2';
import { TEMPLATES } from '../data/templates.js?v=0.13.2';
import { RECIPES } from '../data/recipes.js?v=0.13.2';
import { createProposal, hasRequest, summaryLine } from '../core/proposal.js?v=0.13.2';
import { acceptOrder as acceptTicket, activateOrder, cancelOrder, completeOrder, orderSummary, repeatOrder, scoreOrder } from '../core/orders.js?v=0.13.2';
import { createSession, takeIngredient, startStep, stepActive, serve } from '../core/session.js?v=0.13.2';
import { isServingStep } from '../core/recipe.js?v=0.13.2';
import { acceptsPortion } from '../core/verbs/assemble.js?v=0.13.2';
import { nextServingPortion } from './serving-target.js?v=0.13.2';
import { nextHint, prepareIngredients, stepsForZone, ZONES } from '../core/flow.js?v=0.13.2';
import { createGesture, createGestureQueue, gripDown, gripMove, gripUp, gripCancel, press, settle,
    createKnifeGesture, knifeDown, knifeMove, knifeUp, knifeCancel, panDown, panMove, panSlide, panUp,
    POT, potDown, potGripSize, potMove, potRest, potUp, SKIM } from '../core/gesture.js?v=0.13.2';
import { POT_SETTLE_SEC, POT_STOVE_RISE_PX, settlePotPosition } from './pot-scene.js?v=0.13.2';
import { canFlipDoughnuts } from '../core/fryer.js?v=0.13.2';
import { ovenCanRotate } from '../core/oven.js?v=0.13.2';
import { COOKIE_FORMS, shape, SHAPE_BOARD, SHAPE_MOVE_SEC } from '../core/verbs/shape.js?v=0.13.2';
import { hitsIron, waffleHint } from './waffles.js?v=0.13.2';
import { ELEVEN_CUT_ACTIONS, ELEVEN_HEAT_ACTIONS, ELEVEN_SHAPE_ACTIONS } from '../data/party-eleven-art.js?v=0.13.2';
import { MULLED_ADDITION_SEC, NEW_YEAR_SERVING_SEC } from './new-year-scene.js?v=0.13.2';
import { PASTRY_OPENING_SEC, servingAdditionDuration } from './serving-layers.js?v=0.13.2';
import { NEW_YEAR_MIX } from '../data/new-year-art.js?v=0.13.2';
import { ESPRESSO_POUR_SEC } from './fondant-latte-scene.js?v=0.13.2';
import { hitsOvenTray, ovenHint, ovenIntent, shapeHint } from './dough-controls.js?v=0.13.2';
import { canSkimPot, potHasFoam, potHasFoamCap, moonPhase } from '../core/pot.js?v=0.13.2';
import { cut } from '../core/verbs/cut.js?v=0.13.2';
import { CUT_ART_TIMING, finishedPotatoSticks } from './cut-art-geometry.js?v=0.13.2';
import { cutProductScale, unscaleCutPoint } from './cut-product-scale.js?v=0.13.2';
import { CUT_FOLLOW_THROUGH_SEC, CUT_VIEW_RISE_PX, cutKnifeExiting, knifeContact, knifeHandleOffset, visibleCutSpans } from './cut-knife.js?v=0.13.2';
import { BOAT_FILL_SEC, BOAT_POUR_SEC } from './khachapuri.js?v=0.13.2';
import { mix } from '../core/verbs/mix.js?v=0.13.2';
import { PLATE_LAYOUTS } from '../data/plate-layouts.js?v=0.13.2';
import { lastPanSide, panHasSparks, panSideResult } from '../core/verbs/turn.js?v=0.13.2';
import { DISH_OUTCOMES } from '../data/dish-outcomes.js?v=0.13.2';
import { portionGarnishes } from '../data/portion-frames.js?v=0.13.2';
import { scoreDish, starsText } from '../core/score.js?v=0.13.2';
import { titleForDish, labelsForDish, labelFor } from '../core/titles.js?v=0.13.2';
import { commentFor, commentForDish, COMMENT_CAPTION } from '../core/comments.js?v=0.13.2';
import { createAtlas, MENU_SOURCES, sourcesForRecipe } from './atlas.js?v=0.13.2';
import { createScene, W, H } from './scene.js?v=0.13.2';
import { resetScene, sizeSceneCanvas, SCENE_SCALE } from './scene-canvas.js?v=0.13.2';
import { el, button, updateAttribute, updateElement, vibrate } from './dom.js?v=0.13.2';
import { hitsRollMat } from './dough-scene.js?v=0.13.2';
import { portionName, trayPortionName } from './portions.js?v=0.13.2';
import { heatResultStatus } from './heat-feedback.js?v=0.13.2';
import { createFridge, fridgeIcon } from './fridge.js?v=0.13.2';
import { CUT_HANDOFF_SEC, cutProductHandoff, drawStation, drawStationBackdrop, stationBackdrop } from './station.js?v=0.13.2';
import { createPanMotion, hitsPan, OMELETTE_STOVE_RISE_PX } from './pan-scene.js?v=0.13.2';
import { createPanControls, panHint } from './pan-controls.js?v=0.13.2';
import { createBowlControls, bowlFeedback } from './bowl-controls.js?v=0.13.2';
import { onSoundChange, playFinalSound, playStepSound, setSoundEnabled, soundEnabled, stopSounds,
    stopStationSound, updateStationSound, wakeSound } from './sound.js?v=0.13.2';
import { createDoseControls, doseHint, doseTilt, hitsDoseSource } from './dose-controls.js?v=0.13.2';
import { assemblyServingSprites, clearsSourceForDecoration, DECORATION_CLEAR_SEC, isOvenTransfer,
    ladleTransferDuration, PIZZA_SLICE_SEC, vesselTransferDuration } from './plate-scene.js?v=0.13.2';
import { createPlateControls } from './plate-controls.js?v=0.13.2';
import { sceneLayout } from './layout.js?v=0.13.2';
import { drawFinale, finaleComment, finalePlate } from './finale.js?v=0.13.2';
import { saveFinalePng } from './finale-export.js?v=0.13.2';
import { createResultEditor, renderSceneConfirmation, renderUnavailable } from './roleplay.js?v=0.13.2';
import { ORDER_MESSAGES, orderCheckLabel, portionCount, renderOrderDraft, renderOrderStrip, ticketDetails } from './restaurant.js?v=0.13.2';
import { albumFavoriteButton, createAlbumView } from './album.js?v=0.13.2';

const U = BALANCE.ui;
const TABLE_VERBS = { cut, mix, shape };
const QUEUED_VERBS = new Set(['cut', 'mix', 'assemble']);
const VIBRATION_EVENTS = new Set(['shaken', 'cut', 'crack', 'flip', 'remove', 'sparks', 'pressed', 'rotated',
    'glow', 'float', 'flare', 'moon', 'skimmed', 'foam_cap']);
const CUT_MOTION_SEC = Math.max(CUT_ART_TIMING.settleSec, BALANCE.cut.splitSec, BALANCE.cut.impactSec);
const SPRAT_TOP_RESULT_SEC = 1.8;
const RESULT_SEC = { cut: U.cutResultSec, turn: BALANCE.turn.resultSec, mix: BALANCE.mix.resultSec, shape: BALANCE.shape.resultSec, dose: BALANCE.dose.resultSec };
const SERVING_RESULT_SEC = 0.4;
const PLATE_RUSH = 4;
const PLATE_CHASE_SEC = .15;
const PLATE_QUEUE_LIMIT = 8;
const TRAY_FADE_PX = 28;
const TABLE_POURS = {
    cake_tin: { seconds: CAKE_POUR_SEC, hint: 'Заливаем яблоки тестом' },
    cheesecake_fill: { seconds: thirteenTransferSeconds('cheesecake_fill'), hint: 'Выливаем начинку на основу' },
    popcorn_oil: { seconds: TOOL_MOTION_SEC, hint: 'Наливаем масло в кастрюлю' },
    mussels_sauce: { seconds: TOOL_MOTION_SEC, hint: 'Наполняем раковины соусом' },
    blini_fill_condensed_milk: { seconds: FILLING_POUR_SEC, hint: 'Выкладываем сгущёнку на блин' },
    blini_fill_jam: { seconds: FILLING_POUR_SEC, hint: 'Выкладываем варенье на блин' },
    blini_fill_sour_cream: { seconds: FILLING_POUR_SEC, hint: 'Выкладываем сметану на блин' },
    herring_layers: { seconds: FILLING_POUR_SEC, hint: 'Наносим майонезную сетку' },
    sprat_spread: { seconds: MAYONNAISE_SPREAD_SEC, hint: 'Намазываем гренки майонезом' },
};
export function tablePourSeconds(layout) {
    if (['noodles_drain', 'noodles_season'].includes(layout)) return thirteenTransferSeconds(layout);
    return TABLE_POURS[layout]?.seconds ?? 0;
}
function assemblyHintTime(transition) {
    return ['lasagna_layers', 'trifle_layers'].includes(transition.step.params.layout)
        ? FILLING_POUR_SEC : transition.animationDuration;
}

function assemblyPlacementHint(state, index) {
    const { hint, hints, hintsByPortion } = PLATE_LAYOUTS[state.layout];
    const portion = state.portions[index];
    if (state.layout === 'vareniki' && portion === 'sugar') return 'Добавь сахар и вишню';
    return hintsByPortion?.[portion] ?? hints?.[index] ?? hint;
}

export const PASTA_CHEESE_MELT_SEC = 0.9;
const newSeed = () => (Math.random() * 4294967296) >>> 0;
let current = null, defaultAtlas = null;

const ELEVEN_POT_HINTS = {
    mimosa_eggs: 'Вынь яйца',
    mimosa_vegetables: 'Слей воду с овощей',
    sprat_egg: 'Достань яйцо для бутербродов',
    meatball_rice: 'Сними рис с огня',
    meatball_stew: 'Сними сковороду с огня',
};

function potHint(state, step) {
    if (state?.phase === 'ready') {
        if (state.twelveProduct === 'risotto_toast') return 'Перетащи сковороду на конфорку';
        if (state.twelveProduct === 'risotto_broth') return 'Перетащи сковороду с рисом на конфорку';
    }
    const twelve = twelveHeatHint(state);
    if (twelve) return twelve;
    const product = step.params.product;
    if (product?.startsWith('thirteen_') && state?.phase === 'frying' && ['overdone', 'burnt'].includes(state.zone)) {
        return 'Передержано · снимай с огня';
    }
    if (product === 'meatball_stew' && state?.phase !== 'frying') return 'Перетащи сковороду на конфорку';
    if (ELEVEN_POT_HINTS[product] && state?.phase === 'frying') {
        if (state.zone === 'golden') return ELEVEN_POT_HINTS[product];
        if (['overdone', 'burnt'].includes(state.zone)) return 'Передержано · снимай с огня';
        return 'Дождись готовности';
    }
    if (product === 'mulled_drink' && state?.phase === 'frying') {
        if (state.zone === 'golden') return 'Пошёл пар · сними кастрюлю до кипения';
        if (state.zone === 'overdone' || state.zone === 'burnt') return 'Вино вскипело и помутнело · снимай';
        return 'Прогревай вино со специями до появления пара';
    }
    if (product === 'herring_coat' && state?.phase === 'frying') {
        return state.zone === 'golden' ? 'Овощи сварились · снимай кастрюлю' : 'Дождись готовности свёклы';
    }
    if (product === 'medovik_bath' && state?.phase === 'frying') {
        return state.zone === 'golden' ? 'Мёд, сахар и масло соединились · снимай миску' : 'Дай мёду и маслу растаять на водяной бане';
    }
    if (product === 'fondant_chocolate' || product === 'latte_milk' || product === 'latte_coffee') {
        const vessel = { fondant_chocolate: 'водяную баню', latte_milk: 'питчер', latte_coffee: 'кофеварку' }[product];
        if (state?.phase !== 'frying') return `Перенеси ${vessel} на конфорку`;
        if (state.zone === 'golden') return `Сними ${vessel} с огня`;
        if (state.zone === 'overdone' || state.zone === 'burnt') return `Сними ${vessel}, нагрев уже слишком долгий`;
        if (product === 'fondant_chocolate') return 'Дождись, пока шоколад и масло растают';
        if (product === 'latte_coffee') return 'Дождись, пока кофе приготовится в закрытой кофеварке';
        return 'Дождись нужного нагрева молока';
    }
    if (step.id === 'avocado_toast_poach' && state?.phase === 'ready') return 'Влей яйцо в центр воронки';
    if (state?.phase !== 'frying') return state?.flares ? 'Перетащи котелок на конфорку' : 'Перетащи кастрюлю на конфорку';
    if (state.moon) {
        const phase = moonPhase(state);
        if (phase === 'golden') return 'Полнолуние · сними кастрюлю';
        if (phase === 'overdone' || phase === 'burnt') return 'Лунный свет гаснет · сними кастрюлю';
        return phase === 'crescent' ? 'Серебряный серп · дождись полной луны' : 'Луна растёт · дождись полной луны';
    }
    if (state.flares) {
        if (state.zone === 'golden') return 'Пунш вспыхнул · сними котелок';
        if (state.zone === 'overdone') return 'Пунш выкипает · сними котелок';
        if (state.zone === 'burnt') return 'В котелке маленький костёр · сними котелок';
        return 'Дождись вспышки огненных ягод';
    }
    if (state.glows) {
        if (state.zone === 'golden') return 'Грибы засияли · сними кастрюлю с огня';
        if (state.zone === 'overdone') return 'Свечение тускнеет · сними кастрюлю';
        if (state.zone === 'burnt') return 'Грибы ушли спать · сними кастрюлю';
        return 'Подожди, пока грибы засияют';
    }
    if (state.floats) {
        const name = step.output === 'vareniki.boiled' ? 'Вареники' : 'Пельмени';
        if (state.zone === 'golden') return `${name} всплыли · сними кастрюлю`;
        if (state.zone === 'overdone') return 'Тесто расползается · сними кастрюлю';
        if (state.zone === 'burnt') return `${name} слиплись · сними кастрюлю`;
        return 'Дождись, пока всплывут';
    }
    if (state.skim) {
        if (potHasFoamCap(state)) return 'Пена лезет через край · сдвинь кастрюлю с огня';
        if (canSkimPot(state) && state.skim.islands.length) return 'Проведи шумовкой по пене';
        if (state.zone === 'golden') return 'Готово · сдвинь кастрюлю с огня';
        if (state.t > state.we) return 'Сними кастрюлю с огня за ручку';
        return 'Дождись пены на поверхности';
    }
    if (step.output === 'tom_yum.boiled') {
        if (state.zone === 'burnt') return 'Бульон выкипел · сними кастрюлю';
        if (state.zone === 'overdone') return 'Бульон выкипает · сними кастрюлю';
        if (state.zone === 'golden') return 'Готово · сдвинь кастрюлю с огня';
        return 'Дождись, пока креветки порозовеют';
    }
    if (step.output === 'buckwheat.boiled') {
        if (state.zone === 'overdone') return 'Гречка слипается · сними кастрюлю';
        if (state.zone === 'burnt') return 'Гречка пригорает · сними кастрюлю';
    } else if (step.output !== 'compote.boiled' && potHasFoam(state)) {
        return 'Пена через край · сними кастрюлю';
    }
    if (state.zone === 'golden') return 'Готово · сдвинь кастрюлю с огня';
    return 'Помешай круговыми движениями · снимай за ручку';
}

function grabPot(point, state, step) {
    const wide = usesWideStirPan(state.twelveProduct);
    const readyOnBurner = state.phase === 'ready' && step.id === 'avocado_toast_poach';
    return potDown(point, state.phase, canSkimPot(state), wide, readyOnBurner,
        potRest(), potGripSize(step.params.product, wide));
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
    if (plan.stages.length > 1) {
        parts.push(plan.stages[state.stage].label ?? `этап ${state.stage + 1}/${plan.stages.length}`);
    }
    return parts.join(' · ');
}

const ART_RETRY_MS = [2000, 5000, 10000];

export function closeGame() {
    current?.close();
}

// Место в меню переживает закрытие окна; привязано к странице.
const menuMemory = new WeakMap();

// Имя для шапки: основа с начинкой, без добавок и исключений.
function headerName(dishRecipe, selection) {
    const template = TEMPLATES[selection?.templateId];
    if (!template) return dishRecipe.name;
    const add = template.choices ? selection.add
        : selection.add.filter(product => Object.hasOwn(template.forms ?? {}, product));
    return recipeForSelection({ ...selection, add, remove: [] }).name;
}

/** Одна оболочка сессии; browser API используются только при открытии. */
export function openGame({ reduceMotion = false, scene, chatSuggestions,
    restaurant, orderRequest, openRestaurant, spriteAtlas, album, characterComments } = {}) {
    if (restaurant && current) current.close();
    if (current) return current.close;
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
    title.id = 'str-window-title';
    win.setAttribute('aria-labelledby', title.id);
    const pauseBtn = button('str-ibtn str-pause-button', '', togglePause);
    pauseBtn.setAttribute('aria-label', 'Пауза');
    const soundBtn = button('str-ibtn str-sound-button', '', event => {
        setSoundEnabled(!soundEnabled());
        if (event.isTrusted) wakeSound();
    });
    soundBtn.setAttribute('aria-label', 'Звуки');
    const closeBtn = button('str-ibtn str-close-button', '', close);
    closeBtn.setAttribute('aria-label', 'Закрыть');
    const ticketBtn = button('str-back str-ticket-button', 'Заказ', () => showTicket(sessionOrder));
    ticketBtn.hidden = true;
    bar.append(back, title, ticketBtn, pauseBtn, soundBtn, closeBtn);
    const orderRow = el('div', 'str-order-row');
    const orderStrip = el('div', 'str-order-strip');
    orderStrip.setAttribute('aria-label', 'Заказы');
    const orderNotices = el('div');
    const orderAlert = el('div', 'str-order-alert');
    orderAlert.setAttribute('role', 'status');
    orderAlert.hidden = true;
    orderNotices.append(orderAlert);
    const kitchenOrderNotices = el('div', 'str-order-kitchen-notices');
    orderRow.append(el('span', 'str-order-strip-label', 'Заказы'), kitchenOrderNotices, orderStrip);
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
    nowRow.append(nowBtn, artStatus);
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
    const cutResult = el('div', 'str-cut-result str-hint str-hint-cut');
    const shakeBtn = button('str-shake', 'Встряхнуть', shake);
    const skimBtn = button('str-skim', 'Снять пену', () => {
        if (!paused() && !grip && twelveTool(sess.active?.state)) {
            commands.add({ twelveTool: true });
            syncFrame();
            return;
        }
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
        if (input.auto && plateControls.carry && !grip?.released) return true;
        if (input.auto && sess.active.state.phase === 'plating' && plateBusy()) {
            queuePlate({ input, released: true });
            return true;
        }
        if (plateSourceMoving()) return;
        commands.add(input, gestureToken);
        syncFrame();
    });
    const pauseBox = el('div', 'str-pause'), contBtn = button('str-btn str-resume-button', 'Продолжить', resume);
    pauseBox.append(el('div', 'str-pause-t', 'Пауза'), contBtn);
    viewport.append(backdrop, canvas, hint, cutResult, panControls.status, bowlControls.status, doseControls.status,
        bowlControls.fire, plateControls.clearArtwork);
    sceneArea.append(viewport);
    stage.append(sceneArea, sceneFrame, pauseBox);
    const act = button('str-act', '', () => doAct());
    const stationActions = el('div', 'str-station-actions');
    const stationHint = el('p', 'str-station-hint');
    stationHint.hidden = true;
    stationActions.append(act, stationHint, skimBtn, shakeBtn, rotateTray);
    const actionSlot = el('div', 'str-action-slot');
    actionSlot.append(stationActions, panControls.row, bowlControls.row, doseControls.row, plateControls.row);
    const tray = el('div', 'str-tray');
    tray.setAttribute('role', 'group');
    tray.setAttribute('aria-label', 'Поднос');
    const tabs = el('nav', 'str-tabs'); tabs.setAttribute('aria-label', 'Станции кухни');
    const tabButtons = {};
    for (const [id, name] of Object.entries(ZONES)) {
        const tab = button('str-tab', name, () => setZone(id));
        tab.dataset.strZone = id;
        tabs.append(tab);
        tabButtons[id] = tab;
    }
    const orderNav = el('nav', 'str-order-nav');
    orderNav.setAttribute('aria-label', 'Станции кухни');
    const counter = el('div', 'str-counter');
    const trayRail = el('div', 'str-tray-rail');
    trayRail.append(tray);
    tray.addEventListener('scroll', updateTrayFade, { passive: true });
    orderNav.append(button('str-btn str-btn-alt', 'Кухня ≡', showZones));
    counter.append(trayRail, actionSlot, tabs, orderNav);
    kitchen.append(nowRow, stage, counter);
    const final = el('div', 'str-final');
    const sheet = el('div', 'str-sheet'); sheet.hidden = true;
    const announcement = el('div', 'str-announcement');
    announcement.setAttribute('role', 'status');
    win.append(bar, orderRow, orderNotices, choices, albumPanel, kitchen, final, sheet, announcement);
    root.append(win);
    const ctx = canvas.getContext('2d');
    const backdropContext = backdrop.getContext('2d');
    if (!ctx) throw new Error('[Stryapnya] Canvas 2D недоступен');
    let backdropFrame;
    let backdropRevision;
    let backdropMargin = 0;
    const fryer = createScene(atlas, { reduce });
    const fridge = createFridge(atlas, id => {
        sess = takeIngredient(sess, id); vibrate(); refresh();
    }, { reduce });
    const commands = createGestureQueue();
    let screen = 'choices', recipe = null, sess = null, zone = 'stocks', transition = null;
    let confirmation;
    let activeAlbumVariant = null;
    let knife = createKnifeGesture(), pan = null, panOffset = null, potGrip = null;
    let potTravel;
    let lastCutFrame;
    let fryerGrip = createGesture();
    let grip = null, last = null, time = 0, raf = 0, closed = false;
    let trayPointer = null;
    let twelveRelease = null;
    let platePlacement = null;
    // Жесты сборки, сделанные во время пересыпания прошлого слоя.
    let plateQueue = [];
    let shapeButton = null;
    let titleKey = '';
    let shapeTravel = 0;
    let pouringTilt = 0;
    let layout = sceneLayout(360, 480), pauses = new Set(), sheetReturn = null, trayKey = '';
    let pauseReturn = null;
    let commentChatKey = null;
    let finalCommentRequest = null;
    let artRequest = null;
    let artRetry = null, artTimer;
    let unavailableMatch = null, showCandidates = true, source = null, resultEditor = null;
    let suggestionsEnabled = chatSuggestions?.enabled;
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
    // Окно из сцены начинается сверху: там кандидаты.
    const menuSearch = (!scene && menuMemory.get(document.body)) || { query: '', category: 'all' };
    if (!scene && !restaurant) menuMemory.set(document.body, menuSearch);
    const activeStep = () => recipe?.steps.find(s => s.id === sess?.active?.stepId);
    const currentStep = () => {
        if (transition && transition.step.verb === 'cut') return null;
        return activeStep()?.zone === zone ? activeStep() : stepsForZone(sess, recipe, zone)[0];
    };
    const lemonadeStep = step => step?.verb === 'mix' && step.params.product === 'lemonade';
    const orderSaving = () => savingOrder || Boolean(restaurant?.saving());
    const paused = () => pauses.size > 0 || orderSaving();
    const canServePaused = () => !orderSaving() && zone === 'serve' && pauses.size === 1 && pauses.has('away');
    const guided = () => Boolean(scene || restaurant);

    function fit() {
        fitTitle();
        if (screen !== 'kitchen') return;
        updateTrayFade();
        const { clientWidth, clientHeight } = sceneArea;
        if (!clientWidth || !clientHeight) return;
        const frameEdge = parseFloat(getComputedStyle(sceneFrame).borderLeftWidth) || 0;
        const innerWidth = clientWidth - 2 * frameEdge;
        if (innerWidth <= 0) return;
        layout = sceneLayout(innerWidth, clientHeight, true);
        // На высоком экране продолжаем фон вокруг полного кадра, сохраняя масштаб еды.
        const margin = Math.max(0, (clientHeight / layout.scale - H) / 2);
        const paintedMargin = Math.ceil(margin * SCENE_SCALE) / SCENE_SCALE;
        if (paintedMargin !== backdropMargin) {
            backdropMargin = paintedMargin;
            sizeSceneCanvas(backdrop, W, H + 2 * backdropMargin);
            backdropFrame = undefined;
        }
        updateElement(sceneFrame.style, {
            width: `calc(${layout.width}px + 2 * var(--str-frame-edge))`,
        });
        const width = `${layout.width}px`;
        updateElement(viewport.style, { width, height: `${clientHeight}px` });
        updateElement(canvas.style, { width, height: `${H * layout.scale}px`, bottom: `${margin * layout.scale}px` });
        updateElement(backdrop.style, { width, height: `${(H + 2 * backdropMargin) * layout.scale}px`,
            bottom: `${(margin - backdropMargin) * layout.scale}px` });
        drawKitchen();
    }

    function cancelDose() {
        if (activeStep()?.verb !== 'dose') return;
        sess = stepActive(sess, Number.EPSILON, { cancel: true });
    }

    function releaseCanvas() {
        const captured = grip;
        grip = null;
        if (captured?.twelveTool) twelveRelease = null;
        if (captured) { try { canvas.releasePointerCapture(captured.id); } catch { /* Захват мог быть отменён браузером. */ } }
        pan = panOffset = potGrip = null;
        potTravel = undefined;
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

    function releasePointer(id) {
        try { if (id !== null && id !== undefined) canvas.releasePointerCapture(id); } catch { /* Захват мог быть отменён браузером. */ }
    }

    function releaseGrip() {
        trayPointer = null;
        releaseCanvas();
        for (const { id } of plateQueue.splice(0)) releasePointer(id);
        twelveRelease = null;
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
            // Отпущенный нож после паузы доигрывает движение и смену продукта с того же места.
            const resting = knife.grabbed ? null : knife;
            releaseGrip();
            if (resting) knife = resting;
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
        final.replaceChildren();
        stopSounds();
        releaseGrip(); sess = recipe = null; pauses.clear(); transition = null;
        hideSheet();
        screen = 'choices';
        artRequest = null;
        setTitle('Стряпня');
        const cards = renderChoices();
        refresh();
        restoreMenu(choices, menuSearch);
        const left = cards.find(({ card, id }) => card && !card.hidden && id === menuSearch.card)?.card;
        const selected = menuSearch.category !== 'all' &&
            choices.querySelector('.str-menu-categories')?.querySelector('[aria-pressed="true"]');
        (left || selected || choices.querySelector('button:not([hidden])') || closeBtn).focus({ preventScroll: true });
    }

    function leaveMenu() {
        if (screen === 'choices') rememberMenu(choices, menuSearch);
    }

    function showAlbum() {
        leaveMenu();
        menuSearch.card = null;
        screen = 'album';
        setTitle('Альбом');
        albumView.open();
    }

    function leaveAlbum() {
        if (screen === 'album') albumView.close();
    }

    async function loadMenuArt(cards) {
        if (!atlas.hasSources(MENU_SOURCES)) await atlas.load(MENU_SOURCES);
        if (!closed && screen === 'choices') drawMenuIcons(atlas, cards);
    }

    function pickRecipe(selection) {
        showConfirmation(selection);
    }

    function renderChoices() {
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
        const cards = renderRecipeMenu(choices, { pick: pickRecipe, search: menuSearch });
        loadMenuArt(cards);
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
        return cards;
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
        leaveMenu();
        closeConfirmation();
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

    function showConfirmation(selection, match) {
        leaveMenu();
        leaveAlbum();
        closeConfirmation();
        unavailableMatch = match?.unavailable ? match : null;
        screen = 'confirmation';
        confirmation = renderSceneConfirmation(choices, {
            selection, atlas, fromScene: Boolean(scene),
            adjustments: match?.adjustments, change: chooseOther,
            cook: (dishRecipe, chosen) => {
                source = scene ? createProposal({ ...scene, match, selection: chosen }) : null;
                begin(dishRecipe, { selection: chosen });
            },
        });
        choices.scrollTop = 0;
        refresh();
        confirmation.heading.focus({ preventScroll: true });
    }

    function closeConfirmation() {
        confirmation?.dispose();
        confirmation = null;
    }

    function begin(dishRecipe, { saved, selection } = {}) {
        leaveAlbum();
        orderDraft = null;
        clearResultEditor();
        cancelFinalComment();
        commentChatKey = restaurant?.chatKey ?? source?.chatKey ?? characterComments?.chatKey();
        final.replaceChildren();
        stopSounds();
        releaseGrip();
        platePlacement = null;
        bowlControls.begin();
        recipe = dishRecipe;
        if (recipe.id === 'spicy_cream_noodles' && Array.isArray(selection?.noodleHints) && selection.noodleHints.length) {
            recipe = { ...recipe, noodleHints: selection.noodleHints };
        }
        activeAlbumVariant = album ? albumVariant(recipe.id, selection) : null;
        screen = 'kitchen';
        pauses.clear();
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
            if (guided()) {
                sess = prepareIngredients(sess);
                zone = nextHint(sess, recipe).zone;
            }
        }
        if (document.hidden) pauses.add('hidden');
        fryer.reset();
        fridge.reset();
        trayKey = '';
        if (sessionOrder) {
            orderHeading.textContent = `${sessionOrder.recipient} · ${recipe.name}`;
            setTitle('Ресторан', orderHeading.textContent);
        } else {
            const short = headerName(recipe, selection);
            setTitle(short === RECIPES.meat_with_fries.name ? 'Мясо с фри' : short, recipe.name);
        }
        hideSheet();
        loadDishArt(dishRecipe);
        refresh();
        fit();
        (artRequest || act.hidden || act.disabled ? nowBtn : act).focus();
    }

    async function loadDishArt(dishRecipe) {
        const names = sourcesForRecipe(dishRecipe);
        artRequest = artRetry = null;
        clearTimeout(artTimer);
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
        showLoadedArt();
        if (failed.length) retryDishArt(failed, artRetry = request);
    }

    function retryDishArt(names, request, attempt = 0) {
        if (attempt === ART_RETRY_MS.length) return;
        const stale = () => closed || screen !== 'kitchen' || artRetry !== request;
        artTimer = setTimeout(async () => {
            if (stale()) return;
            const failed = await atlas.load(names);
            if (stale()) return;
            artStatus.hidden = !failed.length;
            if (failed.length < names.length) showLoadedArt();
            if (failed.length) retryDishArt(failed, request, attempt + 1);
        }, ART_RETRY_MS[attempt]);
    }

    function showLoadedArt() {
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
        pauses.clear();
        if (restaurantStatus !== 'ready') pause('restaurant-chat', true);
        setTitle('Стряпня');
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

    function servingStatus() {
        return transition.age < transition.animationDuration ? 'Перекладываем блюдо' : 'Блюдо подано';
    }

    function updateTrayFade() {
        const { left, right } = tray.getBoundingClientRect();
        let fadeLeft = 0;
        let fadeRight = 0;
        for (const item of tray.querySelectorAll('.str-portion')) {
            const box = item.getBoundingClientRect();
            const clippedLeft = box.left < left && box.right > left;
            const clippedRight = box.left < right && box.right > right;
            if (clippedLeft) fadeLeft = Math.min(TRAY_FADE_PX, box.right - left);
            if (clippedRight) fadeRight = Math.min(TRAY_FADE_PX, right - box.left);
            item.classList.toggle('str-portion-clipped', clippedLeft || clippedRight);
        }
        const maskImage = fadeLeft || fadeRight
            ? `linear-gradient(90deg, ${fadeLeft ? 'transparent' : 'black'}, black ${fadeLeft}px, black calc(100% - ${fadeRight}px), ${fadeRight ? 'transparent' : 'black'})`
            : '';
        updateElement(tray.style, { maskImage });
    }

    function refreshTray() {
        const cutOnBoard = transition?.step.verb === 'cut' && transition.step.zone === zone;
        const servingResult = zone === 'serve' && transition && isServingStep(transition.step);
        const recipePreview = !transition && !sess.active && currentStep();
        const mixInVessel = zone === 'table' && recipePreview?.verb === 'mix' &&
            (Object.hasOwn(NEW_YEAR_MIX, recipePreview.params.product) ||
                ['fondant_eggs', 'fondant_batter', 'latte_foam'].includes(recipePreview.params.product));
        const mixOnTable = transition?.step.zone === zone && transition.step.verb === 'mix' &&
            (Object.hasOwn(NEW_YEAR_MIX, transition.step.params.product) || ['fondant', 'latte'].includes(recipe.id));
        const portions = sess.tray.filter(portion => {
            if ((cutOnBoard || mixOnTable || servingResult) && portion === transition.portion) return false;
            return !mixInVessel || !recipePreview.inputs.includes(portion.id);
        });
        const key = JSON.stringify([portions, zone]);
        if (key === trayKey) return;
        trayKey = key;
        tray.replaceChildren();
        for (const p of portions) {
            const ready = recipe.components.some(c => c.result === p.id) || p.id === 'dish';
            const b = button('str-portion', '', () => {
                const next = recipe.steps.find(s => !sess.done[s.id] && s.inputs.includes(p.id));
                setZone(next?.zone ?? 'serve');
            });
            b.dataset.strPortion = p.id;
            const toppings = portionGarnishes(p.id, p.ingredients).map(portionName);
            const name = portionName(p.id, p.tags);
            b.title = [name, ...toppings].join(' · ');
            b.setAttribute('aria-label', b.title + (ready ? ', готово' : ''));
            b.append(fridgeIcon(atlas, p, recipe, zone === 'stocks'), el('span', 'str-portion-name', trayPortionName(p.id, p.tags)));
            if (ready) b.append(el('span', 'str-ready', '✓'));
            tray.append(b);
        }
        updateTrayFade();
    }

    function setTitle(text, full = '') {
        title.textContent = text;
        title.title = full;
        // Короткое имя блюда на экране, полное — для чтения с экрана.
        if (full && !sessionOrder) title.setAttribute('aria-label', full);
        else title.removeAttribute('aria-label');
    }

    // Длинное название уменьшается, пока не поместится в две строки без разрыва слов.
    function fitTitle() {
        const key = `${title.textContent}|${title.clientWidth}`;
        if (key === titleKey || !title.clientWidth) return;
        titleKey = key;
        const overflows = () => title.scrollHeight > title.clientHeight + 1 || title.scrollWidth > title.clientWidth;
        updateElement(title.style, { fontSize: '', overflowWrap: '' });
        for (let size = 16; size >= 13 && overflows(); size--) title.style.fontSize = `${size}px`;
        if (overflows()) title.style.overflowWrap = 'anywhere';
    }

    function refresh() {
        refreshControls();
        fitTitle();
        syncFrame();
        if (screen === 'kitchen' && !raf) drawKitchen();
    }

    function refreshControls() {
        if (closed) return;
        if (screen !== 'confirmation') closeConfirmation();
        const menuOpen = screen === 'choices';
        choices.classList.toggle('str-catalog', menuOpen);
        choices.classList.toggle('str-dish-screen', screen === 'confirmation');
        updateElement(choices, { hidden: !['choices', 'confirmation', 'order-lobby', 'order-confirmation'].includes(screen) });
        updateElement(albumPanel, { hidden: screen !== 'album' });
        updateElement(kitchen, { hidden: screen !== 'kitchen' });
        updateElement(final, { hidden: screen !== 'final' });
        let backText = '‹ Кухня';
        if (screen === 'album') backText = albumView.backLabel();
        else if (screen === 'confirmation' || screen === 'choices') backText = '‹ Блюда';
        updateElement(back, { hidden: screen === (restaurant ? 'order-lobby' : 'choices'),
            textContent: restaurant ? '‹ Заказы' : backText });
        updateElement(pauseBtn, { hidden: screen !== 'kitchen' || restaurantStatus !== 'ready' || Boolean(artRequest) });
        updateElement(tabs, { hidden: guided() });
        updateElement(orderRow, { hidden: !restaurant || screen !== 'kitchen' &&
            (restaurantStatus !== 'ready' || screen === 'order-confirmation' || !orderStrip.childElementCount) });
        updateElement(ticketBtn, { hidden: !sessionOrder || restaurantStatus !== 'ready' });
        updateElement(orderNav, { hidden: !guided() });
        if (restaurant) {
            const notices = screen === 'kitchen' ? kitchenOrderNotices : orderNotices;
            if (orderAlert.parentNode !== notices) notices.append(orderAlert);
            updateElement(orderStrip, { hidden: restaurantStatus !== 'ready' });
            const saving = orderSaving();
            const blocked = restaurantStatus !== 'ready' || saving;
            for (const control of [back, ticketBtn, pauseBtn]) updateElement(control, { disabled: blocked });
            updateElement(orderStrip, { inert: restaurantStatus !== 'ready' || saving && !selectingOrder });
            for (const panel of [choices, kitchen]) updateElement(panel, { inert: blocked });
            for (const panel of [final, sheet]) updateElement(panel, { inert: saving });
            if (screen === 'final') updateElement(final.querySelector('.str-repeat-order'), { disabled: restaurantStatus !== 'ready' });
        }
        if (screen !== 'kitchen') {
            if (screen !== 'final') updateElement(announcement, { textContent: '' });
            return;
        }
        prepare();
        const next = nextHint(sess, recipe), step = artRequest ? null : currentStep();
        const state = sess.active?.state ?? TABLE_VERBS[step?.verb]?.create(step.params);
        if (!transition && !sess.active && lemonadeStep(step)) bowlControls.begin(state);
        const shownStep = transition?.step.zone === zone ? transition.step : null;
        let tablePourHint = TABLE_POURS[shownStep?.params.layout]?.hint;
        if (['lasagna_layers', 'noodles_season'].includes(shownStep?.params.layout)) {
            const { hints } = PLATE_LAYOUTS[shownStep.params.layout];
            tablePourHint = hints[platePlacement?.index ?? hints.length - 1];
        }
        if (shownStep?.params.layout === 'herring_layers') {
            const { portions, layerOrder } = transition.state;
            if (portions[layerOrder.at(-1)] !== 'mayonnaise') tablePourHint = 'Выкладываем последний слой';
        }
        const placementDuration = shownStep && finishingPlacementSeconds(shownStep);
        const finishingHint = placementDuration && time - platePlacement.at < placementDuration &&
            assemblyPlacementHint(transition.state, platePlacement.index);
        const pouring = tablePourHint && transition.age < assemblyHintTime(transition);
        const cutFeedback = shownStep?.verb === 'cut';
        const isNextCut = !shownStep && step?.verb === 'cut' && step.id === next.stepId;
        const cutState = cutFeedback ? transition.state : isNextCut && state;
        let now = next.label;
        if (shownStep) now = shownStep.label;
        if (state?.toppings) now = 'Добавки по желанию';
        const instruction = restaurant ? nowLabel : nowBtn;
        const stocksReady = zone === 'stocks' && sess.used.length === recipe.ingredients.length;
        const nowText = stocksReady ? 'Рецепт'
            : cutState ? cutInstruction(shownStep ?? step, cutState) : `Сейчас: ${now}`;
        if (instruction.textContent !== nowText) instruction.textContent = nowText;
        updateElement(nowBtn, { title: restaurant ? `${orderHeading.textContent} · ${nowText}` : cutState ? nowText : now });
        if (!tabs.hidden) for (const [id, tab] of Object.entries(tabButtons)) {
            tab.classList.toggle('str-tab-active', id === zone);
            tab.classList.toggle('str-tab-next', id === next.zone && id !== zone);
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
        updateAttribute(pauseBtn, 'aria-pressed', String(paused()));
        const panFeedback = transition?.step.zone === zone && transition.step.verb === 'turn';
        const mixFeedback = transition?.step.zone === zone && transition.step.verb === 'mix';
        const heatFeedback = shownStep?.verb === 'heat';
        const shapeFeedback = shownStep?.verb === 'shape';
        const doseFeedback = shownStep?.verb === 'dose';
        const doseState = step?.verb === 'dose' && !transition ? state : null;
        doseControls.refresh(doseState, paused(), recipe.filling ? step?.id : null);
        doseControls.status.classList.toggle('str-dose-counter', doseState?.doses > 1);
        doseControls.row.classList.toggle('str-dose-filled', doseState?.amount > 0);
        hint.classList.toggle('str-hint-dose', Boolean(doseState || doseFeedback));
        hint.classList.toggle('str-hint-dose-result', Boolean(doseFeedback));
        const shapeState = step?.verb === 'shape' && !transition ? state : null;
        const ovenState = step?.params.vessel === 'oven' && !transition ? state : null;
        act.classList.toggle('str-shape-press', Boolean(shapeState));
        hint.classList.toggle('str-hint-shape', Boolean(shapeState || shapeFeedback));
        const shapeForm = shapeState?.form ?? shownStep?.params.form;
        hint.classList.toggle('str-hint-mimosa-yolk', shapeForm === 'mimosa_yolk');
        if (shapeState) updateAttribute(act, 'aria-pressed', String(shapeButton !== null));
        else if (act.getAttribute('aria-pressed') != null) act.removeAttribute('aria-pressed');
        updateElement(rotateTray, { hidden: paused() || !ovenCanRotate(ovenState) });
        const tool = twelveToolLabel(state);
        updateElement(skimBtn, { hidden: paused() || Boolean(transition) || !tool && !(canSkimPot(state) && state.skim.islands.length),
            textContent: tool ?? 'Снять пену' });
        skimBtn.classList.toggle('str-skim-idle', twelveLiftNow(state));
        const panState = step?.verb === 'turn' && !transition ? state : null;
        const mixState = step?.verb === 'mix' && !transition ? state : null;
        const plateState = step?.verb === 'assemble' && !transition ? state : null;
        const slicingPortion = shownStep && isServingStep(shownStep) &&
            ['medovik', 'pizza'].includes(transition.state.layout);
        panControls.refresh(panState, paused());
        bowlControls.refresh(mixState, step, paused());
        bowlControls.row.classList.toggle('str-mix-ready', mixState?.uniformity >= mixState?.targetUniformity);
        const sourceMoving = plateSourceMoving();
        plateControls.refresh(plateState, paused() || sourceMoving && plateState?.phase !== 'plating',
            sourceMoving && platePlacement.clearing, Boolean(grip?.released));
        updateElement(act, { hidden: Boolean(panState || mixState || doseState || plateState || cutFeedback && !transition.toHeat) });
        hint.classList.toggle('str-hint-turn', !!panState || !!panFeedback);
        hint.classList.toggle('str-hint-turn-result', !!panFeedback);
        hint.classList.toggle('str-hint-mix', !!(mixState || mixFeedback));
        hint.classList.toggle('str-hint-mix-result', !!mixFeedback);
        hint.classList.toggle('str-hint-lemonade', mixState?.product === 'lemonade' || lemonadeStep(shownStep));
        hint.classList.toggle('str-hint-serve', Boolean(plateState || slicingPortion || transition?.step.params.vessel === 'pot'));
        hint.classList.toggle('str-hint-cut', Boolean(cutState));
        hint.classList.toggle('str-hint-noodle-toss', (shownStep ?? step)?.params.product === 'noodles_toss');
        const cutSettled = cutFeedback && transition.age >= transition.animationDuration;
        const cutComment = cutSettled ? commentFor(transition.state.result, sess.seed, shownStep) : '';
        updateElement(cutResult, { hidden: !cutSettled, textContent: cutComment });
        const flipDoughnuts = canFlipDoughnuts(state);
        updateElement(shakeBtn, { hidden: paused() || !step || step.verb !== 'heat' || !state?.clump && !flipDoughnuts,
            textContent: flipDoughnuts ? 'Перевернуть' : 'Встряхнуть' });
        let hintText = '';
        let resultText = cutComment;
        let actionText = transition && shownStep?.verb === 'assemble' ? 'Готово' : act.textContent;
        let actionDisabled = paused() || Boolean(transition);
        if (zone === 'stocks') {
            if (fridge.selected) hintText = `Перенеси на нижний стол · ${portionName(fridge.selected)}`;
            actionText = stocksReady ? `Дальше: ${ZONES[next.zone]}` : 'На стол';
            actionDisabled = paused() || !stocksReady && !fridge.selected;
        } else if (cutFeedback) {
            actionText = transition.toHeat ? 'К огню' : 'Готово';
            actionDisabled = paused() || !transition.toHeat;
        } else if (panFeedback) {
            const { result } = transition.state;
            actionText = heatResultStatus(shownStep, transition.state);
            resultText = actionText;
            if (shownStep.output !== 'patty.fried' || !transition.state.sides.some(side => side.outcome === 'pale')) {
                hintText = commentFor(result, sess.seed, shownStep);
            }
        } else if (mixFeedback || shapeFeedback || doseFeedback) {
            const feedback = bowlFeedback(transition.state.result, transition.step, sess.seed, transition.inputs);
            actionText = feedback.label;
            resultText = actionText;
            hintText = feedback.hint;
        } else if (tablePourHint) {
            actionText = pouring ? shownStep.label : portionName(shownStep.output);
            if (pouring) hintText = tablePourHint;
            else resultText = actionText;
        } else if (shownStep?.id === 'sprat_toasts.top') {
            actionText = 'Открыть шпроты';
            actionDisabled = paused();
            hintText = 'Кружочки на гренках';
        } else if (shownStep?.params.layout === 'mimosa_layers' && !finishingHint) {
            actionText = transition.state.result.outcome === 'scrambled' ? 'Слои перепутаны' : 'Слои собраны';
            resultText = actionText;
        } else if (transition?.state.layout === 'trifle_layers') {
            actionText = transition.state.result.outcome === 'scrambled' ? 'Слои перепутаны' : 'Слои собраны';
            resultText = actionText;
            hintText = transition.age < assemblyHintTime(transition) ? 'Добавляем печенье' : 'Дальше полей шоколадным сиропом';
        } else if (finishingHint) {
            actionText = shownStep.label;
            hintText = finishingHint;
        } else if (transition && isServingStep(transition.step)) {
            const spilledSoup = recipe.id === 'okroshka' && isThirteen(recipe) &&
                okroshkaState(transition.inputs[0]?.tags ?? []) === 'overflow';
            if (!spilledSoup) resultText = servingStatus();
            actionText = 'К карточке';
        } else if (shownStep?.params.layout === 'cheesecake_press') {
            const pressing = transition.age >= transition.duration * CRUMB_SPOON_START;
            if (reduce) hintText = 'Основа в форме';
            else hintText = pressing ? 'Разравниваем крошку ложкой' : 'Пересыпаем крошку в форму';
            actionText = 'Основа в форме';
        } else if (shownStep?.params.layout === 'avocado_toast_pit') {
            hintText = 'Поддеваем косточку ложкой';
            actionText = 'Косточка вынута';
        } else if (shownStep?.params.layout === 'avocado_toast_spread') {
            hintText = 'Распределяем авокадо ложкой по тосту';
            actionText = 'Намазываем';
        } else if (shownStep?.params.layout === 'khachapuri_fill' && transition.age < transition.animationDuration) {
            hintText = 'Высыпаем сыр в лодочку';
        } else if (PLATE_LAYOUTS[shownStep?.params.layout]?.showPortionResult) {
            actionText = portionName(shownStep.output);
            resultText = actionText;
        } else if (heatFeedback) {
            actionText = heatResultStatus(shownStep, transition.state);
            resultText = actionText;
            if (shownStep.id === 'noodles_toss' && transition.state.actions === 0) {
                hintText = 'Лапша осталась в миске';
            } else if (shownStep.id === 'latte.brew') {
                hintText = reduce ? 'Эспрессо в чашке' : 'Переливаем эспрессо в чашку';
            } else if (transition.state.glows || transition.state.flares || transition.state.moon) {
                hintText = commentFor(transition.state.result, sess.seed, shownStep);
            }
        } else if (step) {
            if (step.verb === 'heat') {
                const frying = state?.phase === 'frying';
                if (step.params.vessel === 'waffle_iron') {
                    actionText = frying ? 'Открыть и снять' : 'Закрыть крышку';
                    hintText = waffleHint(state);
                } else if (ovenState) {
                    actionText = frying ? 'Достать' : 'Задвинуть';
                    hintText = ovenHint(ovenState, step.params.product);
                } else if (step.params.vessel === 'fryer') {
                    actionText = frying ? 'Вытащить' : 'Опустить';
                    hintText = fryerHint(state);
                } else {
                    actionText = frying ? ELEVEN_HEAT_ACTIONS[step.params.product] ?? 'Снять' : 'Поставить на огонь';
                    hintText = potHint(state, step);
                }
                if (THIRTEEN_HOT.includes(step.id) && isThirteen(recipe)) {
                    const actions = {
                        noodles_boil: ['Опустить брикет', 'Снять лапшу'],
                        cheesecake_bake: ['Поставить форму в духовку', 'Вынуть форму'],
                        okroshka_boil: ['Поставить картофель вариться', 'Достать картофель'],
                        okroshka_boil_egg: ['Поставить яйца вариться', 'Остудить яйца'],
                        avocado_toast_bread: ['Опустить рычаг', 'Поднять рычаг'],
                        avocado_toast_poach: ['Влить яйцо в воронку', 'Достать шумовкой'],
                    }[step.id];
                    actionText = actions[Number(frying)];
                    if (step.id === 'avocado_toast_bread') hintText = toasterHint(state);
                }
                const twelve = TWELVE_HEAT_ACTIONS[step.params.product];
                if (twelve) actionText = twelve[Number(frying)];
                if (frying && step.id === 'noodles_toss' && state.actions === 0) actionText = 'Снять соус';
            } else if (step.verb === 'turn') {
                hintText = panHint(state);
            } else if (step.verb === 'mix') {
                hintText = bowlControls.hint(step, state);
            } else if (doseState) {
                hintText = doseHint(doseState);
            } else if (shapeState) {
                actionText = 'Давить';
                if (['khachapuri', 'chebureki', 'gnome_pockets'].includes(shapeState.form)) actionText = 'Формовать';
                if (shapeState.form === 'shawarma') actionText = 'Завернуть';
                if (shapeState.form === 'shashlik') actionText = 'Нанизать';
                if (['pelmeni', 'vareniki', 'khinkali'].includes(shapeState.form)) actionText = 'Защипнуть';
                if (shapeState.form === 'herring_grate') actionText = 'Натереть';
                if (['ginger_roll', 'medovik_roll'].includes(shapeState.form)) actionText = 'Раскатать';
                if (shapeState.form === 'ginger_stamp') actionText = 'Прижать формочку';
                if (COOKIE_FORMS.includes(shapeState.form) || shapeState.form === 'doughnut') actionText = 'Прижать формочку';
                actionText = ELEVEN_SHAPE_ACTIONS[shapeState.form] ?? actionText;
                hintText = shapeHint(shapeState);
            } else if (plateState) {
                const transferring = sourceMoving && !platePlacement.clearing;
                const nextPortion = transferring ? platePlacement.index : nextServingPortion(plateState, plateControls.targetPortion);
                hintText = assemblyPlacementHint(plateState, nextPortion);
                if (plateState.phase === 'decorating') hintText = 'Коснись или перетащи · коснись ещё раз для отмены';
                if (plateState.toppings) {
                    hintText = plateSourceMoving() ? 'Перекладываем лапшу'
                        : noodleTrayHint(plateState, plateControls.carry, recipe.noodleHints);
                }
                if (plateState.artwork) {
                    hintText = plateState.tool === 'syrup' ? 'Рисуй сиропом по десерту' : 'Выбери украшение и коснись десерта';
                    if (plateState.full) hintText = 'Места мало • отмени последнее украшение';
                }
                if (plateState.phase === 'opening') {
                    hintText = PLATE_LAYOUTS[plateState.layout].finishHint ?? 'Коснись фондана, чтобы раскрыть серединку';
                }
                if (plateState.tool === 'icing' && !plateState.full) hintText = 'Веди пальцем по пряникам · глазурь из мешка';
                if (plateState.tool === 'foam' && !plateState.full) hintText = 'Веди пальцем по кофе, чтобы рисовать пеной';
                if (plateState.melted) hintText = 'Мороженое подтаяло • сложи остальные шарики';
                if (plateControls.selected && !transferring) hintText = `Коснись места для порции «${portionName(plateControls.selected)}»`;
            } else if (step.verb === 'cut') {
                actionText = step.id === 'risotto_cut' ? 'Нарезать лук кубиками' : ELEVEN_CUT_ACTIONS[step.id] ?? 'Резать';
                if (isThirteen(recipe)) actionText = step.label;
                if (!cutState.hits) hintText = 'Проведи ножом по пунктиру';
            }
        } else {
            if (!transition) {
                if (sess.active) hintText = `Продолжи готовку: ${ZONES[activeStep().zone]}`;
                else if (next.kind !== 'step') hintText = next.label;
            }
            actionText = zone === 'serve' ? 'Подать как есть' : `Дальше: ${ZONES[next.zone]}`;
            actionDisabled = (paused() && !canServePaused()) || Boolean(transition);
        }
        if (transition && hintText && hintText.replace(/\.$/, '') === actionText) hintText = '';
        const actionHadFocus = document.activeElement === act;
        updateElement(stationActions, { hidden: act.hidden && skimBtn.hidden && shakeBtn.hidden && rotateTray.hidden });
        updateElement(act, { textContent: actionText, disabled: actionDisabled });
        const waiting = !act.hidden && actionDisabled;
        const stockHint = 'Коснись продукта или перетащи его на стол.';
        const actionHint = paused() ? 'Кухня на паузе' : zone === 'stocks' ? stockHint
            : resultText || hintText || 'Подожди, пока закончится этот шаг.';
        const showActionHint = waiting && !cutSettled && (!hintText || paused() || Boolean(resultText));
        updateElement(stationHint, { hidden: !showActionHint, textContent: showActionHint ? actionHint : '' });
        if (waiting && actionHadFocus) {
            const target = guided() || next.zone === zone ? nowBtn : tabButtons[next.zone];
            target.focus({ preventScroll: true });
        }
        const popcornStep = (shownStep ?? step)?.params.layout === 'popcorn_serve';
        const popcornMoving = popcornStep && (plateControls.carry ||
            platePlacement?.step === (shownStep ?? step)?.id && time - platePlacement.at < plateEffectDuration(shownStep ?? step));
        const groupedPanHint = Boolean(panState && !panFeedback && hintText.includes(' · '));
        hint.classList.toggle('str-hint-turn-grouped', groupedPanHint);
        const displayedHint = groupedPanHint
            ? hintText.split(' · ').map(part => part.replaceAll(' ', '\u00a0')).join('\u00a0· ')
            : hintText;
        updateElement(hint, { textContent: displayedHint, hidden: !hintText || Boolean(popcornMoving) });
        if (shownStep?.verb === 'assemble' && !resultText && !pouring) {
            const labels = transition.state.result.labels.map(label => labelFor(label, shownStep));
            resultText = labels.join(' · ') || 'Порции разложены';
        }
        const cutProgress = cutState && !cutFeedback ? nowText : '';
        updateSceneDescription(shownStep ?? step, next, { hintText, resultText, cutProgress });
        refreshTray();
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

    function potSettling() {
        return potTravel && time - potTravel.at < POT_SETTLE_SEC;
    }

    function doAct(gestureToken) {
        if (screen !== 'kitchen' || (paused() && !canServePaused())) return;
        if (transition) {
            if (transition.toHeat) setZone('heat');
            else if (transition.step.id === 'sprat_toasts.top' && zone === 'table') {
                transition = null;
                refresh();
            }
            return;
        }
        if (zone === 'stocks') {
            if (sess.used.length === recipe.ingredients.length) {
                setZone(nextHint(sess, recipe).zone);
                return;
            }
            fridge.takeSelected();
            refresh();
            return;
        }
        const step = currentStep();
        if (!step) {
            if (zone === 'serve') requestServe(); else setZone(nextHint(sess, recipe).zone);
            return;
        }
        if (['turn', 'mix', 'shape', 'dose'].includes(step.verb)) return;
        if (step.verb === 'heat') {
            const kind = sess.active.state.phase === 'ready' ? 'lower' : 'lift';
            if (potGrip || ['oven', 'waffle_iron'].includes(step.params.vessel) && grip) return;
            const input = { [kind]: true };
            if (potSettling()) {
                if (kind !== 'lift') return;
                input.potPosition = settlePotPosition(potTravel.from, POT.burner, time - potTravel.at, reduce);
            }
            if (kind === 'lower' && step.params.vessel === 'pot' && step.id !== 'avocado_toast_poach' && !reduce) {
                potTravel = { from: potRest(), at: time };
            }
            commands.add(input, gestureToken);
            syncFrame();
        } else if (step.verb === 'cut') {
            if (!sess.active) sess = startStep(sess, step.id);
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
        if (sessionOrder || hasRequest(platedRecipe, source)) {
            metrics.append(el('div', null, `${fitLabel}: ${Math.round(R * 100)}%`));
        }
        metrics.append(el('div', null, `Техника: ${Math.round(T * 100)}%`));
        if (sessionOrder) {
            for (const check of composition) {
                metrics.append(el('div', null, orderCheckLabel(check, sessionOrder.variant.templateId)));
            }
        } else for (const item of composition.filter(check => !check.met)) {
            const product = portionName(item.ingredient);
            metrics.append(el('div', null, item.present ? `Не хватает: ${product}` : `Добавлено вопреки просьбе: ${product}`));
        }
        final.replaceChildren();
        const finalName = servedName(recipe, dish);
        const plate = finalePlate(finalName);
        const pc = plate.getContext('2d');
        if (pc && !reduce && platedRecipe.steps.some(step => step.params.layout === 'pirozhki')) {
            const startedAt = performance.now();
            const showBreak = now => {
                if (!plate.isConnected || screen !== 'final') return;
                const progress = Math.min(1, (now - startedAt) / (PASTRY_OPENING_SEC * 1000));
                drawFinale(pc, atlas, platedRecipe, dish, progress);
                if (progress < 1) requestAnimationFrame(showBreak);
            };
            drawFinale(pc, atlas, platedRecipe, dish, 0);
            requestAnimationFrame(showBreak);
        } else if (pc) drawFinale(pc, atlas, platedRecipe, dish);
        const card = el('div', 'str-card'), labels = el('div', 'str-labels');
        for (const l of allLabels) labels.append(el('span', 'str-chip', l));
        const starsLabel = `Звёзд: ${stars} из 5`;
        const starsEl = el('div', 'str-stars', starsText(stars));
        starsEl.setAttribute('aria-label', starsLabel);
        updateElement(announcement, { textContent: [finalName, dishTitle, starsLabel, ...allLabels].join('. ') });
        const favorite = albumResult && albumFavoriteButton(album, variant, albumResult.card);
        const heading = el('div', 'str-final-heading');
        heading.append(el('span', 'str-final-name', finalName));
        if (albumResult?.newTitle) {
            const badge = el('span', 'str-album-badge', 'Новый титул!');
            badge.setAttribute('role', 'status');
            heading.append(badge);
        }
        const save = button('str-btn str-save-png', 'Сохранить картинку',
            () => saveFinalePng(atlas, platedRecipe, dish, { stars, title: dishTitle, labels: allLabels }));
        const albumSelection = variant?.selection;
        const again = button('str-btn str-btn-alt str-final-choice', 'Ещё раз', () => begin(platedRecipe, { selection: albumSelection }));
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
        if (!sessionOrder) card.append(saveActions, again, button('str-btn str-btn-alt str-final-choice', 'Другое блюдо', choose));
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
        sheet.style.top = `${bar.offsetTop + bar.offsetHeight}px`;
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

    function drawBackdrop(frame, cutView = false) {
        if (!backdropContext) {
            drawStationBackdrop(ctx, atlas, frame, cutView);
            return;
        }
        const revision = atlas.revision;
        const key = cutView ? frame + '/cut' : frame;
        if (key === backdropFrame && revision === backdropRevision) return;
        backdropFrame = key;
        backdropRevision = revision;
        resetScene(backdropContext, 0, backdropMargin);
        backdropContext.clearRect(0, -backdropMargin, W, H + 2 * backdropMargin);
        drawStationBackdrop(backdropContext, atlas, frame, cutView);
        if (!backdropMargin) return;
        const top = backdropMargin * SCENE_SCALE;
        const bottom = top + H * SCENE_SCALE;
        // Продлеваем край декора, чтобы в запасе высоты не отражались дверца и стол.
        backdropContext.drawImage(backdrop, 0, top, backdrop.width, 1, 0, -backdropMargin, W, backdropMargin);
        backdropContext.drawImage(backdrop, 0, bottom - 1, backdrop.width, 1, 0, H, W, backdropMargin);
    }

    function drawKitchen() {
        resetScene(ctx);
        ctx.clearRect(0, 0, W, H);
        if (zone === 'stocks') {
            lastCutFrame = undefined;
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
            lastCutFrame = undefined;
            drawBackdrop('bg.kitchen');
            const lastCut = sess.last?.stepId === 'cut_potato' ? sess.last.state : null;
            fryer.draw(ctx, fryerState, layout.viewTop, false, finishedPotatoSticks(lastCut));
            return;
        }
        const inputs = active?.inputs ?? (step?.inputs ?? []).map(id => sess.tray.find(portion => portion.id === id)).filter(Boolean);
        const presentStep = shown?.step ?? step;
        drawBackdrop(stationBackdrop(zone, presentStep, shown?.state ?? active?.state, recipe, potGrip, layout.viewTop),
            presentStep?.verb === 'cut');
        const plateEffect = platePlacement && platePlacement.step === (shown?.step ?? step)?.id
            && (shown || time - platePlacement.at < plateEffectDuration(step)) ? platePlacement : null;
        lastCutFrame = drawStation(ctx, atlas, { zone, step, inputs, state: active?.state, knife, panSlide: panOffset, panMotion,
            whisk: bowlControls.tip, bowlMotion: active || shown || lemonadeStep(step) ? bowlControls.motion : undefined, plateControls,
            recipe, time, viewTop: layout.viewTop, transition: shown, potGrip, potTravel, ovenGrip: grip,
            shashlikCut: sess.last?.stepId === 'cut_shashlik' ? sess.last.state : null,
            twelveGrip: grip?.twelveTool ? grip : grip?.twelveSweep ? { ...grip, twelveTool: grip.twelveSweep } : null,
            twelveRelease: active && twelveRelease && twelveRelease.at === active.state.toolAt
                && twelveRelease.step === step.id ? twelveRelease : null,
            plateEffect, reduce, background: false });
    }

    function plateEffectDuration(step) {
        if (platePlacement?.clearing) return DECORATION_CLEAR_SEC;
        if (platePlacement?.condiment) return CONDIMENT_TRANSFER_SEC;
        if (platePlacement?.filling) return FILLING_POUR_SEC;
        if (platePlacement?.garnish) return TOPPING_SETTLE_SEC;
        if (step?.params.layout === 'mulled_spice') return MULLED_ADDITION_SEC;
        const addition = servingAdditionDuration(step?.params.layout, platePlacement?.index) ||
            ladleTransferDuration(step?.params.layout, platePlacement?.index);
        if (addition) return addition;
        if (step?.params.layout === 'sprat_spread') return MAYONNAISE_SPREAD_SEC;
        const vesselDuration = vesselTransferDuration(step?.params.layout);
        if (vesselDuration) return platePlacement?.start ? 0 : vesselDuration;
        if (step?.params.layout === 'noodles_serve' && platePlacement?.index === 0) return NOODLE_BOWL_MOVE_SEC;
        return thirteenTransferSeconds(step?.params.layout) ?? (stationTransferDuration(step?.params.layout) || TOOL_MOTION_SEC);
    }

    function finishingPlacementSeconds(step) {
        if (platePlacement?.step !== step.id || !(platePlacement.index > 0) || platePlacement.clearing) return 0;
        const { layout } = step.params;
        const { index, condiment, filling } = platePlacement;
        const addition = servingAdditionDuration(layout, index) || ladleTransferDuration(layout, index);
        return condiment || filling || addition ? plateEffectDuration(step) : 0;
    }

    function plateSourceMoving() {
        const step = activeStep();
        if (!step || platePlacement?.step !== step.id) return false;
        const noodleBowl = step.id === 'thirteen_noodles_serve' && platePlacement.index === 0;
        const mulledAddition = step.params.layout === 'mulled_spice';
        const seasoningNoodles = step.params.layout === 'noodles_season';
        const servingAddition = servingAdditionDuration(step.params.layout, platePlacement.index) ||
            ladleTransferDuration(step.params.layout, platePlacement.index);
        return (platePlacement.clearing || platePlacement.filling || platePlacement.condiment || noodleBowl || seasoningNoodles || mulledAddition || servingAddition) &&
            time - platePlacement.at < plateEffectDuration(step);
    }

    function animate() {
        if (closed || root.hidden || document.hidden || paused()) return false;
        if (screen !== 'kitchen') return false;
        if (potSettling()) return true;
        if (commands.pending() || plateQueue.length && !grip || grip?.chase != null) return true;
        const step = activeStep();
        const state = sess.active?.state;
        if (!transition && !step && lemonadeStep(currentStep())) return bowlControls.animating;
        if (step?.verb === 'assemble') return Boolean(state.scoops?.length && !state.melted) ||
            platePlacement?.step === step.id && time - platePlacement.at < plateEffectDuration(step);
        if (step?.verb === 'cut') return knife.grabbed || state.t - (state.lastImpact?.at ?? -Infinity) < CUT_MOTION_SEC ||
            !reduce && state.t - (knife.handoff?.lastImpact.at ?? -Infinity) < CUT_HANDOFF_SEC;
        if (step?.verb === 'mix') {
            return state.fire || bowlControls.animating || Boolean(state.splash) ||
                !reduce && (state.caesarAge < CAESAR_LOAD_SEC || state.product === 'moon_porridge' && state.uniformity > 0);
        }
        if (step?.verb === 'shape') return Boolean(grip) || shapeButton !== null ||
            !reduce && state.pressAge < SHAPE_MOVE_SEC;
        if (step?.verb === 'dose') return Boolean(grip) || doseControls.held || state.phase !== 'dry' || state.scoop > 0;
        const vessel = step?.params.vessel;
        if (step?.verb === 'turn' || ['oven', 'pot', 'waffle_iron'].includes(vessel)) return state.phase === 'frying';
        const movingResult = transition && (!transition.toHeat || transition.age < CUT_ART_TIMING.resultMotionSec);
        return sess.active || movingResult || zone === 'stocks' && fridge.animating;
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
        if (step.verb === 'assemble') return before.melted !== after.melted || before.toppings !== after.toppings;
        if (step.verb === 'dose') return before.used !== after.used || (before.amount === 0) !== (after.amount === 0) ||
            doseHint(before) !== doseHint(after);
        if (step.verb === 'heat') {
            if (step.params.vessel === 'fryer') return Boolean(before.clump) !== Boolean(after.clump) ||
                canFlipDoughnuts(before) !== canFlipDoughnuts(after);
            if (step.params.vessel === 'waffle_iron') return waffleHint(before) !== waffleHint(after);
            if (step.params.vessel === 'oven') {
                const product = step.params.product;
                return ovenHint(before, product) !== ovenHint(after, product);
            }
            return twelveTool(before) !== twelveTool(after) ||
                canSkimPot(before) !== canSkimPot(after) || potHint(before, step) !== potHint(after, step);
        }
        if (step.verb === 'mix') return before.fire !== after.fire ||
            before.caesarAge < CAESAR_LOAD_SEC && after.caesarAge >= CAESAR_LOAD_SEC;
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
                const { cutRelease, ...stepInput } = command;
                sess = stepActive(sess, stepDt / inputs.length, stepInput);
                const after = sess.active?.state ?? sess.last.state;
                if (step.verb === 'cut') {
                    knife.swing = cutRelease ?? { from: lastCutFrame };
                    knife.handoff = !reduce && after.productIndex !== previous.productIndex
                        ? cutProductHandoff(previous, after) : null;
                }
                playStepSound(step, previous, after);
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
        if (state.twelveProduct && before.toolAt !== state.toolAt) {
            twelveRelease = input.twelveRelease && { ...input.twelveRelease, step: step.id, at: state.toolAt };
        }
        if (!reduce && input.garnish && state.toppings && before.toppings !== state.toppings) {
            platePlacement = { step: step.id, garnish: input.garnish, point: input.point, at: time };
        }
        let filling = false;
        let servingAddition = 0;
        if (!reduce && before.placements !== state.placements && (input.place || input.auto)) {
            const index = before.placements.findIndex((placement, slot) => placement !== state.placements[slot]);
            const layout = before.layout;
            filling = isFillingBowl(layout, index, before.portions[index]);
            const condiment = isServingCondiment(layout, index, before.portions[index]);
            const ovenTransfer = isOvenTransfer(layout);
            const additionDuration = input.place || ovenTransfer || ['dragon_punch', 'tom_yum_load'].includes(layout)
                ? servingAdditionDuration(layout, index) : 0;
            servingAddition = ladleTransferDuration(layout, index) ||
                (condiment ? CONDIMENT_TRANSFER_SEC : additionDuration);
            const cakePour = layout === 'cake_tin' && index === 1;
            const animateAuto = thirteenTransferSeconds(layout) || ovenTransfer ||
                ['mussels_cheese', 'risotto_finish', 'sprat_spread', 'noodles_serve'].includes(layout);
            const clearing = state.phase === 'decorating' && clearsSourceForDecoration(layout);
            if (clearing || cakePour || filling || servingAddition || layout === 'mulled_spice' || (input.place || animateAuto) && (layout === 'khachapuri_fill' || thirteenTransferSeconds(layout) ||
                Object.hasOwn(TWELVE_PLATES, layout) || layout === 'sprat_spread' || vesselTransferDuration(layout))) {
                const point = input.place || PLATE_LAYOUTS[layout].zones[index];
                platePlacement = { step: step.id, point, start: input.placementStart, index, at: time, filling, condiment, clearing };
            }
        }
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
        const flowingFondant = step.params.layout === 'fondant' && stepInputs[0]?.outcome === 'golden';
        const plateLayout = PLATE_LAYOUTS[step.params.layout];
        const newYearServing = Boolean(plateLayout?.finishAction && !plateLayout.serveInVessel);
        const layout = step.params.layout;
        const animatedAuto = ['mussels_tray', 'mussels_cheese', 'risotto_finish'].includes(layout);
        const animatePlacement = animatedAuto ? !reduce && (input.place || input.auto) : input.place;
        const vesselPlacement = input.place || input.auto && isOvenTransfer(layout);
        const vesselDuration = !reduce && vesselPlacement && !input.placementStart && vesselTransferDuration(layout);
        const platingDuration = servingAddition || vesselDuration || animatePlacement && (layout === 'noodles_serve'
            ? NOODLE_SPRINKLE_SEC : stationTransferDuration(layout));
        const thirteenDuration = !reduce && !state.toppings && thirteenTransferSeconds(layout);
        const pizzaSlice = layout === 'pizza';
        const pastaCheese = layout === 'pasta' && state.placements[1];
        const animatedServing = pizzaSlice || pastaCheese || thirteenDuration || layout === 'khachapuri' ||
            flowingFondant || newYearServing || platingDuration;
        const releasedKnife = knife;
        releaseGrip();
        // Последний рез завершает шаг, но нож ещё доигрывает движение.
        if (step.verb === 'cut') knife = { ...releasedKnife, grabbed: false, points: [] };
        let duration = ['oven', 'waffle_iron'].includes(step.params.vessel) ? BALANCE.oven.resultSec : RESULT_SEC[step.verb] ?? U.portionResultSec;
        if (step.id === 'latte.brew' && !reduce) duration = ESPRESSO_POUR_SEC;
        if (step.id === 'avocado_toast_poach' && !reduce) duration = POACH_TRAY_RESULT_SEC;
        if (step.id === 'sprat_toasts.top') duration = SPRAT_TOP_RESULT_SEC;
        if (layout === 'mulled_spice' && !reduce) duration += MULLED_ADDITION_SEC;
        if (layout === 'khachapuri_fill' && !reduce) duration = BOAT_FILL_SEC;
        if (filling) duration += FILLING_POUR_SEC;
        if (newYearServing) duration = NEW_YEAR_SERVING_SEC;
        if (pizzaSlice) duration = PIZZA_SLICE_SEC;
        if (pastaCheese) duration = PASTA_CHEESE_MELT_SEC;
        if (platingDuration) duration = (pastaCheese || pizzaSlice) && vesselDuration ? duration + vesselDuration : platingDuration;
        if (layout === 'pirozhki' && servingAddition && vesselDuration) duration += vesselDuration;
        if (thirteenDuration) duration = thirteenDuration;
        const parkAppleKnife = recipe.id === 'charlotte' && step.id === 'cut_apple' && !reduce;
        let animationDuration = parkAppleKnife ? CUT_FOLLOW_THROUGH_SEC : 0;
        if (layout === 'khachapuri_fill' && !reduce) animationDuration = BOAT_POUR_SEC;
        const tablePour = !reduce && tablePourSeconds(layout);
        if (tablePour) {
            animationDuration = tablePour;
            duration = animationDuration + U.portionResultSec;
        }
        if (isServingStep(step)) {
            animationDuration = animatedServing && !reduce ? duration : 0;
            duration = animationDuration + SERVING_RESULT_SEC;
        }
        const toHeat = step.verb === 'cut' && nextHint(sess, recipe).zone === 'heat';
        transition = { step, state, age: 0, duration, animationDuration, toHeat, slide: input.panPosition, potPosition: input.potPosition,
            portion: sess.tray.find(portion => portion.id === step.output), inputs: stepInputs };
        return true;
    }

    const plateBusy = () => Boolean(plateSourceMoving() || plateQueue.length || commands.pending() || grip?.released);

    function queuePlate(gesture) {
        if (plateQueue.length < PLATE_QUEUE_LIMIT) plateQueue.push(gesture);
        syncFrame();
    }

    function holdPlatePointer(e) {
        if (currentStep()?.verb !== 'assemble' || !plateBusy()) return false;
        // Ждёт только один палец: второй, пока первый прижат, не считается.
        if (grip && !grip.released || plateQueue.some(item => !item.released)) return true;
        const start = point(e);
        queuePlate({ id: e.pointerId, start, path: [start], moved: 0, released: false });
        try { canvas.setPointerCapture(e.pointerId); } catch { /* Pointer capture необязателен при тапе. */ }
        return true;
    }

    const heldPlatePointer = id => plateQueue.find(item => !item.released && item.id === id);

    function trackPlatePointer(item, position) {
        item.path.push(position);
        item.moved = Math.max(item.moved, Math.hypot(position.x - item.start.x, position.y - item.start.y) * layout.scale);
    }

    function takePlateGesture({ input, id, start, path, moved, released }) {
        if (activeStep()?.verb !== 'assemble') return;
        const { state, inputs } = sess.active;
        if (input) {
            if (state.phase === 'plating') commands.add(input);
            return;
        }
        const serving = isServingStep(activeStep());
        const sprites = serving ? assemblyServingSprites(atlas, state, inputs, recipe) : [];
        if (!plateControls.down(start, state, layout.scale, serving, sprites)) {
            releasePointer(id);
            return;
        }
        grip = { id: released ? null : id, token: Symbol(), start, last: path.at(-1), moved, released };
        const tap = moved < U.tapPx;
        if (state.artwork) {
            for (const position of path.slice(1)) plateControls.move(position, tap);
        } else if (!tap) {
            grip.chase = time;
            return;
        }
        if (released) finishGrip(grip.last);
    }

    function chasePlate() {
        const progress = reduce ? 1 : Math.min(1, (time - grip.chase) / PLATE_CHASE_SEC);
        const eased = progress * progress * (3 - 2 * progress);
        const { start, last: end } = grip;
        plateControls.move({ x: start.x + (end.x - start.x) * eased, y: start.y + (end.y - start.y) * eased }, false);
        if (progress < 1) return;
        grip.chase = null;
        if (grip.released) finishGrip(end);
    }

    function servePlateQueue() {
        if (grip?.chase != null) {
            chasePlate();
            return false;
        }
        let taken = false;
        while (plateQueue.length && !grip && !commands.pending() && !plateSourceMoving()) {
            takePlateGesture(plateQueue.shift());
            taken = true;
        }
        return taken;
    }

    function advanceKitchen(dt) {
        const bowlWasMoving = plateSourceMoving();
        // Ждущий жест ускоряет остаток пересыпания без скачка.
        if (bowlWasMoving && plateQueue.length) platePlacement.at -= dt * (PLATE_RUSH - 1);
        time += dt;
        fridge.update(dt);
        let changed = sess.active && advanceStep(dt);
        if (transition) {
            const previousAge = transition.age;
            transition.age += dt;
            const hintChangeAt = transition.step.params.layout === 'cheesecake_press'
                ? transition.duration * CRUMB_SPOON_START : assemblyHintTime(transition);
            if (previousAge < hintChangeAt && transition.age >= hintChangeAt) changed = true;
            const placementDuration = finishingPlacementSeconds(transition.step);
            if (placementDuration && time - dt - platePlacement.at < placementDuration &&
                time - platePlacement.at >= placementDuration) changed = true;
            if (transition.step.params.vessel === 'fryer') {
                fryerGrip = settle(fryerGrip, dt);
                fryer.update(dt, transition.state, fryerGrip);
            }
            if (transition.step.verb === 'mix') bowlControls.advance(transition.state, dt);
            if (!transition.toHeat && transition.age >= transition.duration) {
                if (isServingStep(transition.step)) {
                    finish();
                    return;
                }
                const next = nextHint(sess, recipe);
                const queued = stepsForZone(sess, recipe, zone)[0];
                const leavingResult = transition.step.zone === zone && next.zone !== zone;
                const toastTacoShells = transition.step.id === 'shape_tacos_shells' && next.zone === 'heat';
                if (!leavingResult && transition.step.verb === 'cut' && queued?.verb === 'cut') {
                    knife = { ...createKnifeGesture(), startsOnCounter: true };
                }
                transition = null;
                if (leavingResult && (queued || toastTacoShells)) {
                    setZone(next.zone);
                    return;
                }
                changed = true;
            }
        } else if (activeStep()?.verb === 'mix') bowlControls.advance(sess.active.state, dt);
        else if (!sess.active && lemonadeStep(currentStep())) bowlControls.advance(undefined, dt);
        if (screen !== 'kitchen') return;
        const taken = servePlateQueue();
        if (changed || taken || bowlWasMoving && !plateSourceMoving()) refreshControls();
        drawKitchen();
    }

    function tick(ts) {
        raf = 0;
        try {
            if (animate()) {
                const dt = last === null ? 0 : Math.max(0, Math.min((ts - last) / 1000, U.dtMax));
                last = ts;
                advanceKitchen(dt);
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
        const step = currentStep();
        let rise = 0;
        if (step?.verb === 'cut') rise = CUT_VIEW_RISE_PX;
        if (step?.params?.vessel === 'pot' || step?.params?.product === 'thirteen_vortex') {
            rise = POT_STOVE_RISE_PX;
        }
        if (step?.verb === 'turn' && step.params.product === 'egg') rise = OMELETTE_STOVE_RISE_PX;
        return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height + rise };
    };
    const eventTime = event => event.timeStamp / 1000;
    tray.addEventListener('pointerdown', event => {
        if (event.button !== 0 || paused() || transition || grip || sess.active) return;
        const portion = event.target.closest('.str-portion')?.dataset.strPortion;
        if (!portion) return;
        const step = recipe.steps.find(candidate => !sess.done[candidate.id] && candidate.inputs.includes(portion));
        if (step?.verb !== 'assemble' || stepsForZone(sess, recipe, step.zone)[0] !== step) return;
        trayPointer = { id: event.pointerId, x: event.clientX, y: event.clientY, portion, step };
    });
    tray.addEventListener('pointermove', event => {
        if (trayPointer?.id !== event.pointerId) return;
        const { id, x, y, portion, step } = trayPointer;
        const horizontal = Math.abs(event.clientX - x);
        const upward = y - event.clientY;
        if (Math.max(horizontal, Math.abs(upward)) < U.tapPx) return;
        trayPointer = null;
        if (upward <= horizontal || paused() || transition || grip || sess.active) return;
        setZone(step.zone);
        const state = sess.active?.state;
        if (sess.active?.stepId !== step.id) return;
        const index = state.portions.findIndex((item, slot) => item === portion && acceptsPortion(state, slot));
        if (index < 0) return;
        const home = PLATE_LAYOUTS[state.layout].homes[index];
        const position = point(event);
        plateControls.grab(portion, home);
        plateControls.move(position, false);
        grip = { id, token: Symbol(), start: home, last: position, moved: U.tapPx };
        try { canvas.setPointerCapture(id); } catch { releaseCanvas(); }
        refresh();
    });
    function clearTrayPointer(event) {
        if (trayPointer?.id === event.pointerId) trayPointer = null;
    }
    tray.addEventListener('pointerup', clearTrayPointer);
    tray.addEventListener('pointercancel', clearTrayPointer);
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
        if (screen !== 'kitchen' || paused() || transition || e.button !== 0) return;
        if (potSettling() || holdPlatePointer(e) || grip) return;
        const p = point(e), step = currentStep();
        const tool = twelveTool(sess.active?.state);
        const useTwelveTool = tool && twelveToolAt(p, tool);
        if (useTwelveTool) {
            grip = { id: e.pointerId, token: Symbol(), start: p, last: p, moved: 0, twelveTool: tool };
            try { canvas.setPointerCapture(e.pointerId); } catch { /* Захват указателя необязателен. */ }
            refresh();
            return;
        }
        if (zone === 'stocks') fridge.down(p, sess, layout.scale, layout.viewTop);
        else if (step?.verb === 'cut') {
            if (!sess.active) sess = startStep(sess, step.id);
            const state = sess.active.state;
            const geometry = cutProductScale(state, sess.recipe);
            const offset = knifeHandleOffset(state, p, layout.scale, knife.startsOnCounter, geometry);
            const direct = cutKnifeExiting(state, 0) || state.t - (knife.handoff?.lastImpact.at ?? -Infinity) < CUT_HANDOFF_SEC;
            knife = { ...knifeDown(knife, knifeContact(p, offset)), offset, grabbedAt: time, direct };
        } else if (step?.verb === 'turn') {
            if (panControls.held || sess.active.state.flight || !hitsPan(p, sess.active.state.product)) return;
            pan = panDown(p, eventTime(e));
        } else if (step?.verb === 'mix') {
            if (!bowlControls.down(p, eventTime(e), step.params.product)) return;
            if (!sess.active) {
                sess = startStep(sess, step.id);
                bowlControls.begin(sess.active.state);
            }
        } else if (step?.verb === 'dose') {
            const doseState = sess.active.state;
            if (doseControls.held || doseState.phase !== 'dry' || !hitsDoseSource(p, doseState)) return;
        } else if (step?.verb === 'shape') {
            const dx = (p.x - SHAPE_BOARD.x) / SHAPE_BOARD.radiusX;
            const dy = (p.y - SHAPE_BOARD.y) / SHAPE_BOARD.radiusY;
            if (shapeButton !== null || commands.pending()) return;
            const state = sess.active.state;
            if (state.form === 'sushi_roll') {
                if (!hitsRollMat(p)) return;
            } else if (dx * dx + dy * dy > 1 && !hitsMimosaGrater(p, state)) return;
        } else if (step?.params.vessel === 'waffle_iron') {
            if (!hitsIron(p, sess.active.state.phase)) return;
        } else if (step?.params.vessel === 'oven') {
            if (step.id === 'avocado_toast_bread' ? !hitsToaster(p) : !hitsOvenTray(p, sess.active.state.phase)) return;
        } else if (step?.verb === 'assemble') {
            const serving = isServingStep(step);
            const { state, inputs } = sess.active;
            const sprites = serving ? assemblyServingSprites(atlas, state, inputs, recipe) : [];
            if (!plateControls.down(p, state, layout.scale, serving, sprites)) return;
        } else if (step?.params.vessel === 'pot' && sess.active) {
            const state = sess.active.state;
            potGrip = grabPot(p, state, step);
            if (!potGrip) return;
        } else if (step?.params.vessel !== 'fryer' || !sess.active) return;
        else fryerGrip = gripDown(fryerGrip);
        grip = { id: e.pointerId, token: Symbol(), start: p, last: p, moved: 0,
            twelveSweep: potGrip?.mode === 'stir' ? tool : null };
        try { canvas.setPointerCapture(e.pointerId); } catch { /* Pointer capture необязателен при тапе. */ }
        refresh();
    });
    canvas.addEventListener('pointermove', e => {
        if (paused()) return;
        const waiting = heldPlatePointer(e.pointerId);
        if (waiting) {
            trackPlatePointer(waiting, point(e));
            return;
        }
        if (!grip || grip.id !== e.pointerId) return;
        const position = point(e);
        const distance = Math.hypot(position.x - grip.start.x, position.y - grip.start.y) * layout.scale;
        const increasedTravel = Math.max(0, distance - grip.moved) / layout.scale;
        grip.moved = Math.max(grip.moved, distance);
        if (grip.chase != null) {
            grip.last = position;
            return;
        }
        if (grip.twelveTool) {
            grip.last = position;
            if (!raf) drawKitchen();
            return;
        }
        if (zone === 'stocks') fridge.move(position);
        else if (activeStep()?.verb === 'cut') knife = knifeMove(knife, knifeContact(position, knife.offset));
        else if (activeStep()?.verb === 'mix') bowlControls.move(position, eventTime(e), grip.token);
        else if (activeStep()?.verb === 'dose') pouringTilt = doseTilt(grip.start, position);
        else if (activeStep()?.verb === 'shape') shapeTravel += increasedTravel;
        else if (['oven', 'waffle_iron'].includes(activeStep()?.params.vessel)) {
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
        const waiting = heldPlatePointer(e.pointerId);
        if (waiting) {
            trackPlatePointer(waiting, point(e));
            waiting.released = true;
            waiting.id = null;
            syncFrame();
            return;
        }
        if (!grip || grip.id !== e.pointerId) return;
        const end = point(e);
        if (grip.chase != null && Math.max(grip.moved, Math.hypot(end.x - grip.start.x, end.y - grip.start.y) * layout.scale) >= U.tapPx) {
            Object.assign(grip, { last: end, released: true, id: null });
            syncFrame();
            return;
        }
        finishGrip(end, eventTime(e));
    }
    function finishGrip(end, upTime) {
        const travel = Math.hypot(end.x - grip.start.x, end.y - grip.start.y) * layout.scale;
        const tap = Math.max(grip.moved, travel) < U.tapPx;
        const { token: gestureToken, start, moved, twelveTool: tool } = grip;
        grip = null;
        if (tool) {
            if (tool === twelveTool(sess.active?.state) && (tap || twelveToolDrop(end, tool, sess.active?.state))) {
                const twelveRelease = tap ? null : { start, last: end };
                commands.add({ twelveTool: true, twelveRelease }, gestureToken);
            }
        } else if (zone === 'stocks') fridge.up(end);
        else if (sess.active && activeStep().verb === 'cut') {
            const [next, input] = knifeUp(knife, knifeContact(end, knife.offset), U.tapPx / layout.scale);
            const cutRelease = { x: next.x, y: next.y, grabbedAt: next.grabbedAt,
                releasedFrom: input.stroke?.[0], releasedAt: time, from: lastCutFrame };
            knife = next;
            const geometry = cutProductScale(sess.active.state, sess.recipe);
            if (geometry && input.tap) input.tap = unscaleCutPoint(input.tap, geometry);
            if (geometry && input.stroke) input.stroke = input.stroke.map(point => unscaleCutPoint(point, geometry));
            commands.add({ ...input, guides: visibleCutSpans(sess.active.state, geometry), cutRelease }, gestureToken);
        } else if (activeStep()?.verb === 'mix') {
            bowlControls.up(end, upTime, gestureToken);
        } else if (activeStep()?.verb === 'dose') {
            pouringTilt = 0;
        } else if (activeStep()?.verb === 'shape') {
            shapeTravel += Math.max(0, travel - moved) / layout.scale;
            commands.add({ release: true }, gestureToken);
        } else if (activeStep()?.params.vessel === 'waffle_iron') {
            const closing = sess.active.state.phase === 'ready';
            const dy = closing ? end.y - start.y : start.y - end.y;
            if (tap || dy >= BALANCE.oven.trayTravelPx) commands.add(closing ? { lower: true } : { lift: true }, gestureToken);
        } else if (activeStep()?.params.vessel === 'oven') {
            const intent = activeStep().id === 'avocado_toast_bread' ? toasterIntent : ovenIntent;
            const input = intent(start, end, sess.active.state.phase);
            if (input) commands.add(input, gestureToken);
        } else if (activeStep()?.verb === 'assemble') {
            const state = sess.active.state;
            const grabbed = plateControls.grabbed;
            const index = state.portions.findIndex((portion, slot) => portion === grabbed && acceptsPortion(state, slot));
            const animated = state.layout === 'khachapuri_fill' || state.layout === 'mulled_spice' ||
                servingAdditionDuration(state.layout, index) || ladleTransferDuration(state.layout, index) ||
                Object.hasOwn(TWELVE_PLATES, state.layout) || thirteenTransferSeconds(state.layout) ||
                vesselTransferDuration(state.layout) || isFillingBowl(state.layout, index, grabbed) ||
                isServingCondiment(state.layout, index, grabbed);
            plateControls.up(end, tap, gestureToken, state, animated && !tap ? start : null);
        } else if (pan) {
            if (sess.active.state.phase === 'ready') {
                if (tap && hitsPan(end)) commands.add({ crack: true }, gestureToken);
            } else {
                const intent = panUp(pan, end, upTime, lastPanSide(sess.active.state));
                if (intent.flick) commands.add({ flick: intent.flick }, gestureToken);
                if (intent.remove) {
                    const panPosition = panSlide(panMove(pan, end, upTime));
                    commands.add({ remove: true, panPosition }, gestureToken);
                }
            }
            pan = panOffset = null;
        } else if (potGrip) {
            const input = potUp(potGrip, end);
            const [releasedPot] = potMove(potGrip, end);
            if (input.lift) input.potPosition = releasedPot.position;
            else if (!reduce && releasedPot.mode === 'drag') {
                potTravel = { from: releasedPot.position, at: time };
            }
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
        const waiting = heldPlatePointer(event.pointerId);
        if (waiting) plateQueue.splice(plateQueue.indexOf(waiting), 1);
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
            if (e.target?.type === 'search' && e.target.value) {
                e.stopPropagation();
                return;
            }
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
        soundBtn.setAttribute('aria-pressed', String(enabled));
    }
    refreshSoundButton();
    const unsubscribeSound = onSoundChange(refreshSoundButton);
    function close() {
        if (closed) return;
        leaveMenu();
        closeConfirmation();
        stopSounds();
        unsubscribeSound();
        leaveAlbum();
        if (restaurant) saveBatch();
        unsubscribeRestaurant?.();
        clearResultEditor();
        cancelFinalComment();
        clearTimeout(artTimer);
        closed = true; releaseGrip(); cancelAnimationFrame(raf); ro?.disconnect();
        document.removeEventListener('visibilitychange', onVis); document.removeEventListener('keydown', onKey, true);
        window.removeEventListener('resize', fit); root.remove(); current = null;
        if (previousFocus?.isConnected && previousFocus.id !== 'send_textarea') previousFocus.focus();
    }
    document.body.append(root);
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
    current = { close };
    return close;
}
