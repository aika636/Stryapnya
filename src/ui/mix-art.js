import { BALANCE } from '../core/balance.js?v=0.12.1';
import { MIX_BOWL } from '../core/mix.js?v=0.12.1';
import { BOWL_FILL_PRODUCTS, BOWL_FILL_STEPS } from './atlas-sources.js?v=0.12.1';
import { doseMaterial } from './dose-source.js?v=0.12.1';
import { drawRecessedSurface } from './pour-effects.js?v=0.12.1';

export const SCORCHED_MASH_FILTER = 'brightness(0.65) saturate(0.9) hue-rotate(-16deg)';
export const MIX_BOWL_FRONT_WITH_RIM = 'depth.mix.bowl.front_with_rim';
const SOURCE_BOWL_SURFACE_Y = -26;
export const SOURCE_BOWL_FOOT_Y = 9;
export const SOURCE_BOWL_FRAME_WIDTH = 96;
const SOURCE_BOWL_LIP_X = 42;
const SOURCE_BOWL_LIP_Y = -30;
const POURING_BOWL_TILT = .86;
const FOOD_BEHIND_LIP_PX = 1.5;
export const scorchedPotato = tags => tags?.some(tag => tag === 'burnt' || tag === 'monolith');
const SCORCHED_POTATO_RECESS = 20;
const SCORCHED_MILK_POOL = { recess: 24, rise: 6, radiusX: 23, spreadX: 9, radiusY: 6, spreadY: 5 };
const MASH_MILK_COLORS = doseMaterial('mash_milk');
export const MINCE_ADDITIONS = [{ frame: 'meatballs.rice', x: 82, y: 160 },
    { frame: 'twelve.risotto.onion.diced', x: 101, y: 163 }];
const MINCE_INCLUSIONS = [[-18, -6], [-14, 2], [-10, -9], [-8, 8], [-7, -2], [-4, 3], [0, -11],
    [1, -3], [3, 5], [6, 0], [8, -8], [11, 6], [12, -3], [17, 1], [16, -7], [20, 5]];
const MINCE_GRAIN_BOX = { w: 3.2, h: 1.8 };
const BOWL_CONTACT = { rise: 24, radiusX: 34, radiusY: 8, opacity: .25 };
const CONTACT_SHADE_STEPS = 9;

export function drawScorchedPotato(ctx, atlas, x, bottom, milkAmount, scale = 1, progress = 0) {
    ctx.save();
    ctx.translate(x, bottom - SCORCHED_POTATO_RECESS);
    ctx.scale(scale, scale);
    if (milkAmount > 0 && progress < 1) {
        const fill = Math.min(1, milkAmount / BALANCE.dose.exactThrough) * (1 - progress);
        const { recess, rise, radiusX, spreadX, radiusY, spreadY } = SCORCHED_MILK_POOL;
        const levelY = SCORCHED_POTATO_RECESS - recess - rise * fill;
        ctx.save();
        ctx.globalAlpha *= Math.min(1, fill / BALANCE.dose.lowBelow);
        drawRecessedSurface(ctx, 0, levelY, radiusX + spreadX * fill, radiusY + spreadY * fill, MASH_MILK_COLORS);
        ctx.restore();
    }
    if (progress < 1) {
        ctx.save();
        ctx.globalAlpha *= 1 - progress * progress;
        atlas.draw(ctx, 'mash_potato.scorched', 0, 0);
        ctx.restore();
    }
    if (progress > 0) {
        ctx.globalAlpha *= progress;
        atlas.draw(ctx, 'mash_potato.scorched_lumpy', 0, 0);
    }
    ctx.restore();
}

export function drawMinceInclusions(ctx, atlas, center, scale, distinct = 0) {
    ctx.save();
    ctx.globalAlpha *= 1 - distinct;
    for (const [index, [dx, dy]] of MINCE_INCLUSIONS.entries()) {
        const addition = MINCE_ADDITIONS[index % MINCE_ADDITIONS.length];
        const x = addition.x * distinct + (center.x + dx * scale) * (1 - distinct);
        const y = addition.y * distinct + (center.y + dy * scale) * (1 - distinct);
        const { w, h } = MINCE_GRAIN_BOX;
        atlas.drawFrameBox(ctx, addition.frame, { x, y, w: w * scale, h: h * scale });
    }
    ctx.restore();
}

