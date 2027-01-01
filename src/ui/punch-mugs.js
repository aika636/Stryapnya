import { drawRecessedSurface } from './pour-effects.js?v=0.13.2';

export const PUNCH_MUG = { radiusX: 12, radiusY: 4, centerOffset: -5, emptyOffset: -23, rise: 6 };
export const PUNCH_MOVE_SEC = 1.15;
export const PUNCH_COLORS = {
    pale: { body: '#BA5825', light: '#F89A50', edge: '#853B21' },
    golden: { body: '#CE6838', light: '#FFAE68', edge: '#8E3B28' },
    overdone: { body: '#783425', light: '#D48150', edge: '#4B211C' },
    burnt: { body: '#573027', light: '#AC5F39', edge: '#321E1A' },
};
const GARNISH_SHOWS_AT = .24;
const PAINTED_MUG_AT = .84;

export function punchMugAmount(amount, index) {
    return Math.max(0, Math.min(1, amount * 2 - index));
}

export function punchHeat(portion) {
    return ['burnt', 'overdone', 'golden', 'pale'].find(heat => portion.tags?.includes(heat)) ?? 'golden';
}

export function drawPunchMug(ctx, atlas, x, foot, heat, amount, paintStream) {
    const { radiusX, radiusY, centerOffset, emptyOffset, rise } = PUNCH_MUG;
    const level = Math.round(foot + emptyOffset - rise * amount);
    const center = x + centerOffset;
    const full = `dose.mug.punch.${heat}`;
    if (amount >= PAINTED_MUG_AT && atlas.has(full)) {
        atlas.draw(ctx, full, x, foot);
        paintStream?.({ x: center - 2, y: level, rippleRadius: 5 });
        return;
    }
    atlas.draw(ctx, 'dose.mug', x, foot);
    if (amount > 0) {
        const spread = Math.min(1, .46 + amount / 1.6);
        drawRecessedSurface(ctx, center, level, Math.round(radiusX * spread),
            Math.max(2, Math.round(radiusY * spread)), PUNCH_COLORS[heat] ?? PUNCH_COLORS.golden);
        const garnish = `dose.mug.garnish.${heat}`;
        if (amount >= GARNISH_SHOWS_AT && atlas.has(garnish)) {
            ctx.save();
            ctx.globalAlpha *= Math.min(1, (amount - GARNISH_SHOWS_AT) / GARNISH_SHOWS_AT);
            atlas.draw(ctx, garnish, x, foot + rise * (1 - amount));
            ctx.restore();
        }
    }
    paintStream?.({ x: center - 2, y: level, rippleRadius: 4 });
    atlas.draw(ctx, 'dose.mug.front', x, foot);
}
