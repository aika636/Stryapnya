export const SCENE_SCALE = 2;

// Один пиксель backing store на пиксель атласа ×2, независимо от DPR экрана.
export function sizeSceneCanvas(canvas, width, height) {
    canvas.width = width * SCENE_SCALE;
    canvas.height = height * SCENE_SCALE;
}

export function resetScene(ctx, x = 0, y = 0) {
    ctx.setTransform(SCENE_SCALE, 0, 0, SCENE_SCALE, x * SCENE_SCALE, y * SCENE_SCALE);
    ctx.imageSmoothingEnabled = false;
}

export const snapToScenePixel = value => Math.round(value * SCENE_SCALE) / SCENE_SCALE;

export function translateToScenePixel(ctx, x, y) {
    ctx.translate(x, y);
    const matrix = ctx.getTransform?.();
    if (!matrix) return;
    ctx.setTransform(matrix.a, matrix.b, matrix.c, matrix.d, Math.round(matrix.e), Math.round(matrix.f));
}
