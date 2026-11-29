import { POT } from '../core/gesture.js?v=0.7.0';
import { potHasFoam, potIsCalm } from '../core/pot.js?v=0.7.0';
import { PAL } from './atlas.js?v=0.7.0';

const BROTH_COLORS = { raw: PAL.sand, pale: PAL.tan, golden: PAL.gold, overdone: PAL.brown, burnt: PAL.dark, monolith: PAL.ink };
const VEGETABLES = [[79, 154, PAL.orange], [93, 152, PAL.cream], [98, 156, PAL.teal], [87, 157, PAL.orange]];
const BUBBLES = [[83, 157], [98, 158], [90, 154], [76, 157], [104, 157]];
const VAPOR = [[90, 149], [81, 145], [99, 143], [88, 139]];
const CALM_BOIL_SCALE = 0.2;
const GRATE_BOTTOM_Y = 193;

function drawFoam(ctx, time) {
    const drip = Math.floor(time * 6) % 4;
    ctx.fillStyle = PAL.sand;
    ctx.fillRect(72, 156, 36, 5);
    ctx.fillRect(72, 161, 5, 6 + drip);
    ctx.fillRect(103, 160, 5, 9 - drip);
    ctx.fillStyle = PAL.cream;
    ctx.fillRect(74, 155, 10, 4);
    ctx.fillRect(86, 154, 9, 5);
    ctx.fillRect(97, 155, 9, 4);
    ctx.fillRect(73, 160, 2, 5 + drip);
    ctx.fillRect(104, 160, 2, 8 - drip);
}

function drawBoil(ctx, atlas, state, time, burnt, reduce) {
    const progress = Math.min(1, state.t / state.ws);
    const strength = potIsCalm(state) ? progress * CALM_BOIL_SCALE : progress;
    const animation = reduce ? 0 : time;
    for (const [index, [x, y]] of BUBBLES.entries()) {
        if (index >= BUBBLES.length * strength) break;
        atlas.draw(ctx, 'bubble', x, y, animation * (0.45 + strength) + index * 0.13);
    }
    for (const [index, [x, y]] of VAPOR.entries()) {
        if (index >= VAPOR.length * strength) break;
        atlas.draw(ctx, burnt ? 'smoke' : 'steam', x, y, animation + index * 0.19);
    }
    if (potHasFoam(state)) drawFoam(ctx, animation);
}

export function drawPot(ctx, atlas, state, position, time, reduce) {
    const { x, y } = POT.burner;
    if (state.phase === 'frying') atlas.draw(ctx, 'flame', x, GRATE_BOTTOM_Y, reduce ? 0 : time);
    ctx.save();
    ctx.translate(Math.round(position.x - x), Math.round(position.y - y));
    atlas.draw(ctx, 'station.pot', x, y);
    ctx.fillStyle = BROTH_COLORS[state.zone];
    ctx.fillRect(77, 151, 26, 10);
    ctx.fillRect(73, 153, 34, 6);
    const burnt = state.zone === 'burnt' || state.zone === 'monolith';
    for (const [x, y, color] of VEGETABLES) {
        ctx.fillStyle = burnt ? PAL.ink : color;
        ctx.fillRect(x, y, 3, 2);
    }
    if (state.phase === 'frying') drawBoil(ctx, atlas, state, time, burnt, reduce);
    ctx.restore();
}
