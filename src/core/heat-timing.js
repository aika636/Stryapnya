const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export const isCooked = outcome => outcome === 'golden' || outcome === 'overdone' || outcome === 'cloudy';

export function heatWindow(params, roll) {
    const center = params.center + (roll * 2 - 1) * params.centerJitter;
    const half = params.window / 2;
    return { center, ws: center - half, we: center + half };
}

/** Зона порции по времени: raw | pale | golden | overdone | burnt. */
export function zoneAt(state, time) {
    const params = state.p;
    if (time < state.ws * params.rawUntil) return 'raw';
    if (time < state.ws) return 'pale';
    if (time <= state.we) return 'golden';
    return time <= state.we + params.overdoneSpan ? 'overdone' : 'burnt';
}

export function heatQuality(state, time, auto) {
    const { p: params, ws, we, center } = state;
    const quality = params.quality;
    if (auto) return quality.monolith;
    if (time < ws) return quality.edge * Math.pow(Math.max(0, time) / ws, 1.5);
    if (time <= we) return 1 - (1 - quality.edge) * Math.abs(time - center) / (params.window / 2);
    const over = time - we;
    if (over <= params.overdoneSpan) {
        return quality.edge - (quality.edge - quality.overdoneEnd) * over / params.overdoneSpan;
    }
    const burnProgress = (over - params.overdoneSpan) / (params.autoLiftAfter - params.overdoneSpan);
    return quality.burntMax * (1 - 0.7 * clamp(burnProgress, 0, 1));
}
