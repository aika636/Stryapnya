import { snapToScenePixel } from './scene-canvas.js?v=0.10.0';

const GLASS_TOP_PX = 77;
const INNER_RADIUS_PX = 23;
const FOOT_INSET_PX = 5;
const THICK_BASE_PX = 6;

export function drawGlassLayer(ctx, atlas, glass, layer) {
    ctx.save();
    ctx.translate(glass.x, glass.y);
    ctx.scale(glass.scale, glass.scale);
    atlas.draw(ctx, `pour.glass.${layer}`, 0, 0);
    ctx.restore();
}

export function drawGlassLiquid(ctx, glass, top, colors) {
    const { x, y, scale } = glass;
    const bottom = snapToScenePixel(y - THICK_BASE_PX * scale);
    const height = GLASS_TOP_PX * scale;
    const radius = INNER_RADIUS_PX * scale;
    const inset = FOOT_INSET_PX * scale;
    const lip = Math.round(top);
    const surfaceDepth = Math.round(4 * scale);
    for (let row = lip - surfaceDepth; row < bottom; row++) {
        const depth = Math.max(0, (row - y + height) / height);
        let width = radius - inset * depth;
        if (row < lip + surfaceDepth) {
            width *= Math.sqrt(1 - ((row - lip) / (surfaceDepth + 0.5)) ** 2);
        }
        if (bottom - row < surfaceDepth) width -= surfaceDepth - (bottom - row);
        width = snapToScenePixel(width);
        ctx.fillStyle = row < lip + surfaceDepth ? colors.surface : colors.body;
        ctx.fillRect(x - width, row, width * 2, 1);
        if (row === lip - surfaceDepth + 1) {
            ctx.fillStyle = colors.light;
            ctx.fillRect(x - Math.round(width * 0.75), row, Math.round(width * 1.1), 1);
        }
        if (row < lip + surfaceDepth || row >= bottom - 2) continue;
        ctx.fillStyle = colors.shade;
        ctx.fillRect(x + width - 2 * scale, row, 2 * scale, 1);
    }
}
