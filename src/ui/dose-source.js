import { DOSE_GRIP } from './dose-controls.js?v=0.11.0';
import { snapToScenePixel } from './scene-canvas.js?v=0.11.0';

const TILT_STEPS = 12;
const HAND_Y = 137;
const MAX_LIFT_PX = 24;
const MAYONNAISE_TILT_DROP_PX = 12;
const PEA_CUP_ANGLE = 1.48;
const MAYONNAISE_ANGLE = 1.9;
const PITCHER_REST_DROP_PX = 12;
const PITCHER_REACH_TILT = 0.32;
const PITCHER_RETURN_FRACTION = 0.58;
const SOY_TILT = { horizontal: Math.PI / 2, extra: 0.72 };
const LEGACY_ANGLE = 0.94;
const CUPCAKE_JUG_ANGLE = -0.86;
const DRINK_SOURCES = new Set(['water', 'syrup', 'punch']);
const SYRUP_WALL = [[-6, -8], [19, -8], [24, -8], [20, -5], [18, 12], [14, 17], [-2, 17], [-5, 12]];
const SYRUP_REST_LEVEL = -0.5;
const SYRUP_EMPTY_DEPTH_PX = 12;
const SYRUP_REACH_TILT = 0.56;
const SAME_JUG = { lipX: 42, lipY: -33, angle: 1 };
const SAME_PACKET = { lipX: 29, lipY: -31, angle: 1.08 };
export const BATTER_BOWL = { lipX: 38, lipY: -9, angle: 0.86, poses: TILT_STEPS };
const BATTER_BOWL_REST = { x: 41, y: 145, contactX: 12, contactY: 10, radiusX: 13, radiusY: 2.5 };
const MOON_MILK_REST = { x: 46, y: 143, contactX: 20, contactY: 7, radiusX: 15, radiusY: 2.5 };
const CHOCOLATE_REST = { x: 70, y: 130, contactX: 13, contactY: 14, radiusX: 12, radiusY: 2.5 };
// Контуры горловины и корпуса в пикселях спрайта, по обе стороны переднего ободка.
const CHOCOLATE_OPENING = [[23, 9], [26, 6], [36, 3], [49, 4], [59, 5], [70, 5], [76, 8],
    [68, 9], [62, 11], [55, 13], [45, 14], [34, 14], [27, 12]];
const CHOCOLATE_BODY = [[24, 15], [31, 17], [42, 18], [54, 17], [64, 13], [72, 11],
    [67, 19], [66, 27], [68, 38], [67, 45], [63, 49], [55, 53], [44, 54], [32, 53],
    [24, 50], [19, 45], [17, 40], [18, 33], [21, 24]];
