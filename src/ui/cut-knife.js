import { cutSilhouette } from './cut-silhouette.js?v=0.13.1';
import { scaleCutLine } from './cut-product-scale.js?v=0.13.1';
import { cutGuides, cutLinePoint, cutLines } from '../core/verbs/cut.js?v=0.13.1';
import { BALANCE } from '../core/balance.js?v=0.13.1';
import { PAL } from './atlas.js?v=0.13.1';
import { W } from './scene.js?v=0.13.1';

const BOARD_SURFACE = { left: 30, right: 171, bottom: 203 };
const CROSS_CUT_SURFACE = { ...BOARD_SURFACE, right: 173 };
const REST_TURN_STEP_RAD = Math.PI / 60;
const KNIFE_ALIGN_SEC = .10;
const KNIFE_LOWER_SEC = .06;
const CUT_PICKUP_SEC = .12;
const RELEASE_REACH = .45;
const HANDLE_RADIUS_CSS_PX = 24;
const GRIP_CORE_PX = 5;
const HANDLE_FROM_PIVOT_PX = 28;
const BLADE_TIP = { x: -34, y: .5 };
const KNIFE_LENGTH_PX = 77;
const KNIFE_SIDE_PX = 6.5;
const COUNTER_REST = { x: 14, y: 160, angle: Math.PI / 2, overBoard: false };
const RETURN_TO_COUNTER_START = .68;
const GRIP_CLEARANCE_PX = 2;
const TIP_CLEARANCE_PX = 0.75;
export const CUT_FOLLOW_THROUGH_SEC = 0.34;
const PORTION_REST_END = .14;
const PORTION_STROKE_END = .56;
const DASH_PERIOD_PX = 7;
const DASH_GAP_PX = 1.75;
const MIN_GUIDE_PX = 14;
const DASH_OUTLINE_PX = 2.6;
const DASH_STRIPE_PX = 1.3;
const SHADOW_REST_PX = 6;
const SHADOW_CUT_PX = 3;
const SHADOW_FORWARD_PX = 1.5;
const COUNTER_FRONT_PX = 216;
const COUNTER_SHADOW_OPACITY = .55;
// Под доской нужен запас на полную рукоять при вертикальном резе.
export const CUT_VIEW_RISE_PX = 30;
const KNIFE_PRESS_PX = 1.25;
const CUT_EDGE_REVEAL_PX = 2.25;
const CONTACT_SHADOW_WIDTH = .72;
const PORTION_RETREAT_START = .68;
const INCISION_WIDTH_PX = 1.15;
const INCISION_COLOR = 'rgba(57, 27, 21, .68)';
const INCISION_EDGE_ALPHA = 192;
const INCISION_SIDE_RATE = 2;
const DEFAULT_CUT_SIDE_PX = 4;
const INCISION_LAYER_SCALE = 2;
const incisionLayers = new WeakMap();

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const lerp = (from, to, progress) => from + (to - from) * progress;

function rotation(line) {
    const slope = line.slope ?? 0;
    return line.axis === 'x' ? Math.atan2(1, slope) : Math.atan(slope);
}

function straightAcross(line) {
    return line.axis === 'y' && !line.slope;
}

function knifeOverhang(surface, tip, angle) {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const heelX = tip.x + KNIFE_LENGTH_PX * cos;
    const heelY = tip.y + KNIFE_LENGTH_PX * sin;
    const sideX = KNIFE_SIDE_PX * Math.abs(sin);
    const sideY = KNIFE_SIDE_PX * Math.abs(cos);
    const left = Math.min(tip.x, heelX - sideX);
    const right = Math.max(tip.x, heelX + sideX);
    return Math.max(surface.left - left, right - surface.right, heelY + sideY - surface.bottom);
}

function cutSurface(line) {
    return straightAcross(line) ? CROSS_CUT_SURFACE : BOARD_SURFACE;
}

