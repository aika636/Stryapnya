import { el } from './dom.js?v=0.12.1';

const THUMB_WIDTH = 180;
const THUMB_HEIGHT = 100;
const ICON_WIDTH = 152;
const ICON_HEIGHT = 124;
const ICON_MARGIN = 8;
const TARGET_PICTURE_AREA = 9_600;

function visibleBounds(context) {
    const { data } = context.getImageData(0, 0, THUMB_WIDTH, THUMB_HEIGHT);
    let left = THUMB_WIDTH;
    let top = THUMB_HEIGHT;
    let right = -1;
    let bottom = -1;
    for (let y = 0; y < THUMB_HEIGHT; y++) {
        for (let x = 0; x < THUMB_WIDTH; x++) {
            const alpha = (y * THUMB_WIDTH + x) * 4 + 3;
            if (data[alpha] === 0) continue;
            left = Math.min(left, x);
            top = Math.min(top, y);
            right = Math.max(right, x);
            bottom = y;
        }
    }
    if (right < 0) return null;
    return { left, top, width: right - left + 1, height: bottom - top + 1 };
}

export function menuIcon(atlas, frame) {
    const icon = el('canvas', 'str-icon');
    icon.width = ICON_WIDTH;
    icon.height = ICON_HEIGHT;
    icon.setAttribute('aria-hidden', 'true');
    const context = icon.getContext('2d');
    if (!context || !frame || !atlas.has(frame)) return icon;

    const thumb = document.createElement('canvas');
    thumb.width = THUMB_WIDTH;
    thumb.height = THUMB_HEIGHT;
    const source = thumb.getContext('2d');
    if (!source) return icon;
    source.imageSmoothingEnabled = false;
    atlas.drawFrameBox(source, frame, { x: 0, y: 0, w: THUMB_WIDTH, h: THUMB_HEIGHT });
    const bounds = visibleBounds(source);
    if (!bounds) return icon;

    const { left, top, width, height } = bounds;
    // Площадь ограничивает крупные блюда, а поля сохраняют высокий бокал и широкую тарелку целиком.
    const scale = Math.min(
        Math.sqrt(TARGET_PICTURE_AREA / (width * height)),
        (ICON_WIDTH - 2 * ICON_MARGIN) / width,
        (ICON_HEIGHT - 2 * ICON_MARGIN) / height,
    );
    const drawWidth = width * scale;
    const drawHeight = height * scale;
    const drawX = (ICON_WIDTH - drawWidth) / 2;
    const drawY = (ICON_HEIGHT - drawHeight) / 2;
    context.imageSmoothingEnabled = false;
    context.drawImage(thumb, left, top, width, height, drawX, drawY, drawWidth, drawHeight);
    return icon;
}