const CHOCOLATE_GLASS_PIVOT = { x: 20, y: 15 };
const CHOCOLATE_FULL_LEVEL_Y = -3.5;
const CHOCOLATE_LEVEL_DROP_PX = 7;
const CHOCOLATE_REACH_TILT = 0.62;
const SOURCES = {
    soy_sauce: { oldLip: [0, -24], body: '#62220E', light: '#BC5428', edge: '#391216' },
    ramen_broth: { oldLip: [25.5, -33], body: '#C56F24', light: '#FFCE63', edge: '#863B22' },
    milkshake: { oldLip: [24, -33], body: '#ED819D', light: '#FFD3DB', edge: '#BC586D' },
    coffee: { oldLip: [25.5, -33], body: '#5D2F1E', light: '#A86437', edge: '#351C19' },
    mash_milk: { ...SAME_JUG, oldLip: [19, -13], body: '#F6E9CE', light: '#FFFDF0', edge: '#C8C9B9' },
    cupcake_batter: { oldLip: [-16, -21], body: '#EFD19A', light: '#FFF3D2', edge: '#BB8F56' },
    donut_glaze: { oldLip: [-18, -10], body: '#F2DFC1', light: '#FFFAE3', edge: '#D5B482' },
    buttercream: { oldLip: [-13, -2], body: '#E9808D', light: '#FFC0B4', edge: '#A64A61' },
    sushi_rice: { oldLip: [11, -15], body: '#E8DBBB', light: '#FFF7E4', edge: '#BCAB83', grains: true },
    caesar_dressing: { oldLip: [15, -17], body: '#E6D1A5', light: '#FFF0CD', edge: '#B49972' },
    peas: { oldLip: [15.5, -19] },
    mayonnaise: { oldLip: [13.5, -23], body: '#F3E2AE', light: '#FFF6D6', edge: '#BFA16D' },
    pancake_batter: { oldLip: [17, -11], body: '#EFD19A', light: '#FFF2C7', edge: '#C79658' },
    maple: { oldLip: [10, -23], body: '#D56B0D', light: '#FFD26A', edge: '#873704' },
    milk: { ...SAME_JUG, oldLip: [19, -13], body: '#F6E9CE', light: '#FFFDF0', edge: '#C8C9B9' },
    semolina: { ...SAME_PACKET, oldLip: [17, -15], body: '#E8C387', light: '#FFF0BB', edge: '#B68B58', grains: true },
    batter: { ...BATTER_BOWL, oldLip: [28, 4], body: '#EAC387', light: '#FFF0C2', edge: '#A97542' },
    sugar: { ...SAME_PACKET, oldLip: [17, -15], body: '#F3E4CF', light: '#FFFAE3', edge: '#BDB7A5', grains: true },
    water: { lipX: 38, lipY: -33, angle: 0.88, oldLip: [5, -19], body: '#A9DCE2', light: '#EBFBF3', edge: '#6097A9' },
    syrup: { oldLip: [14, -14], oldGrip: [-12, -6], body: '#DEA12E', light: '#FFDB76', edge: '#A26429' },
    chocolate: { oldLip: [18, -11], oldGrip: [-13, 0], body: '#92523B', light: '#CD9270', edge: '#542C26' },
    punch: { oldLip: [18, -12], oldGrip: [-18, -6], body: '#CE6838', light: '#FFAE68', edge: '#8E3B28' },
};

export function doseMaterial(source) {
    return SOURCES[source];
}

function pitcherPose(source, targetX, tilt) {
    const [lipX, lipY] = SOURCES[source].oldLip;
    const reach = Math.min(1, tilt / PITCHER_REACH_TILT);
    const angle = source === 'soy_sauce' ? reach * SOY_TILT.horizontal + tilt * SOY_TILT.extra : tilt * LEGACY_ANGLE;
    const offsetX = lipX * Math.cos(angle) - lipY * Math.sin(angle);
    const offsetY = lipX * Math.sin(angle) + lipY * Math.cos(angle);
    const bend = 2 + 4 * tilt;
    const pourX = targetX - bend - offsetX;
    const x = snapToScenePixel(DOSE_GRIP.x + (pourX - DOSE_GRIP.x) * reach);
    const restDrop = source === 'soy_sauce' ? 0 : PITCHER_REST_DROP_PX;
    const y = snapToScenePixel(DOSE_GRIP.y + restDrop * (1 - tilt));
    return { x, y, angle, nose: { x: x + offsetX, y: y + offsetY, bend } };
}

// Внутренняя стенка кувшина в координатах относительно ручки.
const SHAKE_WALL = [[-18, -30], [16, -30], [24, -33], [18, -26], [14, 3], [9, 5], [-10, 5], [-16, 3]];
const SHAKE_FULL_Y = -15;
const SHAKE_LEVEL_DROP = 12;
const SHAKE_POUR_TILT = 0.62;
const SHAKE_FOAM = [[-13, 1], [-7, 0], [-4, 2], [1, 1], [6, 0], [9, 2], [14, 1]];

