import { wholeScoopArt } from './scoop-masks.js?v=0.13.1';
import { SCENE_SCALE, snapToScenePixel } from './scene-canvas.js?v=0.13.1';

const SCOOP_TRANSFER_SEC = .56;
const SHORT_SCOOP_TRANSFER_SEC = .32;
const SCOOP_LAYOUTS = new Set([
    'caesar', 'olivier', 'pilaf', 'salad', 'wok', 'buckwheat', 'pasta',
    'noodles_serve', 'thirteen_noodles_serve',
]);
const RETURN_SHARE = .24;
const SCOOP_LIFT_PX = 26;
const SOURCE_RIM_OVERLAP_PX = 4;
const POT_RIM_OVERLAP_PX = 8;
const PILAF_RIM_OVERLAP_PX = 10;
const CONTACT_ALPHA = 144;
const MAX_CONTOUR_SETTLE_PX = 8;
const REACH_BELOW_RIM_PX = 2;
const SETTLE_LIFT_SHARE = .60;
const SPOON = { frame: 'mix.spoon.stir', angle: -.27, wellX: 0, left: -10, right: 12, lipY: 1, depth: 6.5 };
const LADLE = { frame: 'serve.ladle', angle: 0, wellX: -11, left: -13, right: 13, lipY: 0, depth: 10 };
const shapes = new WeakMap();

export function scoopSlot(layout) {
    if (layout === 'meatballs_mash') return 1;
    if (SCOOP_LAYOUTS.has(layout) || /^(carbonara|mashed_potatoes)_/.test(layout)) return 0;
    return -1;
}

export const scoopDuration = layout => layout === 'pasta' ? SHORT_SCOOP_TRANSFER_SEC : SCOOP_TRANSFER_SEC;
export const scoopCount = layout => layout === 'meatballs_mash' ? 2 : 3;

const lerp = (from, to, progress) => from + (to - from) * progress;

function cropPiece(image, layer, { left, top, right, bottom }) {
    const canvas = document.createElement('canvas');
    canvas.width = right - left;
    canvas.height = bottom - top;
    const ctx = canvas.getContext('2d');
    const cropped = ctx.createImageData(canvas.width, canvas.height);
    const floor = new Uint16Array(canvas.width);
    for (let y = top; y < bottom; y++) {
        const offset = (y * image.width + left) * 4;
        const row = image.data.subarray(offset, offset + canvas.width * 4);
        cropped.data.set(row, (y - top) * canvas.width * 4);
        for (let x = 0; x < canvas.width; x++) {
            if (row[x * 4 + 3] >= CONTACT_ALPHA) floor[x] = y + 1;
        }
    }
    ctx.putImageData(cropped, 0, 0);
    return { canvas, layer, floor, x: left / SCENE_SCALE, y: top / SCENE_SCALE,
        w: canvas.width / SCENE_SCALE, h: canvas.height / SCENE_SCALE };
}

function paintedPieces(sprite, painters) {
    const { left, top, width, height } = sprite;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const pieces = [];
    for (const { layer, draw } of painters) {
        ctx.save();
        ctx.setTransform(SCENE_SCALE, 0, 0, SCENE_SCALE, -left, -top);
        draw(ctx);
        ctx.restore();
        const image = ctx.getImageData(0, 0, width, height);
        let xMin = width;
        let yMin = height;
        let xMax = 0;
        let yMax = 0;
        for (let index = 0; index < width * height; index++) {
            if (!image.data[index * 4 + 3]) continue;
            const x = index % width;
            const y = Math.floor(index / width);
            xMin = Math.min(xMin, x);
            yMin = Math.min(yMin, y);
            xMax = Math.max(xMax, x + 1);
            yMax = y + 1;
        }
        if (xMax) {
            const bounds = { left: xMin, top: yMin, right: xMax, bottom: yMax };
            pieces.push(cropPiece({ width, data: image.data }, layer, bounds));
        }
        ctx.clearRect(0, 0, width, height);
    }
    return pieces;
}

function bottomOf(pieces) {
    return Math.max(...pieces.map(piece => piece.y + piece.h));
}

