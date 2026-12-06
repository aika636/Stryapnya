import { BALANCE } from '../core/balance.js?v=0.11.0';
import { BAKED_PORTIONS, TOPPED_PORTIONS, breakfastOutcome, chickenBrothOutcome, portionGarnishes, trifleOutcome } from '../data/portion-frames.js?v=0.11.0';
import { PLATE, PLATE_LAYOUTS } from '../data/plate-layouts.js?v=0.11.0';
import { drawSoupGlow, SERVED_GLOW } from './soup-glow.js?v=0.11.0';
import { depthFrame } from './atlas.js?v=0.11.0';

const HEATS = ['pale', 'golden', 'overdone', 'burnt'];
const TOMATO = 'tomato';
const OMELETTE = 'plated.omelette';
const OMELETTE_TARGET_ALPHA = 0.48;
// Центры слоёв относительно тарелки. Тени помидора и сыра двигаются вместе с начинкой.
const OMELETTE_TOPPINGS = {
    tomato: { x: 0, y: 5, dx: 4, dy: 2, scale: 1.16 },
    cheese: { x: -26, y: 2, dx: -1, dy: 1, scale: 1.35 },
    mushroom: { x: 0, y: -11, dx: 0, dy: 1, scale: 1.08 },
};
const HERB_EDGE_PX = 0.5;
const SALAD_WELL_SCALE = 0.88;
const SALAD_WELL_DROP_PX = 2;
const TARGET_ALPHA = 0.58;
const DRINKS = {
    lemonade: { frame: 'serve.glass', ideal: 'balanced', y: -11 },
    dragon_punch: { frame: 'serve.punch_mug', ideal: 'golden', y: -7 },
};
const DEEP_PLATE = 'serve.bowl.plated';
const GLOWCAP_SURFACE = { x: PLATE.x, y: PLATE.y - 7, radiusX: 34, radiusY: 14 };
// Центры и полуоси видимой жидкости в логических координатах цельных кадров супа.
const MOON_GLINTS = [[-18, -13], [14, -10], [-6, -7], [24, -4]];
const MOON_GLINT_BOUNDS = { x: PLATE.x, y: PLATE.y, radiusX: 28, radiusY: 16 };
const GLINT_SPEED = 1.8;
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

function heatOutcome(portion) {
    return portion.outcome ?? breakfastOutcome(portion) ?? ['monolith', ...HEATS, 'cloudy'].find(heat => portion.tags?.includes(heat));
}

function heatOf(portion) {
    const heat = heatOutcome(portion);
    if (heat === 'monolith' || !heat && portion.critical) return 'burnt';
    return HEATS.includes(heat) ? heat : 'golden';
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

function drawOmelette(ctx, draw, portion, ingredients, uneven, tomatoTarget) {
    const heat = heatOf(portion);
    const topping = (name, product, alpha) => drawOmeletteTopping(ctx, draw, name, OMELETTE_TOPPINGS[product], alpha);
    const tomato = ingredients.includes(TOMATO);
    const tomatoThickness = thickness(uneven, TOMATO);
    if (tomato) topping(`contact.tomato${tomatoThickness}`, TOMATO);
    else draw('omelette.shadow');
    const cheese = ingredients.includes('cheese');
    const cheeseThickness = thickness(uneven, 'cheese');
    if (cheese) topping(`contact.cheese${cheeseThickness}`, 'cheese');
    draw(`omelette.${heat}.body`);
    const cheeseCrust = heat === 'burnt' ? '.burnt' : '';
    if (cheese) topping(`cheese${cheeseThickness}${cheeseCrust}`, 'cheese');
    const mushroom = ingredients.includes('mushroom');
    const mushroomThickness = thickness(uneven, 'mushroom');
    if (mushroom) draw(`omelette.mushroom${mushroomThickness}`);
    if (tomato) topping(`tomato${tomatoThickness}`, TOMATO);
    else if (tomatoTarget) topping('tomato', TOMATO, OMELETTE_TARGET_ALPHA);
    draw(`omelette.${heat}.front`);
    if (mushroom) topping(`mushroom.top${mushroomThickness}.${heat}`, 'mushroom');
    if (ingredients.includes('herbs')) drawOmeletteHerbs(ctx, draw, `omelette.herbs${thickness(uneven, 'herbs')}`);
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
            draw(`${foamFamily}.foam_cap.${heat}`);
        }
    }
    if (deepPlate && !recessed) ctx.restore();
}

