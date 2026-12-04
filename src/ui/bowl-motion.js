import { MIX_BOWL, MIX_CLUMPS } from '../core/mix.js?v=0.10.0';

export const WAKE_SEC = 0.44;
export const BUTTON_STIR_SEC = 0.28;
const WAKE_SPACING_PX = 5;
const WAKE_COUNT = 32;
const SCOOP_RADIUS_PX = 14;
const MAX_SCOOP_TRAVEL_PX = 12;
const PIECE_SPEED_X_PX_SEC = 110;
const PIECE_SPEED_Y_PX_SEC = 75;
const PIECE_LAUNCH_PX_SEC = 92;
const FAST_STROKE_PX_SEC = 200;
const MAX_ROCK_PX = 2.5;
const COAST_RATE = 8;
const BLEND_RATE = 13;
const ICE_SWIRL_RAD_SEC = 11;
const ICE_COAST_RATE = 3.8;
const PIECE_GRAVITY_PX_SEC2 = 400;
const SALAD_STARTS = [
    [-16, -12], [2, -13], [17, -9], [-27, -5], [-6, -3],
    [26, -2], [-19, 5], [7, 3], [21, 8], [-9, 11], [5, 12],
];

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const makePiece = (x, y) => ({ x, y, startX: x, startY: y, vx: 0, vy: 0 });

export function createBowlMotion(product) {
    return {
        ice: product === 'lemonade' ? { angle: 0, speed: 0 } : null,
        wake: Array.from({ length: WAKE_COUNT }, () => ({ age: WAKE_SEC, x: 0, y: 0, dx: 0, dy: 0 })),
        nextWake: 0, rock: 0, rockPeak: 0, rockAge: 0, progress: 0,
        clumps: MIX_CLUMPS.map(({ x, y }) => ({ ...makePiece(x, y), stretch: 0 })),
        salad: SALAD_STARTS.map(([x, y]) => ({ ...makePiece(MIX_BOWL.x + x, MIX_BOWL.y + y), z: 0, vz: 0 })),
        sweep: { x: MIX_BOWL.x, y: MIX_BOWL.y, age: BUTTON_STIR_SEC, direction: -1, pose: 'level' },
        sweepFrom: { x: 0, y: 0 },
    };
}

function pushPieces(pieces, from, dx, dy, length, anchored) {
    for (const piece of pieces) {
        const offsetX = piece.x - from.x;
        const offsetY = piece.y - from.y;
        const along = clamp((offsetX * dx + offsetY * dy) / length, 0, length);
        const distance = Math.hypot(offsetX - dx * along, offsetY - dy * along);
        const reach = 1 - distance / SCOOP_RADIUS_PX;
        if (reach <= 0) continue;
        const impulse = Math.min(length, MAX_SCOOP_TRAVEL_PX) * reach;
        piece.vx = clamp(piece.vx + (dx - dy * 0.6) * impulse * 8, -PIECE_SPEED_X_PX_SEC, PIECE_SPEED_X_PX_SEC);
        piece.vy = clamp(piece.vy + (dy + dx * 0.55) * impulse * 5, -PIECE_SPEED_Y_PX_SEC, PIECE_SPEED_Y_PX_SEC);
        if (anchored) piece.stretch = Math.max(piece.stretch, reach);
        else if (piece.z === 0) piece.vz = Math.max(piece.vz, PIECE_LAUNCH_PX_SEC * Math.sqrt(reach));
    }
}

