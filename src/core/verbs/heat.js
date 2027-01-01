import { thirteenHeatPortion } from '../../data/party-thirteen-art.js?v=0.13.1';
import { TWELVE_HEAT_FRAMES } from '../../data/party-twelve-art.js?v=0.13.1';
import { startTwelvePot, stepTwelvePot } from '../party-twelve-heat.js?v=0.13.1';
import { ELEVEN_HEAT, ELEVEN_STEW_FRAMES } from '../../data/party-eleven-art.js?v=0.13.1';
import { gingerbreadTorn, medovikUnevenRoll, NEW_YEAR_HEAT, NEW_YEAR_OVEN, OVEN_STAGES } from '../../data/new-year-art.js?v=0.13.1';
import { createFryer, stepFryer } from '../fryer.js?v=0.13.1';
import { BALANCE } from '../balance.js?v=0.13.1';
import { createPot, stepPot } from '../pot.js?v=0.13.1';
import { createOven, stepOven } from '../oven.js?v=0.13.1';
import { isCooked } from '../heat-timing.js?v=0.13.1';
import { COOKIE_FORMS, KHINKALI_OPEN_TAGS, KHINKALI_SEAM_SUFFIXES, khinkaliSeamCount } from './shape.js?v=0.13.1';
import { DISH_OUTCOMES } from '../../data/dish-outcomes.js?v=0.13.1';


const VESSEL_STEPS = { fryer: stepFryer, pot: stepPot, oven: stepOven, waffle_iron: stepOven };
const POT_EVENTS = ['glow', 'float', 'flare', 'skim', 'moon'];
const SKIM_FRAMES = ['skim.island.0', 'skim.island.1', 'skim.island.2', 'skim.spoon',
    'skim.spill', 'skim.spill.fall', 'skim.spill.rise'];

function validateTiming(params, rules) {
    const target = params.targetSec ?? rules.center;
    const window = params.windowSec ?? rules.window;
    if (!Number.isFinite(target) || !Number.isFinite(window) || window <= 0 ||
        window > BALANCE.recipe.maxHeatWindowSec || target + window / 2 + rules.centerJitter > rules.tMax ||
        target <= window / 2 + rules.centerJitter) {
        throw new Error('[heat] неверная ширина или центр окна нагрева');
    }
}

function estimateSec(state) {
    if (state.p.flip) return state.p.center + state.p.centerJitter + 3 * BALANCE.recipe.actionSec;
    const actions = state.vessel === 'oven' && Number.isFinite(state.rotateAt) ? 3 : 2;
    return state.p.center + state.p.centerJitter + actions * BALANCE.recipe.actionSec;
}

/** params шага → числа фритюра; моменты событий separate — от atProgress·targetSec. */
function toFryerParams(params = {}) {
    const B = BALANCE.fryer;
    validateTiming(params, B);
    const center = params.targetSec ?? B.center;
    const events = params.events ?? [];
    if (events.length > BALANCE.recipe.maxFryerEvents) throw new Error('[heat] слишком много событий фритюра');
    let previousProgress = 0;
    for (const event of events) {
        if (!['separate', 'flip'].includes(event.type)) throw new Error(`[heat] событие «${event.type}» не реализовано`);
        if (!Number.isFinite(event.atProgress) || event.atProgress <= previousProgress || event.atProgress >= 1) {
            throw new Error('[heat] моменты событий должны возрастать в диапазоне (0, 1)');
        }
        previousProgress = event.atProgress;
    }
    const flip = events.find(event => event.type === 'flip');
    if (flip && (params.product !== 'doughnuts' || events.length !== 1)) {
        throw new Error('[heat] во фритюре переворачивают только пончики');
    }
    const clumpRanges = events.filter(event => event.type === 'separate').map(event => [event.atProgress * center, event.atProgress * center + B.clump.spread]);
    return { ...B, product: params.product, flip, center, window: params.windowSec ?? B.window, clumpRanges };
}