function packSpoon(pieces, ladle, broadSpoon) {
    if (!pieces.length) return null;
    const left = Math.min(...pieces.map(piece => piece.x));
    const right = Math.max(...pieces.map(piece => piece.x + piece.w));
    const bottom = bottomOf(pieces);
    const center = (left + right) / 2;
    const tool = ladle ? LADLE : SPOON;
    const maxScale = broadSpoon ? 1.7 : 1.45;
    const wellWidth = (tool.right - tool.left) * maxScale;
    const widest = Math.max(...pieces.map(piece => piece.w));
    const spread = Math.max(.18, Math.min(.80, (wellWidth - widest) / Math.max(1, right - left - widest)));
    for (const piece of pieces) {
        const midpoint = piece.x + piece.w / 2;
        piece.spoonX = center + (midpoint - center) * spread - piece.w / 2;
        piece.spoonY = piece.y;
    }
    const spoonLeft = Math.min(...pieces.map(piece => piece.spoonX));
    const spoonRight = Math.max(...pieces.map(piece => piece.spoonX + piece.w));
    const spoonBottom = Math.max(...pieces.map(piece => piece.spoonY + piece.h));
    return { pieces, x: center, bottom, spoonX: (spoonLeft + spoonRight) / 2,
        spoonBottom, scale: Math.min(maxScale, Math.max(.9, (spoonRight - spoonLeft + 5) / (tool.right - tool.left))) };
}

function drawPieces(ctx, pieces, x, y, spoon = false, settle) {
    for (const piece of pieces) {
        const left = x + (spoon ? piece.spoonX : piece.x);
        const top = y + (spoon ? piece.spoonY : piece.y) + (settle?.(piece) ?? 0);
        ctx.drawImage(piece.canvas, 0, 0, piece.canvas.width, piece.canvas.height,
            snapToScenePixel(left), snapToScenePixel(top), piece.w, piece.h);
    }
}

function rimOverlap(layout, ladle) {
    if (layout === 'pilaf') return PILAF_RIM_OVERLAP_PX;
    return ladle ? POT_RIM_OVERLAP_PX : SOURCE_RIM_OVERLAP_PX;
}

function sourceSettle(pieces, sprite, opening, overlap) {
    if (!pieces.length) return new Map();
    const height = sprite.height / SCENE_SCALE;
    const sink = Math.max(0, height - bottomOf(pieces));
    if (!opening) return new Map(pieces.map(piece => [piece, sink]));

    const floor = new Uint16Array(sprite.width);
    for (const piece of pieces) {
        const left = piece.x * SCENE_SCALE;
        piece.floor.forEach((y, x) => { floor[left + x] = Math.max(floor[left + x], y); });
    }
    const contact = Float32Array.from(floor, (y, x) => {
        if (!y) return 0;
        const across = (x + .5 - sprite.width / 2) / (opening.w * SCENE_SCALE / 2);
        const curve = Math.sqrt(Math.max(0, 1 - across ** 2));
        const rimDrop = (opening.front - opening.y) * (1 - curve);
        const gap = height - y / SCENE_SCALE - overlap - rimDrop + REACH_BELOW_RIM_PX;
        return Math.max(0, Math.min(gap - sink, MAX_CONTOUR_SETTLE_PX));
    });
    return new Map(pieces.map(piece => {
        const left = piece.x * SCENE_SCALE;
        const under = contact.subarray(left, left + piece.canvas.width);
        const local = under.reduce((sum, drop) => sum + drop, 0) / under.length;
        return [piece, sink + local];
    }));
}

function authoredScoopArt(sprite, { count, paintPieces, ladle, broadSpoon, sourceOpening, layout }) {
    const pieces = paintedPieces(sprite, paintPieces);
    const source = Array.from({ length: count + 1 }, (_, index) => pieces.filter(piece => piece.layer >= index));
    const plate = Array.from({ length: count + 1 }, (_, index) => pieces.filter(piece => piece.layer < index));
    const spoons = Array.from({ length: count }, (_, index) => {
        const portion = packSpoon(pieces.filter(piece => piece.layer === index), ladle, broadSpoon);
        if (!portion) return null;
        return { ...portion, draw(ctx) {
            drawPieces(ctx, portion.pieces, -portion.spoonX, -portion.spoonBottom, true);
        } };
    });
    const overlap = rimOverlap(layout, ladle);
    const settle = source.map((remaining, index) => index ? sourceSettle(remaining, sprite, sourceOpening, overlap) : new Map());
    return {
        spoons,
        originDrop(index, portion) {
            const drops = settle[index];
            return portion.pieces.reduce((sum, piece) => sum + (drops.get(piece) ?? 0), 0) / portion.pieces.length;
        },
        drawSource(ctx, point, index, removed, ease) {
            if (removed === count) return;
            drawPieces(ctx, source[removed], point.x, point.y, false,
                piece => lerp(settle[index].get(piece) ?? 0, settle[removed].get(piece) ?? 0, ease));
        },
        drawPlate(ctx, point, landed) {
            drawPieces(ctx, plate[landed], point.x, point.y);
        },
    };
}

