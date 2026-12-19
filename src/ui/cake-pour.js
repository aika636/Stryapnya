import { PLATE } from '../data/plate-layouts.js?v=0.11.0';
import { depthFrame } from './atlas.js?v=0.11.0';
import { BATTER_BOWL, doseMaterial } from './dose-source.js?v=0.11.0';
import { drawPourImpact, drawReleasingStream } from './pour-effects.js?v=0.11.0';
import { snapToScenePixel } from './scene-canvas.js?v=0.11.0';

const POUR = { tiltAt: 0.22, fillThrough: 0.76, tilt: 0.82, bend: 3, lift: 30, releaseLift: 10 };
const TIN_SURFACE = { x: PLATE.x, y: PLATE.y - 1, radiusX: 48, radiusY: 23 };
const BOWL_GRIP = { x: -15, y: 1 };
const cap = value => Math.max(0, Math.min(1, value));

export function drawCakeBatterSource(ctx, atlas, x, y) {
    atlas.draw(ctx, 'pour.batter.0', x + BOWL_GRIP.x, y + BOWL_GRIP.y);
}

function tipOffset(pose) {
    const { angle, poses, lipX, lipY } = BATTER_BOWL;
    const tilt = pose / poses * angle;
    return { x: lipX * Math.cos(tilt) - lipY * Math.sin(tilt), y: lipX * Math.sin(tilt) + lipY * Math.cos(tilt) };
}

export function drawCakePour(ctx, atlas, placement, progress) {
    const filling = cap((progress - POUR.tiltAt) / (POUR.fillThrough - POUR.tiltAt));
    const released = cap((progress - POUR.fillThrough) / (1 - POUR.fillThrough));
    const lift = cap(progress / POUR.tiltAt);
    const landing = TIN_SURFACE;
    atlas.draw(ctx, depthFrame(atlas, 'cake_tin.apples'), PLATE.x, PLATE.y);
    if (filling > 0) {
        ctx.save();
        ctx.beginPath();
        const spread = Math.sqrt(filling);
        ctx.ellipse(landing.x, landing.y, landing.radiusX * spread, landing.radiusY * spread, 0, 0, Math.PI * 2);
        ctx.clip();
        atlas.draw(ctx, depthFrame(atlas, 'cake_tin.batter'), PLATE.x, PLATE.y);
        ctx.restore();
    }

    const fullPose = Math.round(BATTER_BOWL.poses * POUR.tilt);
    const fullTip = tipOffset(fullPose);
    const restingGrip = { x: landing.x - POUR.bend - fullTip.x, y: landing.y - POUR.lift - fullTip.y };
    const pose = Math.round(fullPose * lift * (1 - released));
    const tip = tipOffset(pose);
    const startX = placement.x + BOWL_GRIP.x;
    const startY = placement.y - POUR.releaseLift;
    const x = snapToScenePixel(startX + (restingGrip.x - startX) * lift - released * POUR.releaseLift);
    const y = snapToScenePixel(startY + (restingGrip.y - startY) * lift - released * POUR.releaseLift);
    atlas.draw(ctx, `pour.batter.${pose}`, x, y);
    if (!filling || released > 0.94) return;
    const from = { x: x + tip.x, y: y + tip.y, bend: POUR.bend,
        released: { x: restingGrip.x + fullTip.x, y: restingGrip.y + fullTip.y, bend: POUR.bend } };
    const colors = doseMaterial('batter');
    if (!released) drawPourImpact(ctx, landing.x, landing.y, 0.7, progress, colors, 5);
    drawReleasingStream(ctx, from, landing.y, 0.7, progress, colors, 1 - released);
}
