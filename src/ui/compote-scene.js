import { PLATE } from '../data/plate-layouts.js?v=0.11.0';
import { compoteFrame } from './dish-art.js?v=0.11.0';
import { drawPourImpact, drawReleasingStream } from './pour-effects.js?v=0.11.0';
import { snapToScenePixel } from './scene-canvas.js?v=0.11.0';

const CUP = { x: PLATE.x - 8, floorY: PLATE.y + 8, surfaceY: PLATE.y - 13 };
const LADLE = { artX: 16, artY: 9, lipX: -10, lipY: 0, tilt: -0.62, lift: 12, handleInset: 12 };
const POUR = { liftThrough: 0.24, fillThrough: 0.76, closeThrough: 0.94, bend: 2 };
const COLORS = {
    pale: { edge: '#A25A2C', body: '#CE8C51', light: '#F6BD79' },
    golden: { edge: '#963D2A', body: '#BE5C29', light: '#F3A554' },
    overdone: { edge: '#6E3227', body: '#A45632', light: '#C58042' },
};

function compoteColors(portion) {
    const stage = compoteFrame(portion, []).split('.')[1];
    return COLORS[stage];
}

export function drawCompoteLadle(ctx, atlas, portion, point, tilt = 0, liquid = 1) {
    const { x, y } = point;
    const colors = compoteColors(portion);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    atlas.draw(ctx, 'serve.ladle', LADLE.artX, LADLE.artY);
    if (colors && liquid > 0) {
        ctx.rotate(-tilt);
        const width = 8 * Math.sqrt(liquid);
        const shift = Math.sin(-tilt) * 4;
        ctx.fillStyle = colors.edge;
        ctx.beginPath();
        ctx.ellipse(-shift, 1 + shift, width, 2 * liquid, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = colors.body;
        ctx.fillRect(snapToScenePixel(-shift - width * 0.7), snapToScenePixel(shift), snapToScenePixel(width * 1.4), 1.5);
        ctx.fillStyle = colors.light;
        ctx.fillRect(snapToScenePixel(-shift - width * 0.4), snapToScenePixel(shift - 1), snapToScenePixel(width * 0.65), 0.5);
    }
    ctx.restore();
}

export function compoteLadlePoint({ x, y }) {
    return { x: x - LADLE.handleInset, y: y - 2 };
}

function drawFillingCup(ctx, atlas, portion, level) {
    atlas.draw(ctx, 'plated.compote.empty', PLATE.x, PLATE.y);
    if (level >= CUP.floorY) return;
    const frame = `plated.${compoteFrame(portion, portion.uneven ?? [])}`;
    ctx.save();
    ctx.beginPath();
    ctx.rect(PLATE.x - 33, level, 66, CUP.floorY - level + 18);
    ctx.clip();
    atlas.draw(ctx, frame, PLATE.x, PLATE.y);
    ctx.restore();
}

export function drawCompotePour(ctx, atlas, portion, placement, progress) {
    const colors = compoteColors(portion);
    const lift = Math.min(1, progress / POUR.liftThrough);
    const filling = Math.max(0, Math.min(1, (progress - POUR.liftThrough) / (POUR.fillThrough - POUR.liftThrough)));
    const remaining = Math.min(1, (1 - progress) / (1 - POUR.closeThrough));
    const release = Math.max(0, Math.min(1, (progress - POUR.fillThrough) / (1 - POUR.fillThrough)));
    const level = snapToScenePixel(CUP.floorY + (CUP.surfaceY - CUP.floorY) * filling);
    drawFillingCup(ctx, atlas, portion, level);

    const start = compoteLadlePoint({ x: placement.x, y: placement.y - LADLE.lift });
    const origin = { x: CUP.x - POUR.bend - LADLE.lipX * Math.cos(LADLE.tilt), y: CUP.surfaceY - 26 };
    const eased = lift ** 2 * (3 - 2 * lift);
    const tilt = LADLE.tilt * eased * (1 - release);
    const point = { x: start.x + (origin.x - start.x) * eased + 11 * release,
        y: start.y + (origin.y - start.y) * eased - 3 * release };
    const nozzle = { x: point.x + LADLE.lipX * Math.cos(tilt), y: point.y + LADLE.lipX * Math.sin(tilt), bend: POUR.bend };
    nozzle.released = { x: CUP.x - POUR.bend, y: origin.y + LADLE.lipX * Math.sin(LADLE.tilt), bend: POUR.bend };
    drawCompoteLadle(ctx, atlas, portion, point, tilt, 1 - filling);
    if (!colors || filling <= 0) return;
    if (release < 0.25) drawPourImpact(ctx, CUP.x, level, 0.48, progress * 0.6, colors, 5);
    drawReleasingStream(ctx, nozzle, level, 0.44 * remaining, progress, colors, 1 - release);
}
