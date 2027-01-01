import { BALANCE } from '../core/balance.js?v=0.13.2';
import { nextBubbleTime, planVoice, renderStir, renderTexture } from '../core/sound-plan.js?v=0.13.2';
import { ART_SOUNDS, DOSE_SOUNDS, GARNISH_SOUNDS, placementSound, POUR_TYPES, TOOL_SOUNDS }
    from '../data/pour-sounds.js?v=0.13.2';

const MASTER_GAIN = 0.95;
const COMPRESSOR = { threshold: -6, knee: 1, ratio: 16, attack: 0, release: 0.075 };
const LIMITER_KNEE = 0.8;
const LIMITER_POINTS = 1025;
const ATTACK_SEC = 0.008;
const DECAY_FRACTION = 0.7;
const DECAY_GAIN = 0.04;
const LOOP_RAMP_SEC = 0.045;
const LOOP_FADE_SEC = 0.11;
const SWELL_ATTACK_SEC = 0.04;
const SWELL_RELEASE_SEC = 0.1;
const DROP_DELAY_SEC = 0.22;
const NOISE_BUFFER_SEC = 1;
const FILTER_Q = 0.85;
const CUT_PITCH_VARIATION = 0.09;
const BUBBLE_PITCH_VARIATION = 0.1;
const FINAL_DELAY_SEC = 0.14;
const HAPPY_STARS = 4;
const FAILURE_STARS = 2;
const PRIORITY = { bubble: 0, effect: 1, loop: 2 };
// Шорох под пальцем: тау нарастания и спада, пауза до спада и срок жизни голоса без движения.
const STIR = { gain: 0.16, riseSec: 0.22, attackTau: 0.08, releaseTau: 0.045, holdSec: 0.07, tailSec: 0.6,
    restSpeed: 6, fullSpeed: 220, floor: 0.35 };
// Одиночный мазок: обваливание, смешивание, кнопка «Мешать».
const STROKE = { gain: 0.17, seconds: 0.45, attack: 0.17, release: 0.22 };
const STROKE_GAP_SEC = 0.4;
const ICE_GAP_SEC = 0.9;
const EFFECTS = {
    cut: [
        { filter: 'bandpass', q: 2.8, hz: 670, endHz: 390, gain: 0.54, seconds: 0.105 },
        { hz: 245, endHz: 155, gain: 0.26, seconds: 0.095 },
    ],
    flip: [{ filter: 'bandpass', hz: 2300, endHz: 920, gain: 0.57, seconds: 0.19 }],
    basket: [{ filter: 'highpass', hz: 2550, endHz: 3600, gain: 0.105, seconds: 0.21 }],
    pop: [{ filter: 'bandpass', hz: 1550, endHz: 450, gain: 0.16, seconds: 0.055 }],
    bubble: [{ hz: 270, endHz: 455, gain: 0.105, seconds: 0.12, decayGain: 0.008 }],
    ice: [
        { hz: 1350, gain: 0.26, seconds: 0.13 },
        { hz: 2110, gain: 0.23, seconds: 0.13, delay: 0.026 },
    ],
    door: [{ filter: 'bandpass', q: 2.1, hz: 940, endHz: 570, gain: 1.5, seconds: 0.075 }],
    timer: [
        { hz: 988, gain: 0.285, seconds: 0.31 },
        { hz: 1976, gain: 0.079, seconds: 0.16 },
    ],
    plate: [
        { hz: 740, gain: 0.23, seconds: 0.16 },
        { hz: 1660, gain: 0.11, seconds: 0.10 },
    ],
    happy: [
        { hz: 523.25, gain: 0.21, seconds: 0.28 },
        { hz: 659.25, gain: 0.19, seconds: 0.27, delay: 0.035 },
        { hz: 783.99, gain: 0.19, seconds: 0.3, delay: 0.07 },
    ],
    failure: [{ hz: 235, endHz: 124, gain: 0.315, seconds: 0.23 }],
    put: [
        { hz: 215, endHz: 125, gain: 0.16, seconds: 0.09 },
        { filter: 'lowpass', hz: 1100, endHz: 500, gain: 0.17, seconds: 0.055 },
    ],
};
const SIZZLE = { filter: 'bandpass', quietHz: 1350, loudHz: 1950, quietGain: 0.073, loudGain: 0.152 };

