import { isStrokeLayout, isStrokeTool, onDessert, remainingFoamCoordinates, TOOLS, WAFFLE_TOP } from '../core/desserts.js?v=0.13.1';
import { tableInputPoint, tableScenePoint, TOPPING_Y } from '../data/plate-layouts.js?v=0.13.1';

const TOOL_SPACING = 32;
const SAMPLE_DISTANCE = 2;
const WAFFLE_TOP_ON_TABLE = tableScenePoint('waffles', WAFFLE_TOP);
const WAFFLE_STAMP_AREA = { halfWidth: 25, halfHeight: 8 };
const WAFFLE_SYRUP_AREA = { halfWidth: 33, halfHeight: 12 };

export function waffleMarkArea(tool) {
    return tool === 'syrup' ? WAFFLE_SYRUP_AREA : WAFFLE_STAMP_AREA;
}

function waffleMarkPoint(point, tool) {
    const local = tableInputPoint('waffles', point);
    const area = waffleMarkArea(tool);
    const project = (value, center, visible, stored) =>
        Math.round(center + Math.max(-1, Math.min(1, (value - center) / visible)) * stored);
    return {
        x: project(local.x, WAFFLE_TOP.x, area.halfWidth, WAFFLE_TOP.halfWidth),
        y: project(local.y, WAFFLE_TOP.y, area.halfHeight, WAFFLE_TOP.halfHeight),
    };
}

export const palette = TOOLS.map((tool, index) => ({ tool, x: 26 + index * TOOL_SPACING }));

export function beginDecoration(point, state) {
    const picked = !isStrokeLayout(state.layout) && palette.find(item => Math.hypot(point.x - item.x, point.y - TOPPING_Y) <= TOOL_SPACING / 2);
    const stroke = { layout: state.layout, surface: state.surface, tool: picked?.tool ?? state.tool, points: [], picked: Boolean(picked) };
    if (isStrokeLayout(state.layout)) stroke.limit = remainingFoamCoordinates(state.artwork);
    if (!picked && !extendDecoration(stroke, point)) return null;
    return stroke;
}

export function extendDecoration(stroke, point) {
    const { points, layout, tool } = stroke;
    const waffle = layout === 'waffles';
    const hitX = Math.round(waffle ? point.x + WAFFLE_TOP.x - WAFFLE_TOP_ON_TABLE.x : point.x);
    const hitY = Math.round(waffle ? point.y + WAFFLE_TOP.y - WAFFLE_TOP_ON_TABLE.y : point.y);
    if (!onDessert(layout, hitX, hitY, stroke.surface)) {
        if (!isStrokeTool(tool)) points.length = 0;
        else if (points.length) stroke.ended = true;
        return false;
    }
    if (stroke.ended) return false;
    if (points.length >= (stroke.limit ?? Infinity)) {
        stroke.ended = true;
        return false;
    }
    const { x, y } = waffle ? waffleMarkPoint(point, tool) : { x: hitX, y: hitY };
    if (!isStrokeTool(tool)) points.length = 0;
    if (points.length && Math.hypot(points.at(-2) - x, points.at(-1) - y) < SAMPLE_DISTANCE) return true;
    points.push(x, y);
    return true;
}
