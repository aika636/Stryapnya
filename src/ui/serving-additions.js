import { drawSauceSpoon } from './serving-ladle.js?v=0.13.2';
import { PLATE, PLATE_LAYOUTS, tableSetting, servingScale } from '../data/plate-layouts.js?v=0.13.2';
import { breakfastOutcome, chickenBrothOutcome } from '../data/portion-frames.js?v=0.13.2';
import { drawContactShade, drawIngredientBowl, ingredientBowlFoodOffset, ingredientBowlLip } from './mix-art.js?v=0.13.2';
import { drawDoseStream } from './pour-effects.js?v=0.13.2';

export const CONDIMENT_TRANSFER_SEC = .92;
const PREP_BOWL_WIDTH_PX = 30;
const SERVING_BOWL_WIDTH_PX = 37;
const SAUCER_FOOT_PX = 8;
const SAUCER_SHADOW_DEPTH_PX = 3.5;
const CARRY_RISE = 17;
const POUR_START = .28;
const POUR_END = .72;
const BOWL_TIP = .88;
const SCATTER_OFFSETS = [-8, 3, -2, 8, 0, -5, 6, 1];
const SPOON = { x: -5, y: -3, w: 22, h: 10, tilt: -.29 };
const SOUP_CREAM_CARRY_RISE_PX = 67;
const BOWL_FILL = { width: 24, height: 11, centerY: 0 };
const BOWL_WELL = { y: -3, radiusX: 13, radiusY: 7 };
const BOWL_TEXTURE_SCALE = { min: .75, max: 1.4 };
const PIZZA_SAUCE_TEXTURE = { x: 9, y: 13, w: 27, h: 9 };
const BROTH_HERB_SURFACE = { y: 145, radiusX: 30, radiusY: 10 };
const DRY_BROTH_HERB_SURFACE = { y: 160, radiusX: 13, radiusY: 2 };
const BURNT_PORRIDGE_LANDINGS = { butter: { x: PLATE.x, y: 155 }, jam: { x: PLATE.x, y: 154 } };
const GARNISH = 'serve.garnish.';

const CREAM = { edge: '#e3cba6', body: '#fff2db', light: '#fffaf1' };
const JAM = { edge: '#69142a', body: '#aa2448', light: '#e0546a' };
const BURGER_SAUCE = { edge: '#a44a27', body: '#dc813c', light: '#ffc577' };
const TOMATO_SAUCE = { edge: '#a3281e', body: '#c5472e', light: '#ef8250' };
const SUGAR = { edge: '#decfb7', body: '#ffefdf', light: '#fffaf3' };
const PEPPER = { edge: '#443225', body: '#6f543c', light: '#946a46' };
const CHEESE = { edge: '#c99449', body: '#f2cc7d', light: '#fff0bd' };
const GREENS = { edge: '#436729', body: '#638936', light: '#8fae49' };

const CONDIMENTS = {
    powdered_sugar: { frame: GARNISH + 'powder', colors: SUGAR, grains: true },
    icing: { frame: GARNISH + 'icing', colors: CREAM, spoon: true },
    black_pepper: { frame: GARNISH + 'pepper', colors: PEPPER, grains: true },
    extra_parmesan: { frame: GARNISH + 'parmesan', colors: CHEESE, grains: true },
    herbs: { frame: 'serve.condiment.herbs', followsDrop: true, pieces: SCATTER_OFFSETS.length },
    dill: { frame: GARNISH + 'dill', colors: GREENS, grains: true },
    jam: { frame: GARNISH + 'jam', colors: JAM, spoon: true },
    sour_cream: { frame: GARNISH + 'cream', colors: CREAM, spoon: true },
    condensed_milk: { frame: 'transfer.condensed_milk', colors: CREAM, spoon: true },
    sprinkles: { frame: GARNISH + 'sprinkles', particle: GARNISH + 'sprinkle' },
    dark_chocolate: { frame: GARNISH + 'chocolate', colors: { edge: '#462723', body: '#754137', light: '#a6634d' }, grains: true },
    star_sugar: { frame: 'serve.condiment.star_sugar', colors: SUGAR, grains: true },
    sesame: { frame: GARNISH + 'sesame', particle: GARNISH + 'sesame' },
    mint: { frame: 'big.mint', saucer: true, pieces: 1 },
    raspberry: { frame: 'raspberry.raw' },
    berries: { frame: GARNISH + 'berries' },
    butter: { frame: 'butter.raw', pieces: 1 },
    pickle: { frame: GARNISH + 'pickle', saucer: true, pieces: 1 },
    pepperoni: { frame: 'big.pepperoni', saucer: true },
    'pepperoni.cut': { frame: 'pepperoni.cut', saucer: true },
    'mushroom.cut': { frame: 'mushroom.cut', saucer: true },
    ham: { frame: 'big.ham', saucer: true },
    olives: { frame: 'big.olives', saucer: true },
    extra_cheese: { frame: 'big.extra_cheese', saucer: true },
    bacon: { frame: 'big.bacon', saucer: true },
    burger_sauce: { frame: 'serve.condiment.burger_sauce', colors: BURGER_SAUCE, spoon: true, saucer: true },
    gravy: { frame: GARNISH + 'gravy', colors: { edge: '#653722', body: '#9e5e37', light: '#ca8451' }, spoon: true },
};
const PIZZA_CONDIMENTS = {
    tomato_sauce: { frame: 'big.tomato_sauce', region: PIZZA_SAUCE_TEXTURE, colors: TOMATO_SAUCE },
    cheese: { frame: 'pizza.layer.cheese', fallFrame: 'garnish.cheese', pieceWidth: 3.5, pieces: 8 },
    'tomato.cut': { frame: 'tomato.cut', pieceWidth: 6 },
};