const changes = new EventTarget();
const activeVoices = new Set();
let enabled = false;
let audioContext;
let masterBus;
let noiseBuffer;
const textures = new Map();
let loop;
let nextBubbleAt = 0;
let stirBuffer;
let stirVoice;
let nextStrokeAt = 0;
let nextIceAt = 0;

export function soundEnabled() {
    return enabled;
}

export function setSoundEnabled(value) {
    if (enabled === value) return;
    enabled = value;
    if (!enabled) stopSounds();
    changes.dispatchEvent(new Event('change'));
}

export function onSoundChange(listener) {
    changes.addEventListener('change', listener);
    return () => changes.removeEventListener('change', listener);
}

function createMasterBus(context) {
    const compressor = context.createDynamicsCompressor();
    for (const [parameter, value] of Object.entries(COMPRESSOR)) compressor[parameter].value = value;

    // Мягкий потолок ловит пики, которые успели пройти через компрессор.
    const limiter = context.createWaveShaper();
    const kneeWidth = 1 - LIMITER_KNEE;
    limiter.curve = Float32Array.from({ length: LIMITER_POINTS }, (_, index) => {
        const sample = 2 * index / (LIMITER_POINTS - 1) - 1;
        const amplitude = Math.abs(sample);
        const excess = Math.max(0, amplitude - LIMITER_KNEE);
        const limited = amplitude - excess ** 2 / (2 * kneeWidth);
        return Math.sign(sample) * limited * MASTER_GAIN;
    });
    compressor.connect(limiter);
    limiter.connect(context.destination);
    return compressor;
}

export function wakeSound() {
    if (!enabled || !globalThis.AudioContext) return;
    try {
        audioContext ??= new globalThis.AudioContext();
        masterBus ??= createMasterBus(audioContext);
        if (audioContext.state === 'suspended' || audioContext.state === 'interrupted') {
            audioContext.resume().catch(() => {});
        }
    } catch { /* Браузер может запретить Web Audio. */ }
}

function canPlay() {
    return enabled && masterBus && audioContext.state !== 'closed';
}

function variedPitch(variation) {
    return 1 + (Math.random() * 2 - 1) * variation;
}

function noise() {
    if (!noiseBuffer) {
        const sampleRate = audioContext.sampleRate;
        noiseBuffer = audioContext.createBuffer(1, sampleRate * NOISE_BUFFER_SEC, sampleRate);
        const samples = noiseBuffer.getChannelData(0);
        for (let index = 0; index < samples.length; index++) samples[index] = Math.random() * 2 - 1;
    }
    return noiseBuffer;
}

function removeVoice(voice, stop = false) {
    if (!activeVoices.delete(voice)) return;
    if (loop?.voices.includes(voice)) loop = undefined;
    if (stop) {
        try { voice.source.stop(); } catch { /* Источник уже мог завершиться. */ }
    }
    for (const node of voice.nodes) node.disconnect();
}

function setEnvelope(gain, tone, start, end) {
    gain.setValueAtTime(0, start);
    if (tone.buffer) {
        gain.linearRampToValueAtTime(tone.gain, start + (tone.attack ?? SWELL_ATTACK_SEC));
        gain.setValueAtTime(tone.gain, end - (tone.release ?? SWELL_RELEASE_SEC));
        gain.linearRampToValueAtTime(0, end);
        return;
    }
    gain.linearRampToValueAtTime(tone.gain, start + ATTACK_SEC);
    gain.exponentialRampToValueAtTime(tone.gain * (tone.decayGain ?? DECAY_GAIN),
        start + tone.seconds * DECAY_FRACTION);
    gain.linearRampToValueAtTime(0, end);
}

