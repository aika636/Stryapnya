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
