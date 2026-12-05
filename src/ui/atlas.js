import { VERSION } from '../version.js?v=0.10.0';

// Атлас спрайтов; без атласа или кадра — запасная отрисовка прямоугольниками.
export const PAL = {
    ink: '#211C2B', dark: '#393044', mid: '#615164', light: '#968496', cream: '#FFF1D2', white: '#FFFFFF',
    sand: '#D2C1B1', tan: '#D9A066', brown: '#A9613D', choc: '#713C32', gold: '#EFC45A', yellow: '#FFF08A',
    orange: '#E88145', red: '#BA493B', wine: '#753445', pink: '#EF9AA5', teal: '#315865', sky: '#A9CED0',
    slate: '#706A83',
};

// [w, h, цвет]
const FB = {
    'bg.kitchen': [180, 240, PAL.mid], 'fryer.body': [80, 64, PAL.slate], oil: [56, 12, PAL.tan],
    bubble: [6, 6, PAL.cream], 'basket.up': [48, 40, PAL.light], 'basket.down': [48, 40, PAL.light],
    'fries.raw': [24, 16, PAL.cream], 'fries.pale': [24, 16, PAL.sand], 'fries.golden': [24, 16, PAL.gold],
    'fries.overdone': [24, 16, PAL.brown], 'fries.burnt': [24, 16, PAL.dark], 'fries.clump': [24, 16, PAL.yellow],
    'fries.monolith': [24, 20, PAL.ink], 'potato.raw': [16, 16, PAL.tan], plate: [48, 12, PAL.cream],
    'knife.up': [48, 20, PAL.sand], 'knife.down': [48, 20, PAL.cream], chop: [12, 8, PAL.tan],
    'big.meat': [96, 64, PAL.red], 'big.potato': [96, 64, PAL.tan],
    'big.carrot': [96, 64, PAL.orange], 'big.onion': [96, 64, PAL.cream], 'big.tomato': [96, 64, PAL.red],
    'turn.pan': [88, 38, PAL.slate], 'turn.pan.tilt': [88, 38, PAL.mid], 'meat.puck': [24, 16, PAL.ink],
    'mix.bowl': [96, 64, PAL.sky], 'mix.whisk': [34, 12, PAL.brown], 'mix.splash': [10, 6, PAL.gold],
    'serve.plate': [100, 62, PAL.cream], 'serve.bowl': [100, 62, PAL.sky], 'serve.ladle': [46, 30, PAL.slate],
    'serve.shadow': [42, 10, PAL.mid], 'serve.spill': [16, 9, PAL.gold],
    'soup.cooked': [24, 16, PAL.gold], 'soup.burnt': [24, 16, PAL.dark],
    'skim.island': [13, 5, PAL.light], 'skim.spill': [42, 17, PAL.light], 'skim.spoon': [27, 16, PAL.slate],
    spark: [8, 8, PAL.yellow], smoke: [16, 16, PAL.dark], steam: [16, 16, PAL.sand], splash: [12, 8, PAL.sky],
};
const PAN_FOOD_COLORS = { pale: PAL.tan, golden: PAL.gold, overdone: PAL.brown, burnt: PAL.dark, puck: PAL.ink };
const FB_ANIMS = {
    oil: { frames: [0, 1, 2, 3].map(i => 'oil.' + i), fps: 4 },
    bubble: { frames: [0, 1, 2].map(i => 'bubble.' + i), fps: 6 },
    spark: { frames: [0, 1, 2].map(i => 'spark.' + i), fps: 10 },
    smoke: { frames: [0, 1, 2, 3].map(i => 'smoke.' + i), fps: 6 },
    steam: { frames: [0, 1, 2, 3].map(i => 'steam.' + i), fps: 6 },
    splash: { frames: [0, 1, 2].map(i => 'splash.' + i), fps: 10 },
};
export const ALBUM_THUMB_SOURCES = [
    'sweets-thumbs', 'dumplings-thumbs', 'bowls-depth-thumbs', 'fries-thumbs', 'staples-thumbs', 'album-thumbs',
];
const SOURCE_PRIORITY = [
    'cookie-table', 'lemonade-table', 'punch-table',
    'moon-table', 'trifle-table',
    'pantry', 'pelmeni-syrniki', 'glowcap-cuts', 'pour', 'staples', 'pan-eggs', 'egg-and-cuts',
    'bowls-depth', 'fries', 'moon-porridge', 'cookie-trifle',
    'cloudy-soups', 'skim', 'broth', 'garnishes', 'cookies', 'drinks',
    'dumplings', 'breakfast', 'dessert', 'dishes', 'food', 'kitchen2', 'stations', 'kitchen', 'atlas', 'baking',
    ...ALBUM_THUMB_SOURCES,
];
const KITCHEN_SOURCES = ['stations', 'kitchen2', 'kitchen', 'atlas', 'food'];
const DISH_SOURCES = {
    buckwheat_mushrooms: ['dishes', 'staples'], pasta_cheese: ['dishes', 'staples'],
    fried_egg: ['dishes', 'pan-eggs'], dragon_egg: ['dishes', 'pan-eggs'],
    pirozhki_cabbage: ['baking'], pirozhki_apple: ['baking'], home_bread: ['baking'],
    charlotte: ['baking', 'dessert'], glowcap_soup: ['dessert', 'glowcap-cuts'],
    semolina_porridge: ['breakfast', 'garnishes'], blini: ['breakfast', 'garnishes'],
    pelmeni: ['dumplings', 'pelmeni-syrniki'], syrniki: ['dumplings', 'pelmeni-syrniki'],
    cookies: ['baking', 'cookies', 'cookie-table', 'garnishes'],
    lemonade: ['drinks', 'lemonade-table'], dragon_punch: ['drinks', 'punch-table'],
    moon_porridge: ['moon-table', 'moon-porridge', 'breakfast'],
    cookie_trifle: ['trifle-table', 'cookie-trifle'],
    veg_soup: ['cloudy-soups'], beet_soup: ['cloudy-soups'],
    chicken_broth: ['broth'],
};
const SOURCE_TIMEOUT_MS = 10000;
const ART_REVISION = 7;
const EGG_AND_CUT_PRODUCTS = ['egg', 'tomato', 'cheese'];
const PANTRY_PRODUCTS = ['sour_cream', 'jam', 'dill', 'egg'];

