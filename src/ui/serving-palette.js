// Коды обводки в полноразмерных кадрах и в сокращённой палитре альбома.
const porcelain = [
    [0x211c2b, 0xc3a382], [0x231e2d, 0xc3a382], [0x211b2b, 0xc3a382],
    [0x393044, 0x967f6c], [0x373145, 0x967f6c], [0x373146, 0x967f6c],
    [0x514959, 0xa6907c], [0x504959, 0xa6907c], [0x504958, 0xa6907c],
    [0x504b5a, 0xb9a087], [0x373246, 0xa48970], [0x646473, 0xbba48d],
    [0x969ba5, 0xcfbfa9], [0x969ca4, 0xcfbfa9], [0xb1b2b4, 0xe7d8c1],
    [0x666575, 0xbba48d], [0x778391, 0xc3ac98], [0x788291, 0xc3ac98],
];
const crust = [
    [0x32232d, 0xd8872b], [0x31232d, 0xd8872b], [0x69505a, 0xe9aa56],
    [0x643232, 0xb96724], [0x37231e, 0x874624], [0x411e2d, 0xb24327],
    [0x320f14, 0xaf541c], [0x3c0f14, 0xb55820], [0x340d14, 0xb55820],
    [0x2d0005, 0x7d3414], [0x280005, 0x7d3414], [0x501e19, 0xb86726],
    [0x37252a, 0xc77a32], [0x55050f, 0xa94714], [0x4e0a11, 0xa94714],
    [0x5a2337, 0xb97449], [0x643246, 0xc48760],
];
const vegetables = [
    [0x1e1e0a, 0x627526], [0x1d1d09, 0x627526], [0x1e410f, 0x527321],
    [0x371e0a, 0x9d391c], [0x351b0a, 0x9d391c],
];
const glass = [
    [0x3c1e1e, 0x9c5030], [0x2d1419, 0x824529], [0x372337, 0x93664e],
    [0x3c374b, 0x776b77], [0x500f0a, 0x843511], [0x3c050a, 0x7d361b],
];
const broth = new Map([
    [0x6c696f, 0xb09a83], [0x8a8a8e, 0xc3b09a], [0x707786, 0xc4ac91],
    [0x616d82, 0xbba38e], [0x959495, 0xceb79e], [0x5a6982, 0xb69b81], [0x788391, 0xcbb499],
    [0x444d63, 0xb69b81], [0x555359, 0x9a816c], [0x1d2234, 0x99816e],
    [0x1b1625, 0x987861], [0x4b3a2a, 0x987858], [0x68594b, 0xa1846c],
    [0x2c2730, 0xb79777], [0x4e576c, 0xcbb39a], [0x313749, 0xaa8668],
    [0x394358, 0xb79a80], [0x2f2d41, 0x9a806d], [0x373137, 0xa48973],
    [0x4b4955, 0xa88f78], [0x3c4963, 0xb99875], [0x576378, 0xc8ae90],
]);
const servingColors = new Map([...porcelain, ...crust, ...vegetables, ...glass]);
const PLATED = new Set([
    'omelette', 'toast', 'sandwich', 'salad', 'fried_egg', 'soup', 'beet', 'porridge', 'blini',
    'charlotte', 'compote', 'pelmeni', 'syrniki', 'cookie_trifle', 'chicken_broth',
    'lemonade', 'dragon_punch', 'cookie_round', 'cookie_heart', 'cookie_star',
]);
const THUMBNAILS = new Set([
    'album-thumbs', 'bowls-depth-thumbs', 'sweets-thumbs', 'dumplings-thumbs',
    'staples-thumbs', 'waffles-thumbs',
]);
const recessedPlate = new Map([
    [0x322c3c, 0x896951], [0x868695, 0xac9683],
    [0xb99a7c, 0x835d45], [0x90755e, 0x714e3b],
]);
const lemonade = new Map([
    [0x372328, 0x817151], [0x232d1e, 0x62765b], [0x232819, 0x57705a],
    [0x191e14, 0x4b634f], [0x323728, 0x698264], [0x322d19, 0x70612c],
]);
const punch = new Map([[0x372328, 0x763e36], [0x37191e, 0x632e25], [0x321419, 0x683129]]);
const MEAT = /^plated\.meat\.(?:side\.)?(?:thick\.)?(?:golden|pale)$/;
const MEAT_SHADOW_RED = 132;
const SHADOW_TINT = [0.49, 0.23, 0.08];

function usesServingPalette(source, key) {
    if (THUMBNAILS.has(source)) return true;
    const [stage, item] = key.replace(/^depth\./, '').split('.');
    if (stage === 'serve') return (item === 'plate' || item === 'bowl') && key !== 'serve.plate.ivory';
    if (stage === 'turn') return item === 'omelette' || item === 'fried_egg';
    return stage === 'plated' && PLATED.has(item);
}

function warmMeatShade(pixels, offset) {
    // Только глубокие тени между кусочками. Пережарка сохраняет свой цвет.
    const lift = MEAT_SHADOW_RED - pixels[offset];
    if (lift <= 0) return;
    for (let i = 0; i < SHADOW_TINT.length; i++) pixels[offset + i] += lift * SHADOW_TINT[i];
}

function colorsFor(key) {
    if (key === 'serve.plate.staples' || key === 'serve.plate.dumplings') return recessedPlate;
    if (key.startsWith('plated.pelmeni.') || key.startsWith('plated.syrniki.')) return recessedPlate;
    if (key.includes('.chicken_broth')) return broth;
    if (key.includes('.lemonade')) return lemonade;
    if (key.includes('.dragon_punch')) return punch;
    return servingColors;
}

function applyPalette(pixels, meat, colors) {
    let changed = false;
    for (let i = 0; i < pixels.length; i += 4) {
        if (pixels[i + 3] !== 255) continue;
        if (meat) {
            warmMeatShade(pixels, i);
            changed = true;
            continue;
        }
        const rgb = (pixels[i] << 16) | (pixels[i + 1] << 8) | pixels[i + 2];
        const color = colors.get(rgb);
        if (color === undefined) continue;
        changed = true;
        pixels[i] = color >> 16;
        pixels[i + 1] = (color >> 8) & 255;
        pixels[i + 2] = color & 255;
    }
    return changed;
}

export function servingFrame(source, key, frame) {
    const meat = MEAT.test(key) || key.includes('album.meat_');
    if (!meat && !usesServingPalette(source, key)) return frame;
    const { img, left, top, width, height } = frame;
    const canvas = img.ownerDocument?.createElement('canvas');
    if (!canvas) return frame;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return frame;
    ctx.drawImage(img, left, top, width, height, 0, 0, width, height);
    let image;
    try {
        image = ctx.getImageData(0, 0, width, height);
    } catch {
        // Браузер может запрещать чтение пикселей локальных файлов.
        return frame;
    }
    if (!applyPalette(image.data, meat, colorsFor(key))) return frame;
    ctx.putImageData(image, 0, 0);
    return { ...frame, img: canvas, left: 0, top: 0 };
}
