import { BALANCE } from './balance.js?v=0.12.0';
import { heatWindow, heatQuality, zoneAt } from './heat-timing.js?v=0.12.0';
import { mulberry32 } from './rng.js?v=0.12.0';
import { SKIM } from './gesture.js?v=0.12.0';

const skimRules = BALANCE.pot.skim;
const islandSlots = SKIM.islands.map((_, slot) => slot);
const islandLimit = Math.min(skimRules.limit, islandSlots.length);

function createSkim(start) {
    return { islands: [], nextAt: start * skimRules.startProgress, nextSlot: 0, fullSince: null, overflow: false };
}

export function createPot(params, seed) {
    const timing = { ...BALANCE.heat, center: params.targetSec ?? BALANCE.heat.center, window: params.windowSec ?? BALANCE.heat.window };
    const window = heatWindow(timing, mulberry32(seed)());
    const skims = params.events?.some(event => event.type === 'skim');
    return {
        vessel: 'pot', phase: 'ready', t: 0, p: timing, ...window,
        doneness: 0, zone: 'raw', calmUntil: 0, events: [], result: null, autoOutcome: params.autoOutcome ?? 'monolith',
        glows: params.events?.some(event => event.type === 'glow') ?? false,
        flares: params.events?.some(event => event.type === 'flare') ?? false,
        moon: params.events?.some(event => event.type === 'moon') ?? false,
        floats: params.events?.some(event => event.type === 'float') ?? false,
        skim: skims ? createSkim(window.ws) : null,
        cloudyAsOutcome: params.cloudyAsOutcome ?? false,
    };
}

export const potIsCalm = state => state.t < state.calmUntil;
export const potHasFoam = state => state.phase === 'frying' && !state.skim && !state.glows && !state.floats &&
    !state.flares && !state.moon && !potIsCalm(state) && state.t >= state.we - state.p.foamLeadSec;
export const canSkimPot = state => state?.phase === 'frying' && state.t <= state.we && Boolean(state.skim);
export const potHasFoamCap = state => Boolean(state.skim?.overflow) && state.skim.islands.length === islandLimit;

