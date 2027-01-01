import { BALANCE } from '../core/balance.js?v=0.13.1';
import { FLAVORS, scoopPositions, WAFFLE_TOP } from '../core/desserts.js?v=0.13.1';
import { PLATE, PLATE_LAYOUTS, tableSetting, TOPPING_Y } from '../data/plate-layouts.js?v=0.13.1';
import { withServingSize } from './serving-size.js?v=0.13.1';
import { palette, waffleMarkArea } from './dessert-controls.js?v=0.13.1';
import { drawServingSupport } from './serving-support.js?v=0.13.1';

const WAFFLE_PLATE = { x: 35, y: 120, w: 110, h: 72 };
const WAFFLE_SOURCE = { w: 67, h: 36 };
const WAFFLE_PLATE_CENTER = { x: 90, y: 155 };
const WAFFLE_REPEAT_TOLERANCE_PX = 2;
const WAFFLE_STAMP_GAP_PX = 15;
const WAFFLE_STAMP_STEP_PX = 2;
const TUB_BASE = 15;
const PALETTE_RADIUS = 14;
const WARNING_FRACTION = 0.25;
const SCOOP_MASK = { radiusX: 16, radiusY: 14 };
const SYRUP_WIDTH = 2.8;
const TIMER = { x: 52, y: 100, w: 76, h: 3 };

function drawSundae(ctx, atlas, tags) {
    atlas.draw(ctx, 'sundae.bowl', PLATE.x, PLATE.y);
    const melted = tags.includes('melted');
    for (const { flavor, x, y } of scoopPositions(tags)) {
        const frame = melted ? `sundae.melt.${flavor}` : `sundae.${flavor}`;
        atlas.draw(ctx, frame, x, y);
    }
    atlas.draw(ctx, 'sundae.front', PLATE.x, PLATE.y);
}

function drawScooping(ctx, atlas, state, { carry, targetPortion }) {
    const tags = state.scoops.map(index => {
        const dropped = state.placements[index].quality === BALANCE.assemble.messyQuality;
        return (dropped ? 'drop_' : 'scoop_') + FLAVORS[index];
    });
    if (state.melted) tags.push('melted');
    drawSundae(ctx, atlas, tags);
    const { homes, zones } = PLATE_LAYOUTS[state.layout];
    ctx.save();
    if (targetPortion) {
        const { x, y, radiusX, radiusY } = zones[0];
        ctx.strokeStyle = '#fff5a9';
        ctx.beginPath();
        ctx.ellipse(x, y, radiusX, radiusY, 0, 0, Math.PI * 2);
        ctx.stroke();
    }
    if (state.scoops.length && !state.melted && !state.result) {
        const left = 1 - state.elapsed / BALANCE.sundae.meltSec;
        ctx.fillStyle = '#563f43';
        ctx.fillRect(TIMER.x, TIMER.y, TIMER.w, TIMER.h);
        ctx.fillStyle = left > WARNING_FRACTION ? '#abeafa' : '#ff9966';
        ctx.fillRect(TIMER.x, TIMER.y, TIMER.w * left, TIMER.h);
    }
    for (const [index, portion] of state.portions.entries()) {
        const { x, y } = homes[index];
        const scooped = state.placements[index] || carry?.portion === portion;
        const frame = scooped ? `sundae.tub.${FLAVORS[index]}.scooped` : `big.${portion}`;
        atlas.draw(ctx, frame, x, y + TUB_BASE);
    }
    ctx.restore();
    if (carry) atlas.draw(ctx, `sundae.${FLAVORS[state.portions.indexOf(carry.portion)]}`, carry.x, carry.y);
}

function waffleFrame(portion) {
    const tags = portion.tags ?? [];
    const stage = ['burnt', 'overdone', 'pale'].find(outcome => tags.includes(outcome) || portion.outcome === outcome);
    if (stage) return `waffles.${stage}`;
    return tags.includes('waffles_overflow') ? 'waffles.overflow' : 'waffles.golden';
}

