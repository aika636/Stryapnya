import { drawSaladPile } from './salad-pieces.js?v=0.13.2';
import { BALANCE } from '../core/balance.js?v=0.13.2';
import { BAKED_PORTIONS, LEMONADE_OUTCOMES, TOPPED_PORTIONS, breakfastOutcome, chickenBrothOutcome, portionGarnishes } from '../data/portion-frames.js?v=0.13.2';
import { PLATE, PLATE_LAYOUTS, servingScale, tableSetting } from '../data/plate-layouts.js?v=0.13.2';
import { drawSoupGlow, SERVED_GLOW } from './soup-glow.js?v=0.13.2';
import { withServingSize } from './serving-size.js?v=0.13.2';
import { depthFrame } from './atlas.js?v=0.13.2';
import { drawTrifleGlass, TRIFLE_GLASS_FOOT_PX } from './trifle-scene.js?v=0.13.2';
import { drawServedLemonade } from './lemonade-ice.js?v=0.13.2';

const HEATS = ['pale', 'golden', 'overdone', 'burnt'];
const TOMATO = 'tomato';
const OMELETTE = 'plated.omelette';
const OMELETTE_TARGET_ALPHA = 0.48;
// Центры слоёв относительно тарелки.
const OMELETTE_TOPPINGS = {
    tomato: { x: 0, y: 5, dx: 2, dy: 2, scale: 1.16 },
    mushroom: { x: 0, y: -11, dx: 0, dy: 1, scale: 1.08 },
};
const TRAY_MUSHROOM = { ...OMELETTE_TOPPINGS.mushroom, scale: 1.45 };
const TRAY_MUSHROOM_FILTER = {
    pale: 'saturate(.75) brightness(.85)',
    golden: 'saturate(.75) brightness(.85)',
    overdone: 'saturate(.85) brightness(1.09)',
    burnt: 'saturate(.85) brightness(1.16)',
};
const MELTED_CHEESE = { x: PLATE.x - 18, y: PLATE.y + 4, w: 28, h: 7 };
const HERB_EDGE_PX = 0.5;
const SALAD_WELL_SCALE = 0.74;
const SALAD_WELL_LIFT_PX = 5;
const SALAD_SOURCE_SCALE = { x: 1.12, y: .92 };
const SALAD_SOURCE_Y_PX = 8;
const SALAD_SOURCE_FILL_Y = -34;
const SALAD_TRANSFER_LIFT_PX = 9;
const SALAD_SERVING_BOWL = 'serving.veg_salad.depth.serve.bowl.plated';
const SALAD_BOWL_SIZE = { w: 121, h: 78, pivotY: 42 };
const SALAD_INNER_RIM = { x: 35, y: -7, depth: 20, bottom: 32 };
const PLATING_DASH_PX = [3, 2];
const PASTA_CHEESE_SLICES = [
    { x: -10, y: -1, angle: -.25 }, { x: 8, y: -5, angle: .14 }, { x: 1, y: 4, angle: -.17 },
];
const PASTA_CHEESE_PORTION_SCALE = 1.17;
const CHEESE_SLICE = { width: 23, height: 12 };
const CHEESE_SOFTEN_AFTER = .14;
const CHEESE_SOFTEN_SPAN = .76;
const DRINKS = {
    lemonade: { ideal: 'balanced', y: -11 },
    dragon_punch: { frame: 'serve.punch_mug', ideal: 'golden', y: -7 },
};
function lemonadeTaste(portion) {
    if (LEMONADE_OUTCOMES.includes(portion.outcome)) return portion.outcome;
    return portion.tags?.find(tag => LEMONADE_OUTCOMES.includes(tag)) ?? DRINKS.lemonade.ideal;
}

export function drawLemonadeSource(ctx, atlas, portion, x, y) {
    if (atlas.has('pour.glass.back')) drawServedLemonade(ctx, atlas, x, y + 33);
    else atlas.draw(ctx, `plated.lemonade.${lemonadeTaste(portion)}`, x, y);
}

const DEEP_PLATE = 'serve.bowl.plated';
const GLOWCAP_SURFACE = { x: PLATE.x, y: PLATE.y - 7, radiusX: 34, radiusY: 14 };
const SCORCHED_SOUP_FOAM_INSET_PX = 4;
// Центры и полуоси видимой жидкости в логических координатах цельных кадров супа.
const SOUP_SURFACE = {
    pale: { x: 0, y: -5, rx: 33, ry: 11 },
    golden: { x: 0, y: -5, rx: 33, ry: 11 },
    overdone: { x: 0, y: -4, rx: 31, ry: 10 },
    burnt: { x: -0.5, y: 3, rx: 18, ry: 4 },
};

