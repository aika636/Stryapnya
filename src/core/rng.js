// Сидируемый ГПСЧ (mulberry32).
export function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6D2B79F5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

export const lerpRange = ([lo, hi], r) => lo + (hi - lo) * r;

/** Детерминированный индекс 0..n-1 по seed и соли. */
export function pickIdx(seed, n, salt = 0) {
    return Math.floor(mulberry32(((seed >>> 0) ^ Math.imul(salt + 1, 0x9E3779B1)) >>> 0)() * n);
}

/** Производный seed от seed и строки (FNV-1a). */
export function deriveSeed(seed, str) {
    let h = (0x811C9DC5 ^ (seed >>> 0)) >>> 0;
    for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 0x01000193) >>> 0;
    return h;
}