function startVoice(tone, start, priority) {
    const { expired, admitted, replace } = planVoice(activeVoices, audioContext.currentTime, priority);
    for (const voice of expired) removeVoice(voice, true);
    if (!admitted) return;
    if (replace) removeVoice(replace, true);

    const looping = tone.seconds === undefined;
    const end = looping ? Infinity : start + tone.seconds;
    const nodes = [];
    try {
        const source = tone.filter || tone.buffer ? audioContext.createBufferSource() : audioContext.createOscillator();
        nodes.push(source);
        // У готовой текстуры высоту задаёт скорость проигрывания.
        let frequency = tone.buffer ? source.playbackRate : source.frequency;
        if (tone.buffer) {
            source.buffer = tone.buffer;
            source.loop = true;
        } else if (tone.filter) {
            source.buffer = noise();
            source.loop = looping;
            const filter = audioContext.createBiquadFilter();
            nodes.push(filter);
            filter.type = tone.filter;
            filter.Q.value = tone.q ?? FILTER_Q;
            source.connect(filter);
            frequency = filter.frequency;
        }
        frequency.setValueAtTime(tone.hz, start);
        if (tone.endHz) frequency.exponentialRampToValueAtTime(tone.endHz, end);

        const volume = audioContext.createGain();
        nodes.at(-1).connect(volume);
        nodes.push(volume);
        volume.connect(masterBus);
        if (looping) volume.gain.setValueAtTime(0, start);
        else setEnvelope(volume.gain, tone, start, end);
        const voice = { source, nodes, frequency, volume, priority, end };
        source.addEventListener('ended', () => removeVoice(voice), { once: true });
        if (tone.buffer) source.start(start, Math.random() * tone.buffer.duration);
        else source.start(start);
        if (!looping) source.stop(end);
        activeVoices.add(voice);
        return voice;
    } catch {
        for (const node of nodes) node.disconnect();
    }
}

function play(name, { delay = 0, pitch = 1, priority = PRIORITY.effect } = {}) {
    const now = audioContext.currentTime;
    for (const tone of EFFECTS[name]) {
        const start = now + delay + (tone.delay ?? 0);
        startVoice({ ...tone, hz: tone.hz * pitch, endHz: tone.endHz && tone.endHz * pitch }, start, priority);
    }
}

function texture(type, layer) {
    const key = `${type}.${layer}`;
    if (!textures.has(key)) {
        const sampleRate = audioContext.sampleRate;
        const samples = renderTexture(POUR_TYPES[type].layers[layer], sampleRate, Math.random);
        const buffer = audioContext.createBuffer(1, samples.length, sampleRate);
        buffer.getChannelData(0).set(samples);
        textures.set(key, buffer);
    }
    return textures.get(key);
}

function stirTexture() {
    if (!stirBuffer) {
        const samples = renderStir(audioContext.sampleRate, Math.random);
        stirBuffer = audioContext.createBuffer(1, samples.length, audioContext.sampleRate);
        stirBuffer.getChannelData(0).set(samples);
    }
    return stirBuffer;
}

function stroke() {
    const now = audioContext.currentTime;
    if (now < nextStrokeAt || activeVoices.has(stirVoice) && now < stirVoice.quietAt) return;
    nextStrokeAt = now + STROKE_GAP_SEC;
    startVoice({ buffer: stirTexture(), hz: 1, ...STROKE }, now, PRIORITY.effect);
}

// Голос сам затихает и останавливается, если движения больше нет: пауза и уход с шага его не зависают.
function settleStir(now) {
    const { gain } = stirVoice.volume;
    gain.setTargetAtTime(0, now, STIR.releaseTau);
    stirVoice.quietAt = now;
    stirVoice.end = now + STIR.tailSec;
    stirVoice.source.stop(stirVoice.end);
}

