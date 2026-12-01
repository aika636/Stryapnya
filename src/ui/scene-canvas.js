export const SCENE_SCALE = 2;

export function resetScene(ctx, x = 0, y = 0) {
    ctx.setTransform(SCENE_SCALE, 0, 0, SCENE_SCALE, x * SCENE_SCALE, y * SCENE_SCALE);
    ctx.imageSmoothingEnabled = false;
}

export const snapToScenePixel = value => Math.round(value * SCENE_SCALE) / SCENE_SCALE;