function readArt(sprite, options) {
    if (!shapes.has(sprite)) {
        const { layout, ladle, paintPieces } = options;
        const tool = ladle ? LADLE : SPOON;
        const art = paintPieces ? authoredScoopArt(sprite, options) : wholeScoopArt(sprite, {
            ...options, wellWidth: tool.right - tool.left, overlap: rimOverlap(layout, ladle),
        });
        shapes.set(sprite, art);
    }
    return shapes.get(sprite);
}

function drawToolFront(ctx, atlas, tool) {
    const { frame, wellX, left, right, lipY, depth } = tool;
    ctx.beginPath();
    ctx.moveTo(wellX + left, lipY);
    ctx.bezierCurveTo(wellX + left * .72, lipY + depth, wellX + right * .72, lipY + depth, wellX + right, lipY);
    ctx.lineTo(wellX + right, lipY + 2 * depth);
    ctx.lineTo(wellX + left, lipY + 2 * depth);
    ctx.closePath();
    ctx.clip();
    atlas.draw(ctx, frame, 0, 0);
}

function drawLoadedTool(ctx, atlas, point, portion, scale, tool, angle, loaded) {
    ctx.save();
    ctx.translate(point.x, point.y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    ctx.translate(-tool.wellX, 0);
    atlas.draw(ctx, tool.frame, 0, 0);
    if (loaded) {
        ctx.save();
        ctx.translate(tool.wellX, tool.lipY + tool.depth * (portion.fillDepth ?? .92));
        ctx.scale(1 / scale, 1 / scale);
        ctx.rotate(-angle);
        portion.draw(ctx);
        ctx.restore();
        drawToolFront(ctx, atlas, tool);
    }
    ctx.restore();
}

export function servingScoops(sprite, progress, { count = 3, layout = '', ladle = false, sourceOpening, plateOpening,
    paintPieces, broadSpoon = false } = {}) {
    const plate = { x: sprite.left / SCENE_SCALE, y: sprite.top / SCENE_SCALE };
    const position = Math.min(count, Math.max(0, progress * count));
    const index = Math.floor(position);
    const outbound = 1 - RETURN_SHARE;
    const cycle = position - index;
    const returning = cycle >= outbound;
    const landed = index + Number(returning);
    const loaded = cycle > 0 && !returning;
    const removed = landed + Number(loaded);
    const art = readArt(sprite, { count, layout, plateOpening, paintPieces, ladle, broadSpoon, sourceOpening });
    const portion = art.spoons[index];
    const landing = portion && { x: plate.x + portion.x, y: plate.y + portion.bottom };
    const lift = Math.min(1, cycle / (outbound * SETTLE_LIFT_SHARE));
    const ease = loaded ? lift ** 2 * (3 - 2 * lift) : 1;

    function sourcePosition(point, drop) {
        let foot = point.y;
        if (sourceOpening) foot = sourceOpening.front + rimOverlap(layout, ladle);
        return { x: point.x - sprite.width / (2 * SCENE_SCALE), y: foot - sprite.height / SCENE_SCALE + drop };
    }

    return {
        settled: landed === count,
        landing,
        drawSource(ctx, point) {
            art.drawSource(ctx, sourcePosition(point, 0), index, removed, ease);
        },
        drawPlate(ctx) {
            art.drawPlate(ctx, plate, landed);
        },
        drawFlight(ctx, atlas, point, drag) {
            if (!cycle || !portion) return;
            const travel = returning ? 1 - (cycle - outbound) / RETURN_SHARE : cycle / outbound;
            const tool = ladle ? LADLE : SPOON;
            const { scale } = portion;
            const arc = Math.sin(Math.PI * travel);
            const source = sourcePosition(point, art.originDrop(index, portion));
            const origin = portion.origin ?? portion;
            const y = lerp(source.y + origin.bottom, landing.y, travel) - SCOOP_LIFT_PX * arc;
            const x = lerp(source.x + origin.x, landing.x, travel);
            const contact = drag ?? { x, y };
            const angle = tool.angle - .25 * travel ** 5;
            const well = { x: contact.x, y: contact.y - (tool.lipY + tool.depth) * scale };
            drawLoadedTool(ctx, atlas, well, portion, scale, tool, angle, loaded);
        },
    };
}