/** Палец ведёт ложку; speed — в пикселях сцены за секунду. */
export function stirMotion(speed) {
    if (!canPlay() || !(speed > STIR.restSpeed)) return;
    const now = audioContext.currentTime;
    if (!activeVoices.has(stirVoice)) {
        stirVoice = startVoice({ buffer: stirTexture(), hz: 1 }, now, PRIORITY.loop);
        if (!stirVoice) return;
        // Отмена автоматизации ниже не должна возвращать громкость по умолчанию.
        stirVoice.volume.gain.value = 0;
        // Отдельная плавная огибающая начала: скорость пальца на неё не влияет.
        const rise = audioContext.createGain();
        rise.gain.setValueAtTime(0, now);
        rise.gain.linearRampToValueAtTime(1, now + STIR.riseSec);
        stirVoice.volume.disconnect();
        stirVoice.volume.connect(rise);
        rise.connect(masterBus);
        stirVoice.nodes.push(rise);
    }
    const level = STIR.gain * Math.min(1, STIR.floor + speed / STIR.fullSpeed);
    const { gain } = stirVoice.volume;
    gain.cancelScheduledValues(now);
    gain.setTargetAtTime(level, now, STIR.attackTau);
    gain.setTargetAtTime(0, now + STIR.holdSec, STIR.releaseTau);
    stirVoice.quietAt = now + STIR.holdSec;
    stirVoice.end = now + STIR.tailSec;
    stirVoice.source.stop(stirVoice.end);
}

function cue({ type, delay = 0, seconds }) {
    if (type === 'put') return play('put', { delay, pitch: variedPitch(BUBBLE_PITCH_VARIATION) });
    if (type === 'stir') return stroke();
    startVoice({ buffer: texture(type, 0), hz: 1, gain: POUR_TYPES[type].gain, seconds },
        audioContext.currentTime + delay, PRIORITY.effect);
}

function assemblySound(before, state) {
    const { layout, portions, placements, toppings, decorations, artwork } = state;
    if (placements && before.placements && placements !== before.placements) {
        const index = placements.findIndex((placement, slot) => placement && !before.placements[slot]);
        if (index >= 0) cue(placementSound(layout, portions[index], index));
    }
    const garnish = toppings?.length > before.toppings?.length ? toppings.at(-1)
        : decorations && Object.keys(decorations).find(id => !before.decorations?.[id]);
    if (garnish) cue({ type: GARNISH_SOUNDS[garnish] ?? 'put', seconds: 0.3 });
    if (artwork?.length > before.artwork?.length) {
        cue({ type: ART_SOUNDS[artwork.at(-1).tool] ?? 'put', seconds: 0.3 });
    }
}

export function playStepSound(step, before, state) {
    if (!canPlay() || before === state) return;
    if (step.verb === 'cut' && state.events.some(event => event.type === 'cut')) {
        play('cut', { pitch: variedPitch(CUT_PITCH_VARIATION) });
        // Последний рез продукта: кусочки ссыпаются в миску.
        if (state.productIndex !== before.productIndex || state.phase === 'done') play('put', { delay: DROP_DELAY_SEC });
    }
    if (step.verb === 'assemble') assemblySound(before, state);
    if (state.actions > before.actions && TOOL_SOUNDS[state.lastTool]) cue(TOOL_SOUNDS[state.lastTool]);
    if (step.verb === 'mix' && before.work !== state.work) {
        stroke();
        if (state.product === 'lemonade' && audioContext.currentTime >= nextIceAt) {
            nextIceAt = audioContext.currentTime + ICE_GAP_SEC;
            play('ice');
        }
    }
    if (step.verb === 'turn' && state.events.some(event => event.type === 'flip')) play('flip');
    if (state.events.some(event => event.type === 'pop')) play('pop', { pitch: variedPitch(BUBBLE_PITCH_VARIATION) });
    if (step.params.vessel === 'fryer' && before.phase === 'ready' && state.phase === 'frying') play('basket');
    if (['oven', 'waffle_iron'].includes(step.params.vessel)) {
        const started = before.phase === 'ready' && state.phase === 'frying';
        const opened = before.phase === 'frying' && state.phase === 'done';
        if (started || opened) play('door');
        if (state.phase === 'frying' && before.zone !== 'golden' && state.zone === 'golden') play('timer');
    }
}

