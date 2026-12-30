import { PLATE } from '../data/plate-layouts.js?v=0.11.0';
import { depthFrame } from './atlas.js?v=0.11.0';
import { BATTER_BOWL, doseMaterial } from './dose-source.js?v=0.11.0';
import { drawPourImpact, drawReleasingStream, vesselLevelFrame } from './pour-effects.js?v=0.11.0';
import { snapToScenePixel } from './scene-canvas.js?v=0.11.0';

export const CAKE_POUR_SEC = 1.15;
const POUR = { tiltAt: 0.22, fillThrough: 0.69, dropsThrough: 0.85, tilt: 0.82, bend: 3, lift: 30 };
const TIN_SURFACE = { x: PLATE.x, y: PLATE.y - 1, radiusX: 48, radiusY: 23 };
const BOWL_SHADOW_Y_PX = 12;
const BOWL_GRIP = { x: -15, y: 1 };
function phase(progress, start, end) {
    if (progress <= start) return 0;
    if (progress >= end) return 1;
    return (progress - start) / (end - start);
}

export function drawCakeBatterSource(ctx, atlas, x, y) {
    atlas.draw(ctx, 'pour.batter.0', x + BOWL_GRIP.x, y + BOWL_GRIP.y);
}

function tipOffset(pose) {
    const { angle, poses, lipX, lipY } = BATTER_BOWL;
    const tilt = pose / poses * angle;
    return { x: lipX * Math.cos(tilt) - lipY * Math.sin(tilt), y: lipX * Math.sin(tilt) + lipY * Math.cos(tilt) };
}

export function drawCakePour(ctx, atlas, home, progress, start = home) {
    const filling = phase(progress, POUR.tiltAt, POUR.fillThrough);
    const released = phase(progress, POUR.fillThrough, POUR.dropsThrough);
    const lift = phase(progress, 0, POUR.tiltAt);
    const retreat = phase(progress, POUR.fillThrough, 1);
    const returning = retreat ** 2 * (3 - 2 * retreat);
    const landing = TIN_SURFACE;
    const contents = filling === 1 ? 'batter' : 'apples';
    atlas.draw(ctx, depthFrame(atlas, `cake_tin.${contents}`), PLATE.x, PLATE.y);
    if (filling > 0 && filling < 1) {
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
    const tippedGrip = { x: landing.x - POUR.bend - fullTip.x, y: landing.y - POUR.lift - fullTip.y };
    const pose = Math.round(fullPose * lift * (1 - returning));
    const tip = tipOffset(pose);
    const travel = (origin, raised, parked) => {
        const lifted = origin + (raised - origin) * lift;
        return snapToScenePixel(lifted + (parked - lifted) * returning);
    };
    const x = travel(start.x + BOWL_GRIP.x, tippedGrip.x, home.x + BOWL_GRIP.x);
    const y = travel(start.y + BOWL_GRIP.y, tippedGrip.y, home.y + BOWL_GRIP.y);
    if (progress === 1) atlas.draw(ctx, 'serve.shadow', home.x, home.y + BOWL_SHADOW_Y_PX);
    atlas.draw(ctx, vesselLevelFrame(`pour.batter.${pose}`, 1 - filling), x, y);
    if (!filling || released === 1) return;
    const from = { x: x + tip.x, y: y + tip.y, bend: POUR.bend,
        released: { x: tippedGrip.x + fullTip.x, y: tippedGrip.y + fullTip.y, bend: POUR.bend } };
    const colors = doseMaterial('batter');
    if (!released) drawPourImpact(ctx, landing.x, landing.y, 0.7, progress, colors, 5);
    drawReleasingStream(ctx, from, landing.y, 0.7, progress, colors, 1 - released);
}
