import { POT, SKIM } from '../core/gesture.js?v=0.11.0';
import { canSkimPot, moonPhase, potFlame, potGlow, potHasFoam, potHasFoamCap, potIsCalm, potRise } from '../core/pot.js?v=0.11.0';
import { DISH_OUTCOMES } from '../data/dish-outcomes.js?v=0.11.0';
import { drawGarnishes } from './portions.js?v=0.11.0';
import { depthFrame, PAL } from './atlas.js?v=0.11.0';
import { drawSoupGlow } from './soup-glow.js?v=0.11.0';

const BROTH_COLORS = { raw: PAL.sand, pale: PAL.tan, golden: PAL.gold, cloudy: PAL.sand, overdone: PAL.brown, burnt: PAL.dark, monolith: PAL.ink };
const BEET_BROTH_COLORS = { ...BROTH_COLORS, raw: PAL.pink, pale: PAL.pink, golden: PAL.red, overdone: PAL.wine };
const COMPOTE_COLORS = { ...BROTH_COLORS, raw: PAL.gold, pale: PAL.tan, golden: PAL.orange };
const BUBBLES = [[83, 157], [98, 158], [90, 154], [76, 157], [104, 157]];
const VAPOR = [[90, 149], [81, 145], [99, 143], [88, 139]];
const CALM_BOIL_SCALE = 0.2;
const GRATE_BOTTOM_Y = 193;
const MOON_RIPPLE_SPEED = 1.15;
const MOON_SURFACE_Y = 159;
const MOON_RIPPLE_WIDTH = 18;
const POT_FOOD_BOTTOM = 161;
const GLOW_SURFACE = { x: POT.burner.x, y: 155, radiusX: 22, radiusY: 7 };
const PUNCH_SPICES = { x: 147, y: 189 };

function drawFoam(ctx, time) {
    const drip = Math.floor(time * 6) % 4;
    ctx.fillStyle = PAL.sand;
    ctx.fillRect(72, 156, 36, 5);
    ctx.fillRect(72, 161, 5, 6 + drip);
    ctx.fillRect(103, 160, 5, 9 - drip);
    ctx.fillStyle = PAL.cream;
    ctx.fillRect(74, 155, 10, 4);
    ctx.fillRect(86, 154, 9, 5);
    ctx.fillRect(97, 155, 9, 4);
    ctx.fillRect(73, 160, 2, 5 + drip);
    ctx.fillRect(104, 160, 2, 8 - drip);
}

function drawBoil(ctx, atlas, state, time, { burnt, reduce, grainSurface }) {
    const progress = Math.min(1, state.t / state.ws);
    const strength = potIsCalm(state) ? progress * CALM_BOIL_SCALE : progress;
    const animation = reduce ? 0 : time;
    if (!grainSurface) {
        for (const [index, [x, y]] of BUBBLES.entries()) {
            if (index >= BUBBLES.length * strength) break;
            atlas.draw(ctx, 'bubble', x, y, animation * (0.45 + strength) + index * 0.13);
        }
    }
    for (const [index, [x, y]] of VAPOR.entries()) {
        if (index >= VAPOR.length * strength) break;
        atlas.draw(ctx, burnt ? 'smoke' : 'steam', x, y, animation + index * 0.19);
    }
}

function drawSkimFoam(ctx, atlas, state, time) {
    if (potHasFoamCap(state)) {
        atlas.draw(ctx, 'skim.spill', POT.burner.x, POT.burner.y - POT.surface.rise, time);
        return;
    }
    for (const slot of state.skim.islands) {
        const { x, y } = SKIM.islands[slot];
        atlas.draw(ctx, `skim.island.${slot}`, x, y);
    }
}

const PELMENI_WATER = '#C2C5C6';
const PELMENI_SUBMERGED_PX = 4;
const PELMENI_SURFACE_BOTTOM = 160;
const PELMENI_VISIBLE_RISE = 0.5;

function potFrame(atlas, frame, phase, state) {
    if (state.floats && phase === 'pale' && potRise(state) >= PELMENI_VISIBLE_RISE) {
        const rising = `${frame}.rising`;
        const containedRise = depthFrame(atlas, rising);
        if (containedRise !== rising) return containedRise;
    }
    return depthFrame(atlas, frame);
}

function cloudyPotFrame(atlas, product, phase, state) {
    if (phase !== 'cloudy' && !potHasFoamCap(state) && !state.result?.labels?.includes('cloudy')) return null;
    const frame = `pot.${product}.cloudy`;
    const recessed = depthFrame(atlas, frame);
    return recessed !== frame ? recessed : null;
}

function drawPelmeni(ctx, atlas, state, frame, x) {
    const lift = potRise(state);
    ctx.save();
    ctx.globalAlpha *= 0.42 + 0.58 * lift;
    const depth = Math.round((1 - lift) * PELMENI_SUBMERGED_PX);
    atlas.draw(ctx, frame, x, PELMENI_SURFACE_BOTTOM + depth);
    ctx.restore();
}