export const heat = {
    params: ['vessel', 'targetSec', 'windowSec', 'events', 'autoOutcome', 'cloudyAsOutcome', 'product'],
    id: 'heat',
    zone: 'heat',
    events: ['separate', 'flip', 'rotate', ...POT_EVENTS],
    outcomes: ['pale', 'golden', 'overdone', 'burnt', 'monolith'],
    estimateSec,
    framesFor: (state, step) => {
        if (step.output.startsWith('thirteen_')) {
            const station = step.id === 'avocado_toast_bread' ? ['bg.table', 'thirteen.toast.toaster', 'serve.bread_board'] :
                state.vessel === 'oven' ? ['bg.oven', 'oven.door', 'oven.door.open'] :
                ['depth.station.pot', 'depth.station.pot.front', 'thirteen.pot.water', 'thirteen.pot.vortex',
                    ...(step.id === 'avocado_toast_poach' ? ['thirteen.pot.poach_raw', 'thirteen.pot.poach_cooking', 'thirteen.toast.slotted_spoon', 'serve.plate.ivory'] : [])];
            if (step.id === 'okroshka_boil') {
                for (const zone of ['raw', 'pale', 'golden', 'overdone']) station.push(`depth.pot.meatball_potato.${zone}`);
                station.push('depth.pot.mash_potato.burnt');
            }
            return [...station, ...['raw', 'pale', 'golden', 'overdone', 'burnt'].map(zone => thirteenHeatPortion(step.output, zone))];
        }
        const twelve = TWELVE_HEAT_FRAMES[step.params.product];
        if (twelve) {
            const station = state.vessel === 'oven' ? ['bg.oven', 'oven.door', 'oven.door.open'] : [];
            return [...station, ...twelve.map(frame => `twelve.${frame}`)];
        }
        if (state.vessel === 'waffle_iron') {
            return ['iron.base', 'iron.open', 'iron.closed', 'waffles.pale', 'waffles.golden',
                'waffles.overdone', 'waffles.burnt', 'waffles.overflow'];
        }
        if (state.vessel === 'oven') {
            const dish = step.output.split('.')[0];
            if (NEW_YEAR_OVEN.includes(dish)) {
                const variants = dish === 'gingerbread' ? OVEN_STAGES.map(stage => `oven.gingerbread.torn.${stage}`)
                    : OVEN_STAGES.map(stage => `oven.medovik.${stage}.uneven`);
                return ['bg.oven', 'oven.door', 'oven.door.open', ...OVEN_STAGES.map(stage => `oven.${dish}.${stage}`), ...variants];
            }
            if (dish === 'fondant') {
                return ['bg.oven', 'oven.door', 'oven.door.open',
                    ...['raw', 'pale', 'golden', 'overdone', 'burnt'].map(stage => `oven.fondant.${stage}`)];
            }
            if (dish === 'khachapuri') {
                return ['bg.oven', 'oven.tray', 'oven.door', 'oven.door.open', 'boat.filled',
                    'boat.pale', 'boat.golden', 'boat.overdone', 'boat.burnt', 'boat.split'];
            }
            if (dish.startsWith('pirozhki_')) {
                return ['bg.oven', 'oven.tray', 'oven.tray.front', 'oven.door', 'oven.door.open', `oven.${dish}.raw`,
                    ...OVEN_STAGES.slice(1).map(stage => `table.${step.output}.${stage}`)];
            }
            const stages = ['charlotte', 'pizza', 'cupcakes', 'lasagna', 'wedges', 'roast_chicken'].includes(dish) || COOKIE_FORMS.includes(dish)
                ? ['raw', 'pale', 'golden', 'overdone', 'burnt'].map(outcome => `oven.${dish}.${outcome}`)
                : ['oven.loaf.raw', 'oven.loaf.golden'];
            if (dish === 'roast_chicken') stages.push('oven.roast_chicken.uneven');
            if (dish === 'cupcakes') stages.push('oven.cupcakes.golden.hot', 'oven.cupcakes.overdone.hot');
            return ['bg.oven', 'oven.tray', 'oven.door', 'oven.door.open',
                ...stages,
                ...['pale', 'golden', 'overdone', 'burnt'].map(outcome => `plated.${dish}.${outcome}`)];
        }
        if (state.vessel === 'pot') {
            const product = step.output.split('.')[0];
            if (step.params.product === 'meatball_stew') return ELEVEN_STEW_FRAMES;
            if (ELEVEN_HEAT[step.params.product]) return ELEVEN_HEAT[step.params.product];
            if (NEW_YEAR_HEAT[step.output]) return NEW_YEAR_HEAT[step.output];
            if (step.params.product === 'fondant_chocolate') return ['fondant.bath.raw', 'fondant.bath.melted'];
            if (step.params.product === 'latte_milk') return ['latte.pitcher.milk'];
            if (step.params.product === 'latte_coffee') {
                return ['latte.moka', 'latte.moka.tilt', 'latte.cup.empty', 'latte.cup.espresso'];
            }
            const frames = [product === 'compote' ? 'station.compote' : 'station.pot'];
            if (product === 'tom_yum') frames.push('depth.station.pot', 'depth.station.pot.front');
            if (state.flares) frames.push('station.cauldron', 'punch.flare');
            if (state.skim) frames.push(...SKIM_FRAMES);
            if (state.moon) frames.push('pot.moon_rice.crescent', 'pot.moon_rice.waxing');
            if (state.cloudyAsOutcome) frames.push(`pot.${product}.cloudy`, `${step.output}.cloudy`);
            if (product === 'khinkali') {
                for (const zone of ['raw', 'pale', 'golden', 'overdone', 'burnt']) {
                    frames.push(...KHINKALI_SEAM_SUFFIXES.map(suffix => `pot.khinkali.${zone}${suffix}`));
                }
            }
            if (DISH_OUTCOMES.pot[product]) {
                const surface = product === 'cocoa_milk' ? 'milk' : product;
                for (const zone of ['raw', 'pale', 'golden', 'overdone', 'burnt']) frames.push(`pot.${surface}.${zone}`);
            }
            return frames;
        }
        if (state.p.product === 'doughnuts') {
            return ['fryer.body', 'basket.back', 'basket.front', ...['raw', 'pale', 'golden', 'overdone', 'burnt']
                .map(stage => `fryer.doughnuts.${stage}`)];
        }
        if (state.p.product === 'nuggets') {
            return ['fryer.body', 'basket.back', 'basket.front', ...['raw', 'pale', 'golden', 'overdone', 'burnt']
                .map(stage => `nuggets.basket.${stage}`)];
        }
        const stages = ['raw', 'pale', 'golden', 'overdone', 'burnt', 'clump', 'monolith'];
        return ['fryer.body', 'basket.back', 'basket.front', ...stages.map(stage => `fries.basket.${stage}`)];
    },
    create(params = {}, seed = 1, inputs = []) {
        const vessel = params.vessel ?? 'fryer';
        const events = params.events ?? [];
        if (params.autoOutcome !== undefined && (vessel !== 'pot' || params.autoOutcome !== 'burnt')) {
            throw new Error('[heat] неверный исход автоснятия');
        }
        if (params.cloudyAsOutcome !== undefined && (typeof params.cloudyAsOutcome !== 'boolean' ||
            vessel !== 'pot' || !events.some(event => event?.type === 'skim'))) {
            throw new Error('[heat] исход мутности требует события skim у кастрюли');
        }
        if (vessel === 'fryer') return createFryer(toFryerParams(params), seed);
        if (vessel === 'pot') {
            if (events.length > 1 || events.some(event => !POT_EVENTS.includes(event?.type) || event.atProgress !== undefined)) {
                throw new Error('[heat] кастрюля принимает одно событие glow, float, flare, moon или skim без atProgress');
            }
            validateTiming(params, BALANCE.heat);
            const state = createPot(params, seed);
            if (TWELVE_HEAT_FRAMES[params.product]) return startTwelvePot(state, params.product, inputs);
            if (ELEVEN_HEAT[params.product]) return { ...state, elevenProduct: params.product, undercookedIsCritical: true,
                elevenStewTags: params.product === 'meatball_stew' ? inputs[0]?.tags ?? [] : null };
            if (['tom_yum', 'herring_coat'].includes(params.product)) return { ...state, undercookedIsCritical: true };
            if (params.product === 'khinkali') {
                return { ...state, khinkaliOpenSeams: khinkaliSeamCount(inputs[0]?.tags) };
            }
            if (params.product !== 'vareniki') return state;
            const tags = inputs[0]?.tags ?? [];
            return { ...state, vareniki: true, splitSeams: tags.some(tag => ['lumpy', 'crooked', 'underpressed', 'overpressed', 'pale'].includes(tag)) };
        }
        if (vessel === 'waffle_iron') {
            if (events.length) throw new Error('[heat] вафельница не принимает события');
            validateTiming(params, BALANCE.oven);
            const batterAmount = inputs[0]?.batterAmount ?? 1;
            return { ...createOven(params, seed), vessel, batterAmount, overflow: batterAmount >= BALANCE.dose.overFrom };
        }
        if (vessel === 'oven') {
            validateTiming(params, BALANCE.oven);
            if (events.length > 1 || events.some(event => event?.type !== 'rotate' ||
                !Number.isFinite(event.atProgress) || event.atProgress <= 0 || event.atProgress >= 1)) {
                throw new Error('[heat] духовка принимает одно событие rotate в диапазоне (0, 1)');
            }
            const state = createOven(params, seed);
            const tags = inputs[0]?.tags ?? [];
            if (params.product === 'gingerbread') {
                return { ...state, tornCookies: gingerbreadTorn(tags) };
            }
            if (params.product === 'medovik') return { ...state, unevenLayers: medovikUnevenRoll(tags) };
            if (params.product === 'khachapuri') {
                return { ...state, splitBoat: tags.includes('underpressed') || tags.includes('overpressed') };
            }
            if (['roast_chicken', 'fondant'].includes(params.product)) return { ...state, undercookedIsCritical: true };
            if (params.product !== 'cupcakes') return state;
            return { ...state, cupcakes: true, collapsedBatter: tags.includes('lumpy') ||
                ['low', 'high', 'overflow'].some(outcome => tags.includes(`dose_cupcake_batter_${outcome}`)) };
        }
        throw new Error(`[heat] неподдерживаемая посуда «${vessel}»`);
    },
    step: (state, dt, input) => state.twelveProduct ? stepTwelvePot(state, dt, input) :
        VESSEL_STEPS[state.vessel ?? 'fryer'](state, dt, input),
    isDone: state => state.phase === 'done',
    result(state) {
        const r = state.result;
        if (!r) throw new Error('[heat] результат недоступен до конца шага');
        const critical = r.critical || state.undercookedIsCritical === true && r.outcome === 'pale';
        const tags = [r.outcome];
        if (state.overflow) tags.push('waffles_overflow');
        if (state.khinkaliOpenSeams) tags.push(KHINKALI_OPEN_TAGS[state.khinkaliOpenSeams - 1]);
        if (state.splitBoat) tags.push('split_boat');
        if (state.vareniki) tags.push(`vareniki_${r.outcome}`);
        if (isCooked(r.outcome)) tags.push('cooked');
        if (critical) tags.push(r.outcome === 'pale' ? 'raw_center' : 'burnt');
        if (r.missed) tags.push(state.vessel === 'oven' ? 'uneven_crust' : 'clumped');
        for (const label of ['cloudy', 'foam_cap']) {
            if (label !== r.outcome && r.labels.includes(label)) tags.push(label);
        }
        return { ...r, critical, tags };
    },
};
