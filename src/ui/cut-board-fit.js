import { translateToScenePixel } from './scene-canvas.js?v=0.13.1';

// Внутренняя поверхность cut.board.wide в координатах станции.
// Перед светлой кромкой оставляем 2 экранных пикселя при масштабе ×2.
const BOARD_SURFACE = { left: 35, right: 165, top: 125.5, bottom: 202 };

function surfaceBeforeScaling(geometry) {
    if (!geometry) return BOARD_SURFACE;
    return {
        left: (BOARD_SURFACE.left - geometry.x) / geometry.scaleX,
        right: (BOARD_SURFACE.right - geometry.x) / geometry.scaleX,
        top: (BOARD_SURFACE.top - geometry.y) / geometry.scaleY,
        bottom: (BOARD_SURFACE.bottom - geometry.y) / geometry.scaleY,
    };
}

function frameContactShadow(outline, box, shadow) {
    if (!outline?.rows) return null;
    for (let index = outline.rows.length - 1; index >= 0; index--) {
        const row = outline.rows[index];
        const runs = row.solid ?? [[row.left, row.right]];
        for (const [left, right] of runs) {
            const span = (right - left) * Math.abs(box.w) / outline.width;
            return {
                ...shadow,
                x: box.x + box.w * ((left + right) / 2) / outline.width,
                y: box.y + box.h * (row.y + 0.5) / outline.height,
                rx: Math.min(shadow.rx, Math.max(shadow.ry, span)),
            };
        }
    }
    return null;
}

function frameBounds(outline, { w, h, x, y }, angle) {
    const { rows, width, height } = outline;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const bounds = { left: Infinity, right: -Infinity, top: Infinity, bottom: -Infinity };
    for (const row of rows ?? [{ y: 0, left: 0, right: width, height }]) {
        const left = x + w * row.left / width;
        const right = x + w * row.right / width;
        const top = y + h * row.y / height;
        const bottom = top + h * (row.height ?? 1) / height;
        bounds.left = Math.min(bounds.left, left * cos - top * sin, left * cos - bottom * sin,
            right * cos - top * sin, right * cos - bottom * sin);
        bounds.right = Math.max(bounds.right, left * cos - top * sin, left * cos - bottom * sin,
            right * cos - top * sin, right * cos - bottom * sin);
        bounds.top = Math.min(bounds.top, left * sin + top * cos, left * sin + bottom * cos,
            right * sin + top * cos, right * sin + bottom * cos);
        bounds.bottom = Math.max(bounds.bottom, left * sin + top * cos, left * sin + bottom * cos,
            right * sin + top * cos, right * sin + bottom * cos);
    }
    return bounds;
}

function shadowBounds(shadow, angle) {
    const { x, y, rx, ry } = shadow;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const width = Math.hypot(rx * cos, ry * sin);
    const height = Math.hypot(rx * sin, ry * cos);
    const centerX = x * cos - y * sin;
    const centerY = x * sin + y * cos;
    return { left: centerX - width, right: centerX + width, top: centerY - height, bottom: centerY + height };
}

function fitCutPiece(outline, pose, box, shadow, surface) {
    const { x, y, angle = 0 } = pose;
    const frame = frameBounds(outline, box, angle);
    if (shadow) {
        const bounds = shadowBounds(shadow, angle);
        frame.left = Math.min(frame.left, bounds.left);
        frame.right = Math.max(frame.right, bounds.right);
        frame.top = Math.min(frame.top, bounds.top);
        frame.bottom = Math.max(frame.bottom, bounds.bottom);
    }
    return {
        x: Math.min(surface.right - frame.right, Math.max(x, surface.left - frame.left)),
        y: Math.min(surface.bottom - frame.bottom, Math.max(y, surface.top - frame.top)),
    };
}

function softContactShadow(ctx, { x, y, rx, ry, opacity }) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(rx, ry);
    const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    gradient.addColorStop(0, `rgba(79, 42, 27, ${opacity})`);
    gradient.addColorStop(0.55, `rgba(79, 42, 27, ${opacity * 0.6})`);
    gradient.addColorStop(1, 'rgba(79, 42, 27, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
}

export function uniformFrameBox(atlas, name, { x, y, w, h }) {
    const size = atlas.frameSize?.(name);
    if (!size) return { x, y, w, h };
    const scale = Math.sqrt(w * h / (size.width * size.height));
    const width = size.width * scale;
    const height = size.height * scale;
    return { x: x + (w - width) / 2, y: y + (h - height) / 2, scale };
}

