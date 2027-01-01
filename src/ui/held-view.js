import { H, W } from './scene.js?v=0.13.2';

const NUDGE_PX = 2;
const MAX_PASSES = 12;
const STILL_PX = 0.05;
const SLACK_PX = 0.25;

// Холст-пустышка: ничего не рисует, только запоминает, куда легли спрайты.
function recorder(atlas) {
    const boxes = [];
    const stack = [];
    let matrix = [1, 0, 0, 1, 0, 0];
    const gradient = { addColorStop() {} };
    const point = (x, y) => [matrix[0] * x + matrix[2] * y + matrix[4], matrix[1] * x + matrix[3] * y + matrix[5]];
    function record(key, x, y, w, h, anchor) {
        const corners = [point(x, y), point(x + w, y), point(x, y + h), point(x + w, y + h)];
        const xs = corners.map(item => item[0]), ys = corners.map(item => item[1]);
        boxes.push({ key, left: Math.min(...xs), top: Math.min(...ys), right: Math.max(...xs), bottom: Math.max(...ys),
            ...anchor && { ...anchor, matrix } });
    }
    const methods = {
        save: () => stack.push(matrix),
        restore: () => { matrix = stack.pop() ?? matrix; },
        translate: (x, y) => { matrix = [...matrix.slice(0, 4), ...point(x, y)]; },
        scale: (x, y) => { const [a, b, c, d, tx, ty] = matrix; matrix = [a * x, b * x, c * y, d * y, tx, ty]; },
        rotate: angle => {
            const [a, b, c, d, tx, ty] = matrix, sin = Math.sin(angle), cos = Math.cos(angle);
            matrix = [a * cos + c * sin, b * cos + d * sin, c * cos - a * sin, d * cos - b * sin, tx, ty];
        },
        drawImage: (image, ...args) => {
            const [x, y, w = image.width, h = image.height] = args.length === 8 ? args.slice(4) : args;
            record(image, x, y, w, h);
        },
        createLinearGradient: () => gradient,
        createRadialGradient: () => gradient,
    };
    const ctx = new Proxy(methods, { get: (target, key) => target[key] ?? (() => {}) });
    const visible = (frame, x, y) => {
        const bounds = atlas.frameBounds?.(frame);
        if (bounds) record(frame, x + bounds.x, y + bounds.y, bounds.w, bounds.h, { x, y, zx: 1, zy: 1 });
    };
    return {
        boxes, ctx,
        atlas: {
            ...atlas,
            source: atlas.source ?? atlas,
            draw: (_, frame, x, y) => visible(frame, x, y),
            drawFrameBox: (_, frame, box) => {
                const bounds = atlas.frameBounds?.(frame);
                if (!bounds) return;
                const zx = box.w / bounds.frame.w, zy = box.h / bounds.frame.h;
                record(frame, box.x + (bounds.x - bounds.frame.x) * zx, box.y + (bounds.y - bounds.frame.y) * zy,
                    bounds.w * zx, bounds.h * zy, { x: box.x - bounds.frame.x * zx, y: box.y - bounds.frame.y * zy, zx, zy });
            },
            drawRegion: (_, frame, region, x, y) => record(frame, x, y, region.w, region.h),
        },
    };
}

export function dryRender(atlas, draw) {
    const dry = recorder(atlas);
    draw(dry.ctx, dry.atlas);
    return dry.boxes;
}

const same = (a, b) => a.key === b.key && Math.abs(a.left - b.left) < STILL_PX && Math.abs(a.top - b.top) < STILL_PX &&
    Math.abs(a.right - b.right) < STILL_PX && Math.abs(a.bottom - b.bottom) < STILL_PX;

function shiftInside(low, high, min, max) {
    if (low < min - SLACK_PX) return min - low;
    return high > max + SLACK_PX ? max - high : 0;
}

/**
 * Копия управления, в которой точка переноса сдвинута так, чтобы предмет в руке не выходил за видимую сцену.
 * Двигается только рисунок: попадание по-прежнему считается по пальцу.
 */
export function heldInView(atlas, controls, viewTop, draw) {
    let carry = controls?.carry;
    if (!carry || carry.x === carry.origin?.x && carry.y === carry.origin?.y) return controls;
    const view = {
        targetPortion: controls.targetPortion, grabbed: controls.grabbed, selected: controls.selected, onDish: controls.onDish,
    };
    const measure = point => dryRender(atlas, (ctx, sprites) => draw(ctx, sprites, { ...view, carry: point }));
    for (let pass = 0; pass < MAX_PASSES; pass++) {
        const now = measure(carry);
        const nudged = measure({ ...carry, x: carry.x + NUDGE_PX, y: carry.y + NUDGE_PX });
        // Вместе с пальцем сдвигается только то, что в руке.
        const held = now.filter(box => !nudged.some(other => same(box, other)));
        if (!held.length) break;
        const dx = shiftInside(Math.min(...held.map(box => box.left)), Math.max(...held.map(box => box.right)), 0, W);
        const dy = shiftInside(Math.min(...held.map(box => box.top)), Math.max(...held.map(box => box.bottom)), viewTop, H);
        if (!dx && !dy) break;
        carry = { ...carry, x: carry.x + dx, y: carry.y + dy };
    }
    return { ...view, carry };
}
