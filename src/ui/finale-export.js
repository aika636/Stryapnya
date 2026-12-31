import { servedName } from '../core/noodle-toppings.js?v=0.12.1';
import { PAL } from './atlas.js?v=0.12.1';
import { el } from './dom.js?v=0.12.1';
import { drawFinale, FINAL_PLATE } from './finale.js?v=0.12.1';
import { starsText } from '../core/score.js?v=0.12.1';
import { SCENE_SCALE } from './scene-canvas.js?v=0.12.1';

const CARD_WIDTH = FINAL_PLATE.width * SCENE_SCALE;
const MARGIN = 32;
const LABEL_GAP = 12;
const LABEL_HEIGHT = 42;
const LABEL_PADDING = 28;
const COMPACT_LABEL_PADDING = 16;
const MIN_LABEL_WIDTH_RATIO = 0.75;
const MAX_LABELS = 3;
const LABEL_FONT = '600 22px system-ui, sans-serif';
const REVOKE_DELAY_MS = 1000;
const PNG = { type: 'image/png', extension: 'png' };

export function layoutExportCard(labelWidths) {
    const innerWidth = CARD_WIDTH - 2 * MARGIN;
    const plate = { x: MARGIN, y: 92, width: innerWidth, height: Math.round(innerWidth * FINAL_PLATE.height / FINAL_PLATE.width) };
    const starsY = plate.y + plate.height + 42;
    const titleY = starsY + 54;
    const labelTop = titleY + 40;
    const visibleWidths = labelWidths.slice(0, MAX_LABELS);
    const textWidth = visibleWidths.reduce((sum, width) => sum + Math.ceil(width), 0);
    const textSpace = innerWidth - visibleWidths.length * COMPACT_LABEL_PADDING - (visibleWidths.length - 1) * LABEL_GAP;
    const compact = visibleWidths.length === MAX_LABELS && textWidth > innerWidth - MAX_LABELS * LABEL_PADDING - 2 * LABEL_GAP &&
        textSpace >= textWidth * MIN_LABEL_WIDTH_RATIO;
    const padding = compact ? COMPACT_LABEL_PADDING : LABEL_PADDING;
    const widthRatio = compact ? Math.min(1, textSpace / textWidth) : 1;
    const rows = [];
    let row = { widths: [], width: 0 };
    for (const measuredWidth of visibleWidths) {
        const width = Math.min(innerWidth, Math.floor(Math.ceil(measuredWidth) * widthRatio) + padding);
        if (row.width + LABEL_GAP + width > innerWidth && row.width) {
            rows.push(row);
            row = { widths: [], width: 0 };
        }
        if (row.widths.length) row.width += LABEL_GAP;
        row.widths.push(width);
        row.width += width;
    }
    if (row.widths.length) rows.push(row);
    const labels = rows.flatMap(({ widths, width }, index) => {
        let x = Math.floor((CARD_WIDTH - width) / 2);
        const y = labelTop + index * (LABEL_HEIGHT + LABEL_GAP);
        return widths.map(width => {
            const label = { x, y, width, height: LABEL_HEIGHT };
            x += width + LABEL_GAP;
            return label;
        });
    });
    const bottom = labels.at(-1) ? labels.at(-1).y + LABEL_HEIGHT : titleY + 20;
    return { width: CARD_WIDTH, height: bottom + MARGIN, nameY: 51, starsY, titleY, plate, labels, padding };
}

function renderCard(canvas, atlas, recipe, dish, { stars, title, labels }) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D недоступен');
    ctx.font = LABEL_FONT;
    const layout = layoutExportCard(labels.map(label => ctx.measureText(label).width));
    canvas.width = layout.width;
    canvas.height = layout.height;
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = PAL.dark;
    ctx.fillRect(0, 0, layout.width, layout.height);
    ctx.strokeStyle = PAL.gold;
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, layout.width - 20, layout.height - 20);

    const { plate } = layout;
    const artwork = el('canvas');
    artwork.width = FINAL_PLATE.width;
    artwork.height = FINAL_PLATE.height;
    const artworkContext = artwork.getContext('2d');
    if (!artworkContext) throw new Error('Canvas 2D недоступен');
    drawFinale(artworkContext, atlas, recipe, dish);
    ctx.drawImage(artwork, plate.x, plate.y, plate.width, plate.height);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const center = layout.width / 2;
    ctx.fillStyle = PAL.cream;
    const name = servedName(recipe, dish);
    ctx.font = '700 34px system-ui, sans-serif';
    if (ctx.measureText(name).width <= plate.width) {
        ctx.fillText(name, center, layout.nameY, plate.width);
    } else {
        const lineHeight = 30;
        ctx.font = '700 26px system-ui, sans-serif';
        const middle = name.length / 2;
        const spaces = [...name.matchAll(/ /g)].map(match => match.index);
        const split = spaces.reduce((best, index) => Math.abs(index - middle) < Math.abs(best - middle) ? index : best, 0);
        ctx.fillText(name.slice(0, split), center, layout.nameY - lineHeight / 2, plate.width);
        ctx.fillText(name.slice(split + 1), center, layout.nameY + lineHeight / 2, plate.width);
    }
    ctx.fillStyle = PAL.gold;
    ctx.font = '36px system-ui, sans-serif';
    ctx.fillText(starsText(stars), center, layout.starsY, plate.width);
    ctx.font = '800 40px system-ui, sans-serif';
    ctx.fillText(title, center, layout.titleY, plate.width);
    ctx.font = LABEL_FONT;
    for (const [index, { x, y, width, height }] of layout.labels.entries()) {
        ctx.fillStyle = PAL.mid;
        ctx.fillRect(x, y, width, height);
        ctx.fillStyle = PAL.cream;
        ctx.fillText(labels[index], x + width / 2, y + height / 2, width - layout.padding);
    }
}

export async function saveFinalePng(atlas, recipe, dish, details) {
    try {
        const canvas = el('canvas');
        renderCard(canvas, atlas, recipe, dish, details);
        const blob = await new Promise(resolve => canvas.toBlob(resolve, PNG.type));
        if (!blob) throw new Error('Canvas не создал PNG');
        const link = el('a');
        const url = URL.createObjectURL(blob);
        try {
            link.href = url;
            link.download = `stryapnya-${recipe.id}.${PNG.extension}`;
            document.body.append(link);
            link.click();
        } finally {
            link.remove();
            setTimeout(() => URL.revokeObjectURL(url), REVOKE_DELAY_MS);
        }
    } catch (error) {
        if (typeof globalThis.toastr?.error === 'function') globalThis.toastr.error('Не удалось сохранить картинку.');
        else console.warn('[Stryapnya] Не удалось сохранить картинку.', error);
    }
}