function drawMark(ctx, atlas, { tool, points }, scoops) {
    if (!points.length) return;
    if (tool !== 'syrup') {
        atlas.draw(ctx, `dessert.${tool}`, points[0], points[1]);
        return;
    }
    ctx.save();
    if (scoops) {
        // Отсекаем сироп в просветах между шариками.
        ctx.beginPath();
        for (const { x, y } of scoops) {
            ctx.moveTo(x + SCOOP_MASK.radiusX, y);
            ctx.ellipse(x, y, SCOOP_MASK.radiusX, SCOOP_MASK.radiusY, 0, 0, Math.PI * 2);
        }
        ctx.clip();
    }
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(points[0], points[1]);
    for (let i = 0; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
    ctx.strokeStyle = '#48201c';
    ctx.lineWidth = SYRUP_WIDTH;
    ctx.stroke();
    ctx.lineWidth = 1;
    ctx.strokeStyle = '#98492b';
    ctx.stroke();
    ctx.restore();
}

function waffleStampPoint(x, y, area, placed) {
    let best = { x, y };
    const clearance = (x, y) => Math.min(...placed.map(point => Math.hypot(point.x - x, point.y - y)));
    let bestClearance = clearance(x, y);
    if (bestClearance > WAFFLE_REPEAT_TOLERANCE_PX) return best;
    let shortest = Infinity;
    for (let row = -area.halfHeight; row <= area.halfHeight; row += WAFFLE_STAMP_STEP_PX) {
        for (let column = -area.halfWidth; column <= area.halfWidth; column += WAFFLE_STAMP_STEP_PX) {
            const candidate = { x: WAFFLE_TOP.x + column, y: WAFFLE_TOP.y + row };
            const distance = Math.hypot(candidate.x - x, candidate.y - y);
            const gap = Math.min(WAFFLE_STAMP_GAP_PX, clearance(candidate.x, candidate.y));
            if (gap < bestClearance || gap === bestClearance && distance >= shortest) continue;
            best = candidate;
            bestClearance = gap;
            shortest = distance;
        }
    }
    return best;
}

function drawWaffleMarks(ctx, atlas, artwork, preview) {
    const placed = [];
    for (const mark of preview ? [...artwork, preview] : artwork) {
        if (!mark.points.length) continue;
        const area = waffleMarkArea(mark.tool);
        const points = mark.points.map((value, index) => {
            if (index % 2 === 0) return WAFFLE_TOP.x + (value - WAFFLE_TOP.x) * area.halfWidth / WAFFLE_TOP.halfWidth;
            return WAFFLE_TOP.y + (value - WAFFLE_TOP.y) * area.halfHeight / WAFFLE_TOP.halfHeight;
        });
        if (points.length === 2) {
            const spot = waffleStampPoint(...points, area, placed);
            placed.push(spot);
            drawMark(ctx, atlas, { tool: mark.tool, points: [spot.x, spot.y] });
        } else drawMark(ctx, atlas, { tool: mark.tool, points });
    }
}

export function drawDessert(ctx, atlas, state, portion, preview) {
    if (state.layout === 'waffles') {
        atlas.drawFrameBox(ctx, 'serve.plate', WAFFLE_PLATE);
        if (state.placements[0] && portion) {
            const { scale } = tableSetting(state.layout);
            const w = WAFFLE_SOURCE.w / scale;
            const h = WAFFLE_SOURCE.h / scale;
            atlas.drawFrameBox(ctx, waffleFrame(portion), {
                x: WAFFLE_PLATE_CENTER.x - w / 2, y: WAFFLE_PLATE_CENTER.y - h / 2, w, h,
            });
            drawWaffleMarks(ctx, atlas, state.artwork ?? [], preview);
        }
        return;
    }
    const tags = portion?.tags ?? [];
    drawSundae(ctx, atlas, tags);
    const scoops = scoopPositions(tags);
    for (const mark of state.artwork ?? []) drawMark(ctx, atlas, mark, scoops);
}

export function drawDessertStation(ctx, atlas, state, portion, controls) {
    if (state.scoops) return drawScooping(ctx, atlas, state, controls);
    const { carry } = controls;
    const { x, y, scale } = tableSetting(state.layout);
    ctx.save();
    ctx.translate(PLATE.x + x, PLATE.y + y);
    ctx.scale(scale, scale);
    ctx.translate(-PLATE.x, -PLATE.y);
    withServingSize(ctx, state.layout, () => drawDessert(ctx, atlas, state, portion, carry?.stroke));
    ctx.restore();
    if (!state.placements[0]) {
        if (controls.hideCarry || controls.hiddenSources?.has(0)) return;
        const [home] = PLATE_LAYOUTS.waffles.homes;
        const { x, y } = carry ?? home;
        const { w, h } = WAFFLE_SOURCE;
        const drawFood = () => atlas.drawFrameBox(ctx, waffleFrame(portion), { x: x - w / 2, y: y - h / 2, w, h });
        const rim = drawServingSupport(ctx, atlas, state.layout, { x: home.x, y: home.y + h / 2 }, w,
            undefined, carry ? undefined : drawFood, h);
        rim();
        if (carry) drawFood();
        return;
    }
}

export function drawDessertPalette(ctx, atlas, state, carry) {
    ctx.save();
    for (const { tool, x } of palette) {
        ctx.beginPath();
        ctx.arc(x, TOPPING_Y, PALETTE_RADIUS, 0, Math.PI * 2);
        ctx.fillStyle = state.tool === tool ? '#cbefb3' : '#fff3d4';
        ctx.strokeStyle = state.tool === tool ? '#417547' : '#835f55';
        ctx.lineWidth = 1.5;
        ctx.fill();
        ctx.stroke();
        atlas.draw(ctx, `dessert.${tool}`, x, TOPPING_Y);
    }
    ctx.restore();
    if (state.layout === 'sundae' && carry?.stroke) drawMark(ctx, atlas, carry.stroke, carry.stroke.surface);
}
