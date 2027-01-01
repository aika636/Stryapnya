import { SHAPE_BOARD } from '../core/verbs/shape.js?v=0.13.0';
import { BALANCE } from '../core/balance.js?v=0.13.0';

const FILLING_HALF_WIDTH = 22;
const SAUCE_WAVES = 6;
const SAUCE_SPREAD = 3;
const SAUCE_STEP = 0.5;
const SAUCE_COLORS = ['#AD733C', '#F6E5B6', '#FFF8DD'];

function sauceY(x) {
    return SHAPE_BOARD.y + SAUCE_SPREAD * Math.sin(x * Math.PI * SAUCE_WAVES / FILLING_HALF_WIDTH);
}

function drawSauce(ctx, amount) {
    const start = SHAPE_BOARD.x - FILLING_HALF_WIDTH;
    const end = start + 2 * FILLING_HALF_WIDTH * Math.min(1, amount);
    if (amount > 0) {
        const thick = amount > BALANCE.dose.exactThrough;
        const widths = thick ? [6, 5, 2] : [3, 2, 1];
        ctx.save();
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(start, sauceY(start));
        for (let x = start + SAUCE_STEP; x <= end; x += SAUCE_STEP) ctx.lineTo(x, sauceY(x));
        for (const [index, color] of SAUCE_COLORS.entries()) {
            ctx.lineWidth = widths[index];
            ctx.strokeStyle = color;
            ctx.stroke();
        }
        ctx.restore();
    }
    return { x: end, y: sauceY(end), rippleRadius: 2 };
}

const FOLDED_OPENING = { x: 71, y: 155, width: 40, height: 17 };
export const LOOSE_SHAWARMA_FRAME = 'shape.shawarma.loose';
export const WRAPPED_SHAWARMA_FRAME = 'shape.shawarma.3';
const LOOSE_FOLDS = ['crooked', 'overpressed', 'underpressed'];

export const isLooseShawarma = outcome => LOOSE_FOLDS.includes(outcome);

export function wrappedShawarmaFrame(tags, outcome) {
    const stage = outcome ?? tags?.findLast(tag => tag.startsWith('shawarma_'))?.slice('shawarma_'.length);
    return isLooseShawarma(stage) || tags?.includes('shawarma_open_seam') ? LOOSE_SHAWARMA_FRAME : WRAPPED_SHAWARMA_FRAME;
}

export function drawShawarma(ctx, atlas, tags, amount, folds = 0, outcome) {
    if (folds >= 3 && wrappedShawarmaFrame(tags, outcome) === LOOSE_SHAWARMA_FRAME && atlas.has(LOOSE_SHAWARMA_FRAME)) {
        atlas.draw(ctx, LOOSE_SHAWARMA_FRAME, SHAPE_BOARD.x, SHAPE_BOARD.y);
        return;
    }
    if (folds > 0) atlas.draw(ctx, `shape.shawarma.${folds}`, SHAPE_BOARD.x, SHAPE_BOARD.y);
    if (folds >= 2) return;

    // Между загнутыми краями остаётся та же начинка, что и при поливе.
    ctx.save();
    if (folds === 1) {
        const { x, y, width, height } = FOLDED_OPENING;
        ctx.beginPath();
        ctx.rect(x, y, width, height);
        ctx.clip();
    }
    const stage = ['burnt', 'overdone', 'pale'].find(heat => tags.includes(`shawarma_chicken_${heat}`));
    const frame = stage ? `shawarma.open.${stage}` : 'shape.shawarma.0';
    atlas.draw(ctx, frame, SHAPE_BOARD.x, SHAPE_BOARD.y);
    const landing = drawSauce(ctx, amount);
    ctx.restore();
    return landing;
}
