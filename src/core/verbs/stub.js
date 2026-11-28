const clamp01 = v => Math.min(1, Math.max(0, v));

/** Заглушка ещё не сделанного глагола: завершается по input.done, качество — input.quality (по умолчанию 1). */
export function makeStub(id) {
    return {
        id, stub: true, events: [],
        create: (params = {}, seed = 1) => ({ phase: 'active', t: 0, seed, params, quality: 1, events: [] }),
        step(s, dt, input = {}) {
            if (!(dt > 0) || s.phase === 'done') return s;
            if (input.done) return { ...s, phase: 'done', t: s.t + dt, quality: clamp01(input.quality ?? 1) };
            return { ...s, t: s.t + dt };
        },
        isDone: s => s.phase === 'done',
        result: s => ({ outcome: 'done', quality: s.quality, labels: ['заглушка'], tags: ['cooked'], critical: false }),
    };
}
