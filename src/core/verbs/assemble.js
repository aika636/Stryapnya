import { BALANCE } from '../balance.js?v=0.10.0';
import { PLATE, PLATE_LAYOUTS } from '../../data/plate-layouts.js?v=0.10.0';
import { CHICKEN_BROTH_OUTCOMES } from '../../data/portion-frames.js?v=0.10.0';

const rules = BALANCE.assemble;
const inside = (point, { x, y, radiusX, radiusY }) =>
    ((point.x - x) / radiusX) ** 2 + ((point.y - y) / radiusY) ** 2 <= 1;

export const hitsPlate = point => inside(point, PLATE);
const ready = placements => placements.every(Boolean);

export function acceptsPortion(state, index) {
    return index >= 0 && !state.placements[index] &&
        (!PLATE_LAYOUTS[state.layout].ordered || index === state.placements.indexOf(null));
}

function finish(state, placements) {
    const { preplaced = 0 } = PLATE_LAYOUTS[state.layout];
    const moved = placements.slice(preplaced);
    const quality = moved.reduce((sum, item) => sum + item.quality, 0) / moved.length;
    const messy = moved.some(item => item.quality === rules.messyQuality);
    const outcome = messy ? 'messy' : 'neat';
    const labels = messy ? [outcome] : [];
    return {
        ...state, placements, phase: 'done',
        result: { outcome, quality, labels, tags: ['assemble', outcome], critical: false, layout: state.layout, placements },
    };
}

function atTarget(portion, { x, y, id: zone }, quality) {
    return { portion, x, y, zone, quality };
}

function place(state, point) {
    const index = state.portions.indexOf(point.portion);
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
    return ready(placements) ? finish(state, placements) : { ...state, placements };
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
        return [frame, tools.includes('ladle') && 'serve.ladle', tools.includes('basket') && 'basket.up',
            'serve.shadow', 'serve.spill', ...plated].filter(Boolean);
    },
    id: 'assemble', stub: false, events: [],
    create({ layout, snap = true, portions }) {
        const { zones, preplaced = 0 } = PLATE_LAYOUTS[layout] ?? {};
        if (!zones || typeof snap !== 'boolean' || !Array.isArray(portions) || portions.length !== zones.length || new Set(portions).size !== zones.length) {
            throw new Error('[assemble] подача должна задавать место для каждой порции');
        }
        const placements = portions.map((portion, index) => index < preplaced ? atTarget(portion, zones[index], 1) : null);
        return { layout, snap, portions: [...portions], placements, phase: 'plating', events: [], result: null };
    },
    step(state, dt, input = {}) {
        if (!(dt > 0) || !Number.isFinite(dt) || state.phase === 'done') return state;
        if (input.place) return place(state, input.place);
        if (!input.auto) return state;
        const { zones, ordered } = PLATE_LAYOUTS[state.layout];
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
