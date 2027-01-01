import { servingFrame } from './serving-palette.js?v=0.13.2';
import { VERSION } from '../version.js?v=0.13.2';
import { usesLooseCutArt } from '../data/cut-art.js?v=0.13.2';
import { ALBUM_THUMB_SOURCES, BOWL_FILL_PRODUCTS, DISH_SOURCES, MENU_SOURCES,
    SOURCE_PRIORITY, STORAGE_PRODUCTS } from './atlas-sources.js?v=0.13.2';
import { LAYERED_RECIPES, SERVING_ART, SERVING_FINISH_RECIPES, SERVING_FINISH_SOURCE, SERVING_PORTION_SOURCE, SERVING_TRANSFER_SOURCE, TRANSFER_RECIPES } from '../data/serving-art.js?v=0.13.2';

export { ALBUM_THUMB_SOURCES, MENU_SOURCES, SOURCE_PRIORITY } from './atlas-sources.js?v=0.13.2';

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
    chop: [12, 8, PAL.tan],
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
// Обрывается только простой: на медленной сети большой атлас может качаться минутами.
export const LOAD_LIMITS = { parallel: 4, idleMs: 20000, retryMs: [1000, 3000] };
const ART_REVISION = 107;
const THUMB_ART_REVISION = 107;
const REPAIRED_DISHES = new Set([
    'caesar', 'cocoa', 'lemonade', 'olivier', 'mashed_potatoes', 'meatballs_mash',
    'sprat_toasts', 'herring_coat', 'carbonara', 'buckwheat_mushrooms', 'pelmeni', 'vareniki',
    'pilaf', 'tom_yum', 'medovik', 'veg_soup', 'beet_soup', 'semolina_porridge', 'apple_compote', 'glowcap_soup'
]);

export function sourcesForRecipe(recipe) {
    const sources = DISH_SOURCES[recipe.id] ?? MENU_SOURCES;
    const serving = SERVING_ART[recipe.id];
    const storage = recipe.ingredients?.some(id => STORAGE_PRODUCTS.has(id));
    const pantry = recipe.ingredients?.some(id => ['jam', 'sour_cream', 'bread'].includes(id));
    const bowlFills = recipe.steps?.some(step => step.verb === 'mix' && BOWL_FILL_PRODUCTS.has(step.params?.product)
        || step.verb === 'dose' && step.params?.source === 'sushi_rice');
    const sugarDose = recipe.steps?.some(step => step.verb === 'dose' && step.params?.source === 'sugar');
    const looseCut = recipe.steps?.some(step => step.verb === 'cut' &&
        (step.params.products ?? [step.params]).some(usesLooseCutArt));
    const oven = recipe.steps?.some(step => step.params.vessel === 'oven' && step.id !== 'avocado_toast_bread');
    const pourVessels = ['popcorn', 'spicy_cream_noodles', 'dragon_punch', 'tom_yum'].includes(recipe.id);
    return [...sources, 'heat-effects', ...(pourVessels ? ['pour-vessels'] : []), ...(oven ? ['oven-browning'] : []), ...(REPAIRED_DISHES.has(recipe.id) ? ['serving-repairs'] : []),
        ...(serving ? [serving] : []),
        ...(SERVING_FINISH_RECIPES.has(recipe.id) ? [SERVING_FINISH_SOURCE] : []),
        ...(LAYERED_RECIPES.has(recipe.id) ? [SERVING_PORTION_SOURCE] : []), ...(storage ? ['protein-storage'] : []),
        ...(TRANSFER_RECIPES.has(recipe.id) ? [SERVING_TRANSFER_SOURCE] : []),
        ...(pantry && !sources.includes('pantry') ? ['pantry'] : []), ...(bowlFills ? ['bowl-fills'] : []),
        ...(sugarDose && !sources.includes('doughnuts') ? ['doughnuts'] : []),
        ...(looseCut ? ['cut-dice'] : [])];
}

export function depthFrame(atlas, frame) {
    const recessed = `depth.${frame}`;
    return atlas.hasSources?.(['bowls-depth']) && atlas.has(recessed) ? recessed : frame;
}

