import { stepPot } from './pot.js?v=0.13.2';
import { noodleActionTag, risottoToastStuck, twelveStage } from '../data/party-twelve-art.js?v=0.13.2';

export const BROTH_PORTIONS = 3;
export const BROTH_ABSORB_SEC = 1;
export const TOOL_MOTION_SEC = 0.32;
export const RISOTTO_STOCK_SEC = .62;
const RISOTTO_STOCK_LANDING_LEAD = .26;
const RISOTTO_STOCK_HINTS = ['Наливаем масло', 'Добавляем лук', 'Всыпаем рис'];
export const RISOTTO_LOADING_SEC = RISOTTO_STOCK_SEC * RISOTTO_STOCK_HINTS.length;

export function risottoStocked(time) {
    return Math.min(RISOTTO_STOCK_HINTS.length, Math.floor(time / RISOTTO_STOCK_SEC + RISOTTO_STOCK_LANDING_LEAD));
}
const MAX_WAIT_WITHOUT_STIR_SEC = 4;
export const POPCORN_SHAKES = 3;
const RAPID_POP_SEC = 0.29;
const SLOW_POP_SEC = 1.2;
const FAILED_QUALITY = 0.45;

export const TWELVE_HEAT_ACTIONS = {
    noodles_boil: ['Поставить воду с лапшой', 'Снять лапшу'],
    noodles_sauce: ['Поставить сковороду под соус', 'Снять соус'],
    noodles_toss: ['Поставить сковороду с соусом', 'Снять лапшу'],
    risotto_toast: ['Начать обжаривание', 'Снять рис'],
    risotto_broth: ['Начать варку ризотто', 'Снять ризотто'],
    popcorn_pop: ['Нагреть под крышкой', 'Снять и открыть'],
    baked_mussels: ['Задвинуть противень с мидиями', 'Вынуть мидии из духовки'],
};

const ACTION_LABELS = {
    cream: 'Влить сливки',
    chili: 'Влить острый соус',
    blend: 'Размешать соус',
    load: 'Переложить лапшу',
    cheese: 'Добавить сыр',
    toss: 'Перемешать лапшу',
    pour: 'Влить бульон',
    stir: 'Размешать рис',
    absorb: 'Помешать рис',
    shake: 'Встряхнуть кастрюлю',
    toast: 'Помешать рис',
};

const TOOL_HINTS = {
    cream: 'Влей сливки',
    chili: 'Влей острый соус',
    blend: 'Размешай соус',
    load: 'Переложи лапшу',
    cheese: 'Добавь сыр',
    toss: 'Перемешай лапшу',
    pour: 'Влей бульон',
    stir: 'Размешай рис',
    absorb: 'Помешай рис',
    toast: 'Помешай рис',
    shake: 'Встряхни кастрюлю',
};

export function twelveTool(state) {
    if (state?.phase !== 'frying') return null;
    const { twelveProduct, actions } = state;
    if (twelveProduct === 'noodles_sauce') return ['cream', 'chili', 'blend'][actions] ?? 'blend';
    if (twelveProduct === 'noodles_toss') return ['load', 'cheese', 'toss'][actions] ?? 'toss';
    if (twelveProduct === 'risotto_toast') return state.t >= RISOTTO_LOADING_SEC ? 'toast' : null;
    if (twelveProduct === 'popcorn_pop') return 'shake';
    if (twelveProduct !== 'risotto_broth') return null;
    if (state.needsStir) return 'stir';
    const absorbing = state.pouredAt !== null && state.t - state.pouredAt < BROTH_ABSORB_SEC;
    return state.brothPortions < BROTH_PORTIONS && !absorbing ? 'pour' : 'absorb';
}

export const twelveToolLabel = state => ACTION_LABELS[twelveTool(state)];

export const usesWideStirPan = product => ['risotto_toast', 'risotto_broth', 'noodles_sauce', 'noodles_toss'].includes(product);

const REQUIRED_ACTIONS = { noodles_sauce: 3, noodles_toss: 3, popcorn_pop: POPCORN_SHAKES };
const riceAbsorbing = state => state.pouredAt !== null && state.t - state.pouredAt < BROTH_ABSORB_SEC;

// Пора снимать: от этого зависят и подсказка, и то, какая кнопка главная.
export function twelveLiftNow(state) {
    if (!state?.twelveProduct || state.phase !== 'frying') return false;
    if (['overdone', 'burnt'].includes(state.zone)) return true;
    if (state.zone !== 'golden') return false;
    const { twelveProduct } = state;
    if (twelveProduct === 'risotto_broth') {
        return state.brothPortions >= BROTH_PORTIONS && !state.needsStir && !riceAbsorbing(state);
    }
    if (twelveProduct === 'risotto_toast' && !twelveTool(state)) return false;
    return state.actions >= (REQUIRED_ACTIONS[twelveProduct] ?? 0);
}

export function twelveHeatHint(state) {
    if (!state?.twelveProduct) return null;
    if (state.phase === 'ready') return `Перетащи ${usesWideStirPan(state.twelveProduct) ? 'сковороду' : 'кастрюлю'} на конфорку`;
    const { twelveProduct, zone } = state;
    const lift = twelveLiftNow(state);
    const spoiled = ['overdone', 'burnt'].includes(zone);
    if (twelveProduct === 'popcorn_pop') {
        if (lift) return spoiled ? 'Пахнет гарью · сними кастрюлю' : 'Хлопки редеют · сними кастрюлю';
        return zone === 'golden' ? TOOL_HINTS.shake : 'Встряхивай кастрюлю, пока слышны частые хлопки';
    }
    if (lift) return spoiled ? 'Передержано · сними с огня' : 'Сними с огня';
    const tool = twelveTool(state);
    if (twelveProduct === 'risotto_toast' && state.phase === 'frying' && !tool) {
        const last = RISOTTO_STOCK_HINTS.length - 1;
        return RISOTTO_STOCK_HINTS[Math.min(last, risottoStocked(state.t))];
    }
    if (twelveProduct === 'risotto_broth' && tool !== 'stir' && riceAbsorbing(state)) {
        return 'Дождись, пока рис впитает бульон';
    }
    return TOOL_HINTS[tool] ?? 'Дождись, пока лапша размягчится';
}

