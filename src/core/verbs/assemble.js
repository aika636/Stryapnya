import { BALANCE } from '../balance.js?v=0.11.0';
import { PLATE, PLATE_LAYOUTS } from '../../data/plate-layouts.js?v=0.11.0';
import { CHICKEN_BROTH_OUTCOMES, TRIFLE_OUTCOMES } from '../../data/portion-frames.js?v=0.11.0';

const rules = BALANCE.assemble;
const inside = (point, { x, y, radiusX, radiusY }) =>
    ((point.x - x) / radiusX) ** 2 + ((point.y - y) / radiusY) ** 2 <= 1;

export const hitsPlate = point => inside(point, PLATE);
const ready = placements => placements.every(Boolean);

export function acceptsPortion(state, index) {
    if (index < 0 || state.placements[index]) return false;
    const { ordered, layers } = PLATE_LAYOUTS[state.layout];
    if (layers) return index === state.portions.findIndex((portion, slot) =>
        portion === state.portions[index] && !state.placements[slot]);
    return !ordered || index === state.placements.indexOf(null);
}

function burgerResult(state, scrambled) {
    if (!state.layout.startsWith('burger_stack_')) return;
    if (scrambled) return 'scrambled';
    return state.pattyOutcome ?? 'golden';
}

function finish(state, placements) {
    const { preplaced = 0 } = PLATE_LAYOUTS[state.layout];
    const moved = placements.slice(preplaced);
    const average = moved.reduce((sum, item) => sum + item.quality, 0) / moved.length;
    const messy = moved.some(item => item.quality === rules.messyQuality);
    const handling = messy ? 'messy' : 'neat';
    const scrambled = state.layerOrder?.some((index, position) => index !== position);
    const burger = burgerResult(state, scrambled);
    const wrongOrderQuality = burger ? BALANCE.burger.wrongOrderQuality : BALANCE.cookieTrifle.wrongOrderQuality;
    const quality = scrambled ? Math.min(average, wrongOrderQuality) : average;
    const outcome = burger ?? (scrambled ? 'scrambled' : handling);
    const labels = messy ? [handling] : [];
    if (scrambled) labels.unshift(outcome);
    const tags = ['assemble', outcome];
    if (burger && !scrambled) {
        labels.unshift(outcome);
        tags.push('layered');
    }
    return {
        ...state, placements, phase: 'done',
        result: { outcome, quality, labels, tags, critical: false, layout: state.layout, placements },
    };
}

function atTarget(portion, { x, y, id: zone }, quality) {
    return { portion, x, y, zone, quality };
}

function place(state, point) {
    const index = state.portions.findIndex((portion, slot) => portion === point.portion && acceptsPortion(state, slot));
    const { zones, preplaced = 0 } = PLATE_LAYOUTS[state.layout];
    if (!acceptsPortion(state, index) || !hitsPlate(point)) return state;
    const target = zones[index];
    const neat = inside(point, target);
    const other = zones.find((zone, zoneIndex) => zoneIndex >= preplaced && inside(point, zone));
    const zone = neat ? target.id : other?.id ?? 'rim';
    const position = neat && state.snap ? target : point;
    const placements = [...state.placements];
    // Положение отпускания нужно для следа на посуде. Блюдо всегда собирается по рисунку.
    placements[index] = {
        portion: point.portion, x: Math.round(position.x), y: Math.round(position.y),
        zone, quality: neat ? 1 : rules.messyQuality,
    };
    const next = state.layerOrder ? { ...state, layerOrder: [...state.layerOrder, index] } : state;
    return ready(placements) ? finish(next, placements) : { ...next, placements };
}

