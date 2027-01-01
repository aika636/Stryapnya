const STAGES = ['raw', 'golden', 'overdone', 'burnt'];
const LAYER_SCALE = 2;
const PALE_CRUST_SHARE = .60;
const CRUST_COLOR_POWER = 1.25;
const GOLDEN_COLOR_POWER = 12;
const CRUST_SHADE = '#813b15';
const layers = new WeakMap();

export function ovenBrowning({ t, ws, we, p }) {
    if (t <= ws) {
        const progress = Math.max(0, t) / ws;
        return PALE_CRUST_SHARE * progress ** CRUST_COLOR_POWER +
            (1 - PALE_CRUST_SHARE) * progress ** GOLDEN_COLOR_POWER;
    }
    if (t <= we) return 1;
    const over = t - we;
    if (over <= p.overdoneSpan) return 1 + over / p.overdoneSpan;
    return Math.min(3, 2 + (over - p.overdoneSpan) / (p.autoLiftAfter - p.overdoneSpan));
}

export function drawBrowning(ctx, atlas, family, fallback, bounds, browning, shade = 0, hotSide = 0) {
    const { x, y, w, h } = bounds;
    const index = Math.floor(browning);
    const blend = browning - index;
    const from = `browning.${family}.${STAGES[index]}`;
    const owner = ctx.canvas?.ownerDocument;
    if (!owner || !atlas.has(from)) {
        atlas.drawFrameBox(ctx, fallback, bounds);
        return;
    }
    if (!blend && !shade) {
        atlas.drawFrameBox(ctx, from, bounds);
        return;
    }

    let layer = layers.get(ctx.canvas);
    if (!layer) {
        layer = owner.createElement('canvas').getContext('2d');
        layers.set(ctx.canvas, layer);
    }
    layer.canvas.width = Math.ceil(w * LAYER_SCALE);
    layer.canvas.height = Math.ceil(h * LAYER_SCALE);
    layer.scale(LAYER_SCALE, LAYER_SCALE);
    layer.imageSmoothingEnabled = false;
    const target = { x: 0, y: 0, w, h };
    // У кадров совпадает альфа. Складываем взвешенные цвета, сохраняя исходную плотность кромки.
    layer.globalAlpha = 1 - blend;
    atlas.drawFrameBox(layer, from, target);
    if (blend) {
        layer.globalCompositeOperation = 'lighter';
        layer.globalAlpha = blend;
        atlas.drawFrameBox(layer, `browning.${family}.${STAGES[index + 1]}`, target);
    }
    if (shade) {
        layer.globalCompositeOperation = 'source-atop';
        layer.globalAlpha = shade;
        layer.fillStyle = CRUST_SHADE;
        if (hotSide) {
            const gradient = layer.createLinearGradient(hotSide < 0 ? 0 : w, 0, hotSide < 0 ? w : 0, 0);
            gradient.addColorStop(0, CRUST_SHADE);
            gradient.addColorStop(1, CRUST_SHADE + '00');
            layer.fillStyle = gradient;
        }
        layer.fillRect(0, 0, w, h);
    }
    ctx.drawImage(layer.canvas, x, y, w, h);
}