function decodeImage(blob, signal) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        const url = URL.createObjectURL(blob);
        function settle(callback, value) {
            signal.removeEventListener('abort', abort);
            img.onload = img.onerror = null;
            URL.revokeObjectURL(url);
            callback(value);
        }
        function abort() {
            settle(reject, signal.reason);
            img.removeAttribute('src');
        }
        img.onload = () => settle(resolve, img);
        img.onerror = () => settle(reject, new Error('Картинка атласа повреждена'));
        signal.addEventListener('abort', abort, { once: true });
        img.src = url;
    });
}

async function download(url, signal, progress) {
    const response = await fetch(url, { signal });
    progress();
    if (!response.ok) {
        const error = new Error('Файл атласа недоступен');
        error.permanent = !(response.status >= 500 || response.status === 429);
        throw error;
    }
    return response;
}

async function readBlob(response, progress) {
    if (!response.body?.getReader) return response.blob();
    const reader = response.body.getReader();
    const chunks = [];
    for (;;) {
        const { done, value } = await reader.read();
        if (done) return new Blob(chunks, { type: response.headers?.get('content-type') ?? '' });
        chunks.push(value);
        progress();
    }
}

async function fetchSource({ metadata, image }, signal) {
    const attempt = new AbortController();
    const abort = () => attempt.abort();
    signal.addEventListener('abort', abort, { once: true });
    let timer;
    const progress = () => {
        clearTimeout(timer);
        timer = setTimeout(abort, LOAD_LIMITS.idleMs);
    };
    try {
        progress();
        // Файлы идут по очереди, чтобы четыре атласа не заняли все соединения браузера.
        const described = await download(metadata, attempt.signal, progress);
        const data = described.body?.getReader
            ? JSON.parse(await (await readBlob(described, progress)).text()) : await described.json();
        progress();
        const blob = await readBlob(await download(image, attempt.signal, progress), progress);
        clearTimeout(timer);
        return { data, img: await decodeImage(blob, attempt.signal) };
    } finally {
        clearTimeout(timer);
        signal.removeEventListener('abort', abort);
        abort();
    }
}

function pause(ms, signal) {
    return new Promise(resolve => {
        const done = () => {
            clearTimeout(timer);
            signal.removeEventListener('abort', done);
            resolve();
        };
        const timer = setTimeout(done, ms);
        signal.addEventListener('abort', done, { once: true });
    });
}

const SOLO_SOURCE = 'product-icons';

/** Общая очередь окна: новые запросы экрана идут раньше старых, лишние прерываются вместе с последним ожидающим. */
function createLoader() {
    const jobs = new Map();
    let active = 0, batches = 0;

    async function run(job) {
        const { signal } = job.controller;
        let result = null;
        for (let attempt = 0; !signal.aborted; attempt++) {
            try {
                result = await fetchSource(job.urls, signal);
                break;
            } catch (error) {
                if (signal.aborted || error?.permanent || attempt >= LOAD_LIMITS.retryMs.length) break;
                await pause(LOAD_LIMITS.retryMs[attempt], signal);
            }
        }
        active--;
        if (jobs.get(job.name) === job) jobs.delete(job.name);
        for (const settle of [...job.waiters]) settle(result);
        pump();
    }

    // Маленький лист значков качается один, иначе делит медленную сеть с тяжёлыми атласами.
    function pump() {
        while (active < LOAD_LIMITS.parallel && !jobs.get(SOLO_SOURCE)?.running) {
            let next;
            for (const job of jobs.values()) {
                if (!job.running && (!next || job.batch > next.batch || job.batch === next.batch && job.order < next.order)) next = job;
            }
            if (!next) return;
            next.running = true;
            active++;
            void run(next);
        }
    }

    return {
        /** Очередь сортируется по всей пачке, поэтому запуск идёт после её постановки. */
        start: pump,
        batch: () => ++batches,
        bump(name, batch, order) {
            const job = jobs.get(name);
            if (job) Object.assign(job, { batch, order });
        },
        request(name, urls, batch, order, signal) {
            let job = jobs.get(name);
            if (!job) jobs.set(name, job = { name, urls, controller: new AbortController(), waiters: new Set() });
            job.batch = batch;
            job.order = order;
            return new Promise(resolve => {
                const settle = result => {
                    job.waiters.delete(settle);
                    signal?.removeEventListener('abort', cancel);
                    resolve(result);
                };
                function cancel() {
                    settle(null);
                    if (job.waiters.size) return;
                    if (jobs.get(name) === job) jobs.delete(name);
                    job.controller.abort();
                }
                job.waiters.add(settle);
                signal?.addEventListener('abort', cancel, { once: true });
            });
        },
    };
}