const CONDIMENT_LAYOUTS = new Set([
    'charlotte_dusted', 'cookies_iced', 'carbonara', 'chicken_broth_herbs',
    'pelmeni_topped', 'pelmeni_both', 'syrniki_topped', 'syrniki_both', 'vareniki',
    'blini_topped', 'blini_both', 'porridge_topped', 'porridge_both',
    'doughnuts', 'cupcakes', 'moon_porridge_topped', 'cookie_trifle_topped', 'lemonade_mint',
    'fried_potatoes', 'pancakes_topped', 'mashed_potatoes', 'rolls_build', 'pizza_build', 'burger_stack',
    'thirteen_okroshka_topped',
]);
const LANDINGS = {
    pelmeni: { sour_cream: { x: 118, y: 155 }, dill: { x: 88, y: 142 } },
    syrniki: { sour_cream: { x: 113, y: 163 }, jam: { x: 68, y: 165 } },
    vareniki: { sour_cream: { x: 110, y: 139 } },
    mashed_potatoes: { gravy: { x: 101, y: 150 }, pickle: { x: 70, y: 171 }, dill: { x: 67, y: 141 } },
    lemonade: { mint: { x: 75, y: 135 } },
    pancakes: { berries: { x: PLATE.x, y: PLATE.y + 1 }, butter: { x: PLATE.x, y: PLATE.y - 2 } },
    thirteen_okroshka: { sour_cream: { x: PLATE.x - 12, y: PLATE.y - 7 } },
};
const clamp = value => Math.max(0, Math.min(1, value));
const lerp = (from, to, amount) => from + (to - from) * amount;
const ease = value => value * value * (3 - 2 * value);

function condiment(layout, index, product) {
    if (index <= 0 || !CONDIMENT_LAYOUTS.has(layout.replace(/_\d+$/, ''))) return;
    if (layout.startsWith('rolls_build_') && product !== 'sesame') return;
    if (layout.startsWith('burger_stack_') && !['extra_cheese', 'bacon', 'burger_sauce'].includes(product)) return;
    if (layout.startsWith('pizza_build_') && PIZZA_CONDIMENTS[product]) return PIZZA_CONDIMENTS[product];
    if (layout === 'thirteen_okroshka_topped' && product === 'sour_cream') {
        return { ...CONDIMENTS.sour_cream, frame: 'thirteen.okroshka.sour_cream', spoon: false, carryRise: SOUP_CREAM_CARRY_RISE_PX };
    }
    return CONDIMENTS[product];
}

export function isServingCondiment(layout, index, product) {
    return Boolean(condiment(layout, index, product));
}

export function condimentTransfer(state, motion) {
    const release = motion?.release;
    const product = release && state.portions[release.index];
    const spec = release && condiment(state.layout, release.index, product);
    if (!spec) return null;
    const age = clamp((motion.time - release.at) / CONDIMENT_TRANSFER_SEC);
    if (age >= 1) return null;
    return { spec, release, age, landed: clamp((age - .42) / .22), time: motion.time };
}

