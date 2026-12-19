import { BALANCE } from './balance.js?v=0.11.0';

export const FLAVORS = ['vanilla', 'chocolate', 'strawberry'];
export const TOOLS = ['berry', 'cream', 'nuts', 'sprinkles', 'syrup'];
export const isDessert = layout => layout === 'waffles' || layout === 'sundae';

// Весь рисунок вместе с составом блюда должен помещаться в карточку альбома.
const MAX_MARKS = 32;
const MAX_COORDINATES = 440;
const STACK = [{ x: 76, y: 157 }, { x: 104, y: 157 }, { x: 90, y: 137 }];
const FALLEN = [{ x: 142, y: 175 }, { x: 38, y: 176 }, { x: 35, y: 146 }];
const SCOOP_RADIUS = 15;
const FRONT_RIM_Y = 162;
const SCOOP_AREAS = [...STACK, ...FALLEN.map(point => ({ ...point, dropped: true }))];
const WAFFLE_TOP = { x: 90, y: 154, halfWidth: 42, halfHeight: 20 };

export const LATTE_SURFACE = { x: 84, y: 140, radiusX: 24, radiusY: 13 };
export const isArtworkLayout = layout => isDessert(layout) || layout === 'latte';
export const isStrokeTool = tool => tool === 'syrup' || tool === 'foam';

export function toolsForArtwork(layout) {
    return layout === 'latte' ? ['foam'] : TOOLS;
}

export function remainingFoamCoordinates(artwork) {
    if (artwork.length >= MAX_MARKS) return 0;
    return artwork.reduce((remaining, mark) => remaining - mark.points.length, MAX_COORDINATES);
}

export function scoopPositions(tags) {
    const positions = [];
    let stacked = 0;
    let fallen = 0;
    for (const tag of tags) {
        const [action, flavor] = tag.split('_');
        if (!FLAVORS.includes(flavor) || !['scoop', 'drop'].includes(action)) continue;
        const dropped = action === 'drop';
        const point = dropped ? FALLEN[fallen] : STACK[stacked];
        if (!point) continue;
        positions.push({ ...point, flavor, dropped });
        if (dropped) fallen++;
        else stacked++;
    }
    return positions;
}

export function onDessert(layout, x, y, scoops = SCOOP_AREAS) {
    if (layout === 'latte') {
        const surface = LATTE_SURFACE;
        return ((x - surface.x) / surface.radiusX) ** 2 + ((y - surface.y) / surface.radiusY) ** 2 <= 1;
    }
    if (layout === 'waffles') {
        return Math.abs(x - WAFFLE_TOP.x) <= WAFFLE_TOP.halfWidth && Math.abs(y - WAFFLE_TOP.y) <= WAFFLE_TOP.halfHeight;
    }
    return scoops.some(point => (point.dropped || y <= FRONT_RIM_Y) && Math.hypot(x - point.x, y - point.y) <= SCOOP_RADIUS);
}

export function cleanArtwork(layout, marks, scoops) {
    if (!Array.isArray(marks) || marks.length > MAX_MARKS) return null;
    const clean = [];
    let remaining = MAX_COORDINATES;
    for (const mark of marks) {
        if (!toolsForArtwork(layout).includes(mark?.tool)) return null;
        const { tool, points } = mark;
        if (!Array.isArray(points) || !points.length || points.length > remaining || points.length % 2) return null;
        if (!isStrokeTool(tool) && points.length !== 2) return null;
        for (let i = 0; i < points.length; i += 2) {
            const x = points[i];
            const y = points[i + 1];
            if (!Number.isInteger(x) || !Number.isInteger(y) || !onDessert(layout, x, y, scoops)) return null;
        }
        remaining -= points.length;
        clean.push({ tool, points: [...points] });
    }
    return clean;
}

export function decorateDessert(state, input) {
    if (input.clear) return { ...state, artwork: [], full: false };
    if (input.undo) return { ...state, artwork: state.artwork.slice(0, -1), full: false };
    if (toolsForArtwork(state.layout).includes(input.tool)) return { ...state, tool: input.tool };
    if (!input.mark) return state;
    const artwork = cleanArtwork(state.layout, [...state.artwork, input.mark], state.surface);
    if (!artwork) return { ...state, full: true };
    const full = state.layout === 'latte' ? remainingFoamCoordinates(artwork) === 0 : artwork.length === MAX_MARKS;
    return { ...state, artwork, tool: input.mark.tool, full };
}

export function scoopResult(state, placements) {
    const order = [...state.scoops];
    for (const index of placements.keys()) {
        if (!order.includes(index)) order.push(index);
    }
    const tags = ['assemble'];
    const labels = [];
    for (const index of order) {
        const dropped = placements[index].quality === BALANCE.assemble.messyQuality;
        tags.push((dropped ? 'drop_' : 'scoop_') + FLAVORS[index]);
        if (dropped && !labels.length) labels.push('dropped');
    }
    if (state.melted) labels.push('melted');
    const outcome = labels[0] ?? 'scooped';
    const quality = placements.reduce((sum, item) => sum + item.quality, 0) / placements.length;
    return {
        layout: state.layout, placements, labels, outcome, tags: [...tags, outcome, ...labels.slice(1)],
        quality: state.melted ? quality * BALANCE.sundae.meltQuality : quality, critical: false,
    };
}
