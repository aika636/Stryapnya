import { PAL } from './atlas.js?v=0.13.2';
import { resetScene, snapToScenePixel } from './scene-canvas.js?v=0.13.2';
import { drawBasketBack, drawBasketFood, drawBasketFront } from './fryer-basket.js?v=0.13.2';

export const W = 180, H = 240;
const CX = 90, OIL_Y = 155, BODY_Y = 200, UP_Y = 128, DOWN_Y = 165;
const OIL_SURFACE_Y = 149;
const BASIN_FRONT_Y = 159;
const OIL_OVERLAY_ALPHA = 0.24;
const WET_MESH_ALPHA = 0.45;
const TOSS_SEC = 0.32;
const PILE_HOP_PX = 1;
const FLIGHT_BASE_Y = -5;
const FLIGHT_SCALE = 0.6;
const DOUGHNUT_OIL_LIFT_PX = 5;
const DOUGHNUT_WATERLINE_PROFILE = 0.88;
const DOUGHNUT_MIN_FLIP_SCALE = 0.65;
const RAW_STICK_SCALE = 0.39;
const RAW_STICK_SEATS = [
    { x: -5, y: -8, angle: -0.22 }, { x: 5, y: -8, angle: 0.48 },
    { x: -2, y: -6, angle: 0.10 }, { x: 5, y: -4, angle: -0.28 },
    { x: -5, y: -3, angle: 0.28 },
];
const FRY_FLIGHTS = [
    { x: -8, drift: -1, height: 2, angle: -0.4 },
    { x: -3, drift: -2, height: 4, angle: -0.25 },
    { x: 3, drift: 1, height: 3, angle: 0.35 },
    { x: 6, drift: 2, height: 2, angle: 0.4 },
];
export const FRYER_GRIP = { x: CX, y: UP_Y - 14 };
const METER = { x: 24, top: 10, width: 132, height: 10 };
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

function fryFrames(atlas, zone) {
    return [0, 1, 2].map(index => `fry.${zone}.${index}`).filter(frame => atlas.has?.(frame));
}

function drawFryToss(ctx, atlas, toss, arc) {
    for (const [index, flight] of FRY_FLIGHTS.entries()) {
        ctx.save();
        ctx.translate(snapToScenePixel(flight.x + flight.drift * arc),
            snapToScenePixel(FLIGHT_BASE_Y - flight.height * arc));
        ctx.rotate(flight.angle * arc);
        ctx.scale(FLIGHT_SCALE, FLIGHT_SCALE);
        atlas.draw(ctx, toss.frames[index % toss.frames.length], 0, 0);
        ctx.restore();
    }
}

function drawRawSticks(ctx, atlas, frames) {
    if (!frames?.length || !frames.every(frame => atlas.has(frame))) return false;
    for (const [index, frame] of frames.entries()) {
        const { x, y, angle } = RAW_STICK_SEATS[index];
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        ctx.scale(RAW_STICK_SCALE, RAW_STICK_SCALE);
        atlas.draw(ctx, frame, 0, 0);
        ctx.restore();
    }
    return true;
}

function clipRows(ctx, top, bottom) {
    ctx.beginPath();
    ctx.rect(0, top, W, bottom - top);
    ctx.clip();
}

function basketTransform(ctx, x, y, angle) {
    ctx.translate(snapToScenePixel(x), snapToScenePixel(y));
    ctx.rotate(angle);
}

function drawFrontMesh(ctx, atlas, x, y, angle, top, bottom, opacity = 1) {
    ctx.save();
    clipRows(ctx, top, bottom);
    ctx.globalAlpha *= opacity;
    basketTransform(ctx, x, y, angle);
    drawBasketFront(ctx, atlas, 0, 0);
    ctx.restore();
}

export function drawMeter(ctx, st, viewTop = 0) {
    const { x, top, width, height } = METER;
    const y = viewTop + top;
    const { tMax, overdoneSpan, clump } = st.p;
    const position = seconds => Math.round(width * clamp(seconds / tMax, 0, 1));
    const goldenStart = position(st.ws);
    const goldenEnd = position(st.we);
    const overdoneEnd = position(st.we + overdoneSpan);
    ctx.fillStyle = PAL.ink;
    ctx.fillRect(x - 2, y - 2, width + 4, height + 4);
    function segment(start, end, color) {
        ctx.fillStyle = color;
        ctx.fillRect(x + start, y, end - start, height);
    }
    segment(0, goldenStart, PAL.sand);
    segment(goldenStart, goldenEnd, PAL.gold);
    segment(goldenEnd, overdoneEnd, PAL.brown);
    segment(overdoneEnd, width, PAL.wine);
    const cursorX = x + Math.round(width * st.doneness);
    ctx.fillStyle = PAL.ink;
    ctx.fillRect(cursorX - 2, y - 4, 5, height + 8);
    ctx.fillStyle = PAL.white;
    ctx.fillRect(cursorX - 1, y - 3, 3, height + 6);
    if (st.clump) {
        const remaining = 1 - (st.t - st.clump.at) / clump.ttl;
        ctx.fillStyle = PAL.ink;
        ctx.fillRect(x - 2, y + height + 2, width + 4, 5);
        ctx.fillStyle = PAL.orange;
        ctx.fillRect(x, y + height + 4, Math.round(width * clamp(remaining, 0, 1)), 2);
    }
}

