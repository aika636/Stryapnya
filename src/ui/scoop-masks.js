import { clipVesselFood } from './dish-fit.js?v=0.13.2';
import { SCENE_SCALE, snapToScenePixel } from './scene-canvas.js?v=0.13.2';

function pixelEdgeCost(pixels, first, second) {
    if (!pixels[first + 3] || !pixels[second + 3]) return 0;
    const contrast = Math.abs(pixels[first] - pixels[second])
        + Math.abs(pixels[first + 1] - pixels[second + 1])
        + Math.abs(pixels[first + 2] - pixels[second + 2]);
    return 3 / (1 + contrast / 32);
}

const HEAP_GUIDE_WEIGHT = .12;
const HEAP_GUIDE_TOLERANCE_PX = 4;
const HEAP_SLOPE = .85;

function heapEdges(pixels, width, height) {
    const edges = new Float32Array(width * (height + 1));
    for (let y = 1; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const offset = (y * width + x) * 4;
            edges[y * width + x] = pixelEdgeCost(pixels, offset, offset - width * 4);
        }
    }
    return edges;
}

function heapGuide(width, height, center) {
    const halfWidth = Math.max(width * center, width * (1 - center));
    const rise = Math.min(height * .42, halfWidth * HEAP_SLOPE / 2);
    return Float32Array.from({ length: width }, (_, x) => {
        const distance = (x - (width - 1) * center) / halfWidth;
        return rise * distance ** 2;
    });
}

function traceHeap(edges, guide, width, height, level, below) {
    const predecessor = new Int8Array(width * (height + 1));
    let previous = new Float32Array(height + 1);
    let current = new Float32Array(height + 1);
    for (let x = 0; x < width; x++) {
        const target = level + guide[x];
        for (let y = 0; y <= height; y++) {
            let best = y;
            if (y && previous[y - 1] + .1 < previous[best]) best = y - 1;
            if (y < height && previous[y + 1] + .1 < previous[best]) best = y + 1;
            if (y > 1 && previous[y - 2] + .35 < previous[best]) best = y - 2;
            if (y < height - 1 && previous[y + 2] + .35 < previous[best]) best = y + 2;
            const offset = y * width + x;
            const distance = (y - target) / HEAP_GUIDE_TOLERANCE_PX;
            predecessor[offset] = best - y;
            current[y] = below && y > below[x] ? Infinity :
                previous[best] + edges[offset] + HEAP_GUIDE_WEIGHT * distance ** 2;
        }
        [previous, current] = [current, previous];
    }
    let y = 0;
    for (let row = 1; row <= height; row++) {
        if (previous[row] < previous[y]) y = row;
    }
    const contour = new Uint16Array(width);
    for (let x = width - 1; x >= 0; x--) {
        contour[x] = y;
        y += predecessor[y * width + x];
    }
    return contour;
}

function visibleArea(pixels, width, height, floor) {
    const area = new Uint32Array(width * (height + 1));
    for (let x = 0; x < width; x++) {
        const bottom = floor ? floor[x] : height;
        for (let y = height - 1; y >= 0; y--) {
            const index = y * width + x;
            const alpha = y < bottom ? pixels[index * 4 + 3] : 0;
            area[index] = alpha + area[index + width];
        }
    }
    return area;
}

function heapMasks(pixels, width, height) {
    const edges = heapEdges(pixels, width, height);
    return {
        contour(share, center, floor, below) {
            const area = visibleArea(pixels, width, height, floor);
            const target = area.subarray(0, width).reduce((sum, alpha) => sum + alpha, 0) * share;
            const guide = heapGuide(width, height, center);
            let low = -height;
            let high = height;
            let best;
            let bestError = Infinity;
            while (low <= high) {
                const level = Math.floor((low + high) / 2);
                const contour = traceHeap(edges, guide, width, height, level, below);
                const size = contour.reduce((sum, y, x) => sum + area[y * width + x], 0);
                const error = Math.abs(target - size);
                if (error < bestError) {
                    best = contour;
                    bestError = error;
                }
                if (size > target) low = level + 1;
                else high = level - 1;
            }
            return best;
        },
    };
}

