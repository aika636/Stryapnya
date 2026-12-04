const ICE_NOTES_HZ = [1350, 2110];
const ICE_NOTE_SEC = 0.13;
const ICE_NOTE_GAP_SEC = 0.026;
const ICE_NOTE_GAIN = 0.018;
const ICE_END_GAIN = 0.0001;

const changes = new EventTarget();
const activeNotes = new Set();
let enabled = false;
let audioContext;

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

export function wakeSound() {
    if (!enabled || !globalThis.AudioContext) return;
    try {
        audioContext ??= new globalThis.AudioContext();
        if (audioContext.state !== 'running') audioContext.resume().catch(() => {});
    } catch { /* Звук необязателен: браузер может запретить Web Audio. */ }
}

export function clinkIce() {
    if (!enabled || !audioContext || audioContext.state === 'closed') return;
    const now = audioContext.currentTime;
    for (const [index, frequency] of ICE_NOTES_HZ.entries()) {
        const start = now + ICE_NOTE_GAP_SEC * index;
        const end = start + ICE_NOTE_SEC;
        const note = audioContext.createOscillator();
        const volume = audioContext.createGain();
        note.frequency.value = frequency;
        volume.gain.setValueAtTime(ICE_NOTE_GAIN, start);
        volume.gain.exponentialRampToValueAtTime(ICE_END_GAIN, end);
        note.connect(volume).connect(audioContext.destination);
        activeNotes.add(note);
        note.addEventListener('ended', () => {
            activeNotes.delete(note);
            note.disconnect();
            volume.disconnect();
        }, { once: true });
        note.start(start);
        note.stop(end);
    }
}

export function stopSounds() {
    for (const note of activeNotes) note.stop();
    activeNotes.clear();
}
