import { drawOpenPot, STEEL_WELL } from './pot-opening.js?v=0.12.1';
import { drawDippedScoop, drawScoop, SCOOP_LIP } from './serving-ladle.js?v=0.12.1';
import { PLATE } from '../data/plate-layouts.js?v=0.12.1';
import { compoteFrame } from './dish-art.js?v=0.12.1';
import { drawPourImpact, drawRecessedSurface, drawReleasingStream } from './pour-effects.js?v=0.12.1';
import { snapToScenePixel } from './scene-canvas.js?v=0.12.1';

const CUP = { x: PLATE.x + 43, floorY: 148, surfaceY: 122, burntY: 144, radiusX: 21, radiusY: 4 };
const CUP_SCALE = 1.04;
const POT = { x: 56, foot: 227, scale: 1.91 };
const LADLE = { tilt: -.62, lift: 12, handleInset: 12 };
const LADLE_CRUMBS = { x: -12, y: 4 };
const LADLE_LIP = { x: SCOOP_LIP.x + LADLE.handleInset, y: SCOOP_LIP.y };
const POUR = { liftThrough: 0.24, fillThrough: 0.76, closeThrough: 0.94, bend: 2 };
export const COMPOTE_POUR_SEC = 1.5;
const COLORS = {
    raw: { edge: '#B78251', body: '#D5AB75', light: '#F6D9A2' },
    pale: { edge: '#AC7542', body: '#D99F59', light: '#F6BD79' },
    golden: { edge: '#B25D21', body: '#DD812D', light: '#F3A554' },
    overdone: { edge: '#943916', body: '#C15D2B', light: '#DF904F' },
    burnt: { edge: '#492B25', body: '#744233', light: '#A66244' },
};
const COMPOTE_BROTH = {
    raw: ['#B47E51', '#D5AB75', '#CDA169'],
    pale: ['#AC7542', '#D99F59', '#D3924C'],
    golden: ['#B25D21', '#DD812D', '#D67526'],
    overdone: ['#943916', '#C15D2B', '#B45226'],
};

const clamp = amount => Math.max(0, Math.min(1, amount));

function drawCompoteLadle(ctx, atlas, colors, point, stage, tilt = 0, liquid = 1) {
    const { x, y } = point;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    ctx.translate(LADLE.handleInset, 0);
    const dry = stage === 'burnt';
    const texture = `serve.scoop.compote.${stage}`;
    drawScoop(ctx, atlas, colors, dry ? 0 : liquid, texture, tilt);
    if (dry && liquid > 0) atlas.draw(ctx, texture, LADLE_CRUMBS.x, LADLE_CRUMBS.y);
    ctx.restore();
}

function ladlePoint(point, home) {
    const lifted = Math.min(LADLE.lift, Math.hypot(point.x - home.x, point.y - home.y));
    return { x: POT.x + 11 - LADLE.handleInset + point.x - home.x,
        y: POT.foot + STEEL_WELL.y * POT.scale + 5 + point.y - home.y - lifted };
}

export function drawCompoteSurface(ctx, atlas, x, bottom, stage, remaining = 1) {
    const frame = `pot.compote.${stage}`;
    if (stage === 'burnt') {
        atlas.draw(ctx, frame, x, bottom + STEEL_WELL.y + 1);
        return;
    }

    const { y, radiusX, radiusY } = STEEL_WELL;
    const level = bottom + y + 1.5 + (1 - remaining) * 2;
    const [edge, body, front] = COMPOTE_BROTH[stage];
    const shade = ctx.createLinearGradient?.(x, level - radiusY, x, level + radiusY);
    shade?.addColorStop(0, edge);
    shade?.addColorStop(.52, body);
    shade?.addColorStop(1, front);
    ctx.fillStyle = shade ?? body;
    ctx.beginPath();
    ctx.ellipse(x, level, radiusX + .5, radiusY, 0, 0, Math.PI * 2);
    ctx.fill();
    // У кадра долек собственная высота и прозрачные поля, сохраняем его исходный масштаб.
    ctx.save();
    ctx.filter = 'saturate(1.32)';
    atlas.draw(ctx, frame, x, level + 34);
    ctx.restore();
}

