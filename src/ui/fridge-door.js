const HINGE_X = 126;
const FRONT = { x: 7, y: 3, w: HINGE_X - 7, h: 158 };
const INSIDE = { x: HINGE_X, y: 6, w: 48, h: 155 };
const WALL = { x: HINGE_X, y: 0, w: 54, h: 163 };
const OPEN_ANGLE = Math.acos(-INSIDE.w / FRONT.w);
const EDGE_WIDTH = 4;
const INTERIOR_SHADE = 0.48;
export const OPEN_SEC = 0.7;

export function drawOpeningDoor(ctx, atlas, age) {
    if (age >= OPEN_SEC || !atlas.drawRegion || !atlas.has('bg.fridge.closed')) return;
    const progress = age / OPEN_SEC;
    const angle = OPEN_ANGLE * (1 - Math.cos(progress * Math.PI)) / 2;
    const span = -FRONT.w * Math.cos(angle);
    const edge = EDGE_WIDTH * Math.sin(angle) * (1 - progress);
    const closingSide = span < 0;
    const panel = closingSide ? FRONT : INSIDE;
    const frame = closingSide ? 'bg.fridge.closed' : 'bg.fridge';

    // За дверцей видна кафельная стена. Свет в камере появляется при открывании.
    atlas.drawRegion(ctx, 'bg.fridge.closed', WALL, WALL.x, WALL.y);
    ctx.save();
    ctx.fillStyle = '#281c27';
    ctx.globalAlpha = INTERIOR_SHADE * Math.max(0, -span / FRONT.w);
    ctx.fillRect(FRONT.x, FRONT.y, FRONT.w, FRONT.h);
    ctx.restore();

    const left = HINGE_X + Math.min(0, span);
    ctx.save();
    ctx.translate(left, panel.y);
    ctx.scale(Math.abs(span) / panel.w, 1);
    atlas.drawRegion(ctx, frame, panel, 0, 0);
    ctx.restore();
    if (edge > 0) {
        ctx.save();
        ctx.fillStyle = '#ae9175';
        ctx.fillRect(HINGE_X + span - edge / 2, FRONT.y, edge, FRONT.h);
        ctx.restore();
    }
}