function drawMoonRipples(ctx, state, x) {
    if (state.phase !== 'frying' || state.zone === 'burnt' || state.zone === 'overdone') return;
    const wave = (state.t * MOON_RIPPLE_SPEED) % 1;
    const width = Math.round(MOON_RIPPLE_WIDTH * wave);
    ctx.save();
    ctx.globalAlpha *= (1 - wave) * 0.6;
    ctx.fillStyle = '#E5EBFF';
    ctx.fillRect(x - width, MOON_SURFACE_Y - 2, width, 1);
    ctx.fillRect(x + 2, MOON_SURFACE_Y + 2, width, 1);
    ctx.restore();
}

export function drawPot(ctx, atlas, state, position, time, reduce, output, ingredients, grip) {
    const { x, y } = POT.burner;
    if (state.flares && atlas.has('punch.spices')) atlas.draw(ctx, 'punch.spices', PUNCH_SPICES.x, PUNCH_SPICES.y);
    if (state.phase === 'frying') atlas.draw(ctx, 'flame', x, GRATE_BOTTOM_Y, reduce ? 0 : time);
    ctx.save();
    ctx.translate(Math.round(position.x - x), Math.round(position.y - y));
    const compote = output === 'compote.boiled';
    let colors = BROTH_COLORS;
    if (compote) colors = COMPOTE_COLORS;
    else if (output === 'beet_soup.boiled') colors = BEET_BROTH_COLORS;
    let vessel = 'station.pot';
    if (compote) vessel = 'station.compote';
    if (state.flares) vessel = 'station.cauldron';
    const product = output === 'beet_soup.boiled' && ingredients && !ingredients.includes('beet')
        ? 'soup' : output?.split('.')[0];
    const phase = state.moon ? moonPhase(state) : state.zone;
    const burnt = state.zone === 'burnt' || state.zone === 'monolith';
    const soup = product === 'chicken_broth' || product === 'soup';
    const drySoup = soup && burnt;
    const stage = drySoup || ['mash_potato', 'vareniki_potato'].includes(product) && burnt ? 'burnt' : phase;
    const frame = `pot.${product}.${stage}`;
    const cloudy = soup && !burnt ? cloudyPotFrame(atlas, product, phase, state) : null;
    const recessed = cloudy ?? potFrame(atlas, frame, phase, state);
    const contained = recessed !== frame;
    const punchFrame = `station.cauldron.${phase}`;
    const paintedPunch = state.flares && atlas.has(punchFrame);
    if (paintedPunch) vessel = punchFrame;
    const separateFood = ['olivier_veg', 'sushi_rice', 'spaghetti', 'mash_potato', 'vareniki_potato', 'vareniki'].includes(product);
    if (separateFood) vessel = depthFrame(atlas, vessel);
    const hasSoupArt = Boolean(DISH_OUTCOMES.pot[product] && atlas.has(frame));
    atlas.draw(ctx, contained ? recessed : vessel, x, y);
    if (!contained && !paintedPunch && (!hasSoupArt || !state.glows && !state.flares && !state.moon && product !== 'milk')) {
        ctx.fillStyle = state.floats ? PELMENI_WATER : colors[state.zone];
        ctx.fillRect(77, 151, 26, 10);
        ctx.fillRect(73, 153, 34, 6);
    }
    if (hasSoupArt && !contained && !paintedPunch) {
        const cherry = product === 'vareniki' && ingredients?.includes('sour_cherry');
        if (state.floats) drawPelmeni(ctx, atlas, state, cherry ? `${frame}.cherry` : frame, x);
        else atlas.draw(ctx, frame, x, separateFood ? POT_FOOD_BOTTOM : 159);
    }
    if (state.moon && !reduce) drawMoonRipples(ctx, state, x);
    if (!burnt) drawGarnishes(ctx, atlas, output, ingredients, x, 159);
    if (state.phase === 'frying' && !state.flares) {
        drawBoil(ctx, atlas, state, time, {
            burnt: burnt && !state.glows && !state.floats,
            reduce,
            grainSurface: contained && product === 'buckwheat' && (phase === 'golden' || phase === 'overdone'),
        });
    }
    if (contained || separateFood) {
        const moonFront = 'pot.moon_rice.front';
        const front = state.moon && atlas.has(moonFront) ? moonFront : 'depth.station.pot.front';
        atlas.draw(ctx, front, x, y);
    }
    if (!compote && product !== 'buckwheat' && potHasFoam(state)) drawFoam(ctx, reduce ? 0 : time);
    if (state.skim && !drySoup) drawSkimFoam(ctx, atlas, state, reduce ? 0 : time);
    drawSoupGlow(ctx, GLOW_SURFACE, potGlow(state), reduce ? undefined : time);
    // В уменьшенном движении отметка остаётся видимой в течение всего окна готовности.
    const flame = reduce && state.flares && state.zone === 'golden' ? 1 : potFlame(state);
    if (flame) {
        if (!paintedPunch && !reduce) ctx.globalAlpha *= 0.45 + flame * 0.55;
        atlas.draw(ctx, 'punch.flare', x, 156);
    }
    ctx.restore();
    if (canSkimPot(state) && grip?.mode !== 'drag') {
        const point = grip?.mode === 'skim' ? grip.point : SKIM.rest;
        atlas.draw(ctx, 'skim.spoon', point.x, point.y);
    }
}