function drawPitcherLiquid(ctx, pose, tilt, amount) {
    const restLevel = SHAKE_FULL_Y + SHAKE_LEVEL_DROP * Math.min(1, amount);
    const reach = Math.min(1, tilt / SHAKE_POUR_TILT);
    const lip = pose.nose.y - pose.y;
    const level = snapToScenePixel(restLevel + (lip - restLevel) * reach);
    ctx.save();
    ctx.beginPath();
    for (const [x, y] of SHAKE_WALL) ctx.lineTo(x, y);
    ctx.closePath();
    ctx.clip();
    ctx.fillStyle = '#C5C5D8';
    ctx.fillRect(-18, -33, 42, 39);
    ctx.save();
    // Стенка поворачивается, а поверхность напитка остаётся горизонтальной.
    ctx.rotate(-pose.angle);
    ctx.fillStyle = '#F498B1';
    ctx.fillRect(-40, level, 80, 46);
    ctx.fillStyle = '#FFBED1';
    ctx.fillRect(-40, level, 80, 3);
    ctx.fillStyle = '#FFF1EA';
    for (const [x, y] of SHAKE_FOAM) ctx.fillRect(x, level + y, 1.5, 0.5);
    ctx.restore();
    ctx.fillStyle = '#FFFFFF55';
    ctx.fillRect(-14, -30, 2, 34);
    ctx.fillRect(11, -30, 1, 34);
    ctx.fillStyle = '#AC3849';
    for (const y of [-27, -20, -13, -6]) ctx.fillRect(-17, y, 5, 0.5);
    ctx.restore();
}

function returnTilt(tilt, remaining) {
    const progress = Math.min(1, remaining / PITCHER_RETURN_FRACTION);
    return tilt * progress ** 2 * (3 - 2 * progress);
}

function drawPitcher(ctx, atlas, state, targetX, remaining) {
    const returningTilt = returnTilt(state.tilt, remaining);
    const pose = pitcherPose(state.source, targetX, returningTilt);
    ctx.save();
    ctx.translate(pose.x, pose.y);
    ctx.rotate(pose.angle);
    atlas.draw(ctx, `dose.${state.source}`, 0, 0);
    if (state.source === 'milkshake' && (returningTilt || state.amount)) {
        drawPitcherLiquid(ctx, pose, returningTilt, state.amount);
    }
    ctx.restore();
    return { ...pose.nose, released: pitcherPose(state.source, targetX, state.tilt).nose };
}

function sourceRest(state, painted, moonMilk) {
    if (moonMilk) return MOON_MILK_REST;
    if (painted && state.source === 'batter') return BATTER_BOWL_REST;
    if (state.vessel === 'trifle' && state.source === 'chocolate') return CHOCOLATE_REST;
    return null;
}