function frameDrawing({ img, scale }, frame) {
    const rect = frame.rect || frame;
    const [left, top, width, height] = Array.isArray(rect) ? rect : [rect.x, rect.y, rect.w, rect.h];
    if (left + width > img.naturalWidth || top + height > img.naturalHeight) return null;
    const pivot = frame.pivot;
    const pivotX = pivot ? pivot[0] ?? pivot.x : width >> 1;
    const pivotY = pivot ? pivot[1] ?? pivot.y : height;
    return { img, scale, left, top, width, height, pivotX, pivotY };
}

const CONTACT_ALPHA = 192;
const CONTACT_ROW_PIXELS = 3;

function findFrameContact({ img, left, top, width, height }) {
    try {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, left, top, width, height, 0, 0, width, height);
        const { data } = ctx.getImageData(0, 0, width, height);
        for (let y = height - 1; y >= 0; y--) {
            let count = 0;
            let center = 0;
            for (let x = 0; x < width; x++) {
                if (data[(y * width + x) * 4 + 3] < CONTACT_ALPHA) continue;
                center += x;
                count++;
            }
            if (count >= CONTACT_ROW_PIXELS) return { x: center / count / width - 0.5, y: (y + 1) / height - 1 };
        }
    } catch {
        // Если браузер закрыл чтение пикселей, используем нижний край кадра.
    }
    return null;
}

function findFrameOutline({ img, left, top, width, height }) {
    try {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, left, top, width, height, 0, 0, width, height);
        const { data } = ctx.getImageData(0, 0, width, height);
        const rows = [];
        for (let y = 0; y < height; y++) {
            let first = 0;
            while (first < width && !data[(y * width + first) * 4 + 3]) first++;
            if (first === width) continue;
            let last = width - 1;
            while (!data[(y * width + last) * 4 + 3]) last--;
            const solid = [];
            let start = -1;
            for (let x = first; x <= last + 1; x++) {
                const opaque = x <= last && data[(y * width + x) * 4 + 3] >= CONTACT_ALPHA;
                if (opaque && start < 0) start = x;
                if (!opaque && start >= 0) {
                    if (x - start >= CONTACT_ROW_PIXELS) solid.push([start, x]);
                    start = -1;
                }
            }
            rows.push({ y, left: first, right: last + 1, solid });
        }
        return rows;
    } catch {
        return null;
    }
}

const SOLID_ALPHA = 128;

