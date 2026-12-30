import { PLATE } from '../data/plate-layouts.js?v=0.11.0';
import { compoteFrame } from './dish-art.js?v=0.11.0';
import { drawPourImpact, drawRecessedSurface, drawReleasingStream } from './pour-effects.js?v=0.11.0';
import { snapToScenePixel } from './scene-canvas.js?v=0.11.0';

const CUP = { x: PLATE.x - 8, floorY: PLATE.y + 13, surfaceY: PLATE.y - 13, burntY: PLATE.y + 9, radiusX: 21, radiusY: 4 };
const POT = { x: -11, foot: 22, scale: .86 };
const LADLE = { artX: 16, artY: 9, lipX: -10, tilt: -0.62, lift: 12, handleInset: 12 };
const POUR = { liftThrough: 0.24, fillThrough: 0.76, closeThrough: 0.94, bend: 2 };
export const COMPOTE_POUR_SEC = 1.5;
const COLORS = {
    pale: { edge: '#A25A2C', body: '#CE8C51', light: '#F6BD79' },
    golden: { edge: '#963D2A', body: '#BE5C29', light: '#F3A554' },
    overdone: { edge: '#6E3227', body: '#A45632', light: '#C58042' },
    burnt: { edge: '#492B25', body: '#744233', light: '#A66244' },
};

const clamp = amount => Math.max(0, Math.min(1, amount));

function drawCompoteLadle(ctx, atlas, colors, point, tilt = 0, liquid = 1) {
    const { x, y } = point;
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

function ladlePoint(point, home) {
    const lifted = Math.min(LADLE.lift, Math.hypot(point.x - home.x, point.y - home.y));
    return { x: point.x - LADLE.handleInset, y: point.y - 2 - lifted };
}

function drawCompotePot(ctx, atlas, home, stage, remaining) {
    ctx.save();
    ctx.translate(home.x + POT.x, home.y + POT.foot);
    ctx.scale(POT.scale, POT.scale);
    atlas.draw(ctx, 'station.compote', 0, 0);
    ctx.translate(0, 4 * (1 - remaining));
    ctx.scale(.9 + .1 * remaining, 1);
    atlas.draw(ctx, `pot.compote.${stage}`, 0, 0);
    ctx.restore();
}

function drawFillingCup(ctx, atlas, frame, level, colors, filling) {
    if (filling === 1) {
        atlas.draw(ctx, frame, PLATE.x, PLATE.y);
        return;
    }
    atlas.draw(ctx, 'plated.compote.empty', PLATE.x, PLATE.y);
    if (filling <= 0) return;
    const width = CUP.radiusX * (.81 + .19 * filling);
    const depth = CUP.radiusY * Math.min(1, filling * 4);
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(CUP.x, level, width, depth, 0, Math.PI, 2 * Math.PI);
    ctx.lineTo(CUP.x + CUP.radiusX, CUP.floorY);
    ctx.lineTo(CUP.x + width, CUP.floorY + CUP.radiusY);
    ctx.lineTo(CUP.x - width, CUP.floorY + CUP.radiusY);
    ctx.lineTo(CUP.x - CUP.radiusX, CUP.floorY);
    ctx.closePath();
    ctx.clip();
    atlas.draw(ctx, frame, PLATE.x, PLATE.y);
    ctx.restore();
    ctx.save();
    ctx.globalAlpha *= Math.min(1, filling * 4, (1 - filling) * 7) * .86;
    drawRecessedSurface(ctx, CUP.x, level, width, depth, colors);
    ctx.restore();
}

export function drawCompoteServing(ctx, atlas, portion, home, placed, carry, drop, progress) {
    const frame = compoteFrame(portion, portion.uneven ?? []);
    const stage = frame.split('.')[1];
    const colors = COLORS[stage];
    const cupSurface = stage === 'burnt' ? CUP.burntY : CUP.surfaceY;
    const ladleFill = stage === 'burnt' ? .34 : 1;
    const filling = placed ? clamp((progress - POUR.liftThrough) / (POUR.fillThrough - POUR.liftThrough)) : 0;
    const level = snapToScenePixel(CUP.floorY + (cupSurface - CUP.floorY) * filling);
    drawFillingCup(ctx, atlas, `plated.${frame}`, level, colors, filling);
    const lifted = carry && (carry.x !== home.x || carry.y !== home.y);
    drawCompotePot(ctx, atlas, home, stage, placed || lifted ? .36 : 1);
    if (!placed || progress >= 1) {
        drawCompoteLadle(ctx, atlas, colors, ladlePoint(carry ?? home, home), 0, placed ? 0 : ladleFill);
        return;
    }

    const start = ladlePoint(drop?.start ? drop.point : home, home);
    const lift = clamp(progress / POUR.liftThrough);
    const release = clamp((progress - POUR.fillThrough) / (1 - POUR.fillThrough));
    const tail = clamp((POUR.closeThrough - progress) / (POUR.closeThrough - POUR.fillThrough));
    const origin = { x: CUP.x - POUR.bend - LADLE.lipX * Math.cos(LADLE.tilt), y: CUP.surfaceY - 26 };
    const eased = lift ** 2 * (3 - 2 * lift);
    const retreat = release ** 2 * (3 - 2 * release);
    const tilt = LADLE.tilt * eased * (1 - retreat);
    const rest = ladlePoint(home, home);
    const point = {
        x: start.x + (origin.x - start.x) * eased + (rest.x - origin.x) * retreat,
        y: start.y + (origin.y - start.y) * eased + (rest.y - origin.y) * retreat,
    };
    const nozzle = { x: point.x + LADLE.lipX * Math.cos(tilt), y: point.y + LADLE.lipX * Math.sin(tilt), bend: POUR.bend };
    nozzle.released = { x: CUP.x - POUR.bend, y: origin.y + LADLE.lipX * Math.sin(LADLE.tilt), bend: POUR.bend };
    drawCompoteLadle(ctx, atlas, colors, point, tilt, ladleFill * (1 - filling));
    if (filling <= 0 || tail <= 0) return;
    if (release < 0.25) drawPourImpact(ctx, CUP.x, level, 0.48 * ladleFill, progress * 0.6, colors, 5);
    drawReleasingStream(ctx, nozzle, level, 0.44 * ladleFill * tail, progress, colors, tail);
}