function needsBowlDepth(step) {
    const { vessel, product } = step.params;
    if (step.verb === 'mix') return product !== 'lemonade';
    if (step.verb === 'turn') return product === 'egg';
    if (step.verb === 'dose') return ['milk', 'semolina', 'batter'].includes(step.params.source);
    return step.verb === 'heat' && vessel === 'pot' && !['glowcap_soup.boiled', 'compote.boiled', 'dragon_punch.heated'].includes(step.output);
}

export function sourcesForRecipe(recipe) {
    const sources = [...KITCHEN_SOURCES, ...(DISH_SOURCES[recipe.id] ?? [])];
    if (recipe.ingredients.some(product => PANTRY_PRODUCTS.includes(product))) sources.push('pantry');
    if (recipe.ingredients.some(product => EGG_AND_CUT_PRODUCTS.includes(product))) sources.push('egg-and-cuts');
    if (recipe.steps.some(step => step.verb === 'dose' || step.verb === 'mix' && step.params.product === 'lemonade')) {
        sources.push('pour');
    }
    if (recipe.steps.some(needsBowlDepth)) sources.push('bowls-depth');
    if (recipe.steps.some(step => step.verb === 'heat' && (step.params.vessel ?? 'fryer') === 'fryer')) sources.push('fries');
    if (recipe.steps.some(step => step.verb === 'heat' && step.params.events?.some(event => event.type === 'skim'))) sources.push('skim');
    return sources;
}

export function depthFrame(atlas, frame) {
    const recessed = `depth.${frame}`;
    return atlas.hasSources?.(['bowls-depth']) && atlas.has(recessed) ? recessed : frame;
}