export function drawUniformFrameBox(ctx, atlas, name, box) {
    const frame = uniformFrameBox(atlas, name, box);
    if (frame.scale === undefined) {
        atlas.drawFrameBox(ctx, name, box);
        return;
    }
    const size = atlas.frameSize(name);
    ctx.save();
    ctx.translate(frame.x, frame.y);
    ctx.scale(frame.scale, frame.scale);
    atlas.drawFrameBox(ctx, name, { x: 0, y: 0, w: size.width, h: size.height });
    ctx.restore();
}

function pieceBox(outline, box, scale, mirror) {
    const sourceScale = outline.scale;
    const left = box ? box.x : -outline.pivotX / sourceScale;
    const top = box ? box.y : -outline.pivotY / sourceScale;
    const w = box ? box.w : outline.width / sourceScale;
    const h = box ? box.h : outline.height / sourceScale;
    return {
        x: (mirror ? -left : left) * scale, y: top * scale,
        w: (mirror ? -w : w) * scale, h: h * scale,
    };
}

function fitPosition(outline, pose, box, shadow, surface, reserve) {
    const position = fitCutPiece(outline, pose, box, shadow, surface);
    if (!reserve) return position;
    const frame = frameBounds(outline, box, pose.angle ?? 0);
    const left = position.x + frame.left;
    const right = position.x + frame.right;
    const top = position.y + frame.top;
    const bottom = position.y + frame.bottom;
    if (right <= reserve.left || left >= reserve.right || bottom <= reserve.top || top >= reserve.bottom) return position;
    const candidates = [
        { ...position, x: reserve.left - frame.right },
        { ...position, x: reserve.right - frame.left },
        { ...position, y: reserve.bottom - frame.top },
        { ...position, y: reserve.top - frame.bottom },
    ];
    return candidates.filter(candidate => candidate.x + frame.left >= surface.left
        && candidate.x + frame.right <= surface.right && candidate.y + frame.top >= surface.top
        && candidate.y + frame.bottom <= surface.bottom)
        .sort((first, second) => distance(first, position) - distance(second, position))[0] ?? position;
}

function distance(from, to) {
    return Math.hypot(from.x - to.x, from.y - to.y);
}

export function fitBoardPiece(atlas, name, pose, { box, scale = 1, geometry }, reserve) {
    const outline = atlas.frameOutline?.(name);
    if (!outline) return pose;
    const rendered = pieceBox(outline, box && uniformPieceBox(atlas, name, box), scale, false);
    return { ...pose, ...fitPosition(outline, pose, rendered, null, surfaceBeforeScaling(geometry), reserve) };
}

function uniformPieceBox(atlas, name, box) {
    const size = atlas.frameSize?.(name);
    if (!size) return box;
    const uniform = uniformFrameBox(atlas, name, box);
    return { x: uniform.x, y: uniform.y, w: size.width * uniform.scale, h: size.height * uniform.scale };
}

export function drawBoardPiece(ctx, atlas, name, pose, { box, mirror = false, shadow, scale = 1, geometry } = {}) {
    const outline = atlas.frameOutline?.(name);
    if (box) box = uniformPieceBox(atlas, name, box);
    const angle = pose.angle ?? 0;
    let { x, y } = pose;
    if (outline) {
        const sourceScale = outline.scale;
        const rendered = pieceBox(outline, box, scale, mirror);
        if (shadow) shadow = frameContactShadow(outline, rendered, shadow);
        const position = fitCutPiece(outline, pose, rendered, shadow, surfaceBeforeScaling(geometry));
        if (!angle && !box && scale === 1) {
            // atlas.draw округляет начало кадра. Округление внутрь сохраняет зазор.
            x = position.x < x ? Math.floor(position.x * sourceScale) / sourceScale
                : Math.ceil(position.x * sourceScale) / sourceScale;
            y = position.y < y ? Math.floor(position.y * sourceScale) / sourceScale
                : Math.ceil(position.y * sourceScale) / sourceScale;
        } else {
            x = position.x;
            y = position.y;
        }
    } else shadow = null;
    if (!angle && !mirror && !shadow && scale === 1) {
        if (box) drawUniformFrameBox(ctx, atlas, name, { ...box, x: x + box.x, y: y + box.y });
        else atlas.draw(ctx, name, x, y);
        return;
    }
    ctx.save();
    translateToScenePixel(ctx, x, y);
    ctx.rotate(angle);
    ctx.imageSmoothingEnabled = false;
    if (shadow) softContactShadow(ctx, shadow);
    if (mirror || scale !== 1) ctx.scale(mirror ? -scale : scale, scale);
    if (box) drawUniformFrameBox(ctx, atlas, name, box);
    else atlas.draw(ctx, name, 0, 0);
    ctx.restore();
}
