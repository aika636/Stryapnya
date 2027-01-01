import { cutLinePoint, cutLines } from '../core/verbs/cut.js?v=0.13.0';
import { cakeState, thirteenFrame } from '../data/party-thirteen-art.js?v=0.13.0';
import { CUT_ART_TIMING } from './cut-art-geometry.js?v=0.13.0';

const CAKE_POSE = { x: 98, y: 183 };
const SERVED_OFFSET_PX = { x: 34, y: 14 };
const CAKE_RADIUS_PX = { x: 32, y: 18 };
const CAKE_RIM_PX = {
    golden: { top: 39, depth: 19 },
    cracked: { top: 33, depth: 17 },
    burnt: { top: 35, depth: 18 },
    runny: { top: 39, depth: 19 },
};
const TRAY_BOX = { x: -36, y: -40.5, w: 72, h: 41 };

function cutIntersection(upper, lower) {
    const upperBase = cutLinePoint(upper, upper.start);
    const lowerBase = cutLinePoint(lower, lower.start);
    const x = (lowerBase.x + lower.slope * (upperBase.y - lowerBase.y - upper.slope * upperBase.x))
        / (1 - upper.slope * lower.slope);
    return cutLinePoint(upper, x);
}

function rimIntersection(center, towards, rim) {
    const dx = towards.x - center.x;
    const dy = towards.y - center.y;
    const x = (center.x - rim.x) / CAKE_RADIUS_PX.x;
    const y = (center.y - rim.y) / CAKE_RADIUS_PX.y;
    const u = dx / CAKE_RADIUS_PX.x;
    const v = dy / CAKE_RADIUS_PX.y;
    const length = u * u + v * v;
    const projection = x * u + y * v;
    const discriminant = Math.max(0, projection * projection + length * (1 - x * x - y * y));
    const distance = (-projection + Math.sqrt(discriminant)) / length;
    return { x: center.x + dx * distance, y: center.y + dy * distance };
}

function cakeCut(state, pose, cake) {
    const [upper, lower] = state.cuts.map((cut, stage) => ({
        ...cutLines({ ...state, stage })[0], at: cut.at,
    }));
    const { top, depth } = CAKE_RIM_PX[cake];
    const rim = { x: pose.x, y: pose.y - top };
    const center = cutIntersection(upper, lower);
    const far = rimIntersection(center, cutLinePoint(upper, upper.end + CAKE_RADIUS_PX.x), rim);
    const near = rimIntersection(center, cutLinePoint(lower, lower.end + CAKE_RADIUS_PX.y), rim);
    const foot = { x: near.x, y: near.y + depth };
    const farOutside = { x: far.x + 3, y: far.y + 3 * upper.slope };
    const points = [center, farOutside, { x: pose.x + 40, y: farOutside.y + 5 },
        { x: pose.x + 40, y: pose.y + 1 }, { x: foot.x, y: pose.y + 1 }, foot, near];
    return { center, far, near, depth, points };
}

function wedgePath(ctx, points) {
    ctx.moveTo(points[0].x, points[0].y);
    for (const point of points.slice(1)) ctx.lineTo(point.x, point.y);
    ctx.closePath();
}

function drawWall(ctx, atlas, from, to, depth, shade) {
    ctx.save();
    ctx.transform(to.x - from.x, to.y - from.y, 0, depth, from.x, from.y);
    ctx.imageSmoothingEnabled = true;
    ctx.beginPath();
    ctx.rect(0, 0, 1, 1);
    ctx.clip();
    atlas.drawFrameBox(ctx, thirteenFrame('cake.cut_wall'), { x: -0.035, y: -0.05, w: 1.07, h: 1.1 });
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, 1, 1);
    ctx.restore();
}

function drawPlateFloor(ctx, atlas, pose) {
    atlas.drawFrameBox(ctx, thirteenFrame('cake.cut_floor'), {
        ...TRAY_BOX, x: pose.x + TRAY_BOX.x, y: pose.y + TRAY_BOX.y,
    });
}

function drawTrayShadow(ctx, center, edge, depth) {
    ctx.save();
    ctx.transform(edge.x - center.x, edge.y - center.y, 0, depth, center.x, center.y + depth);
    ctx.translate(0.5, 0);
    ctx.scale(0.58, 0.3);
    const shadow = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    shadow.addColorStop(0, 'rgba(86,45,24,0.28)');
    shadow.addColorStop(1, 'rgba(86,45,24,0)');
    ctx.fillStyle = shadow;
    ctx.fillRect(-1, 0, 2, 1);
    ctx.restore();
}

function drawDrip(ctx, atlas, from, to, depth, progress) {
    const x = from.x * 0.44 + to.x * 0.56;
    const y = from.y * 0.44 + to.y * 0.56;
    const height = depth * (0.56 + 0.42 * progress);
    atlas.drawFrameBox(ctx, thirteenFrame('cake.cut_drip'), {
        x: x - 5, y: y + depth * 0.2, w: 10, h: height,
    });
}

export function drawCutCake(ctx, atlas, plan, state, tags, age, reduce) {
    const cake = cakeState(tags);
    const whole = thirteenFrame(`cake.whole.${cake}`);
    const { shift } = plan.stages[state.stage];
    const pose = { x: CAKE_POSE.x + shift.x, y: CAKE_POSE.y + shift.y };
    if (state.phase !== 'done') {
        atlas.draw(ctx, whole, pose.x, pose.y);
        return;
    }
    const last = state.cuts.at(-1);
    const fraction = Math.min(1, Math.max(0, (state.t + age - last.time) / CUT_ART_TIMING.settleSec));
    const progress = reduce ? 1 : fraction * fraction * (3 - 2 * fraction);
    if (!progress) {
        atlas.draw(ctx, whole, pose.x, pose.y);
        return;
    }
    const cut = cakeCut(state, pose, cake);
    const { points, center, far, near, depth } = cut;

    ctx.save();
    ctx.beginPath();
    wedgePath(ctx, points);
    ctx.clip();
    drawPlateFloor(ctx, atlas, pose);
    drawTrayShadow(ctx, center, far, depth);
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.rect(pose.x - 42, pose.y - 65, 84, 66);
    wedgePath(ctx, points);
    ctx.clip('evenodd');
    atlas.draw(ctx, whole, pose.x, pose.y);
    ctx.restore();

    drawWall(ctx, atlas, center, far, depth, 'rgba(126,65,21,0.07)');
    if (cake === 'runny') drawDrip(ctx, atlas, center, far, depth, progress);

    ctx.save();
    ctx.translate(SERVED_OFFSET_PX.x * progress, SERVED_OFFSET_PX.y * progress);
    drawWall(ctx, atlas, center, near, depth, 'rgba(126,65,21,0.13)');
    ctx.save();
    ctx.beginPath();
    wedgePath(ctx, points);
    ctx.clip();
    atlas.draw(ctx, thirteenFrame(`cake.cut_sector.${cake}`), pose.x, pose.y);
    ctx.restore();
    if (cake === 'runny') drawDrip(ctx, atlas, center, near, depth, progress);
    ctx.restore();
}
