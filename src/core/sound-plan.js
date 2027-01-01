export const MAX_VOICES = 6;
export const BUBBLE_GAP_SEC = { min: 0.42, max: 0.96 };

export function planVoice(voices, now, priority) {
    const expired = [];
    let active = 0;
    let replace;
    for (const voice of voices) {
        if (voice.end <= now) {
            expired.push(voice);
            continue;
        }
        active++;
        if (voice.priority <= priority && (!replace || voice.priority < replace.priority)) replace = voice;
    }
    if (active < MAX_VOICES) return { expired, admitted: true };
    return { expired, admitted: Boolean(replace), replace };
}

export function nextBubbleTime(now, due, random) {
    if (now < due) return due;
    return now + BUBBLE_GAP_SEC.min + random * (BUBBLE_GAP_SEC.max - BUBBLE_GAP_SEC.min);
}

const TEXTURE_SEC = 2.4;
const TEXTURE_RMS = 0.12;
const TEXTURE_PEAK = 0.8;
const EVENT_ATTACK_SEC = 0.0015;

const between = ([min, max], random) => min + (max - min) * random();
const smoothing = (hz, sampleRate) => 1 - Math.exp(-2 * Math.PI * hz / sampleRate);

// Шумовая подложка: два прохода по кругу прогревают фильтры, чтобы стык петли не щёлкал.
function addBed(samples, { low, high, level, wobble }, sampleRate, random) {
    const noise = Float32Array.from(samples, () => random() * 2 - 1);
    const lowStep = smoothing(low, sampleRate);
    const highStep = smoothing(high, sampleRate);
    const phases = [random(), random()];
    let first = 0, second = 0, floor = 0;
    for (let pass = 0; pass < 2; pass++) {
        for (let index = 0; index < samples.length; index++) {
            first += lowStep * (noise[index] - first);
            second += lowStep * (first - second);
            floor += highStep * (second - floor);
            if (!pass) continue;
            const turn = 2 * Math.PI * index / samples.length;
            const swell = 1 + wobble * (Math.sin(turn * 5 + phases[0] * 7) + Math.sin(turn * 13 + phases[1] * 7)) / 2;
            samples[index] += (second - floor) * level * swell;
        }
    }
}

// Короткие события со случайными моментом, высотой и громкостью; хвост переносится в начало петли.
function addEvents(samples, event, sampleRate, random) {
    const count = Math.round(event.perSec * samples.length / sampleRate);
    for (let number = 0; number < count; number++) {
        const start = Math.floor((number + random() * 0.95) / count * samples.length);
        const length = Math.round(between(event.sec, random) * sampleRate);
        const hz = between(event.hz, random);
        const amp = between(event.amp, random);
        const noise = event.noise ?? 0;
        const noiseStep = smoothing(hz * 2, sampleRate);
        let phase = 0, grit = 0;
        for (let index = 0; index < length; index++) {
            const progress = index / length;
            phase += 2 * Math.PI * hz * (1 + (event.rise - 1) * progress) / sampleRate;
            grit += noiseStep * (random() * 2 - 1 - grit);
            let tone = Math.sin(phase);
            if (event.partial) tone = tone * 0.75 + Math.sin(phase * event.partial) * 0.4 * (1 - progress);
            const envelope = Math.min(1, index / (EVENT_ATTACK_SEC * sampleRate)) * Math.exp(-3.5 * progress) * (1 - progress);
            samples[(start + index) % samples.length] += amp * envelope * (tone * (1 - noise) + grit * noise * 1.8);
        }
    }
}

// Громкость выравнивается по звучащим участкам, паузы между отдельными ударами не в счёт.
export function activeRms(samples, sampleRate) {
    const size = Math.round(sampleRate / 100);
    const powers = [];
    for (let start = 0; start < samples.length; start += size) {
        const end = Math.min(samples.length, start + size);
        let sum = 0;
        for (let index = start; index < end; index++) sum += samples[index] ** 2;
        powers.push(sum / (end - start));
    }
    const floor = Math.max(...powers) * 0.01;
    const active = powers.filter(power => power > floor);
    return active.length ? Math.sqrt(active.reduce((sum, power) => sum + power, 0) / active.length) : 0;
}

const STIR_SEC = 2.4;
const STIR_BAND = { low: 700, high: 250 };
const STIR_RMS = 0.12;
// Целое число кругов в петле, чтобы стык не был слышен: 4 за 2,4 с — около 1,7 круга в секунду.
const STIR_TURNS = 4;
const STIR_SWING = 0.28;

/** Ровный шорох помешивания: полоса примерно 250–700 Гц, громкость плавно ходит по кругу. */
export function renderStir(sampleRate, random) {
    const length = Math.round(STIR_SEC * sampleRate);
    const noise = Float32Array.from({ length }, () => random() * 2 - 1);
    const lowStep = smoothing(STIR_BAND.low, sampleRate);
    const highStep = smoothing(STIR_BAND.high, sampleRate);
    const samples = new Float32Array(length);
    let first = 0, second = 0, third = 0, floor = 0;
    for (let pass = 0; pass < 2; pass++) {
        for (let index = 0; index < length; index++) {
            first += lowStep * (noise[index] - first);
            second += lowStep * (first - second);
            third += lowStep * (second - third);
            floor += highStep * (third - floor);
            samples[index] = third - floor;
        }
    }
    // Случайные всплески узкополосного шума выравниваются, иначе они слышны как удары.
    const reach = Math.round(0.008 * sampleRate);
    const power = new Float64Array(length);
    for (let pass = 0; pass < 2; pass++) {
        let sum = 0;
        for (let index = -reach; index < reach; index++) sum += samples[(index + length) % length] ** 2;
        for (let index = 0; index < length; index++) {
            power[index] = sum / (2 * reach);
            sum += samples[(index + reach) % length] ** 2 - samples[(index - reach + length) % length] ** 2;
        }
        for (let index = 0; index < length; index++) samples[index] /= Math.sqrt(power[index] + 1e-12);
    }
    for (let index = 0; index < length; index++) {
        const swing = 1 + STIR_SWING * Math.sin(2 * Math.PI * STIR_TURNS * index / length);
        samples[index] *= STIR_RMS * swing;
    }
    return samples;
}

/** Бесшовная петля наливания или пересыпания: один голос вместо множества отдельных капель и зёрен. */
export function renderTexture({ bed, events }, sampleRate, random) {
    const samples = new Float32Array(Math.round(TEXTURE_SEC * sampleRate));
    if (bed) addBed(samples, bed, sampleRate, random);
    for (const event of events) addEvents(samples, event, sampleRate, random);
    let peak = 0;
    for (const sample of samples) peak = Math.max(peak, Math.abs(sample));
    if (!peak) return samples;
    const scale = Math.min(TEXTURE_RMS / activeRms(samples, sampleRate), TEXTURE_PEAK / peak);
    for (let index = 0; index < samples.length; index++) samples[index] *= scale;
    return samples;
}