function stopLoop() {
    if (!loop) return;
    const now = audioContext.currentTime;
    for (const voice of loop.voices) {
        voice.volume.gain.setTargetAtTime(0, now, LOOP_FADE_SEC / 5);
        voice.end = now + LOOP_FADE_SEC;
        try { voice.source.stop(voice.end); } catch { /* Источник уже мог завершиться. */ }
    }
    loop = undefined;
}

// layers описывает голоса одной петли: что играет, с какой высотой и громкостью сейчас.
function updateLoop(name, layers) {
    if (loop?.name !== name) stopLoop();
    const now = audioContext.currentTime;
    if (!loop) {
        const voices = layers.map(({ tone, hz }) => startVoice({ ...tone(), hz }, now, PRIORITY.loop)).filter(Boolean);
        if (!voices.length) return;
        loop = { name, voices };
    }
    for (const [index, voice] of loop.voices.entries()) {
        const { hz, gain } = layers[index];
        if (voice.hz !== hz) voice.frequency.setTargetAtTime(voice.hz = hz, now, LOOP_RAMP_SEC);
        if (voice.level !== gain) voice.volume.gain.setTargetAtTime(voice.level = gain, now, LOOP_RAMP_SEC);
    }
}

function sizzle(level) {
    const { filter, quietHz, loudHz, quietGain, loudGain } = SIZZLE;
    const hz = quietHz + (loudHz - quietHz) * level;
    updateLoop('sizzle', [{ tone: () => ({ filter }), hz, gain: quietGain + (loudGain - quietGain) * level }]);
}

// Тон растёт с наполнением сосуда; второй слой зёрен и горошин добавляет плотность вместе с потоком.
function pour(type, level, amount) {
    const { gain, rise, layers } = POUR_TYPES[type];
    const hz = 1 + rise * Math.min(1, amount);
    const fade = Math.min(1, level / 0.2);
    updateLoop(type, layers.map((_, layer) => ({
        tone: () => ({ buffer: texture(type, layer) }), hz,
        gain: gain * fade * (layer ? level : 0.55 + 0.45 * level),
    })));
}

export function updateStationSound(step, state) {
    if (!canPlay()) return;
    const frying = state.phase === 'frying';
    const bubbling = frying && step.params.product !== 'popcorn_pop' && ['pot', 'fryer'].includes(step.params.vessel);
    if (bubbling) {
        const now = audioContext.currentTime;
        if (now >= nextBubbleAt) {
            nextBubbleAt = nextBubbleTime(now, nextBubbleAt, Math.random());
            play('bubble', { pitch: variedPitch(BUBBLE_PITCH_VARIATION), priority: PRIORITY.bubble });
        }
    } else nextBubbleAt = 0;

    if (step.verb === 'turn' && frying && !state.flight) {
        sizzle(Math.min(1, state.elapsed / state.windows[state.side].end));
        return;
    }
    if (step.verb === 'dose' && state.flow > 0) {
        const drip = state.phase === 'dripping' ? state.drip / BALANCE.dose.dripSec : 1;
        pour(DOSE_SOUNDS[step.params.source], Math.min(1, state.flow * drip), state.amount);
        return;
    }
    stopLoop();
}

export function stopStationSound() {
    nextBubbleAt = 0;
    if (!audioContext) return;
    stopLoop();
    if (activeVoices.has(stirVoice)) settleStir(audioContext.currentTime);
}

export function playFinalSound(stars) {
    if (!canPlay()) return;
    play('plate');
    if (stars >= HAPPY_STARS) play('happy', { delay: FINAL_DELAY_SEC });
    if (stars <= FAILURE_STARS) play('failure', { delay: FINAL_DELAY_SEC });
}

export function stopSounds() {
    nextBubbleAt = 0;
    for (const voice of activeVoices) removeVoice(voice, true);
}
