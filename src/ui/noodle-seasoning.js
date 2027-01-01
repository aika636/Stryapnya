const FLIGHT = { start: .23, travel: .115, full: .38, taper: .59, end: .70 };
const SEGMENTS = 24;
const DROPS = 3;
const CHEESE_FLAKE_INTERVAL = .011;
const CREAM_STREAM = { mouthRadius: 1.08, landingRadius: .58, initialFall: .36 };
const CREAM_SPREAD = [
    { x: 0, y: 0, dx: 4, dy: 1, bend: -1.7 },
    { x: -1, y: 0, dx: -6, dy: 2, bend: 1.6 },
    { x: 2, y: -1, dx: 6, dy: -2, bend: -1.6 },
    { x: 2, y: 1, dx: 7, dy: 3, bend: 1.1 },
    { x: -2, y: 0, dx: -6, dy: -3, bend: -.8 },
];
const SAUCE_POOL_LOBES = [
    [0, 0, 5, 2.4, -.1], [-5, 1, 4, 1.6, -.5], [4, -2, 5, 1.7, .18],
    [6, 1, 3, 1.15, .31], [-8, 2, 2.6, .9, -.4], [1, 2.6, 3.3, .92, .35],
    [7, -3.1, 2.1, .77, -.2],
];

const COLORS = {
    chili_oil: { edge: '#903e22', body: '#c45d24', light: '#f5ae56', pool: '#b7521b', flake: '#8f2f1e', width: 3.2 },
    cooking_cream: { edge: '#dfc49a', body: '#f5e5c4', light: '#fff9e7', pool: '#ffefc9' },
    grated_parmesan: { edge: '#cc995b', body: '#f5d399', light: '#fff0c3', pool: '#f3d09a', width: 2.4 },
};

function flowAt(emission) {
    const opening = (emission - FLIGHT.start) / (FLIGHT.full - FLIGHT.start);
    const closing = (FLIGHT.end - emission) / (FLIGHT.end - FLIGHT.taper);
    return Math.max(0, Math.min(1, opening, closing));
}

function fallPoint(mouth, landing, distance, drift = 0) {
    const fall = distance * (.24 + .76 * distance);
    return {
        x: mouth.x + (landing.x - mouth.x + drift) * distance,
        y: mouth.y + (landing.y - mouth.y) * fall,
    };
}

function dot(ctx, point, width, height, color, angle = 0) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(point.x, point.y, width, height, angle, 0, Math.PI * 2);
    ctx.fill();
}

function ribbonBand(ctx, samples, left, right, color) {
    ctx.beginPath();
    const [first] = samples;
    ctx.moveTo(first.x + first.width * left, first.y + (first.pitch ?? 0) * left);
    for (const point of samples.slice(1)) {
        ctx.lineTo(point.x + point.width * left, point.y + (point.pitch ?? 0) * left);
    }
    for (const point of [...samples].reverse()) {
        ctx.lineTo(point.x + point.width * right, point.y + (point.pitch ?? 0) * right);
    }
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
}

function drawRibbon(ctx, samples, colors) {
    if (samples.length < 2) return;
    ribbonBand(ctx, samples, -1, 1, colors.edge);
    ribbonBand(ctx, samples, -.93, .66, colors.body);
    ribbonBand(ctx, samples, -.65, -.19, colors.light);
}

function drawCheeseFall(ctx, mouth, landing, progress, colors) {
    const interval = CHEESE_FLAKE_INTERVAL;
    const first = Math.max(0, Math.ceil((progress - FLIGHT.travel - FLIGHT.start) / interval));
    const last = Math.floor((Math.min(progress, FLIGHT.end) - FLIGHT.start) / interval);
    for (let index = first; index <= last; index++) {
        const emission = FLIGHT.start + index * interval;
        const flow = flowAt(emission);
        if (flow < .15 || flow < .5 && index % 2 === 0) continue;
        const distance = (progress - emission) / FLIGHT.travel;
        const drift = Math.sin(index * 3.7) * 11;
        const point = fallPoint(mouth, landing, distance, drift);
        point.y += drift * distance * .17;
        dot(ctx, point, .9 + .66 * Math.abs(Math.sin(index)), .42 + flow * .17,
            index % 3 ? colors.light : colors.body, index * 2 + distance * 3);
    }
}

function creamSample(mouth, landing, distance, flow, progress) {
    const horizontal = landing.x - mouth.x;
    const vertical = landing.y - mouth.y;
    const acceleration = 1 - CREAM_STREAM.initialFall;
    const fall = distance * (CREAM_STREAM.initialFall + acceleration * distance);
    const slope = vertical * (CREAM_STREAM.initialFall + 2 * acceleration * distance);
    const tangent = Math.hypot(horizontal, slope);
    const radius = CREAM_STREAM.mouthRadius + (CREAM_STREAM.landingRadius - CREAM_STREAM.mouthRadius) * distance;
    const ripple = 1 + .07 * Math.sin(distance * 17 - progress * 45);
    const thickness = radius * flow * ripple;
    return {
        x: mouth.x + horizontal * distance,
        y: mouth.y + vertical * fall,
        width: thickness * slope / tangent,
        pitch: -thickness * horizontal / tangent,
    };
}