function findFrameBounds({ img, left, top, width, height }) {
    try {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, left, top, width, height, 0, 0, width, height);
        const { data } = ctx.getImageData(0, 0, width, height);
        let x0 = width, y0 = height, x1 = 0, y1 = 0;
        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                if (data[(y * width + x) * 4 + 3] < SOLID_ALPHA) continue;
                x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1);
                y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1);
            }
        }
        if (x1) return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
    } catch {
        // Без доступа к пикселям габаритом служит весь кадр.
    }
    return { x: 0, y: 0, w: width, h: height };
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
    if (key === 'knife.topdown') {
        ctx.fillStyle = PAL.slate;
        ctx.fillRect(x - 34, y, 47, 3);
        ctx.fillStyle = PAL.choc;
        ctx.fillRect(x + 13, y - 2, 30, 7);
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
export function createAtlas(baseUrl = new URL('../../assets/', import.meta.url), foodUrl = baseUrl, scope) {
    const sources = new Map(), loading = new Map();
    const loader = scope?.loader ?? createLoader();
    const frames = new Map(), animations = new Map();
    const contacts = new WeakMap(), outlines = new WeakMap(), bounds = new WeakMap();
    scope?.signal.addEventListener('abort', () => {
        sources.clear();
        loading.clear();
        frames.clear();
        animations.clear();
    }, { once: true });

    function store(name, source) {
        sources.set(name, source);
        frames.clear();
        animations.clear();
    }

    function sourceUrls(name) {
        const sourceUrl = name === 'food' ? foodUrl : baseUrl;
        const revision = ALBUM_THUMB_SOURCES.includes(name) ? THUMB_ART_REVISION : ART_REVISION;
        const metadata = new URL(`${name}.json?v=${VERSION}`, sourceUrl);
        const image = new URL(`${name}.webp?v=${VERSION}`, sourceUrl);
        for (const url of [metadata, image]) url.searchParams.set('art', revision);
        return { metadata, image };
    }

    async function loadOne(name, batch, order) {
        if (scope?.signal.aborted) return false;
        if (sources.has(name)) return true;
        if (loading.has(name)) {
            loader.bump(name, batch, order);
            return loading.get(name);
        }
        const shared = scope?.shared.get(name);
        if (shared) {
            store(name, shared);
            return true;
        }
        const task = loader.request(name, sourceUrls(name), batch, order, scope?.signal).then(result => {
            const data = result?.data;
            if (scope?.signal.aborted || !data?.frames || typeof data.frames !== 'object') return false;
            const scale = Number.isInteger(data.scale) && data.scale > 0 ? data.scale : 1;
            store(name, { ...data, img: result.img, scale });
            return true;
        });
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
            const drawing = field === 'frames' ? frameDrawing(source, entry) : entry;
            if (!drawing) continue;
            const found = field === 'frames' ? servingFrame(name, key, drawing) : drawing;
            cache.set(key, found);
            return found;
        }
        cache.set(key, null);
        return null;
    };
    const atlas = {
        createScope(signal) {
            return createAtlas(baseUrl, foodUrl, { signal, shared: sources, loader });
        },
        get ready() { return sources.size > 0; },
        get revision() { return sources.size; },
        hasSources: names => names.every(name => sources.has(name)),
        async load(names = SOURCE_PRIORITY) {
            const batch = loader.batch();
            const tasks = names.map((name, order) => loadOne(name, batch, order));
            loader.start();
            const results = await Promise.all(tasks);
            return names.filter((_, index) => !results[index]);
        },
        has: name => !!find('frames', name),
        findServingFrame(recipeId, name) {
            const key = `serving.${recipeId}.${name}`;
            return find('frames', key) ? key : name;
        },
        frameSize(name) {
            const frame = find('frames', name);
            if (!frame) return null;
            return { width: frame.width / frame.scale, height: frame.height / frame.scale };
        },
        frameContact(name) {
            const frame = find('frames', name);
            if (!frame) return null;
            if (!contacts.has(frame)) contacts.set(frame, findFrameContact(frame));
            return contacts.get(frame);
        },
        /** Непрозрачная часть кадра и весь кадр относительно точки отрисовки. */
        frameBounds(name) {
            const frame = find('frames', name);
            if (!frame) return null;
            if (!bounds.has(frame)) bounds.set(frame, findFrameBounds(frame));
            const { x, y, w, h } = bounds.get(frame);
            const { width, height, pivotX, pivotY, scale } = frame;
            return {
                x: (x - pivotX) / scale, y: (y - pivotY) / scale, w: w / scale, h: h / scale,
                frame: { x: -pivotX / scale, y: -pivotY / scale, w: width / scale, h: height / scale },
            };
        },
        frameOutline(name) {
            const frame = find('frames', name);
            if (!frame) return null;
            if (!outlines.has(frame)) outlines.set(frame, findFrameOutline(frame));
            const { width, height, pivotX, pivotY, scale } = frame;
            return { width, height, pivotX, pivotY, scale, rows: outlines.get(frame) };
        },
        frameFootprint(name, x, y, box) {
            const frame = find('frames', name);
            if (!frame) return null;
            const contact = atlas.frameContact(name);
            const { width, height, pivotX, pivotY, scale } = frame;
            const w = box?.w ?? width / scale;
            const h = box?.h ?? height / scale;
            const left = box?.x ?? x - pivotX / scale;
            const bottom = box ? box.y + h : y + (height - pivotY) / scale;
            return { x: left + w * (0.5 + (contact?.x ?? 0)), y: bottom + h * (contact?.y ?? 0), width: w };
        },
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
