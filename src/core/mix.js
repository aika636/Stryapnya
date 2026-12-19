import { BALANCE } from './balance.js?v=0.11.0';

const rules = BALANCE.mix;
export const MIX_BOWL = { x: 90, y: 160, bottom: 200, radiusX: 37, radiusY: 19 };
export const MIX_CLUMPS = [
    { x: MIX_BOWL.x - 18, y: MIX_BOWL.y - 5 },
    { x: MIX_BOWL.x + 17, y: MIX_BOWL.y + 5 },
    { x: MIX_BOWL.x - 12, y: MIX_BOWL.y + 7 },
    { x: MIX_BOWL.x + 13, y: MIX_BOWL.y - 7 },
];
const WHISK_MIXTURES = ['fondant_eggs', 'latte_foam', 'egg', 'sponge_foam', 'blini_batter', 'pancake_batter', 'cupcake_batter', 'cream', 'carbonara_yolks'];
export function mixTool(product) {
    if (product === 'potato_mash') return 'masher';
    return WHISK_MIXTURES.includes(product) ? 'whisk' : 'spoon';
}

const distance = (start, end) => Math.hypot(end.x - start.x, end.y - start.y);

export function hitsMixBowl(point) {
    const dx = (point.x - MIX_BOWL.x) / MIX_BOWL.radiusX;
    const dy = (point.y - MIX_BOWL.y) / MIX_BOWL.radiusY;
    return dx * dx + dy * dy <= 1;
}

export function startMixStroke(point, time) {
    return { samples: [{ ...point, time }], farthest: 0, reach: 0 };
}

export function endMixStroke(stroke) {
    return stroke?.reach >= rules.passTravelPx ? stroke.samples.slice(0, stroke.farthest + 1) : null;
}

/** Поворот считаем по уходу от дальней точки к началу хода, в том числе на дуге. */
export function moveMixStroke(stroke, point, time) {
    if (!hitsMixBowl(point)) return [null, null];
    if (!stroke) return [startMixStroke(point, time), null];
    const { samples, farthest, reach } = stroke;
    const last = samples.at(-1);
    if (last.x === point.x && last.y === point.y) return [stroke, null];

    const next = [...samples, { ...point, time }];
    const travel = distance(samples[0], point);
    if (travel >= reach) return [{ samples: next, farthest: next.length - 1, reach: travel }, null];
    if (reach - travel < rules.reversalPx) {
        return [{ ...stroke, samples: next }, null];
    }

    const rest = next.slice(farthest);
    const pivot = rest[0];
    const continued = rest.reduce((leg, sample, index) => {
        const offset = distance(pivot, sample);
        return offset >= leg.reach ? { farthest: index, reach: offset } : leg;
    }, { farthest: 0, reach: 0 });
    return [{ samples: rest, ...continued }, endMixStroke(stroke)];
}

function segmentHitsClump(start, end, clump) {
    const dx = end.x - start.x, dy = end.y - start.y;
    const lengthSquared = dx * dx + dy * dy;
    const projection = (clump.x - start.x) * dx + (clump.y - start.y) * dy;
    const fraction = lengthSquared ? Math.min(1, Math.max(0, projection / lengthSquared)) : 0;
    return distance(clump, { x: start.x + dx * fraction, y: start.y + dy * fraction }) <= rules.clumpRadiusPx;
}

function isRushed(samples, lengths) {
    const travel = lengths.at(-1);
    if (travel > rules.rushSpeedPxSec * (samples.at(-1).time - samples[0].time)) return true;

    // Сравниваем скорость на отрезке, чтобы единичный шум указателя не давал брызг.
    let start = 0;
    for (let end = 1; end < samples.length; end++) {
        const cutoff = lengths[end] - rules.burstTravelPx;
        if (cutoff < 0) continue;
        while (start + 1 < end && lengths[start + 1] <= cutoff) start++;
        const fraction = (cutoff - lengths[start]) / (lengths[start + 1] - lengths[start]);
        const at = samples[start].time + fraction * (samples[start + 1].time - samples[start].time);
        if (rules.burstTravelPx > rules.burstSpeedPxSec * (samples[end].time - at)) return true;
    }
    return false;
}

export function measureMixPass(samples, clump) {
    if (!Array.isArray(samples) || samples.length < 2) return null;
    if (!samples.every(point => hitsMixBowl(point) && Number.isFinite(point.time))) return null;
    if (distance(samples[0], samples.at(-1)) < rules.passTravelPx) return null;
    const lengths = [0];
    let hitsClump = false;
    for (let i = 1; i < samples.length; i++) {
        const start = samples[i - 1], end = samples[i];
        if (end.time < start.time) return null;
        lengths.push(lengths.at(-1) + distance(start, end));
        if (clump && segmentHitsClump(start, end, clump)) hitsClump = true;
    }
    return { hitsClump, rushed: isRushed(samples, lengths), direction: samples.at(-1).x < samples[0].x ? -1 : 1 };
}