function drawSalad(ctx, draw, ingredients, uneven, recessed) {
    ctx.save();
    if (recessed) {
        ctx.translate(PLATE.x, PLATE.y + SALAD_WELL_DROP_PX);
        ctx.scale(SALAD_WELL_SCALE, SALAD_WELL_SCALE);
        ctx.translate(-PLATE.x, -PLATE.y);
    }
    draw('salad.body');
    if (ingredients.includes('onion')) draw('salad.onion');
    if (ingredients.includes('herbs')) draw(`salad.herbs${uneven.includes('herbs') ? '.thick' : ''}`);
    for (const product of ['onion', TOMATO, 'cucumber']) {
        if (ingredients.includes(product) && uneven.includes(product)) draw(`salad.${product}.thick`);
    }
    draw('salad.oil');
    ctx.restore();
}

function breadToppings(draw, family, heat, ingredients, uneven, preparing = false) {
    if (ingredients.includes('cheese')) {
        const toastThickness = family === 'toast' ? thickness(uneven, 'cheese') : '';
        const cheese = preparing && family === 'sandwich' ? 'sandwich.cheese.source'
            : `${family}.cheese${toastThickness}.${heat}`;
        draw(cheese);
        if (!preparing && family === 'sandwich' && uneven.includes('cheese')) draw(`${family}.cheese.thick.${heat}`);
    }
    const cooked = preparing ? '' : `.${heat}`;
    if (ingredients.includes(TOMATO)) draw(`${family}.tomato${thickness(uneven, TOMATO)}${cooked}`);
    if (ingredients.includes('mushroom')) draw(`${family}.mushroom${thickness(uneven, 'mushroom')}${cooked}`);
    if (ingredients.includes('herbs')) draw(`${family}.herbs${thickness(uneven, 'herbs')}`);
}

export function hasBreadFilling(portion) {
    return portion.ingredients?.some(product => ['cheese', 'mushroom', TOMATO, 'herbs'].includes(product));
}

export function drawBreadFilling(ctx, atlas, portion, x, y) {
    const family = DISH_FAMILY[portion.id];
    const draw = name => atlas.draw(ctx, `plated.${name}`, x, y);
    breadToppings(draw, family, heatOf(portion), portion.ingredients, portion.uneven ?? [], true);
}

function drawBread(draw, family, portion, ingredients, uneven, filling) {
    const heat = heatOf(portion);
    draw(`${family}.contact${thickness(uneven, 'bread')}.${heat}`);
    draw(`${family}.${heat}.body`);
    if (uneven.includes('bread')) draw(`${family}.thick.${heat}`);
    if (filling) breadToppings(draw, family, heat, ingredients, uneven);
}

function drawCompote(draw, portion, ingredients, uneven) {
    const heat = heatOf(portion);
    const appleThickness = ingredients.includes('apple') && heat !== 'burnt' ? thickness(uneven, 'apple') : '';
    draw(`compote.${heat}${appleThickness}`);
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
    if (family === 'soup' || family === 'beet') {
        const soup = `plated.${family}.bowl.plain.golden`;
        if (depthFrame(atlas, soup) !== soup) return true;
    }
    if (WHOLE_DISHES.includes(family) || family === 'glowcap_soup') return atlas.has?.(`plated.${family}.golden`);
    return atlas.has?.('plated.fries.contact.golden');
}

function outlineTarget(ctx, zone = PLATE) {
    ctx.beginPath();
    ctx.ellipse(zone.x, zone.y, zone.radiusX, zone.radiusY, 0, 0, Math.PI * 2);
    ctx.strokeStyle = '#FFF1D2';
    ctx.stroke();
}

