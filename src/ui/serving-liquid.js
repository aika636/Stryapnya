import { clipPot } from './pot-opening.js?v=0.13.1';
import { popularOutcome } from '../data/popular-frames.js?v=0.13.1';

const FAMILIES = {
    'soup.boiled': 'soup',
    'beet_soup.boiled': 'beet',
    'porridge.mixed': 'porridge',
    'moon_porridge.mixed': 'moon',
    'glowcap_soup.boiled': 'glowcap',
    'dragon_punch.poured': 'punch',
    'tom_yum.boiled': 'tom_yum',
};

// Средний цвет фактуры, снятой с поверхности каждого исхода.
const PALETTES = {
    soup: {
        pale: { edge: '#a97d49', body: '#dea460', light: '#e4b57e' },
        golden: { edge: '#a36724', body: '#d7882f', light: '#df9f57' },
        overdone: { edge: '#7d3b0c', body: '#a54e10', light: '#b6703d' },
        burnt: { edge: '#6d2f08', body: '#8f3e0b', light: '#a46339' },
    },
    beet: {
        pale: { edge: '#a25049', body: '#cd6b64', light: '#f5b5a3' },
        golden: { edge: '#781a16', body: '#9e221d', light: '#b04c48' },
        overdone: { edge: '#5a201a', body: '#932e25', light: '#c87561' },
        burnt: { edge: '#5b2519', body: '#783121', light: '#92584b' },
    },
    moon: {
        pale: { edge: '#887f8f', body: '#b3a7bc', light: '#c1b8c9' },
        golden: { edge: '#a1969a', body: '#d4c5cb', light: '#dcd0d5' },
        overdone: { edge: '#776b6a', body: '#9c8d8b', light: '#afa3a1' },
        burnt: { edge: '#3a2826', body: '#4c3432', light: '#6e5b59' },
    },
    porridge: {
        pale: { edge: '#b6b3a7', body: '#efebdc', light: '#f2efe3' },
        golden: { edge: '#b1aea2', body: '#e9e5d5', light: '#edeadd' },
        overdone: { edge: '#b2aea2', body: '#eae5d5', light: '#eeeadd' },
        burnt: { edge: '#94633b', body: '#c3824d', light: '#ce9a6f' },
    },
    glowcap: {
        pale: { edge: '#4a708a', body: '#5c869e', light: '#80a8c4' },
        golden: { edge: '#157470', body: '#328e84', light: '#46aca8' },
        overdone: { edge: '#4a6d73', body: '#587b7a', light: '#80a5ab' },
        burnt: { edge: '#404a61', body: '#454a5e', light: '#747f98' },
    },
    punch: {
        pale: { edge: '#7b2c18', body: '#a23a1f', light: '#b45f4a' },
        golden: { edge: '#933b0e', body: '#c14d12', light: '#cd6f3f' },
        overdone: { edge: '#341416', body: '#441a1d', light: '#684648' },
        burnt: { edge: '#4e1b10', body: '#662415', light: '#834e41' },
    },
    tom_yum: {
        pale: { edge: '#aa581b', body: '#dd7d34', light: '#ffc780' },
        golden: { edge: '#a34418', body: '#d3651e', light: '#ffb759' },
        overdone: { edge: '#7c3114', body: '#b7470f', light: '#ec9044' },
        burnt: { edge: '#5d3325', body: '#874d31', light: '#bf8050' },
    },
};

const CLOUDY_PALETTES = {
    soup: {
        pale: { edge: '#a97d4a', body: '#dea561', light: '#e4b67f' },
        golden: { edge: '#b38858', body: '#ebb374', light: '#efc18e' },
        overdone: { edge: '#803f10', body: '#a85315', light: '#b97441' },
        burnt: { edge: '#6d2f08', body: '#8f3e0b', light: '#a46339' },
    },
    beet: {
        pale: { edge: '#914c44', body: '#bd6b60', light: '#e2a99a' },
        golden: { edge: '#87301e', body: '#b13f27', light: '#c06350' },
        overdone: { edge: '#5c261f', body: '#8b3a31', light: '#ad685a' },
        burnt: { edge: '#5b2519', body: '#783121', light: '#92584b' },
    },
};

export function ladleFamily(portion) {
    if (portion.id === 'beet_soup.boiled' && portion.ingredients && !portion.ingredients.includes('beet')) return 'soup';
    return FAMILIES[portion.id];
}

export function ladleLiquid(portion, stage) {
    const family = ladleFamily(portion);
    if (family === 'tom_yum') {
        const outcome = popularOutcome(portion.id, portion.outcome, portion.tags, portion.critical);
        const texture = `pot.tom_yum.${outcome}`;
        return { texture, scoop: texture, colors: PALETTES.tom_yum[outcome], stage: outcome };
    }
    const cloudy = CLOUDY_PALETTES[family] && portion.tags?.some(tag => tag === 'cloudy' || tag === 'foam_cap');
    const suffix = cloudy ? '.cloudy' : '';
    const palette = cloudy ? CLOUDY_PALETTES : PALETTES;
    const outcome = `${family}.${stage}${suffix}`;
    const texture = family === 'glowcap' ? `serve.pot.${outcome}` : `serve.liquid.${outcome}`;
    return { texture, scoop: `serve.scoop.${outcome}`, colors: palette[family][stage] };
}

export function drawLiquidTexture(ctx, atlas, { x, y, radiusX, radiusY }, texture, colors) {
    ctx.save();
    clipPot(ctx, x, 0, { y, radiusX, radiusY });
    ctx.fillStyle = colors.body;
    ctx.fillRect(x - radiusX, y - radiusY, 2 * radiusX, 2 * radiusY);
    if (atlas.has(texture)) atlas.draw(ctx, texture, x, y);
    ctx.restore();
}