const DISH_FAMILY = {
    'potato.fried': 'fries', 'meat.fried': 'meat', 'egg.fried': 'omelette',
    'soup.boiled': 'soup', 'beet_soup.boiled': 'beet', 'salad.mixed': 'salad',
    'toast.fried': 'toast', 'plain_toast.fried': 'toast',
    'sandwich.fried': 'sandwich', 'compote.boiled': 'compote',
    'buckwheat.boiled': 'buckwheat', 'pasta.boiled': 'pasta',
    'fried_egg.fried': 'fried_egg', 'dragon_egg.fried': 'dragon_egg',
    'glowcap_soup.boiled': 'glowcap_soup',
};
const WHOLE_DISHES = ['buckwheat', 'pasta', 'fried_egg', 'dragon_egg'];
const SPILLS = { soup: 'serve.spill', compote: 'serve.spill', toast: 'plated.crumbs', sandwich: 'plated.crumbs' };

function heatOutcome(portion) {
    return portion.outcome ?? breakfastOutcome(portion) ?? ['monolith', ...HEATS, 'cloudy'].find(heat => portion.tags?.includes(heat));
}

export function heatOf(portion) {
    const heat = heatOutcome(portion);
    if (heat === 'monolith' || !heat && portion.critical) return 'burnt';
    return HEATS.includes(heat) ? heat : 'golden';
}

const PASTRY_TABLE_PIVOT_PX = 15;
const PASTRY_OPENING_FRAMES = 4;

function drawPastryServing(ctx, atlas, portion, y, opening) {
    const heat = heatOf(portion);
    const family = portion.id.split('.')[0];
    const phase = Math.min(PASTRY_OPENING_FRAMES - 1, Math.floor(opening * PASTRY_OPENING_FRAMES));
    if (phase === 0) {
        atlas.draw(ctx, `table.${portion.id}.${heat}`, PLATE.x, y + PASTRY_TABLE_PIVOT_PX);
        return;
    }
    const plated = `plated.${family}.${heat}`;
    const frame = phase === PASTRY_OPENING_FRAMES - 1 ? plated : `${plated}.opening.${phase}`;
    atlas.draw(ctx, frame, PLATE.x, y);
}

function potatoFrame(portion) {
    if (heatOutcome(portion) === 'monolith') return 'monolith';
    if (portion.tags?.includes('clumped')) return `clump.${heatOf(portion)}`;
    return heatOf(portion);
}

function drawFries(draw, portion, uneven, side) {
    const prefix = side ? 'fries.side' : 'fries';
    const frame = potatoFrame(portion);
    const clumped = frame.startsWith('clump.');
    const separateFries = HEATS.includes(frame);
    const thick = separateFries && uneven.includes('potato');
    const contact = separateFries ? 'golden' : frame.split('.')[0];
    draw(`${prefix}.contact.${thick ? 'thick.' : ''}${contact}`);
    draw(`${prefix}.${frame}`);
    if (thick) draw(`${prefix}.thick.${frame}`);
    if (frame !== 'monolith') draw(`${prefix}.${clumped ? 'clump.' : ''}salt`);
}

function thickness(uneven, product) {
    return uneven.includes(product) ? '.thick' : '';
}

function drawOmeletteTopping(ctx, draw, name, { x, y, dx, dy, scale }, alpha) {
    ctx.save();
    ctx.translate(PLATE.x + x + dx, PLATE.y + y + dy);
    ctx.scale(scale, scale);
    ctx.translate(-PLATE.x - x, -PLATE.y - y);
    draw(`omelette.${name}`, alpha);
    ctx.restore();
}

function drawOmeletteHerbs(ctx, draw, frame) {
    ctx.save();
    ctx.translate(-HERB_EDGE_PX, HERB_EDGE_PX);
    draw(frame);
    ctx.translate(2 * HERB_EDGE_PX, 0);
    draw(frame);
    ctx.restore();
    draw(frame);
}

