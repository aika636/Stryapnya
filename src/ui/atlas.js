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
    spark: [8, 8, PAL.yellow], smoke: [16, 16, PAL.dark], steam: [16, 16, PAL.sand], splash: [12, 8, PAL.sky],
};
const FB_ANIMS = {
    oil: { frames: [0, 1, 2, 3].map(i => 'oil.' + i), fps: 4 },
    bubble: { frames: [0, 1, 2].map(i => 'bubble.' + i), fps: 6 },
    spark: { frames: [0, 1, 2].map(i => 'spark.' + i), fps: 10 },
    smoke: { frames: [0, 1, 2, 3].map(i => 'smoke.' + i), fps: 6 },
    steam: { frames: [0, 1, 2, 3].map(i => 'steam.' + i), fps: 6 },
    splash: { frames: [0, 1, 2].map(i => 'splash.' + i), fps: 10 },
};

const rectOf = r => Array.isArray(r) ? r : [r.x, r.y, r.w, r.h];
const pivotOf = (f, w, h) => {
    const p = f.pivot;
    if (!p) return [w >> 1, h];
    return Array.isArray(p) ? p : [p.x, p.y];
};

function fallback(ctx, key, x, y, t) {
    const d = FB[key] || FB[key.split('.')[0]];
    if (!d) return;
    const [w, h, c] = d, x0 = Math.round(x - w / 2), y0 = Math.round(y - h);
    if (key === 'bg.kitchen') {
        ctx.fillStyle = PAL.dark; ctx.fillRect(x0, y0, w, h);
        ctx.fillStyle = PAL.mid; ctx.fillRect(x0, y0, w, 150);
        ctx.fillStyle = PAL.brown; ctx.fillRect(x0, y0 + 200, w, 40);
        return;
    }
    const soft = /^(smoke|steam|splash)/.test(key);
    if (soft) ctx.globalAlpha = 0.7;
    ctx.fillStyle = PAL.ink; ctx.fillRect(x0, y0, w, h);
    ctx.fillStyle = c; ctx.fillRect(x0 + 1, y0 + 1, w - 2, h - 2);
    ctx.globalAlpha = 1;
    if (key.startsWith('basket')) { ctx.fillStyle = PAL.mid; ctx.fillRect(x0 + 3, y0 + 3, w - 6, h - 6); }
}

export function createAtlas(baseUrl = new URL('../../assets/', import.meta.url)) {
    let frames = null, anims = FB_ANIMS, img = null, loading = null;
    const api = {
        get ready() { return !!(frames && img); },
        load() {
            return loading || (loading = (async () => {
                try {
                    const res = await fetch(new URL('atlas.json', baseUrl));
                    if (!res.ok) return;
                    const j = await res.json();
                    const im = new Image();
                    await new Promise((ok, no) => { im.onload = ok; im.onerror = no; im.src = new URL('atlas.png', baseUrl).href; });
                    frames = j.frames || {};
                    anims = { ...FB_ANIMS, ...(j.animations || {}) };
                    img = im;
                } catch (e) { console.debug('[Stryapnya] atlas unavailable, fallback', e); }
            })());
        },
        /** name — кадр или анимация; t — секунды (для анимаций). Опорная точка — середина низа. */
        draw(ctx, name, x, y, t = 0) {
            let key = name;
            const an = anims[name];
            if (an && an.frames?.length) key = an.frames[Math.floor(Math.max(0, t) * (an.fps || 8)) % an.frames.length];
            const f = frames?.[key];
            if (f && img) {
                const [rx, ry, rw, rh] = rectOf(f.rect || f), [px, py] = pivotOf(f, rw, rh);
                ctx.drawImage(img, rx, ry, rw, rh, Math.round(x - px), Math.round(y - py), rw, rh);
            } else fallback(ctx, String(key), x, y, t);
        },
    };
    return api;
}
