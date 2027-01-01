const STIR_ANGLES = { down: -.56, level: -.65, up: -.75 };
const SPOON_CLIP_REACH_PX = 82;
const DEFAULT_IMMERSION_PX = 4;
const STIR_REACH = .78;
const BAR_SPOON_REACH = .58;
const BAR_SPOON_LEAN = .16;
const CLEAR_DRINK_DEPTH_PX = 15;
const SUBMERGED_SPOON_OPACITY = .45;
const OPAQUE_DRINK_DEPTH_PX = 7;
const DRINK_CONTACT_RISE_PX = 1.5;
const TOOL_FOREGROUND_DEPTH_PX = 24;
const WHISK_ANGLE = -1.14;
const WHISK_LEAN = .22;
const WHISK_DEPTH_PX = 4;
const WIRE_WHISK_LENGTH_PX = 52;
const WIRE_WHISK_NECK_PX = 28;
const WIRE_WHISK_LOOPS = [4, 8, 11];

export function stirSpoonPoint(point, surface, maxReach = STIR_REACH) {
    const dx = point.x - surface.x;
    const dy = point.y - surface.y;
    const reach = Math.hypot(dx / surface.radiusX, dy / surface.radiusY);
    const inset = Math.min(1, maxReach / reach);
    return { ...point, x: surface.x + dx * inset, y: surface.y + dy * inset };
}

export function drawWoodenSpoon(ctx, atlas, x, y, angle, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    atlas.draw(ctx, 'mix.spoon.stir', 0, 0);
    ctx.restore();
}

export function drawMixToolFront(ctx, { x, y }, radius, rise, drawSurface) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x - radius, y + rise);
    ctx.quadraticCurveTo(x, y - rise, x + radius, y + rise);
    ctx.lineTo(x + radius, y + TOOL_FOREGROUND_DEPTH_PX);
    ctx.lineTo(x - radius, y + TOOL_FOREGROUND_DEPTH_PX);
    ctx.closePath();
    ctx.clip();
    drawSurface();
    ctx.restore();
}

export function drawSpoonInBatter(ctx, atlas, contact, { depth, radius, rise, angle = STIR_ANGLES[contact.pose] }, drawSurface) {
    drawWoodenSpoon(ctx, atlas, contact.x, contact.y + depth, angle ?? STIR_ANGLES.level, 1);
    drawMixToolFront(ctx, contact, radius, rise, drawSurface);
}

export function drawImmersedSpoon(ctx, atlas, { x, y }, { depth, radius, rise, angle }) {
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.moveTo(-SPOON_CLIP_REACH_PX, -rise);
    ctx.lineTo(-radius, -rise);
    // Кромка огибает черпак, а скрытая часть не проступает за краем спрайта еды.
    ctx.bezierCurveTo(-radius / 2, -rise, -radius / 2, rise, 0, rise);
    ctx.bezierCurveTo(radius / 2, rise, radius / 2, -rise, radius, -rise);
    ctx.lineTo(SPOON_CLIP_REACH_PX, -rise);
    ctx.lineTo(SPOON_CLIP_REACH_PX, -SPOON_CLIP_REACH_PX);
    ctx.lineTo(-SPOON_CLIP_REACH_PX, -SPOON_CLIP_REACH_PX);
    ctx.closePath();
    ctx.clip();
    drawWoodenSpoon(ctx, atlas, 0, depth, angle, 1);
    ctx.restore();
}