function drawOmelette(ctx, atlas, draw, portion, ingredients, uneven, tray) {
    const heat = heatOf(portion);
    draw('omelette.shadow');
    const cheese = ingredients.includes('cheese');
    draw(`omelette.${heat}.body`);
    const mushroom = ingredients.includes('mushroom');
    const mushroomThickness = thickness(uneven, 'mushroom');
    if (mushroom) draw(`omelette.mushroom${mushroomThickness}`);
    draw(`omelette.${heat}.front`);
    if (cheese) {
        ctx.save();
        const { x, y, w, h } = MELTED_CHEESE;
        ctx.translate(x, y);
        ctx.rotate(.13);
        if (heat === 'burnt' || heat === 'overdone') ctx.filter = 'brightness(.78) saturate(1.22)';
        const height = uneven.includes('cheese') ? h + 2 : h;
        atlas.drawFrameBox(ctx, 'serve.garnish.fold', { x: -w / 2, y: -h / 2, w, h: height });
        ctx.restore();
    }
    if (mushroom) {
        ctx.save();
        if (tray) ctx.filter = TRAY_MUSHROOM_FILTER[heat];
        const position = tray ? TRAY_MUSHROOM : OMELETTE_TOPPINGS.mushroom;
        drawOmeletteTopping(ctx, draw, `mushroom.top${mushroomThickness}.${heat}`, position);
        ctx.restore();
    }
    if (ingredients.includes('herbs')) drawOmeletteHerbs(ctx, draw, `omelette.herbs${thickness(uneven, 'herbs')}`);
}

function emptySoupBowl(atlas) {
    const bowl = depthFrame(atlas, 'serve.soup.empty');
    return atlas.has(bowl) ? bowl : depthFrame(atlas, DEEP_PLATE);
}

function drawSoup(ctx, atlas, draw, family, portion, ingredients, uneven, deepPlate) {
    const heat = heatOf(portion);
    const filling = ingredients.includes('onion') ? 'onion' : 'plain';
    const standard = `${family}.bowl.${filling}.${heat}`;
    const frame = `plated.${standard}`;
    const recessed = depthFrame(atlas, frame) !== frame;
    const thick = ['carrot', 'potato', 'beet', 'onion'].find(product =>
        ingredients.includes(product) && uneven.includes(product));
    if (deepPlate && !recessed) {
        const { x, y, rx, ry } = SOUP_SURFACE[heat];
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(PLATE.x + x, PLATE.y + y, rx, ry, 0, 0, Math.PI * 2);
        ctx.clip();
    }
    const cloudy = portion.tags?.includes('cloudy') || portion.tags?.includes('foam_cap');
    const base = recessed && thick ? `${family}.depth.${filling}.${thick}.${heat}` : standard;
    const cloudyFrame = `plated.${base}.cloudy`;
    const coloredCloudy = cloudy && depthFrame(atlas, cloudyFrame) !== cloudyFrame;
    draw(coloredCloudy ? `${base}.cloudy` : base);
    if (!recessed && thick) draw(`${family}.detail.${filling}.${thick}.${heat}`);
    if (cloudy) {
        if (!coloredCloudy) draw(`soup.cloudy.${family}.${heat}`);
        if (portion.tags.includes('foam_cap')) {
            const foamFamily = family === 'soup' && coloredCloudy && heat !== 'burnt' ? 'veg_soup' : 'soup';
            const y = atlas.servingLayout && heat === 'burnt' ? PLATE.y - SCORCHED_SOUP_FOAM_INSET_PX : PLATE.y;
            draw(`${foamFamily}.foam_cap.${heat}`, undefined, y);
        }
    }
    if (deepPlate && !recessed) ctx.restore();
}

function drawSalad(ctx, atlas, portion, ingredients, uneven, x, y, piece) {
    const mixed = portion.outcome === 'lumpy' || portion.tags?.includes('lumpy') ? .12 : 1;
    drawSaladPile(ctx, atlas, x, y, mixed, ingredients, uneven, piece);
}

export function drawSaladInWell(ctx, atlas, portion, ingredients, uneven, piece) {
    ctx.save();
    ctx.translate(PLATE.x, PLATE.y - SALAD_WELL_LIFT_PX);
    ctx.scale(SALAD_WELL_SCALE, SALAD_WELL_SCALE);
    drawSalad(ctx, atlas, portion, ingredients, uneven, 0, 0, piece);
    ctx.restore();
}