export function drawSeasoningFall(ctx, id, mouth, landing, progress) {
    const colors = COLORS[id];
    if (id === 'grated_parmesan') {
        drawCheeseFall(ctx, mouth, landing, progress, colors);
        return;
    }
    const samples = [];
    for (let index = 0; index <= SEGMENTS; index++) {
        const distance = index / SEGMENTS;
        const emission = progress - distance * FLIGHT.travel;
        const flow = flowAt(emission);
        if (flow < .25) continue;
        if (id === 'cooking_cream') {
            samples.push(creamSample(mouth, landing, distance, flow, progress));
            continue;
        }
        const point = fallPoint(mouth, landing, distance);
        const ripple = 1 + .13 * Math.sin(distance * 23 + progress * 60);
        point.width = flow * colors.width * ripple / (1 + distance * 1.6);
        samples.push(point);
    }
    drawRibbon(ctx, samples, colors);
    if (colors.flake) {
        for (let index = 2; index < samples.length; index += 5) {
            const point = samples[index];
            dot(ctx, point, point.width * .32, .47, colors.flake, .6);
        }
    }
    for (let index = 0; index < DROPS; index++) {
        for (const emission of [FLIGHT.start + index * .014, FLIGHT.end - .032 + index * .016]) {
            const distance = (progress - emission) / FLIGHT.travel;
            if (distance < 0 || distance > 1) continue;
            const point = fallPoint(mouth, landing, distance, index - 1);
            dot(ctx, point, .8 - index * .13, 1.12 - index * .15, colors.body, -.45);
            dot(ctx, { x: point.x - .23, y: point.y - .26 }, .24, .38, colors.light, -.45);
        }
    }
}

function drawCreamSpread(ctx, landing, spread, colors, opaque) {
    const growth = Math.sqrt(spread);
    const opacity = ctx.globalAlpha;
    if (!opaque) ctx.globalAlpha = opacity * (.44 + .48 * spread);
    dot(ctx, landing, 3.6 * growth, 1.65 * growth, colors.pool, -.12);
    ctx.lineCap = 'round';
    for (const [index, trail] of CREAM_SPREAD.entries()) {
        const distance = Math.max(0, Math.min(1, (spread - index * .09) / .64));
        if (!distance) continue;
        const x = landing.x + trail.x * growth;
        const y = landing.y + trail.y * growth;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + trail.dx * distance * .5, y + trail.bend * distance,
            x + trail.dx * distance, y + trail.dy * distance);
        ctx.lineWidth = (.65 + growth * .86) * (1 - index * .075);
        ctx.strokeStyle = colors.pool;
        ctx.stroke();
    }
    if (!opaque) ctx.globalAlpha = opacity * .67;
    dot(ctx, { x: landing.x - .48, y: landing.y - .38 }, 1.6 * growth, .45 * growth, colors.light, -.12);
}

export function drawSeasoningSpread(ctx, id, landing, progress, opaque = false) {
    const colors = COLORS[id];
    const arrival = FLIGHT.start + FLIGHT.travel;
    const spread = Math.max(0, Math.min(1, (progress - arrival) / (FLIGHT.end - FLIGHT.start)));
    if (!spread) return;
    const growth = Math.sqrt(spread);
    ctx.save();
    if (id === 'grated_parmesan') {
        for (let index = 0; index < Math.ceil(spread * 24); index++) {
            const angle = index * 2.4;
            const distance = Math.sqrt(index + 1);
            const point = { x: landing.x + Math.cos(angle) * distance * 2.4,
                y: landing.y + Math.sin(angle) * distance * .9 };
            const rotation = index * 1.77 + Math.cos(index) * .5;
            dot(ctx, point, 1.12 + .34 * Math.abs(Math.sin(index)), .44,
                index % 3 ? colors.light : colors.edge, rotation);
        }
    } else if (id === 'cooking_cream') {
        drawCreamSpread(ctx, landing, spread, colors, opaque);
    } else {
        const opacity = ctx.globalAlpha;
        for (const [x, y, width, depth, angle] of SAUCE_POOL_LOBES) {
            const point = { x: landing.x + x * growth, y: landing.y + y * growth };
            if (!opaque) ctx.globalAlpha = opacity * .48;
            dot(ctx, point, width * growth, depth * growth, colors.pool, angle);
            if (!opaque) ctx.globalAlpha = opacity * .48 * (1 - spread * .42);
            dot(ctx, { x: point.x - width * .18 * growth, y: point.y - depth * .23 * growth },
                width * .38 * growth, depth * .21 * growth, colors.light, angle);
        }
    }
    ctx.restore();
}