export const assemble = {
    params: ['layout', 'snap'],
    zone: 'serve',
    zoneFor: params => PLATE_LAYOUTS[params?.layout]?.zone,
    estimateSec(state) {
        const { preplaced = 0 } = PLATE_LAYOUTS[state.layout];
        return (state.portions.length - preplaced) * BALANCE.recipe.platePortionSec;
    },
    framesFor({ layout, portions }) {
        const { frame, tools } = PLATE_LAYOUTS[layout];
        if (layout.startsWith('rolls_build_')) return [frame, ...portions.map(portion => `rolls.layer.${portion}`), 'serve.shadow'];
        if (layout === 'trifle_layers') return [frame, 'trifle.layer.biscuit', 'trifle.layer.cream',
            'trifle.layer.runny', 'serve.shadow'];
        if (layout.startsWith('moon_porridge') || layout.startsWith('cookie_trifle')) {
            const moon = layout.startsWith('moon_porridge');
            const family = moon ? 'moon_porridge' : 'cookie_trifle';
            const outcomes = moon ? ['pale', 'golden', 'overdone', 'burnt'] : TRIFLE_OUTCOMES;
            const finals = outcomes.flatMap(outcome => {
                const name = `plated.${family}.${outcome}`;
                return portions[1] ? [name, `${name}.${portions[1]}`] : [name];
            });
            return [frame, ...finals, 'serve.shadow', ...(moon ? ['serve.ladle'] : [])];
        }
        if (layout === 'cake_tin') return [frame, 'cake_tin.apples', 'cake_tin.batter', 'sponge.pitcher', 'serve.shadow'];
        const plated = layout === 'charlotte_dusted'
            ? ['pale', 'golden', 'overdone', 'burnt'].map(outcome => `plated.charlotte.${outcome}.dusted`) : [];
        if (layout.startsWith('porridge') || layout.startsWith('blini')) {
            const family = layout.split('_')[0];
            const toppings = portions.slice(1);
            const suffixes = ['', ...toppings.map(topping => '.' + topping)];
            if (toppings.length > 1) suffixes.push('.' + toppings.join('-'));
            for (const outcome of ['pale', 'golden', 'overdone', 'burnt']) {
                for (const suffix of suffixes) plated.push(`plated.${family}.${outcome}${suffix}`);
            }
        }
        if (layout === 'glowcap_soup') {
            for (const outcome of ['pale', 'golden', 'overdone', 'burnt']) plated.push(`plated.glowcap_soup.${outcome}`);
        }
        if (layout === 'chicken_broth' || layout === 'chicken_broth_herbs') {
            for (const outcome of CHICKEN_BROTH_OUTCOMES) {
                plated.push(`plated.chicken_broth.${outcome}`, `plated.chicken_broth.base.${outcome}`);
                if (layout === 'chicken_broth_herbs') plated.push(`plated.chicken_broth.${outcome}.herbs`);
            }
        }
        const soup = { 'soup.boiled': 'soup', 'beet_soup.boiled': 'beet' }[portions[0]];
        if (soup) {
            for (const outcome of ['pale', 'golden', 'overdone', 'burnt']) {
                plated.push(`plated.soup.cloudy.${soup}.${outcome}`, `plated.soup.foam_cap.${outcome}`);
                if (soup === 'beet') plated.push(`plated.soup.cloudy.soup.${outcome}`);
            }
        }
        return [frame, tools.includes('ladle') && 'serve.ladle',
            ...(tools.includes('basket') ? ['basket.back', 'basket.front'] : []),
            'serve.shadow', 'serve.spill', ...plated].filter(Boolean);
    },
    id: 'assemble', stub: false, events: [], outcomes: ['neat', 'messy', 'scrambled'],
    create({ layout, snap = true, portions }, seed, inputs = []) {
        const { zones, preplaced = 0, layers } = PLATE_LAYOUTS[layout] ?? {};
        const expected = layers ? new Set(layers).size : zones?.length;
        if (!zones || typeof snap !== 'boolean' || !Array.isArray(portions) || portions.length !== expected || new Set(portions).size !== expected) {
            throw new Error('[assemble] подача должна задавать место для каждой порции');
        }
        const slots = layers ? layers.map(index => portions[index]) : [...portions];
        const placements = slots.map((portion, index) => index < preplaced ? atTarget(portion, zones[index], 1) : null);
        const patty = layout.startsWith('burger_stack_') && inputs.find(input => input.id === 'patty.fried');
        const pattyOutcome = patty && ['burnt', 'overdone', 'golden', 'pale'].find(outcome => patty.tags.includes(outcome));
        return { layout, snap, pattyOutcome, portions: slots, placements, phase: 'plating', events: [], result: null,
            ...(layers ? { layerOrder: [] } : {}) };
    },
    step(state, dt, input = {}) {
        if (!(dt > 0) || !Number.isFinite(dt) || state.phase === 'done') return state;
        if (input.place) return place(state, input.place);
        if (!input.auto) return state;
        const { zones, ordered } = PLATE_LAYOUTS[state.layout];
        if (state.layerOrder) {
            const index = state.placements.indexOf(null);
            const placement = atTarget(state.portions[index], zones[index], rules.autoQuality);
            const placements = state.placements.map((item, slot) => slot === index ? placement : item);
            const next = { ...state, placements, layerOrder: [...state.layerOrder, index] };
            return ready(placements) ? finish(next, placements) : next;
        }
        const placements = state.portions.map((portion, index) =>
            acceptsPortion(state, index) ? atTarget(portion, zones[index], rules.autoQuality) : state.placements[index]);
        return ordered && !ready(placements) ? { ...state, placements } : finish(state, placements);
    },
    isDone: state => state.phase === 'done',
    result(state) {
        if (!state.result) throw new Error('[assemble] результат недоступен до подачи');
        return state.result;
    },
};