function parkedAngle(surface, tip, angle) {
    let best = angle;
    let overhang = knifeOverhang(surface, tip, angle);
    const preferredSide = tip.x < (surface.left + surface.right) / 2 ? -1 : 1;
    // Выбираем наименьший поворот, при котором нож помещается.
    for (let turn = REST_TURN_STEP_RAD; overhang > 0 && turn < Math.PI / 2; turn += REST_TURN_STEP_RAD) {
        for (const direction of [preferredSide, -preferredSide]) {
            const candidate = angle + direction * turn;
            if (candidate < 0 || candidate > Math.PI) continue;
            const excess = knifeOverhang(surface, tip, candidate);
            if (excess >= overhang) continue;
            best = candidate;
            overhang = excess;
            if (overhang <= 0) break;
        }
    }
    return best;
}

export function cutKnifePose(line, contact, aligned = contact ? 1 : 0) {
    const along = contact ? clamp(line.axis === 'x' ? contact.y : contact.x, line.start, line.end) : line.end;
    const strokeAngle = rotation(line);
    const restClearance = straightAcross(line) ? 0 : TIP_CLEARANCE_PX;
    const clearance = Math.max(0, restClearance - (line.end - along));
    const tip = cutLinePoint(line, along + clearance);
    const surface = line.id && cutSurface(line);
    const restTip = cutLinePoint(line, line.end + restClearance);
    const restAngle = surface ? parkedAngle(surface, restTip, strokeAngle) : strokeAngle;
    const angle = lerp(restAngle, strokeAngle, aligned);
    return poseAtTip(tip, angle, Boolean(surface));
}

function poseAtTip(tip, angle, overBoard) {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    return {
        x: tip.x - (BLADE_TIP.x * cos - BLADE_TIP.y * sin),
        y: tip.y - (BLADE_TIP.x * sin + BLADE_TIP.y * cos),
        angle,
        overBoard,
    };
}

function restsOnCounter(state, startsOnCounter, hits = state.hits) {
    return state.productIndex > 0 || hits === 0 && startsOnCounter ||
        hits > 0 && state.p.products[state.productIndex].mode !== 'score';
}

function moveKnife(from, to, progress) {
    return {
        x: lerp(from.x, to.x, progress),
        y: lerp(from.y, to.y, progress),
        angle: lerp(from.angle, to.angle, progress),
        overBoard: from.overBoard && to.overBoard,
    };
}

function engagedPose(line, contact, aligned, fromCounter) {
    if (!fromCounter) return cutKnifePose(line, contact, aligned);
    return moveKnife(COUNTER_REST, cutKnifePose(line, contact, 1), aligned);
}

export function parkedHandle(line, state, startsOnCounter) {
    const { x, y, angle } = state && restsOnCounter(state, startsOnCounter) ? COUNTER_REST : cutKnifePose(line);
    const reach = HANDLE_FROM_PIVOT_PX;
    return { x: x + reach * Math.cos(angle), y: y + reach * Math.sin(angle) };
}

export function knifeHandleOffset(state, point, scale, startsOnCounter, geometry) {
    const [guide] = cutGuides(state);
    if (!guide) return null;
    const line = visibleLine(guide, state, geometry);
    const handle = parkedHandle(line, state, startsOnCounter);
    const dx = Math.abs(point.x - handle.x);
    const dy = Math.abs(point.y - handle.y);
    const radius = HANDLE_RADIUS_CSS_PX / scale;
    if (dx > radius || dy > radius) return null;
    const along = line.axis === 'x' ? point.y : point.x;
    const overGuide = along >= line.start - BALANCE.cut.tapCapture && along <= line.end + BALANCE.cut.tapCapture &&
        Math.abs(point[line.axis] - cutLinePoint(line, along)[line.axis]) <= BALANCE.cut.tapCapture;
    if (overGuide && Math.hypot(dx, dy) > GRIP_CORE_PX) return null;
    const strokeStart = cutLinePoint(line, line.end + GRIP_CLEARANCE_PX);
    return { x: strokeStart.x - handle.x, y: strokeStart.y - handle.y };
}

export const knifeContact = (point, offset) => offset
    ? { x: point.x + offset.x, y: point.y + offset.y } : point;

