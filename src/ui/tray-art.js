import { STOCK_SPRITES } from '../data/product-sizes.js?v=0.12.1';
import { chickenBrothOutcome } from '../data/portion-frames.js?v=0.12.1';
import { gingerbreadServingFrame, newYearHeatFrame } from '../data/new-year-art.js?v=0.12.1';
import { PLATE } from '../data/plate-layouts.js?v=0.12.1';
import { kitchenHeat, KITCHEN_HEAT_STAGES } from '../data/world-kitchen-art.js?v=0.12.1';
import { drawDishLayers } from './dish-art.js?v=0.12.1';
import { latteCup } from './fondant-latte-scene.js?v=0.12.1';
import { classicPlateFrame, drawRamen } from './popular-art.js?v=0.12.1';
import { cocoaCupFrame } from './serving-layers.js?v=0.12.1';
import { servingArtwork } from './serving-size.js?v=0.12.1';

const SERVED_PORTIONS = {
    'compote.boiled': 'compote',
    'soup.boiled': 'soup',
    'beet_soup.boiled': 'beet_soup',
    'salad.mixed': 'salad',
    'toast.fried': 'toast',
    'plain_toast.fried': 'toast',
    'sandwich.fried': 'sandwich',
    'egg.fried': 'omelette',
    'porridge.mixed': 'porridge',
};

const STATION_PORTIONS = {
    'egg.mixed': 'depth.turn.egg.jug',
    'bread.cut': 'cut.bread.pair',
    'cheese.cut': 'cut.cheese.slice',
    'meat.cut': 'cut.meat.party',
    'carbonara.sauce': 'mix.carbonara_yolks.smooth',
    'charlotte.prepared': 'depth.cake_tin.batter',
    'blini.batter': 'pour.batter.0',
    'milk.poured': 'depth.pot.milk.raw',
    'semolina.poured': 'depth.mix.porridge.patches',
};

const HEATED_PORTIONS = {
    'shashlik.fried': 'turn.shashlik',
    'pilaf_zirvak.fried': 'turn.pilaf_zirvak',
    'sprat_toast.fried': 'turn.sprat_toast',
    'ramen_noodles.boiled': 'pot.ramen_noodles',
    'mimosa.vegetables': 'eleven.pot.mimosa_vegetables',
    'meatballs_mash.rice': 'depth.pot.sushi_rice',
    'cocoa_milk.heated': 'depth.pot.milk',
    'milk.heated': 'depth.pot.milk',
    'meat.fried': 'plated.meat',
};
const POTATO_STOCK = 'cut.potato.stock';
const POTATO_GROUP_FRAME = 'shelf.potato';
const POTATO_TRAY_BOX = { x: -8, y: -15, w: 16, h: 15 };

function cutsPotatoSticks(step) {
    if (step.verb !== 'cut') return false;
    const products = step.params.products ?? [step.params];
    return products.some(({ product, mode }) => product === 'potato' && mode === 'sticks');
}

function trayHeat(portion, outcome) {
    if (outcome === 'monolith' || !outcome && portion.critical) return 'burnt';
    return KITCHEN_HEAT_STAGES.includes(outcome) ? outcome : 'golden';
}

function pilafHeat(portion, heat) {
    if (portion.outcome || !portion.tags?.some(tag => tag.startsWith('pilaf_zirvak_'))) return heat;
    const zirvak = kitchenHeat(portion.tags, 'pilaf_zirvak_');
    // У плова в подносе общие метки обоих шагов; повтор одного исхода записывается один раз.
    return KITCHEN_HEAT_STAGES.find(stage => stage !== zirvak && portion.tags.includes(stage)) ?? zirvak;
}

function trayPortionFrame(portion, recipe, id, outcome) {
    const heat = trayHeat(portion, outcome);
    if (Object.hasOwn(HEATED_PORTIONS, id)) return `${HEATED_PORTIONS[id]}.${heat}`;
    if (id === 'pilaf.boiled') return classicPlateFrame('pilaf', { ...portion, outcome: pilafHeat(portion, heat) });
    if (id === 'gingerbread.baked') {
        const tags = portion.tags ?? [];
        return gingerbreadServingFrame([...tags, `gingerbread_bake_${heat}`]);
    }
    if (id === 'herring_coat.boiled' || id === 'mulled_drink.heated') return newYearHeatFrame(id, heat);
    if (id === 'cocoa.mixed') return cocoaCupFrame(portion);
    if (id === 'latte.foamed') {
        if (portion.outcome === 'coarse_foam' || portion.tags?.includes('coarse_foam')) return 'latte.pitcher.coarse';
        return portion.outcome === 'lumpy' || portion.tags?.includes('lumpy') ? 'latte.pitcher.milk' : 'latte.pitcher.foam';
    }
    if (id === 'latte.poured') return latteCup(portion);
    if (id === 'chicken_broth.boiled') {
        const ingredients = portion.ingredients ?? recipe?.ingredients ?? [];
        const stage = chickenBrothOutcome(outcome ?? heat);
        const noodles = ingredients.includes('noodles') ? '' : 'base.';
        const herbs = !noodles && ingredients.includes('herbs') ? '.herbs' : '';
        return `depth.plated.chicken_broth.${noodles}${stage}${herbs}`;
    }
    return STATION_PORTIONS[id];
}

export function drawTrayPortion(ctx, atlas, portion, recipe, id, outcome) {
    if (id === 'potato' && atlas.has(POTATO_GROUP_FRAME)) {
        atlas.draw(ctx, POTATO_GROUP_FRAME, 0, 0);
        return true;
    }
    const stock = `stock.${id}`;
    if (STOCK_SPRITES.has(id) && atlas.has(stock)) {
        atlas.draw(ctx, stock, 0, 0);
        return true;
    }
    if (id === 'potato' && atlas.has(POTATO_STOCK) && recipe?.steps?.some(cutsPotatoSticks)) {
        atlas.drawFrameBox(ctx, POTATO_STOCK, POTATO_TRAY_BOX);
        return true;
    }
    const sprite = trayPortionFrame(portion, recipe, id, outcome);
    if (sprite && atlas.has(sprite)) {
        atlas.draw(ctx, sprite, 0, 0);
        return true;
    }
    if (id === 'ramen.poured' && atlas.has('ramen.strands.golden')) {
        ctx.save();
        ctx.translate(-PLATE.x, -PLATE.y);
        drawRamen(ctx, atlas, portion, []);
        ctx.restore();
        return true;
    }
    const layout = SERVED_PORTIONS[id];
    if (!layout || !recipe) return false;
    const heat = outcome === 'monolith' || !outcome && portion.critical ? 'burnt' : outcome ?? 'golden';
    const ingredients = portion.ingredients ?? recipe.ingredients;
    const artwork = servingArtwork(atlas, recipe.id, layout);
    ctx.save();
    ctx.translate(-PLATE.x, -PLATE.y);
    drawDishLayers(ctx, artwork, {
        layout, mainId: id, portions: [{ ...portion, id, outcome: heat }], placements: [{ portion: id }],
        ingredients, uneven: portion.uneven ?? [], tray: true,
    });
    ctx.restore();
    return true;
}