function drawContents(ctx, atlas, spec, x, y, amount, saucer, angle, bowlWidth) {
    const size = atlas.frameSize(spec.frame);
    if (size && amount > 0) {
        ctx.save();
        if (!saucer && !angle) {
            ctx.beginPath();
            ctx.ellipse(x, y + BOWL_WELL.y, BOWL_WELL.radiusX, BOWL_WELL.radiusY, 0, 0, 2 * Math.PI);
            ctx.clip();
        }
        const { width, height } = spec.region ? { width: spec.region.w, height: spec.region.h } : size;
        const fit = Math.min(BOWL_FILL.width / width, BOWL_FILL.height / height) * Math.sqrt(amount);
        const scale = Math.max(BOWL_TEXTURE_SCALE.min, Math.min(BOWL_TEXTURE_SCALE.max, fit));
        const offset = ingredientBowlFoodOffset(bowlWidth, width * fit, angle);
        const centerX = x + offset.x;
        const centerY = y + offset.y + BOWL_FILL.centerY;
        if (spec.region || scale > fit) {
            ctx.beginPath();
            ctx.ellipse(centerX, centerY, width * fit / 2, height * fit / 2, 0, 0, 2 * Math.PI);
            ctx.clip();
        }
        ctx.translate(centerX, centerY);
        ctx.scale(scale, scale);
        if (spec.region) atlas.drawRegion(ctx, spec.frame, spec.region, -width / 2, -height / 2);
        else atlas.drawFrameBox(ctx, spec.frame, { x: -width / 2, y: -height / 2, w: width, h: height });
        ctx.restore();
    }
    if (spec.spoon) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(SPOON.tilt);
        drawSauceSpoon(ctx, atlas, SPOON, spec.colors, amount);
        ctx.restore();
    }
}

function drawBowl(ctx, atlas, spec, point, angle, amount, width) {
    if (spec.saucer) {
        ctx.save();
        ctx.translate(point.x, point.y);
        ctx.rotate(angle);
        atlas.drawFrameBox(ctx, 'serve.plate', { x: -width / 2, y: -7, w: width, h: 16 });
        drawContents(ctx, atlas, spec, 0, 2, amount, true, angle, width);
        ctx.restore();
        return;
    }
    drawIngredientBowl(ctx, atlas, point, width,
        (x, y) => drawContents(ctx, atlas, spec, x, y, amount, false, angle, width), angle);
}

function carriedPoint(carry, home, carryRise = CARRY_RISE) {
    const origin = carry.origin ?? home;
    const distance = Math.hypot(carry.x - origin.x, carry.y - origin.y);
    const liftDistance = Math.max(CARRY_RISE, carryRise * .6);
    const rise = carryRise * clamp(distance / liftDistance);
    return { x: home.x + carry.x - origin.x, y: home.y + carry.y - origin.y - rise };
}

export function brothServingStage(portion) {
    const tag = portion?.tags?.find(tag => ['pale', 'golden', 'cloudy', 'burnt', 'monolith'].includes(tag));
    return chickenBrothOutcome(portion?.outcome ?? tag);
}

export function brothHerbContact(point, stage) {
    const dry = stage === 'burnt';
    const { y, radiusX, radiusY } = dry ? DRY_BROTH_HERB_SURFACE : BROTH_HERB_SURFACE;
    const dx = (point.x - PLATE.x) / BROTH_HERB_SURFACE.radiusX;
    const dy = (point.y - BROTH_HERB_SURFACE.y) / BROTH_HERB_SURFACE.radiusY;
    const limit = Math.max(1, Math.hypot(dx, dy));
    return { x: PLATE.x + dx / limit * radiusX, y: y + dy / limit * radiusY };
}