function drawMoonGlints(ctx, time) {
    if (!Number.isFinite(time)) return;
    ctx.save();
    ctx.fillStyle = '#F3F4FF';
    const opacity = ctx.globalAlpha;
    for (const [index, [dx, dy]] of MOON_GLINTS.entries()) {
        const pulse = Math.max(0, Math.sin(time * GLINT_SPEED + index * 2));
        if (pulse < 0.35) continue;
        ctx.globalAlpha = opacity * pulse * 0.85;
        ctx.fillRect(PLATE.x + dx - 2, PLATE.y + dy, 5, 1);
        ctx.fillRect(PLATE.x + dx, PLATE.y + dy - 2, 1, 5);
    }
    ctx.restore();
}

export function drawDishLayers(ctx, atlas, { layout, portions, placements, ingredients, uneven, target, preparing, mainId,
    glowTime, animateSurface }) {
    const draw = (name, alpha) => {
        if (alpha) {
            ctx.save();
            ctx.globalAlpha = alpha;
        }
        const frame = depthFrame(atlas, `plated.${name}`);
        if (atlas.has(frame)) atlas.draw(ctx, frame, PLATE.x, PLATE.y);
        if (alpha) ctx.restore();
    };
    const [main, side] = portions;
    if (mainId === 'chicken_broth.boiled') {
        if (main && placements[0]) {
            const outcome = chickenBrothOutcome(heatOutcome(main));
            const frame = placements[1] ? outcome : `base.${outcome}`;
            draw(`chicken_broth.${frame}${placements[2] ? '.herbs' : ''}`);
            if (outcome === 'cloudy' && main.tags?.includes('foam_cap')) draw('chicken_broth.foam');
        } else atlas.draw(ctx, depthFrame(atlas, DEEP_PLATE), PLATE.x, PLATE.y);
        if (target) outlineTarget(ctx, PLATE_LAYOUTS[layout].zones[placements.indexOf(null)]);
        for (const placement of placements) {
            if (placement?.quality === BALANCE.assemble.messyQuality) atlas.draw(ctx, 'serve.spill', placement.x, placement.y);
        }
        return;
    }
    if (BAKED_PORTIONS.includes(mainId)) {
        const dusted = placements[1]?.portion === 'powdered_sugar' && side ? '.dusted' : '';
        if (placements[0] && main) draw(`${mainId.split('.')[0]}.${heatOf(main)}${dusted}`);
        if (target) outlineTarget(ctx, { ...PLATE, radiusX: PLATE.radiusX - 8, radiusY: PLATE.radiusY - 5 });
        return;
    }
    const topped = TOPPED_PORTIONS[mainId];
    if (topped === 'moon_porridge' || topped === 'cookie_trifle') {
        const moon = topped === 'moon_porridge';
        const { frame, zones } = PLATE_LAYOUTS[layout];
        const outcome = moon ? main && heatOf(main) : trifleOutcome(main);
        if (placements[0] && main) {
            const garnish = placements[1] ? `.${placements[1].portion}` : '';
            draw(`${topped}.${outcome}${garnish}`);
            if (moon && outcome === 'golden') {
                if (animateSurface) animateSurface(MOON_GLINT_BOUNDS, drawMoonGlints);
                else drawMoonGlints(ctx, glowTime);
            }
        } else {
            atlas.draw(ctx, frame, PLATE.x, PLATE.y);
            const front = `${frame}.front`;
            if (!moon && atlas.has(front)) atlas.draw(ctx, front, PLATE.x, PLATE.y);
        }
        if (target) outlineTarget(ctx, zones[placements.indexOf(null)]);
        return;
    }
    if (topped) {
        const toppings = placements.slice(1).filter(Boolean).map(item => item.portion).join('-');
        const drink = DRINKS[topped];
        const taste = topped === 'lemonade' ? main?.outcome ?? main?.tags?.find(tag =>
            ['sour', 'balanced', 'sweet', 'diluted'].includes(tag)) ?? drink.ideal : undefined;
        if (placements[0] && main) draw(`${topped}.${taste ?? heatOf(main)}${toppings ? '.' + toppings : ''}`);
        else if (drink) atlas.draw(ctx, drink.frame, PLATE.x, PLATE.y);
        else if (topped === 'porridge') atlas.draw(ctx, depthFrame(atlas, DEEP_PLATE), PLATE.x, PLATE.y);
        if (target) outlineTarget(ctx, drink ? { ...PLATE, y: PLATE.y + drink.y, radiusX: 24, radiusY: 13 } : PLATE);
        return;
    }
    const mainFamily = DISH_FAMILY[mainId];
    if (mainFamily === 'glowcap_soup') {
        if (placements[0] && main) {
            const heat = heatOf(main);
            draw(`glowcap_soup.${heat}`);
            const strength = SERVED_GLOW[heat];
            if (animateSurface && strength) {
                animateSurface(GLOWCAP_SURFACE, (surfaceContext, time) => drawSoupGlow(surfaceContext, GLOWCAP_SURFACE, strength, time));
            } else drawSoupGlow(ctx, GLOWCAP_SURFACE, strength, glowTime);
        } else atlas.draw(ctx, 'serve.glowcap_bowl', PLATE.x, PLATE.y);
        if (target) outlineTarget(ctx, GLOWCAP_SURFACE);
        return;
    }
    const meatAndFries = layout === 'meat_with_fries';
    const mainPlaced = Boolean(placements[0] && main);
    const family = mainFamily === 'beet' && !ingredients.includes('beet') && mainPlaced ? 'soup' : mainFamily;
    const friesPlaced = meatAndFries && placements[1] && side;
    const tomatoTarget = layout === 'omelette' && target === 'tomato.cut';
    const soup = family === 'soup' || family === 'beet';
    const deepPlate = (soup || family === 'salad') && atlas.has(DEEP_PLATE);

    const plateFrame = depthFrame(atlas, DEEP_PLATE);
    if (deepPlate && (!soup || !mainPlaced || plateFrame === DEEP_PLATE)) {
        atlas.draw(ctx, plateFrame, PLATE.x, PLATE.y);
    }
    else if (family === 'salad') draw('soup.bowl');
    else if (soup && !mainPlaced) draw(`${family}.empty`);
    if (family === 'compote' && !mainPlaced) draw('compote.empty');
    if (meatAndFries && mainPlaced) draw('meat.side.shadow');
    if (friesPlaced) drawFries(draw, side, uneven, true);
    const friesTarget = meatAndFries && target === 'potato.fried';
    if (friesTarget) draw('target.side', TARGET_ALPHA);

    if (WHOLE_DISHES.includes(family)) drawWholeDish(draw, family, portions, placements, ingredients);
    const breadWaiting = preparing && main && ['sandwich', 'toast'].includes(family) && hasBreadFilling(main);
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
            case 'omelette': drawOmelette(ctx, draw, main, ingredients, uneven, tomatoTarget); break;
            case 'soup':
            case 'beet': drawSoup(ctx, atlas, draw, family, main, ingredients, uneven, deepPlate); break;
            case 'salad':
                drawSalad(ctx, draw, ingredients, uneven, plateFrame !== DEEP_PLATE);
                if (depthFrame(atlas, 'serve.bowl.front') !== 'serve.bowl.front') atlas.draw(ctx, 'depth.serve.bowl.front', PLATE.x, PLATE.y);
                break;
            case 'toast':
            case 'sandwich': drawBread(draw, family, main, ingredients, uneven, mainPlaced); break;
            case 'compote': drawCompote(draw, main, ingredients, uneven); break;
        }
    }

    if (target && !tomatoTarget && !friesTarget) draw(`target.${meatAndFries ? 'meat_side' : family}`, TARGET_ALPHA);
    const spill = family === 'soup' || family === 'beet' || family === 'compote' ? 'serve.spill'
        : family === 'omelette' && ingredients.includes(TOMATO) ? `${OMELETTE}.juice` : 'plated.crumbs';
    for (const item of placements) {
        if (item?.quality === BALANCE.assemble.messyQuality) atlas.draw(ctx, spill, item.x, item.y);
    }
}