function drawGuide(ctx, line, visibleEnd = line.end, alpha = 1) {
    const { start, end } = line;
    const length = end - start;
    const count = Math.max(1, Math.round(length / DASH_PERIOD_PX));
    const dash = (length - (count - 1) * DASH_GAP_PX) / count;
    const cap = DASH_OUTLINE_PX / 2;
    ctx.save();
    if (alpha < 1) ctx.globalAlpha *= alpha;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let index = 0; index < count; index++) {
        const dashEnd = end - index * (dash + DASH_GAP_PX);
        const dashStart = dashEnd - dash;
        const from = Math.min(dashEnd, visibleEnd) - cap;
        const to = dashStart + cap;
        if (from < to) continue;
        const first = cutLinePoint(line, from);
        const last = cutLinePoint(line, to);
        ctx.moveTo(first.x, first.y);
        ctx.lineTo(last.x, last.y);
    }
    ctx.lineWidth = DASH_OUTLINE_PX;
    ctx.strokeStyle = '#352936';
    ctx.stroke();
    ctx.lineWidth = DASH_STRIPE_PX;
    ctx.strokeStyle = '#fff4d9';
    ctx.stroke();
    ctx.restore();
}

function setKnifeTransform(ctx, { x, y, angle }) {
    ctx.translate(x, y);
    ctx.rotate(angle);
}

function drawBlade(ctx, atlas, pose) {
    ctx.save();
    setKnifeTransform(ctx, pose);
    atlas.draw(ctx, 'knife.topdown', 0, 0);
    ctx.restore();
}

function drawProjectedShadow(ctx, atlas, pose, lowered) {
    const rise = lerp(SHADOW_REST_PX, SHADOW_CUT_PX, lowered);
    // Свет кухни сверху слева. Проекция всегда падает вправо и к игроку.
    const side = Math.cos(pose.angle) - Math.sin(pose.angle);
    ctx.save();
    setKnifeTransform(ctx, pose);
    ctx.translate(SHADOW_FORWARD_PX, rise * side);
    ctx.scale(1, lerp(1, CONTACT_SHADOW_WIDTH, lowered));
    atlas.draw(ctx, lowered > .45 ? 'knife.topdown.contact' : 'knife.topdown.shadow', 0, 0);
    ctx.restore();
}

function drawShadow(ctx, atlas, pose, lowered) {
    const bottom = BOARD_SURFACE.bottom;
    const heel = pose.y + (KNIFE_LENGTH_PX + BLADE_TIP.x) * Math.sin(pose.angle);
    if (!pose.overBoard || heel + SHADOW_REST_PX <= bottom) {
        drawProjectedShadow(ctx, atlas, pose, lowered);
        return;
    }
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, bottom);
    ctx.clip();
    drawProjectedShadow(ctx, atlas, pose, lowered);
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, bottom, W, COUNTER_FRONT_PX - bottom);
    ctx.clip();
    ctx.translate(0, bottom);
    ctx.scale(1, Math.min(1, (COUNTER_FRONT_PX - bottom) / (heel + SHADOW_REST_PX - bottom)));
    ctx.translate(0, -bottom);
    ctx.globalAlpha *= COUNTER_SHADOW_OPACITY;
    drawProjectedShadow(ctx, atlas, pose, 0);
    ctx.restore();
}

function incisionLayer(ctx) {
    const { canvas } = ctx;
    if (!canvas?.ownerDocument) return null;
    let layer = incisionLayers.get(canvas);
    if (!layer) {
        const surface = canvas.ownerDocument.createElement('canvas');
        surface.width = W * INCISION_LAYER_SCALE;
        surface.height = (COUNTER_FRONT_PX + CUT_VIEW_RISE_PX) * INCISION_LAYER_SCALE;
        layer = surface.getContext('2d', { willReadFrequently: true });
        layer.imageSmoothingEnabled = false;
        layer.scale(INCISION_LAYER_SCALE, INCISION_LAYER_SCALE);
        incisionLayers.set(canvas, layer);
    }
    layer.clearRect(0, 0, layer.canvas.width / INCISION_LAYER_SCALE, layer.canvas.height / INCISION_LAYER_SCALE);
    return layer;
}

function opaqueEdge(layer, line) {
    const first = cutLinePoint(line, line.start);
    const last = cutLinePoint(line, line.end);
    const scale = INCISION_LAYER_SCALE;
    const left = Math.floor(Math.min(first.x, last.x) * scale);
    const top = Math.floor(Math.min(first.y, last.y) * scale);
    const width = Math.ceil(Math.max(first.x, last.x) * scale) - left + 1;
    const height = Math.ceil(Math.max(first.y, last.y) * scale) - top + 1;
    const { data } = layer.getImageData(left, top, width, height);
    for (let along = line.end; along >= line.start; along -= 1 / scale) {
        const { x, y } = cutLinePoint(line, along);
        const pixel = (Math.floor(y * scale) - top) * width + Math.floor(x * scale) - left;
        if (data[pixel * 4 + 3] >= INCISION_EDGE_ALPHA) return along;
    }
    return line.end;
}