function drawCompotePot(ctx, atlas, stage, remaining) {
    ctx.save();
    ctx.translate(POT.x, POT.foot);
    ctx.scale(POT.scale, POT.scale);
    drawOpenPot(ctx, atlas, 0, 0, () => {
        drawCompoteSurface(ctx, atlas, 0, 0, stage, remaining);
    });
    ctx.restore();
}

function drawFillingCup(ctx, atlas, frame, level, colors, filling) {
    if (filling === 1) {
        atlas.draw(ctx, frame, CUP.x + 8, CUP.floorY - 13);
        return;
    }
    atlas.draw(ctx, 'plated.compote.empty', CUP.x + 8, CUP.floorY - 13);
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
    atlas.draw(ctx, frame, CUP.x + 8, CUP.floorY - 13);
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
    const cupFill = stage === 'burnt' ? Number(filling > .6) : filling;
    ctx.save();
    ctx.translate(CUP.x + 8, CUP.floorY);
    ctx.scale(CUP_SCALE, CUP_SCALE);
    ctx.translate(-CUP.x - 8, -CUP.floorY);
    drawFillingCup(ctx, atlas, `plated.${frame}`, level, colors, cupFill);
    ctx.restore();
    const surface = CUP.floorY + (level - CUP.floorY) * CUP_SCALE;
    const lifted = carry && (carry.x !== home.x || carry.y !== home.y);
    drawCompotePot(ctx, atlas, stage, placed || lifted ? .36 : 1);
    if (!placed || progress >= 1) {
        const resting = ladlePoint(home, home);
        if (placed || !lifted) {
            drawDippedScoop(ctx, atlas, { x: resting.x + LADLE.handleInset, y: resting.y },
                POT.foot + (STEEL_WELL.y + 1.5) * POT.scale);
        } else drawCompoteLadle(ctx, atlas, colors, ladlePoint(carry, home), stage, 0, ladleFill);
        return;
    }

    const start = ladlePoint(drop?.start ? drop.point : home, home);
    const lift = clamp(progress / POUR.liftThrough);
    const release = clamp((progress - POUR.fillThrough) / (1 - POUR.fillThrough));
    const tail = clamp((POUR.closeThrough - progress) / (POUR.closeThrough - POUR.fillThrough));
    const origin = { x: CUP.x - POUR.bend - LADLE_LIP.x * Math.cos(LADLE.tilt), y: CUP.surfaceY - 26 };
    const eased = lift ** 2 * (3 - 2 * lift);
    const retreat = release ** 2 * (3 - 2 * release);
    const tilt = LADLE.tilt * eased * (1 - retreat);
    const rest = ladlePoint(home, home);
    const point = {
        x: start.x + (origin.x - start.x) * eased + (rest.x - origin.x) * retreat,
        y: start.y + (origin.y - start.y) * eased + (rest.y - origin.y) * retreat,
    };
    const nozzle = { x: point.x + LADLE_LIP.x * Math.cos(tilt) - LADLE_LIP.y * Math.sin(tilt),
        y: point.y + LADLE_LIP.x * Math.sin(tilt) + LADLE_LIP.y * Math.cos(tilt), bend: POUR.bend };
    nozzle.released = { x: CUP.x - POUR.bend, y: origin.y + LADLE_LIP.x * Math.sin(LADLE.tilt) + LADLE_LIP.y * Math.cos(LADLE.tilt), bend: POUR.bend };
    drawCompoteLadle(ctx, atlas, colors, point, stage, tilt, ladleFill * (1 - filling));
    if (stage === 'burnt' || filling <= 0 || tail <= 0) return;
    if (release < 0.25) drawPourImpact(ctx, CUP.x, surface, 0.48 * ladleFill, progress * 0.6, colors, 5);
    drawReleasingStream(ctx, nozzle, surface, 0.44 * ladleFill * tail, progress, colors, tail);
}
