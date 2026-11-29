import { BALANCE } from '../balance.js?v=0.10.0';
import { PLATE, PLATE_LAYOUTS } from '../../data/plate-layouts.js?v=0.10.0';

const rules = BALANCE.assemble;
const inside = (point, { x, y, radiusX, radiusY }) =>
    ((point.x - x) / radiusX) ** 2 + ((point.y - y) / radiusY) ** 2 <= 1;

export const hitsPlate = point => inside(point, PLATE);
export const canServePlate = state => state.placements.every(Boolean);
export const isMessyPlate = state => state.placements.some(item => item?.quality === rules.messyQuality);

export function plateZoneAt(state, point) {
    if (!hitsPlate(point)) return null;
    return PLATE_LAYOUTS[state.layout].zones.find(zone => inside(point, zone))?.id ?? 'rim';
}

function placement(state, portion, point, quality) {
    const rounded = { x: Math.round(point.x), y: Math.round(point.y) };
    const position = hitsPlate(rounded) ? rounded : {
        x: PLATE.x + Math.trunc(point.x - PLATE.x),
        y: PLATE.y + Math.trunc(point.y - PLATE.y),
    };
    return { portion, ...position, zone: plateZoneAt(state, position), quality };
}

// Если порции почти совпали, сдвигается только гарнир: основа остаётся на выбранном месте.
function makeRoom(state, placements) {
    const [main, side] = placements;
    if (!main || !side) return placements;
    const { clearanceX, clearanceY } = rules;
    if (Math.abs(main.x - side.x) >= clearanceX || Math.abs(main.y - side.y) >= clearanceY) return placements;
    const direction = side.x < main.x ? -1 : 1;
    const candidates = [
        { x: main.x + direction * clearanceX, y: side.y },
        { x: main.x - direction * clearanceX, y: side.y },
        { x: side.x, y: main.y + clearanceY },
        { x: side.x, y: main.y - clearanceY },
    ];
    const point = candidates.find(hitsPlate);
    return [main, placement(state, side.portion, point, rules.messyQuality)];
}

function place(state, point) {
    const index = state.portions.indexOf(point.portion);
    const zone = plateZoneAt(state, point);
    if (index < 0 || zone === null) return state;
    const target = PLATE_LAYOUTS[state.layout].zones[index];
    const neat = zone === target.id;
    const placements = [...state.placements];
    placements[index] = placement(state, point.portion, neat && state.snap ? target : point, neat ? 1 : rules.messyQuality);
    return { ...state, placements: makeRoom(state, placements) };
}

function finish(state) {
    const quality = state.placements.reduce((sum, item) => sum + item.quality, 0) / state.placements.length;
    const outcome = isMessyPlate(state) ? 'messy' : 'neat';
    const labels = outcome === 'messy' ? [outcome] : [];
    return {
        ...state,
        phase: 'done',
        result: { outcome, quality, labels, tags: ['assemble', outcome], critical: false,
            layout: state.layout, placements: state.placements },
    };
}

export const assemble = {
    params: ['layout', 'snap'],
    zone: 'serve',
    estimateSec: state => state.portions.length * BALANCE.recipe.platePortionSec + BALANCE.recipe.actionSec,
    framesFor: ({ layout }) => layout === 'bowl'
        ? ['serve.bowl', 'serve.ladle', 'serve.spill', 'serve.shadow'] : ['serve.plate', 'serve.shadow'],
    id: 'assemble', stub: false, events: [],
    create({ layout, snap = true, portions }) {
        const zones = PLATE_LAYOUTS[layout]?.zones;
        if (!zones || typeof snap !== 'boolean' || !Array.isArray(portions) || portions.length !== zones.length || new Set(portions).size !== zones.length) {
            throw new Error('[assemble] раскладка должна задавать зону для каждой порции');
        }
        return { layout, snap, portions: [...portions], placements: portions.map(() => null),
            phase: 'plating', events: [], result: null };
    },
    step(state, dt, input = {}) {
        if (!(dt > 0) || !Number.isFinite(dt) || state.phase === 'done') return state;
        if (input.serve && canServePlate(state)) return finish(state);
        if (input.place) return place(state, input.place);
        if (input.auto) {
            const { zones } = PLATE_LAYOUTS[state.layout];
            const placements = state.portions.map((portion, index) => placement(state, portion, zones[index], rules.autoQuality));
            return { ...state, placements };
        }
        return state;
    },
    isDone: state => state.phase === 'done',
    result(state) {
        if (!state.result) throw new Error('[assemble] результат недоступен до подачи');
        return state.result;
    },
};