function traceIncision(layer, line, along) {
    if (along >= line.end) return false;
    const side = line.score ? 0 : line.sideDepth ?? DEFAULT_CUT_SIDE_PX;
    let rim = line.end;
    if (line.sideDepth === undefined) {
        rim = opaqueEdge(layer, line);
        if (line.axis === 'x') rim = Math.max(line.start, rim - side);
    }
    if (along >= rim) return false;
    const tip = cutLinePoint(line, along);
    const edge = cutLinePoint(line, rim);
    layer.moveTo(tip.x, tip.y);
    layer.lineTo(edge.x, edge.y);
    const openedSide = Math.min(side, (rim - along) * INCISION_SIDE_RATE);
    if (openedSide > 0) layer.lineTo(edge.x, edge.y + openedSide);
    return true;
}

function drawIncisions(ctx, drawFood, incisions) {
    if (!incisions.some(({ line, along }) => along < line.end)) return;
    const layer = incisionLayer(ctx);
    if (!layer) return;
    drawFood(layer);
    layer.beginPath();
    const traces = incisions.map(({ line, along }) => traceIncision(layer, line, along));
    if (!traces.includes(true)) return;
    layer.save();
    // В слое пересекаются только щель и силуэт. Нож рисуется после него.
    layer.globalCompositeOperation = 'source-in';
    layer.strokeStyle = INCISION_COLOR;
    layer.lineWidth = INCISION_WIDTH_PX;
    layer.lineJoin = 'round';
    layer.stroke();
    layer.restore();
    ctx.drawImage(layer.canvas, 0, 0, layer.canvas.width / INCISION_LAYER_SCALE, layer.canvas.height / INCISION_LAYER_SCALE);
}

function drawTopdownKnife(ctx, atlas, pose, lowered) {
    const edgeReveal = CUT_EDGE_REVEAL_PX * lowered;
    const pressed = {
        ...pose,
        x: pose.x - Math.sin(pose.angle) * edgeReveal,
        y: pose.y + Math.cos(pose.angle) * edgeReveal + KNIFE_PRESS_PX * lowered,
    };
    if (atlas.has?.('knife.topdown.shadow')) drawShadow(ctx, atlas, pressed, lowered);
    drawBlade(ctx, atlas, pressed);
    return { pose, lowered };
}

export function drawPortionKnife(ctx, atlas, line, progress, drawFood) {
    const stroke = clamp((progress - PORTION_REST_END) / (PORTION_STROKE_END - PORTION_REST_END), 0, 1);
    const retreat = smoothProgress(progress - PORTION_RETREAT_START, 1 - PORTION_RETREAT_START);
    const along = lerp(line.end, line.start, stroke);
    drawIncisions(ctx, drawFood, [{ line, along }]);
    if (stroke < 1) drawGuide(ctx, line, along);
    const contact = cutLinePoint(line, lerp(along, line.end, retreat));
    const lowered = Math.sin(progress * Math.PI);
    drawTopdownKnife(ctx, atlas, cutKnifePose(line, contact), lowered);
}

function strokeAlong(line, from, to) {
    const axis = line.axis === 'x' ? 'y' : 'x';
    const start = clamp(from[axis], line.start, line.end);
    const end = clamp(to[axis], line.start, line.end);
    // В обратном жесте та же длина движения ведёт остриё от ближнего края.
    return line.end - Math.abs(end - start);
}

function smoothProgress(elapsed, duration) {
    const progress = clamp(elapsed / duration, 0, 1);
    return progress * progress * (3 - 2 * progress);
}

function knifeEngagement(knife, time) {
    const elapsed = knife.grabbedAt == null ? Infinity : time - knife.grabbedAt;
    return {
        aligned: smoothProgress(elapsed, KNIFE_ALIGN_SEC),
        lowered: smoothProgress(elapsed - KNIFE_ALIGN_SEC, KNIFE_LOWER_SEC),
    };
}

