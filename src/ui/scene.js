import { PAL } from './atlas.js?v=0.3.0';
import { BALANCE } from '../core/balance.js?v=0.3.0';

export const W = 180, H = 240;
const CX = 90, OIL_Y = 155, BODY_Y = 200, UP_Y = 128, DOWN_Y = UP_Y + BALANCE.gesture.travelPx, IN = 14, PLATE = { x: 90, y: 124 }, PS = 2;
const M = { x: 24, y: 5, w: 132, h: 10 };
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export function drawCutMeter(ctx, state, viewTop = 0) {
    const y = viewTop + 25;
    ctx.fillStyle = PAL.ink; ctx.fillRect(22, y - 2, 136, 8);
    ctx.fillStyle = PAL.sand; ctx.fillRect(24, y, 132, 4);
    ctx.fillStyle = PAL.gold;
    ctx.fillRect(24, y, Math.round(132 * state.feed / state.p.length), 4);
}

export function drawMeter(ctx, st, viewTop = 0) {
    const y = viewTop + M.y;
    const p = st.p, fr = v => Math.round(M.w * clamp(v / p.tMax, 0, 1));
    const zs = fr(st.ws), ze = fr(st.we), oe = fr(st.we + p.overdoneSpan);
    ctx.fillStyle = PAL.ink; ctx.fillRect(M.x - 2, y - 2, M.w + 4, M.h + 4);
    const seg = (a, b, c) => { ctx.fillStyle = c; ctx.fillRect(M.x + a, y, b - a, M.h); };
    seg(0, zs, PAL.sand); seg(zs, ze, PAL.gold); seg(ze, oe, PAL.brown); seg(oe, M.w, PAL.wine);
    const rx = M.x + Math.round(M.w * st.doneness);
    ctx.fillStyle = PAL.ink; ctx.fillRect(rx - 2, y - 4, 5, M.h + 8);
    ctx.fillStyle = PAL.white; ctx.fillRect(rx - 1, y - 3, 3, M.h + 6);
    if (st.clump) {
        const k = 1 - (st.t - st.clump.at) / p.clump.ttl;
        ctx.fillStyle = PAL.ink; ctx.fillRect(M.x - 2, y + M.h + 2, M.w + 4, 5);
        ctx.fillStyle = PAL.orange; ctx.fillRect(M.x, y + M.h + 4, Math.round(M.w * clamp(k, 0, 1)), 2);
    }
}