function drawWireWhisk(ctx, contact, surface, depth, scale, angle) {
    const lean = WHISK_LEAN * (contact.x - surface.x) / surface.radiusX;
    ctx.save();
    ctx.translate(contact.x, contact.y + depth);
    ctx.rotate(angle + lean);
    ctx.scale(scale, scale);
    ctx.lineCap = 'round';
    ctx.lineWidth = 1.1;
    for (const [index, spread] of WIRE_WHISK_LOOPS.entries()) {
        ctx.strokeStyle = ['#9ea2a0', '#ece7d9', '#fbf4e3'][index];
        ctx.beginPath();
        ctx.moveTo(WIRE_WHISK_NECK_PX, 0);
        ctx.bezierCurveTo(19, -spread, 0, -spread, 0, 0);
        ctx.bezierCurveTo(0, spread, 19, spread, WIRE_WHISK_NECK_PX, 0);
        ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(WIRE_WHISK_NECK_PX - 2, 0);
    ctx.lineTo(WIRE_WHISK_LENGTH_PX, 0);
    ctx.lineWidth = 5.5;
    ctx.strokeStyle = '#87603d';
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(WIRE_WHISK_NECK_PX, -1.4);
    ctx.lineTo(WIRE_WHISK_LENGTH_PX, -1.4);
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = '#d8ab73';
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(WIRE_WHISK_NECK_PX - 3, 0);
    ctx.lineTo(WIRE_WHISK_NECK_PX + 1, 0);
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = '#c9ccc4';
    ctx.stroke();
    ctx.restore();
}

export function drawWhiskInBatter(ctx, contact, surface, config, drawSurface) {
    const { depth = WHISK_DEPTH_PX, radius, rise, scale = 1, angle = WHISK_ANGLE } = config;
    drawWireWhisk(ctx, contact, surface, depth, scale, angle);
    drawMixToolFront(ctx, contact, radius, rise, drawSurface);
}

export function drawStirSpoon(ctx, atlas, point, {
    angle = STIR_ANGLES[point.pose] ?? STIR_ANGLES.level, scale = 1, visibleBelow = DEFAULT_IMMERSION_PX, noodleSurface = false, noodleCoating = 0,
} = {}) {
    ctx.save();
    ctx.translate(point.x, point.y);
    ctx.scale(scale, scale);
    // Черпак уходит под поверхность, ручка поднимается над кромкой.
    ctx.beginPath();
    if (noodleSurface) {
        ctx.moveTo(-SPOON_CLIP_REACH_PX, -SPOON_CLIP_REACH_PX);
        ctx.lineTo(SPOON_CLIP_REACH_PX, -SPOON_CLIP_REACH_PX);
        ctx.lineTo(SPOON_CLIP_REACH_PX, visibleBelow + 2);
        ctx.lineTo(9, visibleBelow + 2);
        ctx.bezierCurveTo(6, visibleBelow + 3, 5, visibleBelow - 3, 2, visibleBelow - 1);
        ctx.quadraticCurveTo(-1, visibleBelow + 3, -4, visibleBelow);
        ctx.quadraticCurveTo(-7, visibleBelow - 4, -11, visibleBelow + 2);
        ctx.lineTo(-SPOON_CLIP_REACH_PX, visibleBelow + 2);
        ctx.closePath();
    } else {
        ctx.rect(-SPOON_CLIP_REACH_PX, -SPOON_CLIP_REACH_PX,
            SPOON_CLIP_REACH_PX * 2, SPOON_CLIP_REACH_PX + visibleBelow);
    }
    ctx.clip();
    ctx.rotate(angle);
    atlas.draw(ctx, 'mix.spoon.stir', 0, 0);
    if (noodleCoating >= .5 && atlas.has('thirteen.noodles.spoon.coated')) {
        atlas.draw(ctx, 'thirteen.noodles.spoon.coated', 0, 0);
    }
    ctx.restore();
}

function drawBarSpoonLayer(ctx, atlas, point, angle, scale, top, bottom, opacity = 1) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(point.x - SPOON_CLIP_REACH_PX, top, SPOON_CLIP_REACH_PX * 2, bottom - top);
    ctx.clip();
    ctx.globalAlpha *= opacity;
    ctx.translate(point.x, point.y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    atlas.draw(ctx, 'mix.spoon.bar', 0, 0);
    ctx.restore();
}

export function drawBarSpoon(ctx, atlas, tool, surface, { scale = 1, drawSurface } = {}) {
    const contact = stirSpoonPoint(tool, surface, BAR_SPOON_REACH);
    const angle = BAR_SPOON_LEAN * (surface.x - contact.x) / surface.radiusX;
    if (drawSurface) {
        const point = { x: contact.x, y: contact.y + OPAQUE_DRINK_DEPTH_PX * scale };
        drawBarSpoonLayer(ctx, atlas, point, angle, scale,
            point.y - SPOON_CLIP_REACH_PX, point.y + SPOON_CLIP_REACH_PX);
        drawMixToolFront(ctx, contact, surface.radiusX / 2, DRINK_CONTACT_RISE_PX, drawSurface);
        return;
    }
    const split = contact.y + DEFAULT_IMMERSION_PX / 2;
    const point = { x: contact.x, y: split + CLEAR_DRINK_DEPTH_PX };
    drawBarSpoonLayer(ctx, atlas, point, angle, scale, point.y - SPOON_CLIP_REACH_PX, split);
    drawBarSpoonLayer(ctx, atlas, point, angle, scale, split, point.y + SPOON_CLIP_REACH_PX, SUBMERGED_SPOON_OPACITY);
}