const HEAP_CENTERS = [.48, .55];
const FOOD_ALPHA = 144;
const OUTSIDE_HEAP = 255;
const SIDES = [[-1, 0], [1, 0], [0, -1], [0, 1]];
const CORNERS = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
const NEIGHBORS = [...SIDES, ...CORNERS];
const SPOON_CENTER_RANGE = .17;
const SPOON_RADIUS_Y_SHARE = .48;
const SPOON_FILL_DEPTH = .46;
const SPOON_MAX_SCALE = 1.45;
const SPOON_MARGIN_PX = 4;
const SPOON_FIT_STEP_TEXELS = 3;
const BACON_VISIBLE_SAMPLES = 18;
const PILAF_INITIAL_SINK_RIM_DEPTHS = 1.25;

function rimFloor(opening, left, top, width, height) {
    return Int16Array.from({ length: width }, (_, x) => {
        if (!opening) return height;
        const across = ((left + x + .5) / SCENE_SCALE - opening.x) / (opening.w / 2);
        if (Math.abs(across) >= 1) return -height;
        const rim = opening.y + (opening.front - opening.y) * Math.sqrt(1 - across ** 2);
        return Math.round(rim * SCENE_SCALE - top);
    });
}

function clippedFood(image, food, opening, left, top) {
    const { width, height, data } = image;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!opening || !ctx.drawImage) {
        return () => Uint8Array.from({ length: width * height }, (_, index) => Number(data[index * 4 + 3] >= FOOD_ALPHA));
    }
    return drop => {
        const y = top + drop;
        ctx.setTransform(SCENE_SCALE, 0, 0, SCENE_SCALE, -left, -y);
        ctx.clearRect(left / SCENE_SCALE, y / SCENE_SCALE, width / SCENE_SCALE, height / SCENE_SCALE);
        clipVesselFood(ctx, opening, () => blit(ctx, food, left / SCENE_SCALE, y / SCENE_SCALE));
        const clipped = ctx.getImageData(0, 0, width, height).data;
        return Uint8Array.from({ length: width * height }, (_, index) => Number(clipped[index * 4 + 3] >= FOOD_ALPHA));
    };
}

function sourceDrops(image, floor, count) {
    const { width, height, data } = image;
    const histogram = new Uint32Array(height + 1);
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const depth = Math.min(height, floor[x] - y);
            if (depth > 0) histogram[depth] += data[(y * width + x) * 4 + 3];
        }
    }
    const area = histogram.reduce((sum, alpha) => sum + alpha, 0);
    const drops = [0];
    let visible = area;
    let drop = 0;
    for (let index = 1; index <= count; index++) {
        const target = area * (1 - index / count);
        while (visible > target && drop < height) {
            drop++;
            visible -= histogram[drop];
        }
        drops.push(drop);
    }
    return drops;
}

function maskCanvas(image, left, top, width, height, contains) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    const masked = ctx.createImageData(width, height);
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const sourceX = left + x;
            const sourceY = top + y;
            if (!contains(sourceX, sourceY)) continue;
            const read = (sourceY * image.width + sourceX) * 4;
            const write = (y * width + x) * 4;
            masked.data.set(image.data.subarray(read, read + 4), write);
        }
    }
    ctx.putImageData(masked, 0, 0);
    return canvas;
}

function blit(ctx, canvas, x, y, height = canvas.height) {
    if (height <= 0) return;
    ctx.drawImage(canvas, 0, 0, canvas.width, height, snapToScenePixel(x), snapToScenePixel(y),
        canvas.width / SCENE_SCALE, height / SCENE_SCALE);
}

function visitNeighbors(index, width, height, directions, visit) {
    const x = index % width;
    const y = Math.floor(index / width);
    for (const [dx, dy] of directions) {
        if (x + dx < 0 || x + dx >= width || y + dy < 0 || y + dy >= height) continue;
        visit(index + dy * width + dx);
    }
}