export function stirBowl(motion, from, to, elapsed) {
    const deltaX = to.x - from.x;
    const deltaY = to.y - from.y;
    const distance = Math.hypot(deltaX, deltaY);
    if (!distance) return;
    if (motion.ice) motion.ice.speed = ICE_SWIRL_RAD_SEC * Math.sign(deltaX || deltaY);
    const dx = deltaX / distance;
    const dy = deltaY / distance;
    const steps = Math.ceil(distance / WAKE_SPACING_PX);
    for (let index = 1; index <= steps; index++) {
        const fraction = index / steps;
        const sample = motion.wake[motion.nextWake];
        sample.x = from.x + deltaX * fraction;
        sample.y = from.y + deltaY * fraction;
        sample.dx = dx;
        sample.dy = dy;
        sample.age = 0;
        motion.nextWake = (motion.nextWake + 1) % WAKE_COUNT;
    }
    pushPieces(motion.clumps, from, dx, dy, distance, true);
    pushPieces(motion.salad, from, dx, dy, distance, false);
    const speed = distance / Math.max(elapsed, 0.008);
    if (speed >= FAST_STROKE_PX_SEC && distance >= WAKE_SPACING_PX) {
        motion.rockPeak = clamp(deltaX || deltaY, -MAX_ROCK_PX, MAX_ROCK_PX);
        motion.rockAge = 0;
    }
}

export function sweepBowl(motion, clump) {
    const sweep = motion.sweep;
    sweep.direction = -sweep.direction;
    sweep.x = MIX_BOWL.x - sweep.direction * 26;
    sweep.y = clump?.y ?? MIX_BOWL.y;
    sweep.age = 0;
    sweep.pose = sweep.direction < 0 ? 'up' : 'down';
}

function advanceSweep(motion, dt) {
    const sweep = motion.sweep;
    if (sweep.age >= BUTTON_STIR_SEC) return;
    motion.sweepFrom.x = sweep.x;
    motion.sweepFrom.y = sweep.y;
    sweep.age = Math.min(BUTTON_STIR_SEC, sweep.age + dt);
    const progress = sweep.age / BUTTON_STIR_SEC;
    const ease = progress * progress * (3 - 2 * progress);
    const start = MIX_BOWL.x - sweep.direction * 26;
    sweep.x = start + ease * sweep.direction * 52;
    stirBowl(motion, motion.sweepFrom, sweep, dt);
}

function advancePieces(pieces, dt, anchored) {
    const friction = Math.exp(-COAST_RATE * dt);
    for (const piece of pieces) {
        piece.vx *= friction;
        piece.vy *= friction;
        piece.x += piece.vx * dt;
        piece.y += piece.vy * dt;
        if (anchored) {
            piece.stretch *= friction;
            piece.x = clamp(piece.x, piece.startX - 4, piece.startX + 4);
            piece.y = clamp(piece.y, piece.startY - 2, piece.startY + 2);
            piece.x += (piece.startX - piece.x) * (1 - friction);
            piece.y += (piece.startY - piece.y) * (1 - friction);
            continue;
        }
        if (piece.z > 0 || piece.vz > 0) {
            piece.z = Math.max(0, piece.z + piece.vz * dt - PIECE_GRAVITY_PX_SEC2 * dt * dt / 2);
            piece.vz = piece.z > 0 ? piece.vz - PIECE_GRAVITY_PX_SEC2 * dt : 0;
        }
        const offsetX = piece.x - MIX_BOWL.x;
        const offsetY = piece.y - MIX_BOWL.y;
        const radius = Math.hypot(offsetX / 32, offsetY / 14);
        if (radius <= 1) continue;
        piece.x = MIX_BOWL.x + offsetX / radius;
        piece.y = MIX_BOWL.y + offsetY / radius;
        piece.vx *= -0.3;
        piece.vy *= -0.3;
    }
}

export function advanceBowlMotion(motion, state, dt) {
    const progress = Math.min(1, state.uniformity / state.targetUniformity);
    motion.progress += (progress - motion.progress) * (1 - Math.exp(-BLEND_RATE * dt));
    for (const sample of motion.wake) sample.age = Math.min(WAKE_SEC, sample.age + dt);
    if (state.phase !== 'done') advanceSweep(motion, dt);
    if (state.product === 'salad') advancePieces(motion.salad, dt, false);
    else advancePieces(motion.clumps, dt, true);
    if (motion.ice) {
        motion.ice.angle += motion.ice.speed * dt;
        motion.ice.speed *= Math.exp(-ICE_COAST_RATE * dt);
    }
    motion.rockAge += dt;
    motion.rock = motion.rockPeak * Math.sin(motion.rockAge * 29) * Math.exp(-motion.rockAge * 12);
}