function distanceToStroke(point, [start, end]) {
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const lengthSquared = dx * dx + dy * dy;
    const projection = lengthSquared ? ((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSquared : 0;
    const along = Math.max(0, Math.min(1, projection));
    return Math.hypot(point.x - start.x - along * dx, point.y - start.y - along * dy);
}

function nearestFoam(islands, point) {
    return islands.reduce((nearest, slot) => {
        const distance = Math.hypot(SKIM.islands[slot].x - point.x, SKIM.islands[slot].y - point.y);
        return distance < nearest.distance ? { slot, distance } : nearest;
    }, { slot: null, distance: Infinity }).slot;
}

function skimFoam(skim, input, events) {
    const strokes = input.skimStrokes ?? [];
    if (!input.skimNearest && !strokes.length) return skim;
    const nearest = input.skimNearest && nearestFoam(skim.islands, input.skimNearest);
    const islands = skim.islands.filter(slot => slot !== nearest &&
        !strokes.some(stroke => distanceToStroke(SKIM.islands[slot], stroke) <= skimRules.catchRadiusPx));
    if (islands.length === skim.islands.length) return skim;
    events.push({ type: 'skimmed' });
    return { ...skim, islands, fullSince: null };
}

function advanceFoam(skim, until, lastSpawn, events) {
    let { islands, nextAt, nextSlot, fullSince, overflow } = skim;
    while (nextAt <= Math.min(until, lastSpawn)) {
        if (islands.length < islandLimit) {
            const spawnOrder = [...islandSlots.slice(nextSlot), ...islandSlots.slice(0, nextSlot)];
            const freeSlot = spawnOrder.find(slot => !islands.includes(slot));
            islands = [...islands, freeSlot];
            nextSlot = (freeSlot + 1) % SKIM.islands.length;
            if (islands.length === islandLimit) fullSince = nextAt;
            events.push({ type: 'foam' });
        }
        nextAt += skimRules.intervalSec;
    }
    if (!overflow && fullSince !== null && until >= fullSince + skimRules.overflowSec) {
        overflow = true;
        events.push({ type: 'foam_cap' });
    }
    return { islands, nextAt, nextSlot, fullSince, overflow };
}

export function potFlame(state) {
    if (!state.flares || state.phase !== 'frying' || state.t < state.ws) return 0;
    if (state.zone === 'burnt') return 1;
    return Math.max(0, 1 - (state.t - state.ws) / BALANCE.dragonPunch.flareSec);
}

export function potGlow(state) {
    if (!state.glows || state.zone === 'burnt') return 0;
    const rise = (state.t - state.ws) / state.p.glowLeadSec + 1;
    const fade = 1 - (state.t - state.we) / state.p.overdoneSpan;
    return Math.max(0, Math.min(1, rise, fade));
}

export function moonPhase(state) {
    if (state.zone === 'golden') return 'golden';
    if (state.zone === 'burnt' || state.zone === 'overdone') return state.zone;
    if (state.phase !== 'frying') return state.zone;
    return state.t < state.ws * BALANCE.moonPorridge.waxingAt ? 'crescent' : 'waxing';
}

export function potRise(state) {
    const remaining = (state.ws - state.t) / BALANCE.pelmeni.riseSec;
    return Math.max(0, Math.min(1, 1 - remaining));
}

function finishPot(state, time, auto, events) {
    const zone = auto ? state.autoOutcome : zoneAt(state, time);
    const foam = state.skim?.islands.length ?? 0;
    const overflow = state.skim?.overflow ?? false;
    const cloudy = foam > 0 || overflow;
    let outcome = zone === 'raw' ? 'pale' : zone;
    if (state.vareniki && state.splitSeams && outcome === 'golden') outcome = 'overdone';
    if (state.cloudyAsOutcome && (zone === 'overdone' || zone === 'golden' && cloudy)) outcome = 'cloudy';
    const labels = [outcome];
    if (overflow) labels.push('foam_cap');
    if (cloudy && outcome !== 'cloudy') labels.push('cloudy');
    const penalty = foam * skimRules.penalty + Number(overflow) * skimRules.overflowPenalty;
    const cap = state.vareniki && outcome === 'overdone' ? BALANCE.vareniki.splitQuality : 1;
    const result = {
        outcome, quality: Math.max(0, Math.min(cap, heatQuality(state, time, auto) - penalty)), labels,
        critical: outcome === 'burnt' || auto || (state.floats && outcome === 'pale'), liftTime: time, auto, missed: 0, escaped: false,
    };
    return {
        ...state, t: time, phase: 'done', zone: outcome, doneness: Math.min(1, time / state.p.tMax),
        events: [...events, { type: 'lifted', auto }], result,
    };
}

export function stepPot(state, dt, input = {}) {
    if (!(dt > 0) || !Number.isFinite(dt) || state.phase === 'done') return state;
    if (state.phase === 'ready') return input.lower ? { ...state, phase: 'frying' } : state;
    const events = input.stir ? [{ type: 'stirred' }] : [];
    let skim = canSkimPot(state) ? skimFoam(state.skim, input, events) : state.skim;
    if (input.lift) return finishPot({ ...state, skim }, state.t, false, events);
    const autoLiftAt = state.we + state.p.autoLiftAfter;
    const time = Math.min(state.t + dt, autoLiftAt);
    if (skim && state.t <= state.we) {
        skim = advanceFoam(skim, Math.min(time, state.we), state.ws * skimRules.stopProgress, events);
    }
    if (time >= autoLiftAt) return finishPot({ ...state, skim }, autoLiftAt, true, events);
    if (state.t < state.ws && time >= state.ws) {
        if (state.glows) events.push({ type: 'glow' });
        if (state.floats) events.push({ type: 'float' });
        if (state.flares) events.push({ type: 'flare' });
        if (state.moon) events.push({ type: 'moon' });
    }
    return {
        ...state, t: time, doneness: Math.min(1, time / state.p.tMax), zone: zoneAt(state, time),
        calmUntil: input.stir ? time + state.p.stirCalmSec : state.calmUntil,
        skim, events,
    };
}