function followThrough(line, knife, progress) {
    if (knife?.releasedFrom) {
        const { aligned, lowered } = knifeEngagement(knife, knife.releasedAt);
        const destination = strokeAlong(line, knife.releasedFrom, knife);
        const from = lerp(line.end, destination, lowered);
        const turn = (1 - aligned) * KNIFE_ALIGN_SEC / CUT_FOLLOW_THROUGH_SEC;
        const travel = clamp((progress - turn) / (RELEASE_REACH - turn), 0, 1);
        const retreat = clamp((progress - RELEASE_REACH) / (1 - RELEASE_REACH), 0, 1);
        const reached = lerp(from, destination, travel);
        return {
            along: lerp(reached, line.end, retreat),
            cutAlong: reached,
            aligned: turn > 0 && progress < turn ? lerp(aligned, 1, progress / turn) : 1,
            lowered: lerp(lowered, 1, travel) * (1 - retreat),
        };
    }
    const turn = clamp(progress / PORTION_REST_END, 0, 1);
    const travel = clamp((progress - PORTION_REST_END) / (PORTION_STROKE_END - PORTION_REST_END), 0, 1);
    const lift = clamp((progress - PORTION_STROKE_END) / (1 - PORTION_STROKE_END), 0, 1);
    const cutAlong = lerp(line.end, line.start, travel);
    return { along: cutAlong, cutAlong, aligned: turn, lowered: travel > 0 ? 1 - lift : 0 };
}

export function cutKnifeExiting(state, age) {
    const impact = state.lastImpact;
    return impact?.type === 'cut' && state.t + age - impact.at < CUT_FOLLOW_THROUGH_SEC;
}

function drawMovingKnife(ctx, atlas, pose, lowered, from, elapsed, duration = CUT_PICKUP_SEC) {
    if (from && elapsed < duration) {
        const progress = smoothProgress(elapsed, duration);
        pose = moveKnife(from.pose, pose, progress);
        lowered = lerp(from.lowered, lowered, progress);
    }
    return drawTopdownKnife(ctx, atlas, pose, lowered);
}

function guideOnStock(line, stock, geometry) {
    if (!stock?.outline || line.axis !== stock.axis || line.slope) return line;
    const crossOffset = line.axis === 'x' ? geometry?.x ?? 0 : geometry?.y ?? 0;
    const crossScale = line.axis === 'x' ? geometry?.scaleX ?? 1 : geometry?.scaleY ?? 1;
    const spans = cutSilhouette(stock, (line.at - crossOffset) / crossScale);
    if (!spans.length) return line;
    const alongOffset = line.axis === 'x' ? geometry?.y ?? 0 : geometry?.x ?? 0;
    const alongScale = line.axis === 'x' ? geometry?.scaleY ?? 1 : geometry?.scaleX ?? 1;
    let start = alongOffset + spans[0].top * alongScale;
    let end = alongOffset + spans.at(-1).bottom * alongScale;
    // На тонкой части продукта пунктир всё равно должен быть виден.
    if (end - start < MIN_GUIDE_PX) {
        start = clamp((start + end - MIN_GUIDE_PX) / 2, line.start, line.end - MIN_GUIDE_PX);
        end = start + MIN_GUIDE_PX;
    }
    return { ...line, start, end };
}

// Силуэт нарисованной заготовки нужен и жесту: пунктир режется по той же длине.
const drawnStocks = new Map();

function drawnStockKey({ p, productIndex }, stage) {
    const { product, mode } = p.products[productIndex];
    return `${product}.${mode}.${stage}`;
}

function visibleLine(line, state, geometry) {
    const stock = drawnStocks.get(drawnStockKey(state, Number(line.id.split(':')[0])));
    return guideOnStock(scaleCutLine(line, geometry), stock, geometry);
}

/** Видимые границы пунктира в координатах ядра. */
export function visibleCutSpans(state, geometry) {
    return Object.fromEntries(cutGuides(state).map(line => {
        const { start, end } = visibleLine(line, state, geometry);
        if (!geometry) return [line.id, { start, end }];
        const offset = line.axis === 'x' ? geometry.y : geometry.x;
        const scale = line.axis === 'x' ? geometry.scaleY : geometry.scaleX;
        return [line.id, { start: (start - offset) / scale, end: (end - offset) / scale }];
    }));
}