function loadImage(url, signal) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        function settle(callback, value) {
            signal.removeEventListener('abort', abort);
            img.onload = img.onerror = null;
            callback(value);
        }
        function abort() {
            settle(reject, signal.reason);
            img.removeAttribute('src');
        }
        img.onload = () => settle(resolve, img);
        img.onerror = () => settle(reject, new Error('PNG атласа недоступен'));
        signal.addEventListener('abort', abort, { once: true });
        img.src = url.href;
    });
}
function frameDrawing({ img, scale }, frame) {
    const rect = frame.rect || frame;
    const [left, top, width, height] = Array.isArray(rect) ? rect : [rect.x, rect.y, rect.w, rect.h];
    const pivot = frame.pivot;
    const pivotX = pivot ? pivot[0] ?? pivot.x : width >> 1;
    const pivotY = pivot ? pivot[1] ?? pivot.y : height;
    return { img, scale, left, top, width, height, pivotX, pivotY };
}

function fallback(ctx, key, x, y) {
    if (key.startsWith('bg.')) {
        ctx.fillStyle = key === 'bg.fridge' ? PAL.sky : PAL.mid; ctx.fillRect(x, y, 180, 240);
        ctx.fillStyle = PAL.brown; ctx.fillRect(x, y + 165, 180, 75);
        if (key === 'bg.fridge') for (const sy of [40, 85, 130]) {
            ctx.fillStyle = PAL.cream; ctx.fillRect(x + 12, y + sy, 156, 4);
        }
        return;
    }
    let d = FB[key] || FB[key.slice(0, key.lastIndexOf('.'))] || FB[key.split('.')[0]];
    if (!d) {
        if (key.startsWith('station.')) d = [key.endsWith('board') ? 80 : 56, key.endsWith('pot') ? 44 : 24, PAL.slate];
        else if (key.startsWith('glow')) d = [22, 22, PAL.yellow];
        else if (key.startsWith('flame')) d = [40, 10, PAL.orange];
        else if (key.startsWith('shelf.')) d = [20, 4, PAL.cream];
        else if (key.startsWith('turn.')) {
            const [, product, outcome] = key.split('.');
            const color = PAN_FOOD_COLORS[outcome] ?? (product === 'meat' ? PAL.red : PAL.yellow);
            d = outcome === 'bite' ? [12, 8, color] : [58, 24, color];
        }
        else d = [key.endsWith('.raw') ? 16 : 24, 16, /burnt|monolith/.test(key) ? PAL.ink
            : /fried|cooked|boiled|golden/.test(key) ? PAL.gold : /meat/.test(key) ? PAL.red
            : /tomato/.test(key) ? PAL.orange : /veg/.test(key) ? PAL.teal : PAL.cream];
    }
    const [w, h, c] = d, x0 = Math.round(x - w / 2), y0 = Math.round(y - h);
    ctx.save();
    if (/^(smoke|steam|splash)/.test(key)) ctx.globalAlpha = 0.7;
    if (!key.startsWith('glow')) { ctx.fillStyle = PAL.ink; ctx.fillRect(x0, y0, w, h); }
    ctx.fillStyle = c;
    if (key.startsWith('glow')) { ctx.strokeStyle = c; ctx.strokeRect(x0 + 1, y0 + 1, w - 2, h - 2); }
    else ctx.fillRect(x0 + 1, y0 + 1, w - 2, h - 2);
    if (key.startsWith('basket')) { ctx.fillStyle = PAL.mid; ctx.fillRect(x0 + 3, y0 + 3, w - 6, h - 6); }
    ctx.restore();
}