function dosePose(atlas, state, targetX, returning = false) {
    const source = SOURCES[state.source];
    const pose = Math.round(state.tilt * TILT_STEPS);
    const moonFrame = `pour.moon_milk.${pose}`;
    const moonMilk = state.source === 'milk' && state.rice && atlas.has(moonFrame);
    const paintedSource = state.source === 'mash_milk' ? 'milk' : state.source;
    const frame = moonMilk ? moonFrame : `pour.${paintedSource}.${pose}`;
    const painted = Number.isFinite(source.angle) && atlas.has(frame);
    const punchOutcome = state.source === 'punch' ? `dose.punch.${state.heat ?? 'golden'}` : null;
    const punchPose = punchOutcome && (pose ? `${punchOutcome}.${pose}` : punchOutcome);
    const paintedPunch = punchPose && atlas.has(punchPose);
    const [gripX, gripY] = source.oldGrip ?? [0, 0];
    const [lipX, lipY] = painted ? [source.lipX, source.lipY] : source.oldLip;
    const fromGripX = lipX - gripX;
    const fromGripY = lipY - gripY;
    let angle = state.tilt * LEGACY_ANGLE;
    if (painted) angle = pose * source.angle / TILT_STEPS;
    if (state.source === 'cupcake_batter') angle = state.tilt * CUPCAKE_JUG_ANGLE;
    if (state.source === 'peas') angle = state.tilt * PEA_CUP_ANGLE;
    if (state.source === 'mayonnaise') angle = state.tilt * MAYONNAISE_ANGLE;
    if (state.source === 'buttercream') angle = -state.tilt * LEGACY_ANGLE / 2;
    if (paintedPunch) angle = pose * LEGACY_ANGLE / TILT_STEPS;
    const offsetX = fromGripX * Math.cos(angle) - fromGripY * Math.sin(angle);
    const offsetY = fromGripX * Math.sin(angle) + fromGripY * Math.cos(angle);
    const bend = 2 + 4 * state.tilt;
    const rest = sourceRest(state, painted, moonMilk);
    let reach = state.flow > 0 ? 1 : 0;
    if (rest) {
        const progress = Math.min(1, state.tilt / PITCHER_REACH_TILT);
        reach *= progress ** 2 * (3 - 2 * progress);
    } else if (returning) reach *= Math.min(1, state.tilt / PITCHER_REACH_TILT);
    const restX = rest?.x ?? DOSE_GRIP.x + gripX;
    const x = snapToScenePixel(restX + (targetX - bend - offsetX - restX) * reach);
    const restY = painted ? HAND_Y : DOSE_GRIP.y + gripY;
    let lift = painted ? MAX_LIFT_PX * state.tilt : 0;
    if (state.source === 'mayonnaise') lift = -MAYONNAISE_TILT_DROP_PX * state.tilt;
    const liftedY = restY - lift;
    const y = snapToScenePixel(rest ? rest.y + (liftedY - rest.y) * reach : liftedY);
    const contactOpacity = rest ? 1 - reach : 0;
    return { x, y, angle, nose: { x: x + offsetX, y: y + offsetY, bend },
        frame, painted, paintedPunch, pose, punchOutcome, punchPose, gripX, gripY, rest, contactOpacity };
}

function drawSyrupLiquid(ctx, placement, state) {
    const rest = SYRUP_REST_LEVEL + SYRUP_EMPTY_DEPTH_PX * Math.min(1, state.amount);
    const reachingSpout = Math.min(1, state.tilt / SYRUP_REACH_TILT);
    const lip = placement.nose.y - placement.y;
    const level = snapToScenePixel(rest + (lip - rest) * reachingSpout);
    ctx.save();
    ctx.beginPath();
    for (const [x, y] of SYRUP_WALL) ctx.lineTo(x, y);
    ctx.closePath();
    ctx.clip();
    ctx.fillStyle = '#CDBBA8';
    ctx.fillRect(-8, -9, 34, 27);
    ctx.save();
    ctx.rotate(-placement.angle);
    ctx.fillStyle = '#C68C31';
    ctx.fillRect(-30, level, 68, 40);
    ctx.fillStyle = '#E5B55C';
    ctx.fillRect(-30, level, 68, 1);
    ctx.fillStyle = '#FBD98B';
    ctx.fillRect(-4, level + 1, 21, 0.5);
    ctx.restore();
    ctx.fillStyle = '#FFF1CE88';
    ctx.fillRect(-4, -7, 1, 20);
    ctx.fillRect(15, -7, 0.5, 17);
    ctx.restore();
}

