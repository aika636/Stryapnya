import { BALANCE } from './balance.js?v=0.13.0';

export const FLAVORS = ['vanilla', 'chocolate', 'strawberry'];
export const TOOLS = ['berry', 'cream', 'nuts', 'sprinkles', 'syrup'];
export const isDessert = layout => layout === 'waffles' || layout === 'sundae';

// Весь рисунок вместе с составом блюда должен помещаться в карточку альбома.
const MAX_MARKS = 32;
const MAX_COORDINATES = 440;
const STACK = [{ x: 76, y: 157 }, { x: 104, y: 157 }, { x: 90, y: 137 }];
const MELTED_STACK_TOP = { x: 90, y: 144 };
const FALLEN = [{ x: 142, y: 175 }, { x: 38, y: 176 }, { x: 35, y: 146 }];
const SCOOP_RADIUS = 15;
const FRONT_RIM_Y = 162;
const SCOOP_AREAS = [...STACK, MELTED_STACK_TOP, ...FALLEN.map(point => ({ ...point, dropped: true }))];
export const WAFFLE_TOP = { x: 90, y: 154, halfWidth: 42, halfHeight: 20 };

export const LATTE_SURFACE = { x: 84, y: 140, radiusX: 24, radiusY: 13 };
export const GINGERBREAD_SURFACES = [
    { x: 54, y: 146, radiusX: 13, radiusY: 17 },
    { x: 89, y: 147, radiusX: 14, radiusY: 13 },
    { x: 124, y: 145, radiusX: 12, radiusY: 17 },
];
const STROKE_LAYOUTS = { latte: 'foam', gingerbread: 'icing' };
export const isStrokeLayout = layout => Object.hasOwn(STROKE_LAYOUTS, layout);
export const isArtworkLayout = layout => isDessert(layout) || isStrokeLayout(layout);
export const isStrokeTool = tool => tool === 'syrup' || tool === 'foam' || tool === 'icing';

export function toolsForArtwork(layout) {
    return isStrokeLayout(layout) ? [STROKE_LAYOUTS[layout]] : TOOLS;
}

export function remainingFoamCoordinates(artwork) {
    if (artwork.length >= MAX_MARKS) return 0;
    return artwork.reduce((remaining, mark) => remaining - mark.points.length, MAX_COORDINATES);
}

export function scoopPositions(tags) {
    const positions = [];
    const melted = tags.includes('melted');
    let stacked = 0;
    let fallen = 0;
    for (const tag of tags) {
        const [action, flavor] = tag.split('_');
        if (!FLAVORS.includes(flavor) || !['scoop', 'drop'].includes(action)) continue;
        const dropped = action === 'drop';
        let point = dropped ? FALLEN[fallen] : STACK[stacked];
        if (!dropped && melted && stacked === STACK.length - 1) point = MELTED_STACK_TOP;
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
    if (layout === 'gingerbread') {
        return GINGERBREAD_SURFACES.some(surface =>
            ((x - surface.x) / surface.radiusX) ** 2 + ((y - surface.y) / surface.radiusY) ** 2 <= 1);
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

export function icingOverflow(artwork = []) {
    const { icingCellPx, icingFloodSamples } = BALANCE.assemble;
    const density = new Map();
    for (const { points } of artwork) {
        for (let index = 0; index < points.length; index += 2) {
            const cell = `${Math.floor(points[index] / icingCellPx)}:${Math.floor(points[index + 1] / icingCellPx)}`;
            const count = (density.get(cell) ?? 0) + 1;
            if (count >= icingFloodSamples) return true;
            density.set(cell, count);
        }
    }
    return false;
}

export function decorateDessert(state, input) {
    if (input.clear) return { ...state, artwork: [], full: false };
    if (input.undo) return { ...state, artwork: state.artwork.slice(0, -1), full: false };
    if (toolsForArtwork(state.layout).includes(input.tool)) return { ...state, tool: input.tool };
    if (!input.mark) return state;
    const artwork = cleanArtwork(state.layout, [...state.artwork, input.mark], state.surface);
    if (!artwork) return { ...state, full: true };
    const full = isStrokeLayout(state.layout) ? remainingFoamCoordinates(artwork) === 0 : artwork.length === MAX_MARKS;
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