/** Успешные загрузки общие для всех окон, а недоступные источники можно запросить повторно. */
export function createAtlas(baseUrl = new URL('../../assets/', import.meta.url), foodUrl = baseUrl) {
    const sources = new Map(), loading = new Map();
    const frames = new Map(), animations = new Map();
    async function loadOne(name) {
        if (sources.has(name)) return true;
        if (loading.has(name)) return loading.get(name);
        const sourceUrl = name === 'food' ? foodUrl : baseUrl;
        const task = (async () => {
            try {
                const metadataUrl = new URL(`${name}.json?v=${VERSION}`, sourceUrl);
                const imageUrl = new URL(`${name}.png?v=${VERSION}`, sourceUrl);
                metadataUrl.searchParams.set('art', ART_REVISION);
                imageUrl.searchParams.set('art', ART_REVISION);
                const controller = new AbortController();
                const timeout = setTimeout(() => controller.abort(), SOURCE_TIMEOUT_MS);
                const { signal } = controller;
                let data, img;
                try {
                    [data, img] = await Promise.all([
                        fetch(metadataUrl, { signal }).then(response => {
                            if (!response.ok) throw new Error('Описание атласа недоступно');
                            return response.json();
                        }),
                        loadImage(imageUrl, signal),
                    ]);
                } finally {
                    controller.abort();
                    clearTimeout(timeout);
                }
                if (!data?.frames || typeof data.frames !== 'object') return false;
                const scale = Number.isInteger(data.scale) && data.scale > 0 ? data.scale : 1;
                sources.set(name, { ...data, img, scale });
                frames.clear();
                animations.clear();
                return true;
            } catch { return false; }
        })();
        loading.set(name, task);
        try { return await task; } finally { loading.delete(name); }
    }
    const find = (field, key) => {
        const cache = field === 'frames' ? frames : animations;
        const cached = cache.get(key);
        if (cached !== undefined) return cached;
        for (const name of SOURCE_PRIORITY) {
            const source = sources.get(name);
            const entry = source?.[field]?.[key];
            if (!entry) continue;
            const found = field === 'frames' ? frameDrawing(source, entry) : entry;
            cache.set(key, found);
            return found;
        }
        cache.set(key, null);
        return null;
    };
    const atlas = {
        get ready() { return sources.size > 0; },
        get revision() { return sources.size; },
        hasSources: names => names.every(name => sources.has(name)),
        async load(names = SOURCE_PRIORITY) {
            const results = await Promise.all(names.map(loadOne));
            return names.filter((_, index) => !results[index]);
        },
        has: name => !!find('frames', name),
        /** Целый кадр в заданных границах сцены, без вырезки из исходника. */
        drawFrameBox(ctx, name, { x, y, w, h }) {
            const found = find('frames', name);
            if (!found) return;
            const { img, scale, left, top, width, height } = found;
            const drawX = Math.round(x * scale) / scale;
            const drawY = Math.round(y * scale) / scale;
            const right = Math.round((x + w) * scale) / scale;
            const bottom = Math.round((y + h) * scale) / scale;
            ctx.drawImage(img, left, top, width, height, drawX, drawY, right - drawX, bottom - drawY);
        },
        /** Регион кадра в логических координатах. */
        drawRegion(ctx, name, region, x, y) {
            const { x: sx, y: sy, w, h } = region;
            const found = find('frames', name);
            if (!found) {
                ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
                const [fw, fh] = FB[name] ?? [96, 64];
                fallback(ctx, name, x - sx + fw / 2, y - sy + fh);
                ctx.restore(); return;
            }
            const { img, scale, left, top } = found;
            ctx.drawImage(img, left + sx * scale, top + sy * scale, w * scale, h * scale,
                Math.round(x * scale) / scale, Math.round(y * scale) / scale, w, h);
        },
        draw(ctx, name, x, y, t = 0) {
            const an = find('animations', name) ?? FB_ANIMS[name];
            const key = an?.frames?.length ? an.frames[Math.floor(Math.max(0, t) * (an.fps || 8)) % an.frames.length] : name;
            const found = find('frames', key);
            if (!found) return fallback(ctx, String(key), x, y);
            const { img, scale, left, top, width, height, pivotX, pivotY } = found;
            ctx.drawImage(img, left, top, width, height, Math.round(x * scale - pivotX) / scale,
                Math.round(y * scale - pivotY) / scale, width / scale, height / scale);
        },
    };
    return atlas;
}
