import { el } from './dom.js?v=0.13.0';

const ICON_WIDTH = 152;
const ICON_HEIGHT = 124;
const ICON_MARGIN = 8;
const TARGET_PICTURE_AREA = 9_600;

export function menuIcon(atlas, frame) {
    const icon = el('canvas', 'str-icon str-menu-art');
    icon.width = ICON_WIDTH;
    icon.height = ICON_HEIGHT;
    icon.setAttribute('aria-hidden', 'true');
    const context = icon.getContext('2d');
    const bounds = atlas.frameBounds(frame);
    if (!context || !bounds?.w || !bounds.h) return icon;

    const { x, y, w, h, frame: full } = bounds;
    // Площадь уравнивает масштаб, поля вмещают высокий бокал и широкую тарелку.
    const scale = Math.min(
        Math.sqrt(TARGET_PICTURE_AREA / (w * h)),
        (ICON_WIDTH - 2 * ICON_MARGIN) / w,
        (ICON_HEIGHT - 2 * ICON_MARGIN) / h,
    );
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = 'high';
    atlas.drawFrameBox(context, frame, {
        x: (ICON_WIDTH - w * scale) / 2 + (full.x - x) * scale,
        y: (ICON_HEIGHT - h * scale) / 2 + (full.y - y) * scale,
        w: full.w * scale,
        h: full.h * scale,
    });
    return icon;
}