export function drawSaladServingBowl(ctx, atlas, front = false) {
    if (!atlas.has(SALAD_SERVING_BOWL)) {
        const frame = front ? 'depth.serve.bowl.front' : depthFrame(atlas, DEEP_PLATE);
        if (atlas.has(frame)) atlas.draw(ctx, frame, PLATE.x, PLATE.y);
        return;
    }
    const scale = servingScale('salad');
    const w = SALAD_BOWL_SIZE.w / scale;
    const h = SALAD_BOWL_SIZE.h / scale;
    ctx.save();
    if (front) {
        const rim = SALAD_INNER_RIM;
        ctx.beginPath();
        ctx.ellipse(PLATE.x, PLATE.y + rim.y, rim.x, rim.depth, 0, 0, Math.PI);
        ctx.lineTo(PLATE.x - w / 2, PLATE.y + rim.y);
        ctx.lineTo(PLATE.x - w / 2, PLATE.y + rim.bottom);
        ctx.lineTo(PLATE.x + w / 2, PLATE.y + rim.bottom);
        ctx.lineTo(PLATE.x + w / 2, PLATE.y + rim.y);
        ctx.closePath();
        ctx.clip();
    }
    atlas.drawFrameBox(ctx, SALAD_SERVING_BOWL, {
        x: PLATE.x - w / 2, y: PLATE.y - SALAD_BOWL_SIZE.pivotY / scale, w, h,
    });
    ctx.restore();
}

export function drawSaladSource(ctx, atlas, portion, x, y, empty = false) {
    const bowl = depthFrame(atlas, 'mix.bowl');
    const front = depthFrame(atlas, 'mix.bowl.front_with_rim');
    ctx.save();
    ctx.translate(x, y + SALAD_SOURCE_Y_PX);
    ctx.scale(SALAD_SOURCE_SCALE.x, SALAD_SOURCE_SCALE.y);
    atlas.draw(ctx, bowl, 0, 0);
    if (!empty) {
        const fillScale = saladTransferScale();
        ctx.save();
        ctx.translate(0, SALAD_SOURCE_FILL_Y + 2);
        ctx.scale(fillScale / SALAD_SOURCE_SCALE.x, fillScale / SALAD_SOURCE_SCALE.y);
        drawSalad(ctx, atlas, portion, portion.ingredients, portion.uneven, 0, 0);
        ctx.restore();
    }
    if (atlas.has(front)) atlas.draw(ctx, front, 0, 0);
    ctx.restore();
}

function saladTransferScale() {
    return SALAD_WELL_SCALE * servingScale('salad') * tableSetting('salad').scale;
}

export function drawSaladCarry(ctx, atlas, portion, carry, home) {
    const start = carry.origin ?? home;
    const travel = Math.hypot(carry.x - start.x, carry.y - start.y);
    const target = tableSetting('salad');
    const remaining = Math.hypot(carry.x - PLATE.x - target.x, carry.y - PLATE.y - target.y);
    const progress = travel / (travel + remaining || 1);
    const platingScale = servingScale('salad') * tableSetting('salad').scale;
    const scale = saladTransferScale();
    const sourceY = home.y + SALAD_SOURCE_Y_PX + SALAD_SOURCE_FILL_Y * SALAD_SOURCE_SCALE.y;
    const startY = sourceY - start.y;
    const endY = -SALAD_WELL_LIFT_PX * platingScale;
    const lift = Math.sin(progress * Math.PI) * SALAD_TRANSFER_LIFT_PX;
    const x = carry.x + (home.x - start.x) * (1 - progress);
    const y = carry.y + startY + (endY - startY) * progress - lift;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    drawSalad(ctx, atlas, portion, portion.ingredients, portion.uneven, 0, 0);
    ctx.restore();
}

function breadToppings(draw, family, heat, ingredients, uneven, preparing = false) {
    if (ingredients.includes('cheese')) {
        const toastThickness = family === 'toast' ? thickness(uneven, 'cheese') : '';
        const cheese = preparing ? `${family}.cheese.source`
            : `${family}.cheese${toastThickness}.${heat}`;
        draw(cheese);
        if (!preparing && family === 'sandwich' && uneven.includes('cheese')) draw(`${family}.cheese.thick.${heat}`);
    }
    const tomatoSize = thickness(uneven, TOMATO);
    const tomatoHeat = preparing && tomatoSize ? '' : `.${heat}`;
    if (ingredients.includes(TOMATO)) draw(`${family}.tomato${tomatoSize}${tomatoHeat}`);
    const mushroomSize = thickness(uneven, 'mushroom');
    const mushroomHeat = preparing && mushroomSize ? '' : `.${heat}`;
    if (ingredients.includes('mushroom')) draw(`${family}.mushroom${mushroomSize}${mushroomHeat}`);
    if (ingredients.includes('herbs')) draw(`${family}.herbs${thickness(uneven, 'herbs')}`);
}

