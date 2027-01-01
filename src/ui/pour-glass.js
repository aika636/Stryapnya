const GLASS_TOP_PX = 77;
const INNER_RADIUS_PX = 23;
const FOOT_INSET_PX = 5;
const THICK_BASE_PX = 6;
const RIM_SLICE = { x: 21, y: -73 };
const INSIDE_SLICE = { x: -5, depth: 6, bottomClearance: 17 };
export const LEMONADE_COLORS = {
    surface: '#F3DA8DCE', light: '#FFF5CBCE', body: '#E8C77092', shade: '#D5B76491',
};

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
    const bottom = y - THICK_BASE_PX * scale;
    const inset = FOOT_INSET_PX * scale;
    const baseWidth = INNER_RADIUS_PX * scale - inset;
    const depth = Math.max(0, Math.min(1, (top - y + GLASS_TOP_PX * scale) / (GLASS_TOP_PX * scale)));
    const width = INNER_RADIUS_PX * scale - inset * depth;
    const surfaceDepth = Math.min(5 * scale, (bottom - top) / 2);
    if (surfaceDepth <= 0 || !ctx.ellipse) return;
    const tint = ctx.createLinearGradient?.(x - width, top, x + width, top);
    tint?.addColorStop(0, colors.shade);
    tint?.addColorStop(.24, colors.light);
    tint?.addColorStop(.59, colors.body);
    tint?.addColorStop(1, colors.shade);
    ctx.fillStyle = tint ?? colors.body;
    ctx.beginPath();
    ctx.moveTo(x - width, top);
    ctx.lineTo(x - baseWidth, bottom - surfaceDepth);
    ctx.ellipse(x, bottom - surfaceDepth, baseWidth, surfaceDepth, 0, Math.PI, 0, true);
    ctx.lineTo(x + width, top);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x, top, width, surfaceDepth, 0, 0, Math.PI * 2);
    ctx.fillStyle = colors.surface;
    ctx.fill();
    ctx.strokeStyle = colors.light;
    ctx.lineWidth = .55 * scale;
    ctx.stroke();
}