function drawTransfer(ctx, atlas, home, contact, flow, width) {
    const { spec, age, release, time } = flow;
    const fall = clamp((age - POUR_START) / (POUR_END - POUR_START));
    const direction = home.x < contact.x ? 1 : -1;
    const tip = BOWL_TIP * direction;
    const lipOffset = spec.saucer
        ? { x: direction * width * .45 * Math.cos(tip), y: width * .45 * Math.sin(BOWL_TIP) }
        : ingredientBowlLip(width, direction, tip);
    const tipped = { x: contact.x - lipOffset.x, y: contact.y - lipOffset.y - CARRY_RISE };
    const start = release.start ? carriedPoint({ ...release.point, origin: release.start }, home, spec.carryRise) : home;
    const origin = age < POUR_START ? start : home;
    const approach = ease(age < POUR_START ? age / POUR_START : clamp((1 - age) / (1 - POUR_END)));
    const point = { x: lerp(origin.x, tipped.x, approach), y: lerp(origin.y, tipped.y, approach) };
    const remaining = 1 - clamp(fall / .8);
    if (spec.tableShadow) {
        drawContactShade(ctx, home.x, home.y + SAUCER_FOOT_PX, width / 2.2, SAUCER_SHADOW_DEPTH_PX,
            (1 - approach) * .32);
    }
    drawBowl(ctx, atlas, spec, point, tip * approach, remaining, width);
    if (fall <= 0 || fall >= 1) return;
    const lip = { x: tipped.x + lipOffset.x, y: tipped.y + lipOffset.y, arc: true };
    if (spec.followsDrop || !spec.colors) {
        const offsets = spec.pieces === 1 ? [0] : SCATTER_OFFSETS.slice(0, spec.pieces ?? (spec.particle ? 8 : 4));
        for (const [index, offset] of offsets.entries()) {
            const part = clamp((fall - index * .07) / .48);
            if (!part || part >= 1) continue;
            const x = lerp(lip.x, contact.x + offset, part);
            const y = lerp(lip.y, contact.y + offset * .16, part ** 2);
            let frame = spec.fallFrame ?? spec.frame;
            if (spec.followsDrop) frame = `serve.condiment.herbs.leaf.${index}`;
            if (spec.particle) frame = `${spec.particle}.${index}`;
            let pieceWidth = spec.pieces === 1 ? 14 : 8;
            if (spec.followsDrop || spec.particle) pieceWidth = 3.5;
            pieceWidth = spec.pieceWidth ?? pieceWidth;
            const height = spec.followsDrop || spec.particle ? 3 : pieceWidth * .55;
            atlas.drawFrameBox(ctx, atlas.has(frame) ? frame : spec.frame,
                { x: x - pieceWidth / 2, y: y - height, w: pieceWidth, h: height });
        }
        return;
    }
    drawDoseStream(ctx, lip, contact.y, contact.x - lip.x, 1, time, spec.colors, spec.grains,
        1 - clamp((fall - .64) / .36) * .85);
}

export function drawServingCondiments(ctx, atlas, state, controls, flow, main, serving) {
    const width = serving ? SERVING_BOWL_WIDTH_PX : PREP_BOWL_WIDTH_PX;
    const { homes, zones } = PLATE_LAYOUTS[state.layout];
    const offset = tableSetting(state.layout);
    const scale = servingScale(state.layout) * offset.scale;
    const pizza = state.layout.startsWith('pizza_build_');
    for (const [index, product] of state.portions.entries()) {
        const spec = condiment(state.layout, index, product);
        if (!spec) continue;
        const home = homes[index];
        if (flow?.release.index === index) {
            const family = state.layout.replace(/(?:_topped|_both|_mint|_\d+)+$/, '');
            const burntPorridge = family === 'porridge' && main && (main.outcome ?? breakfastOutcome(main)) === 'burnt';
            const landings = burntPorridge ? BURNT_PORRIDGE_LANDINGS : LANDINGS[family];
            const landing = landings?.[product] ?? { x: zones[index].x, y: zones[index].y - 5 };
            const target = spec.followsDrop
                ? brothHerbContact(flow.release.point, brothServingStage(main))
                : { x: PLATE.x + offset.x + (landing.x - PLATE.x) * scale,
                    y: PLATE.y + offset.y + (landing.y - PLATE.y) * scale };
            const transfer = pizza ? { ...flow, spec: { ...spec, tableShadow: true } } : flow;
            drawTransfer(ctx, atlas, home, target, transfer, width);
            continue;
        }
        const carry = controls.carry?.portion === product ? controls.carry : null;
        const point = carry ? carriedPoint(carry, home, spec.carryRise) : home;
        if (pizza && point.y === home.y) {
            drawContactShade(ctx, point.x, point.y + SAUCER_FOOT_PX, width / 2.2, SAUCER_SHADOW_DEPTH_PX, .32);
        }
        drawBowl(ctx, atlas, spec, point, 0, state.placements[index] ? 0 : 1, width);
    }
}