function fillPinholes({ data, width, height }, solid) {
    const size = width * height;
    const seen = new Uint8Array(size);
    const edge = [];
    function mark(index) {
        if (seen[index] || data[index * 4 + 3] >= FOOD_ALPHA) return;
        seen[index] = 1;
        edge.push(index);
    }
    for (let x = 0; x < width; x++) {
        mark(x);
        mark(size - width + x);
    }
    for (let y = 0; y < height; y++) {
        mark(y * width);
        mark(y * width + width - 1);
    }
    for (let read = 0; read < edge.length; read++) visitNeighbors(edge[read], width, height, SIDES, mark);

    // Заполняем прозрачные проколы исходника соседним цветом, чтобы сквозь горку не просвечивало дно.
    const filled = [];
    function fill(index, from) {
        if (seen[index] || data[index * 4 + 3] >= FOOD_ALPHA || data[from * 4 + 3] < FOOD_ALPHA) return;
        data.copyWithin(index * 4, from * 4, from * 4 + 4);
        solid[index] = 1;
        filled.push(index);
    }
    for (let index = 0; index < size; index++) {
        if (!seen[index] && data[index * 4 + 3] < FOOD_ALPHA) {
            visitNeighbors(index, width, height, SIDES, neighbor => fill(index, neighbor));
        }
    }
    for (let read = 0; read < filled.length; read++) {
        const index = filled[read];
        visitNeighbors(index, width, height, SIDES, neighbor => fill(neighbor, index));
    }
}

function connectedAreas(width, height, hasPixel) {
    const seen = new Uint8Array(width * height);
    const areas = [];
    for (let index = 0; index < seen.length; index++) {
        if (seen[index] || !hasPixel(index)) continue;
        const area = [index];
        seen[index] = 1;
        for (let read = 0; read < area.length; read++) {
            const point = area[read];
            const x = point % width;
            const y = Math.floor(point / width);
            for (let row = Math.max(0, y - 1); row <= Math.min(height - 1, y + 1); row++) {
                for (let column = Math.max(0, x - 1); column <= Math.min(width - 1, x + 1); column++) {
                    const neighbor = row * width + column;
                    if (seen[neighbor] || !hasPixel(neighbor)) continue;
                    seen[neighbor] = 1;
                    area.push(neighbor);
                }
            }
        }
        areas.push(area);
    }
    return areas.sort((first, second) => second.length - first.length);
}

function followFoodEdges(image, bands, count, visible, foodBody) {
    const { width, height } = image;
    const [main = [], ...rims] = connectedAreas(width, height, index => visible[index] && foodBody[index]);
    for (const index of rims.flat()) {
        bands[index] = OUTSIDE_HEAP;
        visible[index] = 0;
    }
    const solid = new Uint8Array(width * height);
    main.forEach(index => { solid[index] = 1; });
    const islands = [];
    const anchored = new Uint8Array(solid.length).fill(OUTSIDE_HEAP);
    for (let layer = 0; layer < count; layer++) {
        const [body = [], ...loose] = connectedAreas(width, height, index => solid[index] && bands[index] === layer);
        body.forEach(index => { anchored[index] = layer; });
        islands.push(...loose);
    }
    // У границы черпака оставляем выступ вместе с той частью горки, к которой он примыкает.
    while (islands.length) {
        for (let part = islands.length - 1; part >= 0; part--) {
            const island = islands[part];
            const touching = new Uint16Array(count);
            for (const index of island) {
                visitNeighbors(index, width, height, NEIGHBORS, neighbor => {
                    const layer = anchored[neighbor];
                    if (layer !== OUTSIDE_HEAP) touching[layer]++;
                });
            }
            const most = Math.max(...touching);
            if (!most) continue;
            const layer = touching.indexOf(most);
            for (const index of island) {
                bands[index] = layer;
                anchored[index] = layer;
            }
            islands.splice(part, 1);
        }
    }
}

function spoonProfile(radiusX, radiusY) {
    return Float32Array.from({ length: radiusX * 2 + 1 }, (_, x) => {
        const across = (x - radiusX) / Math.max(1, radiusX);
        return Math.sqrt(1 - across ** 2) * radiusY;
    });
}