export function drawCutKnife(ctx, atlas, state, knife, age, drawFood, time, parkAtResult, guideAlpha = 1, geometry, stock, strokeGeometry = geometry) {
    const plan = state.p.products[state.productIndex];
    const incisions = [];
    const finishedWedge = plan.mode === 'wedge' && state.phase === 'done';
    const separatingWedge = finishedWedge && state.t + age > state.cuts.at(-1).time;
    const firstWedgeCut = plan.mode === 'wedge' && state.stage > 0 && !separatingWedge
        ? scaleCutLine({ ...cutLines({ ...state, stage: 0 })[0], at: state.cuts[0].at }, geometry) : null;
    if (firstWedgeCut) incisions.push({ line: firstWedgeCut, along: firstWedgeCut.start });
    const impact = state.lastImpact;
    const impactAge = impact ? state.t + age - impact.at : Infinity;
    if (stock !== null) drawnStocks.set(drawnStockKey(state, state.stage), stock);
    const [nextLine, ...otherLines] = cutGuides(state).map(line => visibleLine(line, state, geometry));
    const swing = knife?.swing ?? knife;
    const startsOnCounter = knife?.startsOnCounter;
    if (!knife?.grabbed && cutKnifeExiting(state, age)) {
        const { id, at } = state.cuts.at(-1);
        const stage = Number(id.split(':')[0]);
        const guide = cutLines({ ...state, stage }).find(candidate => candidate.id === id);
        const line = visibleLine({ ...guide, at }, state, strokeGeometry);
        const progress = impactAge / CUT_FOLLOW_THROUGH_SEC;
        const { along, cutAlong, aligned, lowered } = followThrough(line, swing, progress);
        const guideEnd = swing?.releasedFrom ? RELEASE_REACH : PORTION_STROKE_END;
        if (!finishedWedge && progress < guideEnd) {
            if (firstWedgeCut && stage === 0) incisions[0].along = cutAlong;
            else incisions.push({ line, along: cutAlong });
        }
        drawIncisions(ctx, drawFood, incisions);
        const contact = cutLinePoint(line, along);
        if (!finishedWedge && progress < guideEnd) drawGuide(ctx, line, cutAlong);
        let pose = engagedPose(line, contact, aligned, restsOnCounter(state, startsOnCounter, state.hits - 1));
        if (parkAtResult || nextLine) {
            const returnProgress = smoothProgress(progress - RETURN_TO_COUNTER_START, 1 - RETURN_TO_COUNTER_START);
            const rest = parkAtResult || restsOnCounter(state) ? COUNTER_REST : cutKnifePose(nextLine);
            pose = moveKnife(pose, rest, returnProgress);
        }
        return drawMovingKnife(ctx, atlas, pose, lowered, swing?.from, impactAge);
    } else if (nextLine) {
        const from = knife?.grabbed && knife.points[0];
        const { aligned, lowered } = from ? knifeEngagement(knife, time) : { aligned: 0, lowered: 0 };
        const end = from ? strokeAlong(nextLine, from, knife) : nextLine.end;
        const along = lerp(nextLine.end, end, lowered);
        const contact = cutLinePoint(nextLine, along);
        incisions.push({ line: nextLine, along });
        drawIncisions(ctx, drawFood, incisions);
        if (stock !== null) {
            drawGuide(ctx, nextLine, along, guideAlpha);
            for (const line of otherLines) drawGuide(ctx, line, line.end, guideAlpha);
        }
        const pose = from && knife.direct
            ? poseAtTip(knife, rotation(nextLine), true)
            : engagedPose(nextLine, contact, aligned, restsOnCounter(state, startsOnCounter));
        if (impactAge < BALANCE.cut.impactSec && impact.type === 'knock') {
            ctx.fillStyle = PAL.cream;
            ctx.fillRect(Math.round(impact.x) - 2, Math.round(impact.y), 5, 1);
            if (!from) return drawMovingKnife(ctx, atlas, pose, lowered, swing?.from, impactAge);
        }
        return drawTopdownKnife(ctx, atlas, pose, lowered);
    } else if (parkAtResult) {
        return drawTopdownKnife(ctx, atlas, COUNTER_REST, 0);
    }
}