export function hasBreadFilling(portion) {
    return portion.ingredients?.some(product => ['cheese', 'mushroom', TOMATO, 'herbs'].includes(product));
}

export function drawBreadSource(ctx, atlas, portion, x, y) {
    const family = DISH_FAMILY[portion.id];
    const draw = name => atlas.draw(ctx, `plated.${name}`, x, y);
    const heat = heatOf(portion);
    const uneven = portion.uneven ?? [];
    if (portion.id === 'plain_toast.fried' &&
        drawFormBread(ctx, atlas, heat, x, y + TOAST_PLATE_FOOT_PX, portion.ingredients)) return;
    if (hasBreadFilling(portion)) {
        breadToppings(draw, family, heat, portion.ingredients, uneven, true);
        return;
    }
    drawBread(draw, family, portion, [], uneven, false);
}

const TOAST_PAN_FOOT_PX = 14;
export const TOAST_PLATE_FOOT_PX = 15;
export const PAN_BREAD_SCALE = 0.78;
const FORM_TOAST_TOPPINGS = ['cheese', 'mushroom'];

export function drawFormBread(ctx, atlas, heat, x, y, ingredients = []) {
    const raw = 'cut.bread.party';
    if (!atlas.has(raw)) return false;
    const toppings = FORM_TOAST_TOPPINGS.filter(topping => ingredients.includes(topping));
    const base = `${raw}.${heat}`;
    const stage = heat === 'raw' && toppings.length ? 'pale' : heat;
    const frame = stage === 'raw' ? raw : [raw, stage, ...toppings].join('.');
    if (atlas.has(frame)) atlas.draw(ctx, frame, x, y);
    else atlas.draw(ctx, atlas.has(base) ? base : raw, x, y);
    return true;
}

export function drawServedToast(ctx, atlas, portion, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(PAN_BREAD_SCALE, PAN_BREAD_SCALE);
    const drawn = drawFormBread(ctx, atlas, heatOf(portion), 0, 0, portion.ingredients);
    ctx.restore();
    return drawn;
}

const PAN_BREAD = {
    plain_toast: { family: 'toast', filling: [] },
    toast: { family: 'toast', filling: ['mushroom'] },
    sandwich: { family: 'sandwich', filling: ['cheese'] },
};

export function drawBreadOnPan(ctx, atlas, product, outcome, ingredients, x, y, scale) {
    const bread = PAN_BREAD[product];
    if (!bread || !atlas.has(`plated.${bread.family}.pale.body`)) return false;
    const { family, filling } = bread;
    const heat = outcome === 'raw' ? 'pale' : outcome;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    const draw = name => atlas.draw(ctx, `plated.${name}`, 0, 0);
    const formBread = product === 'plain_toast' && drawFormBread(ctx, atlas, outcome, 0, TOAST_PAN_FOOT_PX, ingredients);
    if (!formBread) {
        draw(`${family}.${heat}.body`);
        breadToppings(draw, family, heat, ingredients ?? filling, [], outcome === 'raw');
    }
    ctx.restore();
    return true;
}

function drawBread(draw, family, portion, ingredients, uneven, filling) {
    const heat = heatOf(portion);
    draw(`${family}.contact${thickness(uneven, 'bread')}.${heat}`);
    draw(`${family}.${heat}.body`);
    if (uneven.includes('bread')) draw(`${family}.thick.${heat}`);
    if (filling) breadToppings(draw, family, heat, ingredients, uneven);
}

export function compoteFrame(portion, uneven) {
    const heat = heatOf(portion);
    const appleThickness = heat !== 'burnt' ? thickness(uneven, 'apple') : '';
    return `compote.${heat}${appleThickness}`;
}

function drawWholeDish(draw, family, [main, side], placements, ingredients) {
    const mainPlaced = placements[0] && main;
    const sidePlaced = placements[1] && side;
    const heat = mainPlaced && heatOf(main);
    if (family === 'fried_egg') {
        const toppings = portionGarnishes('fried_egg.fried', ingredients).join('-');
        if (mainPlaced) draw(`fried_egg.${heat}${toppings ? `.${toppings}` : ''}`);
        return;
    }
    if (family === 'dragon_egg') {
        if (mainPlaced) draw(`dragon_egg.${heat}`);
        return;
    }
    const herbs = family === 'buckwheat' && ingredients.includes('herbs') ? '.herbs' : '';
    const mushroomHeat = family === 'buckwheat' && sidePlaced ? heatOf(side) : 'golden';
    const topping = mushroomHeat === 'golden' ? '' : `.mushrooms-${mushroomHeat}`;
    if (mainPlaced && sidePlaced) draw(`${family}.${heat}${topping}${herbs}`);
    else if (mainPlaced) draw(`${family}.base.${heat}`);
    else if (sidePlaced) draw(`${family}.topping${topping}${herbs}`);
}