export function mixToolPoint(tip, surface, bowl = MIX_BOWL) {
    const horizontal = (tip.x - bowl.x) / bowl.radiusX;
    const vertical = (tip.y - bowl.y) / bowl.radiusY;
    return {
        ...tip,
        x: surface.x + horizontal * surface.radiusX,
        y: surface.y + vertical * surface.radiusY,
    };
}

export function drawMixStages(ctx, atlas, frames, { x, bottom }, progress, ribbonsAt) {
    const first = progress < ribbonsAt;
    const blend = first ? progress / ribbonsAt : (progress - ribbonsAt) / (1 - ribbonsAt);
    if (blend >= 1) {
        atlas.draw(ctx, frames[2], x, bottom);
        return;
    }
    atlas.draw(ctx, frames[first ? 0 : 1], x, bottom);
    if (blend <= 0) return;
    ctx.save();
    ctx.globalAlpha *= blend;
    atlas.draw(ctx, frames[first ? 1 : 2], x, bottom);
    ctx.restore();
}

export function drawBowlFill(ctx, atlas, product, { x, bottom }, progress) {
    if (!BOWL_FILL_PRODUCTS.has(product)) return false;
    const stage = Math.round(Math.max(0, Math.min(1, progress)) * BOWL_FILL_STEPS);
    const frame = `bowl.fill.${product}.${stage}`;
    if (!atlas.has(frame)) return false;
    atlas.draw(ctx, frame, x, bottom);
    return true;
}

export function drawContactShade(ctx, x, y, radiusX, radiusY, opacity) {
    ctx.save();
    ctx.fillStyle = `rgba(60,40,28,${opacity / CONTACT_SHADE_STEPS})`;
    for (let ring = 0; ring < CONTACT_SHADE_STEPS; ring++) {
        const scale = 1 - ring / CONTACT_SHADE_STEPS;
        ctx.beginPath();
        ctx.ellipse(x, y, radiusX * scale, radiusY * scale, 0, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.restore();
}

export function drawBowlContact(ctx, { x, bottom }) {
    const { rise, radiusX, radiusY, opacity } = BOWL_CONTACT;
    drawContactShade(ctx, x, bottom - rise, radiusX, radiusY, opacity);
}

export function drawMixFold(ctx, atlas, frame, vessel, surface, tool) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(tool.x, tool.y, surface.radiusX / 3, surface.radiusY / 2, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.beginPath();
    ctx.ellipse(surface.x, surface.y, surface.radiusX, surface.radiusY, 0, 0, Math.PI * 2);
    ctx.clip();
    ctx.globalAlpha *= 0.72;
    const dx = (tool.x - surface.x) * 0.18;
    const dy = (tool.y - surface.y) * 0.18;
    atlas.draw(ctx, frame, vessel.x + dx, vessel.bottom + dy);
    ctx.restore();
}

export function ingredientBowlLip(width, side, angle) {
    const scale = width / SOURCE_BOWL_FRAME_WIDTH;
    const x = side * SOURCE_BOWL_LIP_X * scale;
    const y = SOURCE_BOWL_LIP_Y * scale;
    return {
        x: x * Math.cos(angle) - y * Math.sin(angle),
        y: SOURCE_BOWL_FOOT_Y + x * Math.sin(angle) + y * Math.cos(angle),
    };
}

export function ingredientBowlFoodOffset(bowlWidth, foodWidth, angle) {
    const tilt = Math.min(1, Math.abs(angle) / POURING_BOWL_TILT);
    const scale = bowlWidth / SOURCE_BOWL_FRAME_WIDTH;
    const reach = Math.max(0, SOURCE_BOWL_LIP_X * scale - FOOD_BEHIND_LIP_PX - foodWidth / 2);
    return {
        x: Math.sign(angle) * reach * tilt,
        y: (SOURCE_BOWL_LIP_Y - SOURCE_BOWL_SURFACE_Y) * scale * tilt,
    };
}

export function drawIngredientBowl(ctx, atlas, { x, y }, width, drawFood, angle = 0) {
    ctx.save();
    ctx.translate(x, y + SOURCE_BOWL_FOOT_Y);
    ctx.rotate(angle);
    const scale = width / SOURCE_BOWL_FRAME_WIDTH;
    ctx.save();
    ctx.scale(scale, scale);
    atlas.draw(ctx, 'depth.mix.bowl', 0, 0);
    ctx.restore();
    drawFood?.(0, SOURCE_BOWL_SURFACE_Y * scale);
    ctx.scale(scale, scale);
    atlas.draw(ctx, MIX_BOWL_FRONT_WITH_RIM, 0, 0);
    ctx.restore();
}
