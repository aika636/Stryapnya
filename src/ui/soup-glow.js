const DRIFT_PERIOD_SEC = 7;
const DRIFT_FRACTION = 0.1;
const DRIFT_STEPS = 64;
const CENTER_OPACITY = 0.42;
const RIM_OPACITY = 0.15;
const gradients = new WeakMap();

function makeGradient(ctx, drift, strength) {
    const gradient = ctx.createRadialGradient(drift, 0, 0, 0, 0, 1);
    gradient.addColorStop(0, `rgba(187, 255, 242, ${CENTER_OPACITY * strength})`);
    gradient.addColorStop(0.52, `rgba(95, 250, 235, ${RIM_OPACITY * strength})`);
    gradient.addColorStop(1, 'rgba(95, 250, 235, 0)');
    return gradient;
}

function glowGradient(ctx, step) {
    let cache = gradients.get(ctx);
    if (!cache) {
        cache = [];
        gradients.set(ctx, cache);
    }
    const index = step + DRIFT_STEPS;
    if (cache[index]) return cache[index];
    const drift = DRIFT_FRACTION * step / DRIFT_STEPS;
    const gradient = makeGradient(ctx, drift, 1);
    cache[index] = gradient;
    return gradient;
}

export function drawSoupGlow(ctx, { x, y, radiusX, radiusY }, strength, time) {
    if (!(strength > 0)) return;
    const step = time === undefined ? 0 : Math.round(DRIFT_STEPS * Math.sin(time * 2 * Math.PI / DRIFT_PERIOD_SEC));
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(radiusX, radiusY);
    if (time === undefined && strength !== 1) {
        ctx.fillStyle = makeGradient(ctx, 0, strength);
    } else {
        ctx.globalAlpha *= strength;
        ctx.fillStyle = glowGradient(ctx, step);
    }
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
}

export const SERVED_GLOW = Object.freeze({ pale: 0.08, golden: 1, overdone: 0.18, burnt: 0 });