export function hasPlatedArt(atlas, mainId) {
    if (mainId === 'cookie_trifle.poured') return atlas.has?.('plated.cookie_trifle.layered');
    if (mainId === 'chicken_broth.boiled') return atlas.has?.(depthFrame(atlas, 'plated.chicken_broth.golden'));
    const topped = TOPPED_PORTIONS[mainId];
    if (topped) return atlas.has?.(depthFrame(atlas, `plated.${topped}.${DRINKS[topped]?.ideal ?? 'golden'}`));
    if (BAKED_PORTIONS.includes(mainId)) return atlas.has?.(`plated.${mainId.split('.')[0]}.golden`);
    const family = DISH_FAMILY[mainId];
    if (family === 'salad') return atlas.has?.(depthFrame(atlas, DEEP_PLATE));
    if (family === 'toast' || family === 'sandwich') return atlas.has?.(`plated.${family}.pale.body`);
    if (family === 'soup' || family === 'beet') {
        const soup = `plated.${family}.bowl.plain.golden`;
        if (depthFrame(atlas, soup) !== soup) return true;
    }
    if (WHOLE_DISHES.includes(family) || family === 'glowcap_soup') return atlas.has?.(`plated.${family}.golden`);
    return atlas.has?.('plated.fries.contact.golden');
}

export function drawPastaCheese(ctx, atlas, x, y, scale = 1, melt = 0) {
    ctx.save();
    ctx.translate(x, y);
    const portionScale = scale * PASTA_CHEESE_PORTION_SCALE;
    ctx.scale(portionScale, portionScale);
    ctx.globalAlpha *= 1 - melt;
    const w = CHEESE_SLICE.width * (1 + melt * .33);
    const h = CHEESE_SLICE.height * (1 - melt * .44);
    for (const slice of PASTA_CHEESE_SLICES) {
        ctx.save();
        ctx.translate(slice.x * (1 + melt * .32), slice.y + melt * 3);
        ctx.rotate(slice.angle * (1 - melt));
        atlas.drawFrameBox(ctx, 'cut.cheese.slice', { x: -w / 2, y: -h / 2, w, h });
        ctx.restore();
    }
    ctx.restore();
}

export function pastaServingFrame(portion) {
    return `plated.pasta.base.${heatOf(portion)}`;
}

function drawPasta(ctx, atlas, draw, main, withCheese, progress) {
    const heat = heatOf(main);
    const soften = Math.max(0, Math.min(1, (progress - CHEESE_SOFTEN_AFTER) / CHEESE_SOFTEN_SPAN));
    if (!withCheese || soften < 1) draw(pastaServingFrame(main).slice('plated.'.length));
    if (!withCheese) return;
    if (soften > 0) draw(`pasta.${heat}`, soften);
    if (soften < 1) drawPastaCheese(ctx, atlas, PLATE.x, PLATE.y - 5, 1, soften);
}

function outlineTarget(ctx, zone = PLATE) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(zone.x, zone.y, zone.radiusX, zone.radiusY, 0, 0, Math.PI * 2);
    ctx.setLineDash(PLATING_DASH_PX);
    ctx.lineWidth = 0.85;
    ctx.strokeStyle = '#9b7a5a';
    ctx.stroke();
    ctx.restore();
}