export function createScene(atlas, { reduce = false, finaleSec = 3 } = {}) {
    let depthV = 0, time = 0, bubbles = [], fx = [], acc = 0, fxAcc = 0, basketY = UP_Y, bx = CX, tilt = 0, fin = null, shakeOff = [0, 0];
    let pr = { x: CX, y: UP_Y - IN, vx: 0, vy: 0 };

    // [x, y, масштаб] порции
    function portionPos() {
        if (!fin) return [pr.x, pr.y, 1];
        const t = fin.t, ex = PLATE.x, ey = PLATE.y - 22 * PS;
        if (t < 0.8) return [pr.x, pr.y, 1];
        if (t >= 1.4) return [ex, ey, PS];
        const k = (t - 0.8) / 0.6;
        return [pr.x + (ex - pr.x) * k, UP_Y - IN + (ey - UP_Y + IN) * k - Math.sin(k * Math.PI) * 14, 1 + (PS - 1) * k];
    }

    function sprite(ctx, name, x, y, sc, t) {
        if (sc === 1) return atlas.draw(ctx, name, x, y, t);
        ctx.save(); ctx.translate(Math.round(x), Math.round(y)); ctx.scale(sc, sc);
        atlas.draw(ctx, name, 0, 0, t); ctx.restore();
    }

    return {
        get finaleDone() { return !!fin && fin.t >= finaleSec; },
        get inFinale() { return !!fin; },
        reset() { bubbles = []; fx = []; fin = null; basketY = UP_Y; bx = CX; tilt = 0; pr = { x: CX, y: UP_Y - IN, vx: 0, vy: 0 }; shakeOff = [0, 0]; },
        // тряска корзиной: подпрыгивают палочки, брызги
        bump() { pr.vy -= 60; for (let i = 0; i < 2; i++) fx.push({ k: 'splash', x: bx + rnd(-14, 14), y: 142, age: 0, life: 0.3 }); },
        // одна палочка выпрыгивает на стол
        escape() {
            for (let i = 0; i < 3; i++) fx.push({ k: 'splash', x: bx + rnd(-16, 16), y: 140, age: 0, life: 0.3 });
            const d = Math.random() < 0.5 ? -1 : 1;
            fx.push({ k: 'stick', x: bx, y: 138, vx: d * rnd(30, 45), vy: -110, age: 0, life: 1e9 });
        },
        startFinale(result) { fin = { t: 0, outcome: result.outcome }; },
        events(list) {
            for (const e of list) {
                if (e.type === 'splash') fx.push({ k: 'splash', x: CX + rnd(-14, 14), y: 142, age: 0, life: 0.3 });
                else if (e.type === 'shaken') for (let i = 0; i < 4; i++) fx.push({ k: 'splash', x: pr.x + rnd(-14, 14), y: pr.y - rnd(0, 10), age: 0, life: 0.35 });
            }
        },
        update(dt, st, view) {
            time += dt;
            depthV = view.depth;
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
            for (const b of bubbles) { b.age += dt; b.y -= 14 * dt; }
            bubbles = bubbles.filter(b => b.age < b.life);
            if (fin) {
                fin.t += dt;
                const o = fin.outcome, bad = o === 'burnt' || o === 'monolith';
                if (fin.t >= 1.4 && fin.t < finaleSec) {
                    fxAcc += dt;
                    const every = o === 'golden' ? 0.1 : bad ? 0.12 : 0.2;
                    while (fxAcc >= every) {
                        fxAcc -= every;
                        const k = o === 'golden' ? 'spark' : bad ? 'smoke' : 'steam';
                        fx.push({ k, x: PLATE.x + rnd(-30, 30), y: PLATE.y - (k === 'spark' ? rnd(30, 90) : 40), age: 0, life: k === 'spark' ? 0.35 : 0.9 });
                    }
                }
                const sh = bad && !reduce && fin.t >= 1.4 && fin.t < 1.6;
                shakeOff = sh ? [Math.round(rnd(-2, 2)), Math.round(rnd(-2, 2))] : [0, 0];
            }
            for (const f of fx) {
                f.age += dt;
                if (f.k === 'smoke' || f.k === 'steam') f.y -= 16 * dt;
                else if (f.k === 'stick' && f.y < 190) { f.vy += 300 * dt; f.x += f.vx * dt; f.y += f.vy * dt; if (f.y >= 190) { f.y = 190; f.vx = f.vy = 0; } }
            }
            fx = fx.filter(f => f.age < f.life);
        },
        draw(ctx, st, viewTop = 0) {
            ctx.setTransform(1, 0, 0, 1, shakeOff[0], shakeOff[1]);
            ctx.imageSmoothingEnabled = false;
            ctx.clearRect(-4, -4, W + 8, H + 8);
            atlas.draw(ctx, 'bg.kitchen', 0, 0, time);
            const dy = fin ? Math.round(clamp((fin.t - 0.5) * 400, 0, 200)) : 0;
            const down = depthV > 0.5;
            if (!fin || fin.t < 1) {
                ctx.save(); ctx.translate(0, dy);
                atlas.draw(ctx, 'oil', CX, OIL_Y, time);
                ctx.save(); ctx.translate(Math.round(bx), Math.round(basketY)); ctx.rotate(tilt);
                atlas.draw(ctx, down ? 'basket.down' : 'basket.up', 0, 0, time);
                ctx.restore();
                if (!fin || fin.t < 0.8) {
                    const z = st.phase === 'ready' ? 'raw' : (fin ? fin.outcome : st.zone);
                    atlas.draw(ctx, 'fries.' + z, Math.round(pr.x), Math.round(pr.y), time);
                    if (st.clump) atlas.draw(ctx, 'fries.clump', Math.round(pr.x + Math.sin(time * 30) * 1.5), Math.round(pr.y) - 8, time);
                }
                atlas.draw(ctx, 'fryer.body', CX, BODY_Y, time);
                ctx.restore();
            }
            if (fin && fin.t >= 0.8) {
                sprite(ctx, 'plate', PLATE.x, PLATE.y, PS, time);
                const [px, py, sc] = portionPos();
                sprite(ctx, 'fries.' + fin.outcome, px, py, sc, time);
            }
            if (!fin) for (const b of bubbles) atlas.draw(ctx, 'bubble', b.x, Math.round(b.y), b.age);
            for (const f of fx) {
                if (f.k !== 'stick') atlas.draw(ctx, f.k, f.x, Math.round(f.y), f.age);
                else if (!fin) {
                    const x = Math.round(f.x), y = Math.round(f.y);
                    ctx.fillStyle = PAL.ink; ctx.fillRect(x - 4, y - 2, 8, 4);
                    ctx.fillStyle = PAL.gold; ctx.fillRect(x - 3, y - 1, 6, 2);
                }
            }
            if (!fin) drawMeter(ctx, st, viewTop);
        },
    };
}
