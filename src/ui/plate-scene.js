import { hitsPlate, plateZoneAt } from '../core/verbs/assemble.js?v=0.10.0';
import { PLATE, PLATE_LAYOUTS } from '../data/plate-layouts.js?v=0.10.0';
import { PAL } from './atlas.js?v=0.10.0';
import { drawPortion } from './portions.js?v=0.10.0';

const PLATE_BOTTOM = PLATE.y + 35;
const FOOD_PIVOT_Y = 7;
const CARRY_LIFT_PX = 18;
const LARGE_FOOD_SCALE = 2;
const SOUP_SURFACE = { x: 3, y: 3, w: 18, h: 7 };
const SOUP_ROW_WIDTHS = [8, 14, 16, 18, 16, 14, 8];
const SOUP_PIVOT = { x: 12, y: 15 };
const BROTH_SCALE = 4;

function drawBroth(ctx, atlas, portion, x, y, scale, recipe) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(scale, scale);
    ctx.beginPath();
    SOUP_ROW_WIDTHS.forEach((width, row) => ctx.rect((SOUP_SURFACE.w - width) / 2, row, width, 1));
    ctx.clip();
    // В половник и глубокую тарелку переносится только содержимое спрайта супа.
    drawPortion(ctx, atlas, portion, SOUP_PIVOT.x - SOUP_SURFACE.x, SOUP_PIVOT.y - SOUP_SURFACE.y, recipe);
    ctx.restore();
}

function drawSoup(ctx, atlas, portion, recipe) {
    const x = PLATE.x - SOUP_SURFACE.w * BROTH_SCALE / 2;
    const y = PLATE.y - SOUP_SURFACE.h * BROTH_SCALE / 2;
    drawBroth(ctx, atlas, portion, x, y, BROTH_SCALE, recipe);
}

function drawLadle(ctx, atlas, portion, x, y, recipe) {
    atlas.draw(ctx, 'serve.ladle', x, y + 14);
    drawBroth(ctx, atlas, portion, x - 16, y + 1, 1, recipe);
}

function drawLargePortion(ctx, atlas, portion, { x, y }, recipe, scale = LARGE_FOOD_SCALE) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(scale, scale);
    drawPortion(ctx, atlas, portion, 0, FOOD_PIVOT_Y, recipe);
    ctx.restore();
}

export function drawPlate(ctx, atlas, state, portions, recipe, controls, sideBySideScale = 1) {
    const { layout, placements } = state;
    const carried = controls?.carry;
    const { frame, zones } = PLATE_LAYOUTS[layout];
    atlas.draw(ctx, frame, PLATE.x, PLATE_BOTTOM);
    if (controls) {
        ctx.save();
        ctx.setLineDash([3, 3]);
        for (const [index, zone] of zones.entries()) {
            const active = state.portions[index] === (carried?.portion ?? controls.selected);
            if (placements[index] && !active) continue;
            const hovered = active && carried && plateZoneAt(state, carried) === zone.id;
            ctx.strokeStyle = hovered ? PAL.choc : active ? PAL.teal : PAL.slate;
            ctx.lineWidth = active ? 2 : 1;
            ctx.beginPath();
            ctx.ellipse(zone.x, zone.y, zone.radiusX, zone.radiusY, 0, 0, 2 * Math.PI);
            ctx.stroke();
        }
        ctx.restore();
    }
    // Основа остаётся верхним слоем и при небрежной раскладке.
    for (const placed of [...placements].reverse()) {
        if (!placed || placed.portion === carried?.portion) continue;
        const portion = portions.find(item => item.id === placed.portion);
        if (!portion) continue;
        if (layout === 'bowl') {
            drawSoup(ctx, atlas, portion, recipe);
            if (placed.zone === 'rim') atlas.draw(ctx, 'serve.spill', placed.x, placed.y + 4);
        } else if (layout === 'single') drawLargePortion(ctx, atlas, portion, placed, recipe);
        else if (sideBySideScale > 1) drawLargePortion(ctx, atlas, portion, placed, recipe, sideBySideScale);
        else drawPortion(ctx, atlas, portion, placed.x, placed.y + FOOD_PIVOT_Y, recipe);
    }
}

function drawSource(ctx, atlas, portion, point, layout, recipe) {
    if (layout === 'bowl') drawLadle(ctx, atlas, portion, point.x, point.y, recipe);
    else drawLargePortion(ctx, atlas, portion, point, recipe);
}

export function drawAssembly(ctx, atlas, state, portions, recipe, controls) {
    const { carry } = controls;
    const { layout, placements } = state;
    const { homes } = PLATE_LAYOUTS[layout];
    drawPlate(ctx, atlas, state, portions, recipe, controls);
    for (const [index, portion] of portions.entries()) {
        if (placements[index] || carry?.portion === portion.id) continue;
        const home = homes[index];
        atlas.draw(ctx, 'serve.shadow', home.x, home.y + 14);
        drawSource(ctx, atlas, portion, home, layout, recipe);
    }
    if (carry) {
        const portion = portions.find(item => item.id === carry.portion);
        ctx.save();
        ctx.globalAlpha = hitsPlate(carry) ? 0.67 : 0.42;
        atlas.draw(ctx, 'serve.shadow', carry.x, carry.y + 5);
        ctx.restore();
        drawSource(ctx, atlas, portion, { x: carry.x, y: carry.y - CARRY_LIFT_PX }, layout, recipe);
    }
}