function drawChocolateLiquid(ctx, placement, state) {
    const { angle, gripX, gripY, nose, y } = placement;
    const restLevel = CHOCOLATE_FULL_LEVEL_Y + CHOCOLATE_LEVEL_DROP_PX * Math.min(1, state.amount);
    const reach = Math.min(1, state.tilt / CHOCOLATE_REACH_TILT);
    const level = snapToScenePixel(restLevel + (nose.y - y - restLevel) * reach);
    for (const [wall, glass] of [[CHOCOLATE_OPENING, '#C7A99A'], [CHOCOLATE_BODY, '#936B5C']]) {
        ctx.save();
        ctx.beginPath();
        for (const [x, y] of wall) {
            ctx.lineTo(x / 2 - CHOCOLATE_GLASS_PIVOT.x - gripX, y / 2 - CHOCOLATE_GLASS_PIVOT.y - gripY);
        }
        ctx.closePath();
        ctx.clip();
        ctx.fillStyle = glass;
        ctx.fillRect(-18, -16, 48, 34);
        ctx.fillStyle = '#5B302644';
        ctx.fillRect(-1, -14, 4, 29);
        ctx.fillRect(22, -13, 6, 26);
        ctx.rotate(-angle);
        ctx.fillStyle = '#532311';
        ctx.fillRect(-34, level, 68, 40);
        ctx.fillStyle = '#71331D';
        ctx.fillRect(-34, level, 68, 3);
        ctx.fillStyle = '#AF684B';
        ctx.fillRect(-34, level, 68, 0.5);
        ctx.rotate(angle);
        ctx.fillStyle = '#F9DCD038';
        ctx.fillRect(5, -12, 4, 24);
        ctx.fillRect(21, -7, 2, 15);
        ctx.fillStyle = '#FFF1E688';
        ctx.fillRect(6.5, -10, 1.5, 6);
        ctx.fillRect(6, -1, 1, 5);
        ctx.fillRect(22, -4, 0.5, 5);
        ctx.restore();
    }
}

function drawSourcePose(ctx, atlas, state, placement) {
    const { x, y, angle, frame, painted, paintedPunch, pose, punchOutcome, punchPose, gripX, gripY } = placement;
    if (placement.contactOpacity > 0) {
        const contact = placement.rest;
        const shadowX = contact.x + contact.contactX;
        const shadowY = contact.y + contact.contactY;
        ctx.save();
        ctx.globalAlpha *= placement.contactOpacity;
        ctx.beginPath();
        ctx.ellipse(shadowX, shadowY, contact.radiusX, contact.radiusY, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#382A2233';
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(shadowX, shadowY, contact.radiusX * 0.75, contact.radiusY * 0.6, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#382A223D';
        ctx.fill();
        ctx.restore();
    }
    if (painted) atlas.draw(ctx, frame, x, y);
    else if (paintedPunch && pose > 0) {
        atlas.draw(ctx, `dose.punch.shell.${pose}`, x, y);
        atlas.draw(ctx, punchPose, x, y);
    } else if (paintedPunch) {
        atlas.draw(ctx, punchPose, x - gripX, y - gripY);
    } else {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        if (state.source === 'maple') ctx.scale(-1, 1);
        const fallback = punchOutcome && atlas.has(punchOutcome) ? punchOutcome : `dose.${state.source}`;
        atlas.draw(ctx, fallback, -gripX, -gripY);
        if (state.source === 'syrup' && atlas.has(fallback)) drawSyrupLiquid(ctx, placement, state);
        if (state.source === 'chocolate' && state.vessel === 'trifle' && atlas.has(fallback)) {
            drawChocolateLiquid(ctx, placement, state);
        }
        ctx.restore();
    }
}

export function drawDoseSource(ctx, atlas, state, targetX, remaining = 1) {
    if (['coffee', 'milkshake', 'ramen_broth', 'soy_sauce'].includes(state.source)) return drawPitcher(ctx, atlas, state, targetX, remaining);
    const original = dosePose(atlas, state, targetX);
    const returningSource = original.rest && state.phase === 'dripping';
    if (!returningSource && !DRINK_SOURCES.has(state.source)) {
        drawSourcePose(ctx, atlas, state, original);
        return original.nose;
    }

    // После отпускания капли продолжают падать с точки отрыва.
    const returning = remaining < PITCHER_RETURN_FRACTION;
    const shown = returning ? { ...state, tilt: returnTilt(state.tilt, remaining) } : state;
    const placement = returning ? dosePose(atlas, shown, targetX, true) : original;
    drawSourcePose(ctx, atlas, shown, placement);
    return { ...placement.nose, released: original.nose };
}