export function createScene(atlas, { reduce = false } = {}) {
    let flipAge = TOSS_SEC;
    let time = 0, bubbles = [], fx = [], acc = 0;
    let basketX = CX, basketY = UP_Y, tilt = 0;
    let toss = null;

    return {
        reset() {
            bubbles = [];
            fx = [];
            acc = 0;
            toss = null;
            basketX = CX;
            basketY = UP_Y;
            tilt = 0;
        },
        bump(zone) {
            const frames = !reduce && fryFrames(atlas, zone);
            if (frames?.length) toss = { frames, age: 0 };
            for (let i = 0; i < 2; i++) fx.push({ k: 'splash', x: basketX + rnd(-14, 14), y: 142, age: 0, life: 0.3 });
        },
        escape(zone) {
            for (let i = 0; i < 3; i++) fx.push({ k: 'splash', x: basketX + rnd(-16, 16), y: 140, age: 0, life: 0.3 });
            const direction = Math.random() < 0.5 ? -1 : 1;
            fx.push({ k: 'stick', frame: fryFrames(atlas, zone)[0], x: basketX, y: 138,
                vx: direction * rnd(30, 45), vy: -110, age: 0, life: Infinity });
        },
        events(list, { lowered, zone } = {}) {
            const shaken = list.some(event => event.type === 'shaken');
            if (!reduce && (lowered || shaken)) {
                const frames = fryFrames(atlas, zone);
                if (frames.length) toss = { frames, age: 0 };
            }
            for (const event of list) {
                if (event.type === 'splash') fx.push({ k: 'splash', x: CX + rnd(-14, 14), y: 142, age: 0, life: 0.3 });
                else if (event.type === 'shaken') {
                    for (let i = 0; i < 4; i++) fx.push({ k: 'splash', x: basketX + rnd(-14, 14),
                        y: OIL_SURFACE_Y - rnd(0, 7), age: 0, life: 0.35 });
                }
            }
        },
        update(dt, st, view) {
            time += dt;
            if (st.phase === 'ready') flipAge = TOSS_SEC;
            if (!reduce && st.p.product === 'doughnuts' && st.events.some(event => event.type === 'shaken')) flipAge = 0;
            flipAge = Math.min(TOSS_SEC, flipAge + dt);
            if (toss) {
                toss.age += dt;
                if (toss.age >= TOSS_SEC) toss = null;
            }
            basketY = UP_Y + (DOWN_Y - UP_Y) * view.depth;
            const nextX = CX + view.dx;
            if (dt > 0 && !reduce) {
                const targetTilt = clamp((nextX - basketX) / dt * 0.004, -0.15, 0.15);
                tilt += (targetTilt - tilt) * Math.min(1, dt * 12);
            }
            basketX = nextX;
            if (!reduce && st.phase === 'frying') {
                const near = Math.max(0, 1 - Math.abs(st.t - st.center) / 6);
                acc += (2 + 14 * near) * dt;
                while (acc >= 1) {
                    acc--;
                    const x = clamp(basketX + rnd(-16, 16), CX - 23, CX + 23);
                    bubbles.push({ x, y: OIL_Y + 2, age: 0, life: rnd(0.4, 0.8) });
                }
            }
            let liveBubbles = 0;
            for (const bubble of bubbles) {
                bubble.age += dt;
                bubble.y -= 14 * dt;
                if (bubble.age >= bubble.life) continue;
                bubbles[liveBubbles] = bubble;
                liveBubbles++;
            }
            bubbles.length = liveBubbles;
            let liveEffects = 0;
            for (const effect of fx) {
                effect.age += dt;
                if (effect.k === 'stick' && effect.y < 190) {
                    effect.vy += 300 * dt;
                    effect.x += effect.vx * dt;
                    effect.y += effect.vy * dt;
                    if (effect.y >= 190) {
                        effect.y = 190;
                        effect.vx = 0;
                        effect.vy = 0;
                    }
                }
                if (effect.age >= effect.life) continue;
                fx[liveEffects] = effect;
                liveEffects++;
            }
            fx.length = liveEffects;
        },
        draw(ctx, st, viewTop = 0, background = true, rawSticks) {
            if (background) {
                resetScene(ctx);
                ctx.clearRect(0, 0, W, H);
                atlas.draw(ctx, 'bg.kitchen', 0, 0, time);
            }
            atlas.draw(ctx, 'oil', CX, OIL_Y, time);
            atlas.draw(ctx, 'fryer.body', CX, BODY_Y, time);
            ctx.save();
            clipRows(ctx, 0, BASIN_FRONT_Y);
            basketTransform(ctx, basketX, basketY, tilt);
            drawBasketBack(ctx, atlas, 0, 0);
            ctx.restore();

            const zone = st.phase === 'ready' ? 'raw' : st.zone;
            const tossProgress = toss ? toss.age / TOSS_SEC : 0;
            const arc = 4 * tossProgress * (1 - tossProgress);
            const hop = Math.round(PILE_HOP_PX * arc);
            const clumped = zone !== 'monolith' && Boolean(st.clump || st.result?.missed);
            ctx.save();
            clipRows(ctx, 0, BASIN_FRONT_Y);
            basketTransform(ctx, basketX, basketY, tilt);
            if (st.p.product === 'doughnuts') {
                // У дна корзины передний борт ванны перекрывает масло.
                const immersion = (basketY - UP_Y) / (DOWN_Y - UP_Y);
                const flip = flipAge / TOSS_SEC;
                const profile = DOUGHNUT_MIN_FLIP_SCALE + (1 - DOUGHNUT_MIN_FLIP_SCALE) * Math.abs(2 * flip - 1);
                const wetProfile = 1 - (1 - DOUGHNUT_WATERLINE_PROFILE) * immersion;
                ctx.translate(0, -DOUGHNUT_OIL_LIFT_PX * immersion);
                ctx.scale(1, profile * wetProfile);
                atlas.draw(ctx, `fryer.doughnuts.${zone === 'monolith' ? 'burnt' : zone}`, 0, 0);
            } else {
                const nuggets = st.p.product === 'nuggets';
                const stage = nuggets && zone === 'monolith' ? 'burnt' : zone;
                const laidSticks = stage === 'raw' && !nuggets && !clumped && drawRawSticks(ctx, atlas, rawSticks);
                if (!laidSticks) {
                    drawBasketFood(ctx, atlas, clumped && !nuggets ? 'clump' : stage, 0, nuggets ? 0 : -hop, nuggets ? 'nuggets' : 'fries');
                }
                if (toss && !nuggets) drawFryToss(ctx, atlas, toss, arc);
            }
            ctx.restore();

            ctx.save();
            clipRows(ctx, OIL_SURFACE_Y, BASIN_FRONT_Y);
            ctx.globalAlpha *= OIL_OVERLAY_ALPHA;
            atlas.draw(ctx, 'oil', CX, OIL_Y, time);
            ctx.restore();
            for (const bubble of bubbles) atlas.draw(ctx, 'bubble', bubble.x, Math.round(bubble.y), bubble.age);
            if (reduce && st.phase === 'frying') atlas.draw(ctx, 'bubble', basketX - 10, OIL_SURFACE_Y, 0);
            if (st.phase === 'frying' && st.zone !== 'raw') {
                atlas.draw(ctx, st.zone === 'burnt' ? 'smoke' : 'steam', basketX + 8, OIL_SURFACE_Y - 4, reduce ? 0 : time);
            }
            drawFrontMesh(ctx, atlas, basketX, basketY, tilt, 0, OIL_SURFACE_Y);
            drawFrontMesh(ctx, atlas, basketX, basketY, tilt, OIL_SURFACE_Y, BASIN_FRONT_Y, WET_MESH_ALPHA);
            for (const effect of fx) {
                if (effect.k !== 'stick') atlas.draw(ctx, effect.k, effect.x, Math.round(effect.y), effect.age);
                else if (effect.frame) {
                    ctx.save();
                    ctx.translate(snapToScenePixel(effect.x), snapToScenePixel(effect.y));
                    ctx.rotate(Math.PI / 2);
                    atlas.draw(ctx, effect.frame, 0, 0);
                    ctx.restore();
                } else {
                    atlas.draw(ctx, 'heat.oil_drop', effect.x, effect.y, effect.age);
                }
            }
            drawMeter(ctx, st, viewTop);
        },
    };
}
