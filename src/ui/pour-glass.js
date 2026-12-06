import { snapToScenePixel } from './scene-canvas.js?v=0.10.0';

const GLASS_TOP_PX = 77;
const INNER_RADIUS_PX = 23;
const FOOT_INSET_PX = 5;
const THICK_BASE_PX = 6;
const RIM_SLICE = { x: 21, y: -73 };
const INSIDE_SLICE = { x: -5, depth: 6, bottomClearance: 17 };

function drawInGlass(ctx, atlas, glass, frame, x, y) {
    ctx.save();
    ctx.translate(glass.x, glass.y);
    ctx.scale(glass.scale, glass.scale);
    atlas.draw(ctx, frame, x, y);
    ctx.restore();
}

export function drawGlassLayer(ctx, atlas, glass, layer) {
    drawInGlass(ctx, atlas, glass, `pour.glass.${layer}`, 0, 0);
}

export function drawGlassSlice(ctx, atlas, glass, surfaceY) {
    const surface = (surfaceY - glass.y) / glass.scale;
    const y = Math.min(surface + INSIDE_SLICE.depth, -INSIDE_SLICE.bottomClearance);
    drawInGlass(ctx, atlas, glass, 'mix.lemonade.lemon', INSIDE_SLICE.x, y);
}

export function drawGlassRim(ctx, atlas, glass) {
    drawInGlass(ctx, atlas, glass, 'dose.lemon.rim', RIM_SLICE.x, RIM_SLICE.y);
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
