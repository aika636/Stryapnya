import { isStrokeLayout, isStrokeTool, onDessert, remainingFoamCoordinates, TOOLS } from '../core/desserts.js?v=0.12.0';
import { TOPPING_Y } from '../data/plate-layouts.js?v=0.12.0';

const TOOL_SPACING = 32;
const SAMPLE_DISTANCE = 2;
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
    const x = Math.round(point.x);
    const y = Math.round(point.y);
    if (!onDessert(layout, x, y, stroke.surface)) {
        if (!isStrokeTool(tool)) points.length = 0;
        else if (points.length) stroke.ended = true;
        return false;
    }
    if (stroke.ended) return false;
    if (points.length >= (stroke.limit ?? Infinity)) {
        stroke.ended = true;
        return false;
    }
    if (!isStrokeTool(tool)) points.length = 0;
    if (points.length && Math.hypot(points.at(-2) - x, points.at(-1) - y) < SAMPLE_DISTANCE) return true;
    points.push(x, y);
    return true;
}
