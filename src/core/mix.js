import { BALANCE } from './balance.js?v=0.13.2';

const rules = BALANCE.mix;
export const CAESAR_LOAD_SEC = .64;

export const MIX_BOWL = { x: 90, y: 160, bottom: 200, radiusX: 37, radiusY: 19 };
const GINGER_BOWL = { x: 90, y: 161, bottom: 215, radiusX: 55, radiusY: 36 };
const BOWL_TOUCH_MARGIN_PX = 5;
const STANDARD_VESSEL = { x: 90, top: 137, bottom: 200, width: 96, scale: 1.15 };
const MEDOVIK_VESSEL = { x: 90, top: 110, bottom: 180, width: 77, scale: 1.43 };
const FONDANT_VESSEL = { x: 90, top: 121, bottom: 200, width: 80, scale: 1.38 };
const STANDARD_SURFACE = { x: 90, y: 163, radiusX: 35, radiusY: 17 };
const MEDOVIK_SURFACE = { x: 90, y: 136, radiusX: 27, radiusY: 12 };
const FONDANT_SURFACE = { x: 90, y: 149, radiusX: 28, radiusY: 12 };
const MIX_SURFACES = {
    ginger_dough: { x: 90, y: 154, radiusX: 44, radiusY: 20 },
    medovik_dough: MEDOVIK_SURFACE,
    medovik_cream: MEDOVIK_SURFACE,
    fondant_eggs: FONDANT_SURFACE,
    fondant_batter: FONDANT_SURFACE,
    latte_foam: { x: 96, y: 154, radiusX: 10, radiusY: 3 },
    cocoa: { x: 92, y: 155, radiusX: 18, radiusY: 7 },
    milkshake: { x: 95, y: 167, radiusX: 16, radiusY: 4 },
    caesar: { x: 90, y: 174, radiusX: 26, radiusY: 11 },
    carbonara: { x: 90, y: 169, radiusX: 29, radiusY: 11 },
    carbonara_yolks: { x: 90, y: 165, radiusX: 24, radiusY: 10 },
    lemonade: { x: 90, y: 155, radiusX: 19, radiusY: 7 },
    moon_porridge: { x: 90, y: 155, radiusX: 17, radiusY: 7 },
    porridge: { x: 90, y: 154, radiusX: 33, radiusY: 15 },
    tom_yum_base: { x: 90, y: 162, radiusX: 29, radiusY: 9 },
};
const MIX_VESSELS = {
    thirteen_vortex: { ...STANDARD_VESSEL, scale: 1 },
    ginger_dough: { x: 90, top: 121, bottom: 215, width: 116, scale: 1 },
    medovik_dough: MEDOVIK_VESSEL,
    medovik_cream: MEDOVIK_VESSEL,
    fondant_eggs: FONDANT_VESSEL,
    fondant_batter: FONDANT_VESSEL,
    latte_foam: { x: 90, top: 138, bottom: 200, width: 66, scale: 1.5 },
    milkshake: { x: 91, top: 137, bottom: 199, width: 75, scale: 1.25 },
    cocoa: { x: 97, top: 139, bottom: 199, width: 62, scale: 1.5 },
    lemonade: { x: 96, top: 110, bottom: 200, width: 65, scale: 1.2 },
    carbonara_yolks: { x: 90, top: 147, bottom: 200, width: 64, scale: 1.72 },
    carbonara: { x: 102, top: 150, bottom: 190, width: 90, scale: 1.3 },
    caesar: { x: 90, top: 157, bottom: 197, width: 68, scale: 1.63 },
    porridge: { x: 90, top: 133, bottom: 209, width: 112, scale: 1 },
    moon_porridge: { x: 90, top: 141, bottom: 186, width: 56, scale: 1.35 },
};

export function mixVessel(product) {
    return Object.hasOwn(MIX_VESSELS, product) ? MIX_VESSELS[product] : STANDARD_VESSEL;
}

export function mixSurface(product) {
    return Object.hasOwn(MIX_SURFACES, product) ? MIX_SURFACES[product] : STANDARD_SURFACE;
}

export function mixVesselPoint(point, vessel) {
    return {
        x: vessel.x + (point.x - vessel.x) / vessel.scale,
        y: vessel.bottom + (point.y - vessel.bottom) / vessel.scale,
    };
}

export function hitsMixVessel(point, vessel) {
    const margin = BOWL_TOUCH_MARGIN_PX / vessel.scale;
    return Math.abs(point.x - vessel.x) <= vessel.width / 2 + margin
        && point.y >= vessel.top - margin && point.y <= vessel.bottom + margin;
}

export function mixContact(point, bowl, surface) {
    const horizontal = (point.x - surface.x) / surface.radiusX;
    const vertical = (point.y - surface.y) / surface.radiusY;
    const reach = Math.max(1, Math.hypot(horizontal, vertical));
    // У кромки оставляем запас для рабочей части инструмента.
    const inset = 0.96 / reach;
    return { x: bowl.x + horizontal * bowl.radiusX * inset, y: bowl.y + vertical * bowl.radiusY * inset };
}

export function mixBowl(product) {
    return product === 'ginger_dough' ? GINGER_BOWL : MIX_BOWL;
}

export const MIX_CLUMPS = [
    { x: MIX_BOWL.x - 18, y: MIX_BOWL.y - 5 },
    { x: MIX_BOWL.x + 17, y: MIX_BOWL.y + 5 },
    { x: MIX_BOWL.x - 12, y: MIX_BOWL.y + 7 },
    { x: MIX_BOWL.x + 13, y: MIX_BOWL.y - 7 },
];
const WHISK_MIXTURES = ['thirteen_filling', 'medovik_cream', 'fondant_eggs', 'latte_foam', 'egg', 'sponge_foam', 'blini_batter', 'pancake_batter', 'cupcake_batter', 'cream', 'carbonara_yolks'];
export function mixTool(product) {
    if (product === 'potato_mash') return 'masher';
    return WHISK_MIXTURES.includes(product) ? 'whisk' : 'spoon';
}

const distance = (start, end) => Math.hypot(end.x - start.x, end.y - start.y);

export function hitsMixBowl(point, bowl = MIX_BOWL) {
    const dx = (point.x - bowl.x) / bowl.radiusX;
    const dy = (point.y - bowl.y) / bowl.radiusY;
    return dx * dx + dy * dy <= 1;
}

export function startMixStroke(point, time) {
    return { samples: [{ ...point, time }], farthest: 0, reach: 0 };
}

export function endMixStroke(stroke) {
    return stroke?.reach >= rules.passTravelPx ? stroke.samples.slice(0, stroke.farthest + 1) : null;
}

/** Поворот считаем по уходу от дальней точки к началу хода, в том числе на дуге. */
export function moveMixStroke(stroke, point, time, bowl) {
    if (!hitsMixBowl(point, bowl)) return [null, null];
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

export function measureMixPass(samples, clump, bowl) {
    if (!Array.isArray(samples) || samples.length < 2) return null;
    if (!samples.every(point => hitsMixBowl(point, bowl) && Number.isFinite(point.time))) return null;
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
