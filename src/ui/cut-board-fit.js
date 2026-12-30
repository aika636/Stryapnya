// Внутренняя поверхность cut.board.wide в координатах станции.
// Перед светлой кромкой оставляем 2 экранных пикселя при масштабе ×2.
const BOARD_SURFACE = { left: 35, right: 165, top: 125.5, bottom: 202 };
const CONTACT_INSET_PX = 0.5;

function frameContactShadow(outline, box, shadow, first = 0, last = outline?.width) {
    if (!outline?.rows) return null;
    for (let index = outline.rows.length - 1; index >= 0; index--) {
        const row = outline.rows[index];
        const runs = row.solid ?? [[row.left, row.right]];
        for (const [start, end] of runs) {
            const left = Math.max(start, first);
            const right = Math.min(end, last);
            if (right <= left) continue;
            const span = (right - left) * Math.abs(box.w) / (last - first);
            return {
                ...shadow,
                x: box.x + box.w * ((left + right) / 2 - first) / (last - first),
                y: box.y + box.h * (row.y + 0.5) / outline.height,
                rx: Math.min(shadow.rx, Math.max(shadow.ry, span)),
            };
        }
    }
    return null;
}

export function drawCutStockShadow(ctx, atlas, name, stock, sourceX, style) {
    const outline = atlas.frameOutline?.(name);
    if (!outline) return;
    const first = sourceX * outline.scale;
    const last = first + stock.w * outline.scale;
    const shadow = frameContactShadow(outline, stock, style, first, last);
    if (!shadow) return;
    shadow.rx = Math.min(shadow.rx, shadow.x - BOARD_SURFACE.left, BOARD_SURFACE.right - shadow.x);
    shadow.ry = Math.min(shadow.ry, BOARD_SURFACE.bottom - shadow.y);
    if (shadow.rx > CONTACT_INSET_PX && shadow.ry > CONTACT_INSET_PX) softContactShadow(ctx, shadow);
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

function fitCutPiece(outline, pose, box, shadow) {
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
        x: Math.min(BOARD_SURFACE.right - frame.right, Math.max(x, BOARD_SURFACE.left - frame.left)),
        y: Math.min(BOARD_SURFACE.bottom - frame.bottom, Math.max(y, BOARD_SURFACE.top - frame.top)),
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

export function drawBoardPiece(ctx, atlas, name, pose, { box, mirror = false, shadow, scale = 1, squash = 1 } = {}) {
    const outline = atlas.frameOutline?.(name);
    const angle = pose.angle ?? 0;
    let { x, y } = pose;
    if (outline) {
        const { width, height, pivotX, pivotY, scale: sourceScale } = outline;
        const snap = value => Math.round(value * sourceScale) / sourceScale;
        const left = box ? snap(box.x) : -pivotX / sourceScale;
        const top = box ? snap(box.y) : -pivotY / sourceScale;
        const w = box ? snap(box.x + box.w) - left : width / sourceScale;
        const h = box ? snap(box.y + box.h) - top : height / sourceScale;
        const rendered = {
            x: (mirror ? -left : left) * scale, y: top * scale * squash,
            w: (mirror ? -w : w) * scale, h: h * scale * squash,
        };
        if (shadow) shadow = frameContactShadow(outline, rendered, shadow);
        const position = fitCutPiece(outline, pose, rendered, shadow);
        if (!angle && !box && scale === 1 && squash === 1) {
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
    if (!angle && !mirror && !shadow && scale === 1 && squash === 1) {
        if (box) atlas.drawFrameBox(ctx, name, { ...box, x: x + box.x, y: y + box.y });
        else atlas.draw(ctx, name, x, y);
        return;
    }
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    if (shadow) softContactShadow(ctx, shadow);
    if (mirror || scale !== 1 || squash !== 1) ctx.scale(mirror ? -scale : scale, scale * squash);
    if (box) atlas.drawFrameBox(ctx, name, box);
    else atlas.draw(ctx, name, 0, 0);
    ctx.restore();
}
