import { snapToScenePixel } from './scene-canvas.js?v=0.13.0';

const TALL_FOOTPRINT_SHARE = .38;
export const SOURCE_SCALE_MIN = .87;
export const SOURCE_WELL_SHARE = .70;
export const MINIMUM_WELL_SHARE = .55;

export const MIXING_BOWL_OPENING = { left: .045, right: .955, sides: .37, front: .67 };
export const WOK_PAN_OPENING = { left: .04, right: .746, sides: .39, front: .72 };
export const CAESAR_BOWL_OPENING = { left: .038, right: .962, sides: .38, front: .74 };
export const WOK_BOWL_OPENING = { left: .033, right: .967, sides: .39, front: .715 };

// Одна посадка для всей порции, включая соус и добавки.
export function drawSeatedFood(ctx, origin, seat, scale, draw) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(snapToScenePixel(seat.x), snapToScenePixel(seat.y));
    const axes = typeof scale === 'number' ? { x: scale, y: scale } : scale;
    ctx.scale(axes.x, axes.y);
    ctx.translate(-origin.x, -origin.y);
    draw();
    ctx.restore();
}

export function fitFoodBounds(food, well, tall = false) {
    const footprint = tall ? food.h * TALL_FOOTPRINT_SHARE : food.h;
    const scale = Math.min(1, 1 / Math.hypot(food.w / well.w, footprint / well.h));
    return {
        scale,
        seat: { x: well.x, y: well.y + footprint * scale / 2 },
        origin: { x: food.x + food.w / 2, y: food.y + food.h },
    };
}

export function sourceFoodScale(food, well) {
    return Math.max(SOURCE_SCALE_MIN, Math.min(1, SOURCE_WELL_SHARE * well.w / food.w));
}

export function vesselOpening(bounds, profile) {
    const left = bounds.x + bounds.w * profile.left;
    const right = bounds.x + bounds.w * profile.right;
    return { x: (left + right) / 2, w: right - left,
        y: bounds.y + bounds.h * profile.sides, front: bounds.y + bounds.h * profile.front };
}

export function fillVesselBounds(food, opening) {
    const scale = Math.max(1, opening.w / food.w);
    return {
        origin: { x: food.x + food.w / 2, y: food.y + food.h },
        seat: { x: opening.x, y: opening.front + (opening.front - opening.y) * .22 },
        scale,
    };
}

export function clipVesselFood(ctx, opening, draw) {
    const radiusX = opening.w / 2;
    const left = opening.x - radiusX;
    const right = opening.x + radiusX;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(opening.x, opening.y, radiusX, opening.front - opening.y, 0, 0, Math.PI);
    ctx.lineTo(left, 0);
    ctx.lineTo(right, 0);
    ctx.closePath();
    ctx.clip();
    draw();
    ctx.restore();
}