export function startTwelvePot(state, twelveProduct, inputs) {
    return { ...state, twelveProduct, foodTags: inputs.flatMap(input => input.tags),
        actions: 0, brothPortions: 0, needsStir: false,
        lastTool: null, toolAt: -Infinity, pouredAt: null, stuck: false, nextPopAt: state.ws * 0.45 };
}

function applyTool(state, input) {
    const tool = twelveTool(state);
    if (!tool) return state;
    // Вливание и размешивание соуса — разные жесты, второй может начаться сразу.
    const blendingAfterChili = tool === 'blend' && state.lastTool === 'chili';
    if (!blendingAfterChili && state.t - state.toolAt < TOOL_MOTION_SEC) return state;
    const sweeping = ['stir', 'absorb', 'blend', 'toss', 'toast'].includes(tool);
    if (!(input.twelveTool || input.stir && sweeping || input.shake && tool === 'shake')) return state;
    const next = { ...state, actions: state.actions + 1, lastTool: tool, toolAt: state.t };
    if (tool === 'pour') return { ...next, brothPortions: state.brothPortions + 1, needsStir: true, pouredAt: state.t };
    if (tool === 'stir') return { ...next, needsStir: false };
    return next;
}

export function risottoFault(state) {
    const steaming = state.pouredAt !== null && state.t - state.pouredAt < BROTH_ABSORB_SEC;
    if (state.stuck || risottoToastStuck(state.foodTags)) return 'stuck';
    if (['overdone', 'burnt', 'monolith'].includes(state.zone)) return 'dry';
    if (state.zone === 'raw' || state.zone === 'pale' || steaming || state.brothPortions < BROTH_PORTIONS || state.needsStir) return 'wet';
    return 'golden';
}

export function popcornFault(state) {
    const kernels = state.zone === 'raw' || state.zone === 'pale' || state.actions < POPCORN_SHAKES;
    const burnt = ['overdone', 'burnt', 'monolith'].includes(state.zone);
    if (burnt) return kernels ? 'burnt_kernels' : 'burnt';
    return kernels ? 'kernels' : 'golden';
}

export function stepTwelvePot(state, dt, input = {}) {
    if (!(dt > 0) || !Number.isFinite(dt) || state.phase === 'done') return state;
    if (state.phase === 'ready') return stepPot(state, dt, input);
    const stuck = state.needsStir && state.t - state.pouredAt >= MAX_WAIT_WITHOUT_STIR_SEC;
    let next = applyTool(stuck ? { ...state, stuck: true } : state, input);
    const toolUsed = next !== state && next.toolAt === state.t;
    // Подготовка сливок и риса занимает жесты, время нагрева идёт и между ними.
    const stir = toolUsed && ['stir', 'absorb', 'blend', 'toss', 'toast'].includes(next.lastTool);
    next = stepPot(next, dt, { ...input, stir });
    if (toolUsed && next.lastTool === 'shake') next = { ...next, events: [{ type: 'shaken' }, ...next.events] };
    if (next.twelveProduct === 'popcorn_pop' && next.phase === 'frying' && next.t >= next.nextPopAt && next.t <= next.we) {
        const interval = next.zone === 'golden' ? SLOW_POP_SEC : RAPID_POP_SEC;
        next = { ...next, nextPopAt: next.t + interval, events: [...next.events, { type: 'pop' }] };
    }
    if (next.phase !== 'done') return next;
    const { result, twelveProduct } = next;
    let outcome = result.outcome;
    if (twelveProduct === 'risotto_broth') outcome = risottoFault(next);
    if (twelveProduct === 'popcorn_pop') outcome = popcornFault(next);
    const missedBlend = (twelveProduct === 'noodles_sauce' && next.actions < 3) ||
        (twelveProduct === 'noodles_toss' && next.actions < 3);
    const quality = outcome === 'golden' && !missedBlend ? result.quality : Math.min(result.quality, FAILED_QUALITY);
    const preparation = missedBlend ? { preparation: [noodleActionTag(twelveProduct, next.actions)] } : {};
    const labels = missedBlend && ['golden', 'pale'].includes(outcome) ? ['unmixed'] : [outcome];
    return { ...next, result: { ...result, outcome, quality, labels, ...preparation,
        critical: result.critical || outcome !== 'golden' && ['risotto_broth', 'popcorn_pop'].includes(twelveProduct) } };
}

export function twelveTags(step, result, tags) {
    const next = [...tags, `${step.id}_${result.outcome}`, ...(result.preparation ?? [])];
    const recipe = { 'noodles.coated': 'spicy_cream_noodles', 'mussels.baked': 'baked_mussels',
        'risotto.finished': 'risotto', 'popcorn.salted': 'popcorn' }[step.output];
    if (!recipe) return { tags: next };
    const stage = twelveStage(recipe, next);
    const tag = `twelve_${stage}`;
    return { tags: [...next, tag], tag, critical: stage !== 'golden' };
}