function baconColor(data, offset) {
    const red = data[offset];
    const green = data[offset + 1];
    const blue = data[offset + 2];
    return red - green > 36 && red - green > 1.15 * (green - blue);
}

function spoonFragment(image, upper, lower, bands, visible, layer, wellWidth, carbonara) {
    const preferredX = carbonara ? .57 : .5;
    const centerRange = SPOON_CENTER_RANGE;
    const { width, height, data } = image;
    const radiusX = Math.min(Math.floor((width - 1) / 2), Math.round(wellWidth * SCENE_SCALE * .58));
    const radiusY = Math.max(1, Math.round(radiusX * SPOON_RADIUS_Y_SHARE));
    const profile = spoonProfile(radiusX, radiusY);
    const leftmost = Math.max(radiusX, Math.floor((width - 1) * (preferredX - centerRange)));
    const rightmost = Math.min(width - 1 - radiusX, Math.ceil(width * (preferredX + centerRange)));
    let bestScore = -Infinity;
    let centerX = leftmost;
    let centerY = Math.floor(height / 2);
    for (let x = leftmost; x <= rightmost; x += SPOON_FIT_STEP_TEXELS) {
        for (let y = upper[x]; y < lower[x]; y += SPOON_FIT_STEP_TEXELS) {
            let filled = 0;
            let bacon = 0;
            for (let across = 0; across < profile.length; across += 2) {
                const column = x + across - radiusX;
                const top = Math.max(upper[column], Math.ceil(y - profile[across]));
                const bottom = Math.min(lower[column], Math.floor(y + profile[across]) + 1);
                for (let row = top; row < bottom; row += 2) {
                    const index = row * width + column;
                    if (!visible[index] || bands[index] !== layer) continue;
                    const offset = index * 4;
                    filled += data[offset + 3];
                    if (carbonara && baconColor(data, offset)) bacon++;
                }
            }
            const distance = Math.abs(x - width * preferredX) / width;
            const ingredients = Math.min(bacon, BACON_VISIBLE_SAMPLES) * 255;
            const score = (filled + ingredients) * (1 - distance);
            if (score <= bestScore) continue;
            bestScore = score;
            centerX = x;
            centerY = y;
        }
    }

    const left = centerX - radiusX;
    const top = Math.max(0, centerY - radiusY);
    const bottom = Math.min(height, centerY + radiusY + 1);
    const [body = []] = connectedAreas(profile.length, bottom - top, index => {
        const x = index % profile.length;
        const y = top + Math.floor(index / profile.length);
        const pixel = y * width + left + x;
        const edge = profile[x];
        return bands[pixel] === layer && visible[pixel] &&
            y >= centerY - edge * (.9 + .1 * Math.cos((left + x) * .74)) && y <= centerY + edge;
    });
    const mask = new Uint8Array(profile.length * (bottom - top));
    body.forEach(index => { mask[index] = 1; });
    const fragment = maskCanvas(image, left, top, profile.length, bottom - top,
        (x, y) => mask[(y - top) * profile.length + x - left]);
    const scale = Math.min(SPOON_MAX_SCALE, (fragment.width / SCENE_SCALE + SPOON_MARGIN_PX) / wellWidth);
    const foot = top + Math.floor(body.reduce((last, index) => Math.max(last, index), 0) / profile.length) + 1;
    return {
        x: centerX / SCENE_SCALE,
        bottom: foot / SCENE_SCALE,
        scale,
        fillDepth: SPOON_FILL_DEPTH,
        draw(ctx) {
            blit(ctx, fragment, -radiusX / SCENE_SCALE, (top - foot) / SCENE_SCALE);
        },
    };
}

