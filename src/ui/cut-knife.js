import { cutGuides } from '../core/verbs/cut.js?v=0.11.0';
import { BALANCE } from '../core/balance.js?v=0.11.0';
import { PAL } from './atlas.js?v=0.11.0';

const HANDLE_RADIUS_CSS_PX = 24;
const HANDLE_Y = 204;
const HANDLE_X = 157;
const PARK_CLEARANCE_PX = 9;
const EDGE_TO_HANDLE_PX = 23;
const BLADE_SIDE_PX = 3.5;
const GLINT_SEC = 0.15;

export function parkedHandle(line, state) {
    if (line.axis === 'x') {
        const product = state?.p.products[state.productIndex].product;
        const showCutFace = product === 'cucumber' || (state?.cuts.length > 0 && ['tomato', 'cheese'].includes(product));
        const clearance = showCutFace ? PARK_CLEARANCE_PX : -PARK_CLEARANCE_PX;
        return { x: line.at + clearance, y: HANDLE_Y };
    }
    return { x: HANDLE_X, y: line.at + PARK_CLEARANCE_PX };
}

export function knifeHandleOffset(state, point, scale) {
    const [line] = cutGuides(state);
    const handle = parkedHandle(line, state);
    const radius = HANDLE_RADIUS_CSS_PX / scale;
    if (Math.abs(point.x - handle.x) > radius || Math.abs(point.y - handle.y) > radius) return null;
    // У нижнего конца пунктира можно начать рез вверх даже рядом с рукоятью.
    if (line.axis === 'x' && point.y <= (line.end + handle.y) / 2 &&
        Math.abs(point.x - line.at) <= BALANCE.cut.tapCapture) return null;
    const start = line.axis === 'x' ? { x: line.at, y: line.end } : { x: line.end, y: line.at };
    return { x: start.x - handle.x, y: start.y - handle.y };
}

export const knifeContact = (point, offset) => offset
    ? { x: point.x + offset.x, y: point.y + offset.y } : point;

function handleAtEdge(point, axis) {
    if (axis === 'x') return { x: point.x - BLADE_SIDE_PX, y: point.y + EDGE_TO_HANDLE_PX };
    return { x: point.x + EDGE_TO_HANDLE_PX, y: point.y + BLADE_SIDE_PX };
}

export function drawCutKnife(ctx, atlas, state, knife, age) {
    const impact = state.lastImpact;
    const impactAge = impact ? state.t + age - impact.at : Infinity;
    const glint = !knife?.grabbed && impact?.type === 'cut' && impactAge < GLINT_SEC;
    const [line] = cutGuides(state);
    let axis = line?.axis;
    let handle = line && parkedHandle(line, state);
    if (knife?.grabbed && line) handle = handleAtEdge(knife, axis);
    if (glint) {
        axis = state.cuts.at(-1).axis;
        handle = handleAtEdge(impact, axis);
    }
    if (handle) {
        ctx.save();
        ctx.translate(Math.round(handle.x), Math.round(handle.y));
        if (axis === 'y') ctx.rotate(-Math.PI / 2);
        if (atlas.has?.('knife.top')) atlas.draw(ctx, 'knife.top', 0, 0);
        else {
            ctx.save();
            ctx.rotate(Math.PI / 2);
            atlas.draw(ctx, 'knife.up', 0, 0);
            ctx.restore();
        }
        if (glint) {
            ctx.fillStyle = PAL.white;
            ctx.fillRect(BLADE_SIDE_PX, -EDGE_TO_HANDLE_PX - 4, 1, 8);
        }
        ctx.restore();
    }
    if (impactAge >= BALANCE.cut.impactSec || impact.type !== 'knock') return;
    ctx.fillStyle = PAL.cream;
    ctx.fillRect(Math.round(impact.x) - 2, Math.round(impact.y), 5, 1);
}