export function drawDishLayers(ctx, atlas, { layout, portions, placements, ingredients, uneven, target, preparing, mainId,
    cheeseMelt = 1, pastryOpening = 0, tray = false }) {
    const draw = (name, alpha, y = PLATE.y) => {
        if (alpha) {
            ctx.save();
            ctx.globalAlpha = alpha;
        }
        const frame = depthFrame(atlas, `plated.${name}`);
        if (atlas.has(frame)) atlas.draw(ctx, frame, PLATE.x, y);
        if (alpha) ctx.restore();
    };
    const [main, side] = portions;
    const guide = zone => withServingSize(ctx, atlas.servingLayout, () => outlineTarget(ctx, zone));
    if (mainId === 'chicken_broth.boiled') {
        if (main && placements[0]) {
            const outcome = chickenBrothOutcome(heatOutcome(main));
            const frame = placements[1] ? outcome : `base.${outcome}`;
            draw(`chicken_broth.${frame}${placements[2] ? '.herbs' : ''}`);
            if (outcome === 'cloudy' && main.tags?.includes('foam_cap')) draw('chicken_broth.foam');
        } else atlas.draw(ctx, emptySoupBowl(atlas), PLATE.x, PLATE.y);
        if (target) guide(PLATE_LAYOUTS[layout].zones[placements.indexOf(null)]);
        for (const placement of placements) {
            if (placement?.quality === BALANCE.assemble.messyQuality) atlas.draw(ctx, 'serve.spill', placement.x, placement.y);
        }
        return;
    }
    if (BAKED_PORTIONS.includes(mainId)) {
        const pastryWell = layout === 'pirozhki' ? PLATE_LAYOUTS[layout].zones[0] : null;
        if (pastryWell) {
            // Опорная точка атласа на 4 пикселя ниже центра группы пирожков.
            if (placements[0] && main) drawPastryServing(ctx, atlas, main, pastryWell.y + 4, pastryOpening);
            if (target) guide(pastryWell);
            return;
        }
        if (placements[0] && main) {
            const baked = `${mainId.split('.')[0]}.${heatOf(main)}`;
            const dusted = placements[1]?.portion === 'powdered_sugar' && side;
            const garnish = `serve.garnish.${baked}`;
            draw(baked + (dusted && !atlas.has(garnish) ? '.dusted' : ''));
            if (dusted && atlas.has(garnish)) atlas.draw(ctx, garnish, PLATE.x, PLATE.y);
        }
        if (target) guide({ ...PLATE, radiusX: PLATE.radiusX - 8, radiusY: PLATE.radiusY - 5 });
        return;
    }
    const topped = TOPPED_PORTIONS[mainId];
    if (topped === 'cookie_trifle') {
        if (placements[0] && main) {
            if (preparing) atlas.draw(ctx, 'serve.shadow', PLATE.x, PLATE.y + TRIFLE_GLASS_FOOT_PX);
            drawTrifleGlass(ctx, atlas, main, PLATE.x, PLATE.y, placements[1]?.portion === 'berries');
        }
        if (target) guide(PLATE_LAYOUTS[layout].zones[placements.indexOf(null)]);
        return;
    }
    if (topped === 'moon_porridge') {
        const { frame, zones } = PLATE_LAYOUTS[layout];
        const outcome = main && heatOf(main);
        if (placements[0] && main) {
            const garnish = placements[1] ? `.${placements[1].portion}` : '';
            draw(`${topped}.${outcome}${garnish}`);
        } else atlas.draw(ctx, frame, PLATE.x, PLATE.y);
        if (target) guide(zones[placements.indexOf(null)]);
        return;
    }
    if (topped) {
        const toppings = placements.slice(1).filter(Boolean).map(item => item.portion).join('-');
        const drink = DRINKS[topped];
        if (placements[0] && main) {
            const outcome = topped === 'lemonade' ? lemonadeTaste(main) : heatOf(main);
            const base = `${topped}.${outcome}`;
            const garnish = `serve.garnish.${base}`;
            if (topped === 'lemonade' && atlas.has('pour.glass.back')) {
                drawServedLemonade(ctx, atlas, PLATE.x, PLATE.y + 35, toppings === 'mint');
            } else if (toppings === 'icing' && atlas.has(garnish)) {
                draw(base);
                atlas.draw(ctx, garnish, PLATE.x, PLATE.y);
            } else draw(base + (toppings ? '.' + toppings : ''));
        } else if (drink?.frame) atlas.draw(ctx, drink.frame, PLATE.x, PLATE.y);
        else if (topped === 'porridge') atlas.draw(ctx, emptySoupBowl(atlas), PLATE.x, PLATE.y);
        if (target) guide(drink ? { ...PLATE, y: PLATE.y + drink.y, radiusX: 24, radiusY: 13 } : PLATE);
        return;
    }
    const mainFamily = DISH_FAMILY[mainId];
    if (mainFamily === 'glowcap_soup') {
        if (placements[0] && main) {
            const heat = heatOf(main);
            draw(`glowcap_soup.${heat}`);
            const strength = SERVED_GLOW[heat];
            withServingSize(ctx, atlas.servingLayout, () => drawSoupGlow(ctx, GLOWCAP_SURFACE, strength));
        } else atlas.draw(ctx, 'serve.glowcap_bowl', PLATE.x, PLATE.y);
        if (target) guide(GLOWCAP_SURFACE);
        return;
    }
    const meatAndFries = layout === 'meat_with_fries';
    const mainPlaced = Boolean(placements[0] && main);
    const family = mainFamily === 'beet' && !ingredients.includes('beet') && mainPlaced ? 'soup' : mainFamily;
    const friesPlaced = meatAndFries && placements[1] && side;
    const tomatoTarget = layout === 'omelette' && target === 'tomato.cut';
    const soup = family === 'soup' || family === 'beet';
    const deepPlate = soup && atlas.has(DEEP_PLATE);

    const plateFrame = depthFrame(atlas, DEEP_PLATE);
    if (deepPlate && (!mainPlaced || plateFrame === DEEP_PLATE)) {
        atlas.draw(ctx, emptySoupBowl(atlas), PLATE.x, PLATE.y);
    }
    else if (family === 'salad') drawSaladServingBowl(ctx, atlas);
    else if (soup && !mainPlaced) draw(`${family}.empty`);
    if (family === 'compote' && !mainPlaced) draw('compote.empty');
    if (meatAndFries && target) {
        const index = portions.findIndex((portion, slot) => portion?.id === target && !placements[slot]);
        if (index >= 0) guide(PLATE_LAYOUTS[layout].zones[index]);
    }
    if (meatAndFries && mainPlaced) draw('meat.side.shadow');

    if (family === 'pasta') {
        if (mainPlaced) drawPasta(ctx, atlas, draw, main, Boolean(placements[1] && side), cheeseMelt);
        else if (placements[1] && side) drawPastaCheese(ctx, atlas, PLATE.x, PLATE.y - 5);
    } else if (WHOLE_DISHES.includes(family)) drawWholeDish(draw, family, portions, placements, ingredients);
    const breadWaiting = preparing && main && ['sandwich', 'toast'].includes(family) &&
        main.id !== 'plain_toast.fried' && hasBreadFilling(main);
    if (mainPlaced || breadWaiting) {
        switch (family) {
            case 'fries': drawFries(draw, main, uneven, false); break;
            case 'meat': {
                const prefix = meatAndFries ? 'meat.side' : 'meat';
                if (!meatAndFries) draw('meat.shadow');
                draw(`${prefix}.${heatOf(main)}`);
                if (uneven.includes('meat')) draw(`${prefix}.thick.${heatOf(main)}`);
                break;
            }
            case 'omelette': drawOmelette(ctx, atlas, draw, main, ingredients, uneven, tray); break;
            case 'soup':
            case 'beet': drawSoup(ctx, atlas, draw, family, main, ingredients, uneven, deepPlate); break;
            case 'salad':
                drawSaladInWell(ctx, atlas, main, ingredients, uneven);
                drawSaladServingBowl(ctx, atlas, true);
                break;
            case 'toast':
            case 'sandwich':
                if (main.id === 'plain_toast.fried' &&
                    drawServedToast(ctx, atlas, main, PLATE.x, PLATE.y + TOAST_PLATE_FOOT_PX)) break;
                drawBread(draw, family, main, ingredients, uneven, mainPlaced);
                break;
            case 'compote': draw(compoteFrame(main, ingredients.includes('apple') ? uneven : [])); break;
        }
    }

    // Гарнир спереди сохраняет глубину, с которой его поднесли к тарелке.
    if (friesPlaced) drawFries(draw, side, uneven, true);
    if (family === 'omelette' && mainPlaced) {
        const tomatoPlaced = ingredients.includes(TOMATO);
        const suffix = thickness(tomatoTarget ? side?.uneven ?? [] : uneven, TOMATO);
        const position = OMELETTE_TOPPINGS[TOMATO];
        if (tomatoPlaced) drawOmeletteTopping(ctx, draw, `contact.tomato${suffix}`, position);
        if (tomatoPlaced || tomatoTarget) {
            drawOmeletteTopping(ctx, draw, `tomato${suffix}`, position, tomatoPlaced ? undefined : OMELETTE_TARGET_ALPHA);
        }
    }

    if (target && !tomatoTarget && !meatAndFries) {
        guide(PLATE_LAYOUTS[layout].zones[placements.indexOf(null)]);
    }
    // Только то, что читается как часть блюда: крошки хлеба и капли того же цвета.
    const spill = family === 'omelette' && ingredients.includes(TOMATO) ? `${OMELETTE}.juice` : SPILLS[family];
    for (const item of placements) {
        if (spill && item?.quality === BALANCE.assemble.messyQuality) atlas.draw(ctx, spill, item.x, item.y);
    }
}