export function wholeScoopArt(sprite, { count, layout, sourceOpening, plateOpening, wellWidth, overlap }) {
    const { canvas, left, top, width, height } = sprite;
    const image = canvas.getContext('2d').getImageData(left, top, width, height);
    const [original = []] = connectedAreas(width, height, index => image.data[index * 4 + 3] >= FOOD_ALPHA);
    const foodBody = new Uint8Array(width * height);
    original.forEach(index => { foodBody[index] = 1; });
    fillPinholes(image, foodBody);
    const food = maskCanvas(image, 0, 0, width, height, () => true);
    const floor = rimFloor(plateOpening, left, top, width, height);
    const heap = heapMasks(image.data, width, height);
    const contours = [Uint16Array.from(floor, value => Math.max(0, Math.min(height, value)))];
    for (let index = 1; index < count; index++) {
        contours.push(heap.contour(index / count, HEAP_CENTERS[index - 1], floor, contours[index - 1]));
    }
    contours.push(new Uint16Array(width));
    const visible = clippedFood(image, food, plateOpening, left, top)(0);
    const bands = new Uint8Array(width * height);
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const index = y * width + x;
            bands[index] = contours.findIndex((contour, index) => index > 0 && y >= contour[x]) - 1;
        }
    }
    followFoodEdges(image, bands, count, visible, foodBody);
    const plate = contours.slice(1).map((_, layer) => maskCanvas(image, 0, 0, width, height,
        (x, y) => bands[y * width + x] <= layer));
    const carbonara = layout.startsWith('carbonara_');
    const spoons = contours.slice(1).map((upper, index) =>
        spoonFragment(image, upper, contours[index], bands, visible, index, wellWidth, carbonara));

    const sourceLeft = sourceOpening ? sourceOpening.x * SCENE_SCALE - width / 2 : 0;
    const initialSink = layout === 'pilaf' && sourceOpening ?
        Math.round((sourceOpening.front - sourceOpening.y) * SCENE_SCALE * PILAF_INITIAL_SINK_RIM_DEPTHS) : 0;
    const sourceTop = sourceOpening ? (sourceOpening.front + overlap) * SCENE_SCALE - height + initialSink : 0;
    const floorAtSource = rimFloor(sourceOpening, sourceLeft, sourceTop, width, height);
    const levels = sourceDrops(image, floorAtSource, count);
    const visibleSource = clippedFood(image, food, sourceOpening, Math.round(sourceLeft), Math.round(sourceTop));
    let lastDrop = -1;
    let sourceFrame = food;

    function sourceAtDepth(drop) {
        if (!sourceOpening || !drop) return food;
        if (drop === lastDrop) return sourceFrame;
        lastDrop = drop;
        const visible = visibleSource(drop);
        const [, ...loose] = connectedAreas(width, height, index => foodBody[index] && visible[index]);
        if (!loose.length) {
            sourceFrame = food;
            return sourceFrame;
        }
        // Передний ободок может отсечь кончик от горки. Скрываем этот тексель вместе с ободком.
        const hidden = new Set(loose.flat());
        sourceFrame = maskCanvas(image, 0, 0, width, height, (x, y) => !hidden.has(y * width + x));
        return sourceFrame;
    }
    // Ложка входит сверху в видимую часть горки, даже когда осталась только верхушка.
    for (const [index, portion] of spoons.entries()) {
        portion.origin = { x: width / (2 * SCENE_SCALE),
            bottom: Math.min(height * .42, height - initialSink - levels[index]) / SCENE_SCALE };
    }

    return {
        spoons,
        originDrop: index => (initialSink + levels[index]) / SCENE_SCALE,
        drawSource(ctx, point, index, removed, ease) {
            if (index === count || removed === count && ease === 1) return;
            const drop = Math.round(levels[index] + (levels[removed] - levels[index]) * ease);
            if (drop === 0 && layout === 'pasta') {
                ctx.drawImage(canvas, left, top, width, height, snapToScenePixel(point.x), snapToScenePixel(point.y),
                    width / SCENE_SCALE, height / SCENE_SCALE);
                return;
            }
            blit(ctx, sourceAtDepth(drop), point.x, point.y + (initialSink + drop) / SCENE_SCALE,
                sourceOpening ? height : height - drop);
        },
        drawPlate(ctx, point, landed) {
            if (landed) blit(ctx, plate[landed - 1], point.x, point.y);
        },
    };
}
