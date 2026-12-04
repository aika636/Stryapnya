const DRIFT_PERIOD_SEC = 7;
const DRIFT_FRACTION = 0.1;
const CENTER_OPACITY = 0.42;
const RIM_OPACITY = 0.15;

export function drawSoupGlow(ctx, { x, y, radiusX, radiusY }, strength, time) {
    if (!(strength > 0)) return;
    const drift = time === undefined ? 0 : DRIFT_FRACTION * Math.sin(time * 2 * Math.PI / DRIFT_PERIOD_SEC);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(radiusX, radiusY);
    const glow = ctx.createRadialGradient(drift, 0, 0, 0, 0, 1);
    glow.addColorStop(0, `rgba(187, 255, 242, ${CENTER_OPACITY * strength})`);
    glow.addColorStop(0.52, `rgba(95, 250, 235, ${RIM_OPACITY * strength})`);
    glow.addColorStop(1, 'rgba(95, 250, 235, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
}

export const SERVED_GLOW = Object.freeze({ pale: 0.08, golden: 1, overdone: 0.18, burnt: 0 });
