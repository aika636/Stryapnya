import { PAL } from './atlas.js?v=0.10.0';
import { BALANCE } from '../core/balance.js?v=0.10.0';
import { resetScene, snapToScenePixel } from './scene-canvas.js?v=0.10.0';

export const W = 180, H = 240;
const CX = 90, OIL_Y = 155, BODY_Y = 200, UP_Y = 128, DOWN_Y = UP_Y + BALANCE.gesture.travelPx, IN = 14;
const OIL_SURFACE_Y = 153;
const TOSS_SEC = 0.32;
const PILE_HOP_PX = 2;
const FRY_FLIGHTS = [
    { x: -8, drift: -9, height: 17, angle: -0.9 },
    { x: -3, drift: -5, height: 25, angle: -0.45 },
    { x: 3, drift: 6, height: 21, angle: 0.65 },
    { x: 8, drift: 10, height: 16, angle: 0.9 },
];
export const FRYER_GRIP = { x: CX, y: UP_Y - IN };
const METER = { x: 24, top: 10, width: 132, height: 10 };
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

function fryFrames(atlas, zone) {
    return [0, 1, 2].map(index => `fry.${zone}.${index}`).filter(frame => atlas.has?.(frame));
}

function drawFryToss(ctx, atlas, toss, x, y) {
    const progress = toss.age / TOSS_SEC;
    const arc = 4 * progress * (1 - progress);
    for (const [index, flight] of FRY_FLIGHTS.entries()) {
        ctx.save();
        ctx.translate(snapToScenePixel(x + flight.x + flight.drift * arc), snapToScenePixel(y - flight.height * arc));
        ctx.rotate(flight.angle * arc);
        atlas.draw(ctx, toss.frames[index % toss.frames.length], 0, 0);
        ctx.restore();
    }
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
    let time = 0, bubbles = [], fx = [], acc = 0, basketY = UP_Y, bx = CX, tilt = 0;
    let pr = { x: CX, y: UP_Y - IN, vx: 0, vy: 0 };
    let toss = null;

    return {
        reset() { bubbles = []; fx = []; toss = null; basketY = UP_Y; bx = CX; tilt = 0; pr = { x: CX, y: UP_Y - IN, vx: 0, vy: 0 }; },
        // тряска корзиной: подпрыгивают палочки, брызги
        bump(zone) {
            if (!reduce && !fryFrames(atlas, zone).length) pr.vy -= 60;
            for (let i = 0; i < 2; i++) fx.push({ k: 'splash', x: bx + rnd(-14, 14), y: 142, age: 0, life: 0.3 });
        },
        // одна палочка выпрыгивает на стол
        escape() {
            for (let i = 0; i < 3; i++) fx.push({ k: 'splash', x: bx + rnd(-16, 16), y: 140, age: 0, life: 0.3 });
            const d = Math.random() < 0.5 ? -1 : 1;
            fx.push({ k: 'stick', x: bx, y: 138, vx: d * rnd(30, 45), vy: -110, age: 0, life: 1e9 });
        },
        events(list, { lowered, zone } = {}) {
            const shaken = list.some(event => event.type === 'shaken');
            if (!reduce && (lowered || shaken)) {
                const frames = fryFrames(atlas, zone);
                if (frames.length) toss = { frames, age: 0 };
            }
            for (const e of list) {
                if (e.type === 'splash') fx.push({ k: 'splash', x: CX + rnd(-14, 14), y: 142, age: 0, life: 0.3 });
                else if (e.type === 'shaken') for (let i = 0; i < 4; i++) fx.push({ k: 'splash', x: pr.x + rnd(-14, 14), y: pr.y - rnd(0, 10), age: 0, life: 0.35 });
            }
        },
        update(dt, st, view) {
            time += dt;
            if (toss) {
                toss.age += dt;
                if (toss.age >= TOSS_SEC) toss = null;
            }
            basketY = UP_Y + (DOWN_Y - UP_Y) * view.depth;
            const nbx = CX + view.dx;
            if (dt > 0) tilt += (clamp((nbx - bx) / dt * 0.004, -0.15, 0.15) - tilt) * Math.min(1, dt * 12);
            bx = nbx;
            // порция на пружинке за корзиной
            const tx = bx, ty = basketY - IN;
            for (let left = dt; left > 0; left -= 0.01) {
                const h = Math.min(0.01, left);
                pr.vx += (500 * (tx - pr.x) - 22 * pr.vx) * h; pr.vy += (500 * (ty - pr.y) - 22 * pr.vy) * h;
                pr.x += pr.vx * h; pr.y += pr.vy * h;
            }
            pr.x = clamp(pr.x, tx - 8, tx + 8); pr.y = clamp(pr.y, ty - 8, ty + 8);
            if (st.phase === 'frying') {
                const near = Math.max(0, 1 - Math.abs(st.t - st.center) / 6);
                acc += (2 + 14 * near) * dt;
                while (acc >= 1) { acc--; bubbles.push({ x: CX + rnd(-24, 24), y: OIL_Y - 2, age: 0, life: rnd(0.4, 0.8) }); }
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
        draw(ctx, st, viewTop = 0, background = true) {
            if (background) {
                resetScene(ctx);
                ctx.clearRect(0, 0, W, H);
                atlas.draw(ctx, 'bg.kitchen', 0, 0, time);
            }
            atlas.draw(ctx, 'oil', CX, OIL_Y, time);
            atlas.draw(ctx, 'fryer.body', CX, BODY_Y, time);
            // Задний борт остаётся позади корзины, погружённую часть закрывает масло.
            ctx.save();
            ctx.beginPath();
            ctx.rect(0, 0, W, OIL_SURFACE_Y);
            ctx.clip();
            ctx.save(); ctx.translate(Math.round(bx), Math.round(basketY)); ctx.rotate(tilt);
            atlas.draw(ctx, 'basket.up', 0, 0, time);
            ctx.restore();
            const zone = st.phase === 'ready' ? 'raw' : st.zone;
            const tossProgress = toss ? toss.age / TOSS_SEC : 0;
            const hop = Math.round(PILE_HOP_PX * 4 * tossProgress * (1 - tossProgress));
            atlas.draw(ctx, 'fries.' + zone, Math.round(pr.x), Math.round(pr.y) - hop, time);
            if (st.clump) atlas.draw(ctx, 'fries.clump', Math.round(pr.x + Math.sin(time * 30) * 1.5), Math.round(pr.y) - 8, time);
            if (toss) drawFryToss(ctx, atlas, toss, pr.x, pr.y);
            ctx.restore();
            for (const b of bubbles) atlas.draw(ctx, 'bubble', b.x, Math.round(b.y), b.age);
            for (const f of fx) {
                if (f.k !== 'stick') atlas.draw(ctx, f.k, f.x, Math.round(f.y), f.age);
                else {
                    const x = Math.round(f.x), y = Math.round(f.y);
                    ctx.fillStyle = PAL.ink; ctx.fillRect(x - 4, y - 2, 8, 4);
                    ctx.fillStyle = PAL.gold; ctx.fillRect(x - 3, y - 1, 6, 2);
                }
            }
            drawMeter(ctx, st, viewTop);
        },
    };
}
