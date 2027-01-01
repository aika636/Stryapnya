import { resetScene, sizeSceneCanvas, SCENE_SCALE } from './scene-canvas.js?v=0.13.2';

const SCENE_WIDTH = 180;
const SCENE_HEIGHT = 240;
const FOOD_ALPHA = 192;
const layers = new WeakMap();
const measurements = new WeakMap();

// Маска той же отрисовки учитывает торец, просветы и перекрытие ломтиков.
export function visibleCutArea(ctx, cuts, index, paint) {
    const ownerDocument = ctx.canvas?.ownerDocument;
    if (!ownerDocument) return null;
    let areas = measurements.get(cuts);
    if (!areas) {
        areas = new Map();
        measurements.set(cuts, areas);
    }
    if (areas.has(index)) return areas.get(index);

    let layer = layers.get(ownerDocument);
    if (!layer) {
        const canvas = ownerDocument.createElement('canvas');
        sizeSceneCanvas(canvas, SCENE_WIDTH, SCENE_HEIGHT);
        layer = canvas.getContext('2d', { willReadFrequently: true });
        layers.set(ownerDocument, layer);
    }
    resetScene(layer);
    layer.clearRect(0, 0, SCENE_WIDTH, SCENE_HEIGHT);
    paint(layer);
    const { width, height } = layer.canvas;
    const { data } = layer.getImageData(0, 0, width, height);
    let pixels = 0;
    for (let alpha = 3; alpha < data.length; alpha += 4) {
        if (data[alpha] >= FOOD_ALPHA) pixels++;
    }
    const area = pixels / SCENE_SCALE ** 2;
    areas.set(index, area);
    return area;
}
