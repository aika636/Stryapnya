import { DOSE_GRIP } from './dose-controls.js?v=0.13.1';
import { doseSourceFill, drawRecessedSurface, vesselLevelFrame } from './pour-effects.js?v=0.13.1';
import { snapToScenePixel } from './scene-canvas.js?v=0.13.1';

const TILT_STEPS = 12;
const HAND_Y = 137;
const MAX_LIFT_PX = 24;
const MAYONNAISE_TILT_DROP_PX = 12;
const PEA_CUP_ANGLE = 1.48;
const MAYONNAISE_ANGLE = 1.9;
const PITCHER_REACH_TILT = 0.32;
const PITCHER_RETURN_FRACTION = 0.58;
const SOY_TILT = { horizontal: Math.PI / 2, extra: 0.72 };
const LEGACY_ANGLE = 0.94;
const CUPCAKE_JUG_ANGLE = -0.86;
const SMALL_VESSELS = new Set(['cupcake_batter', 'pancake_batter', 'caesar_dressing', 'donut_glaze']);
const DRINK_SOURCES = new Set(['water', 'syrup', 'punch']);
const SMALL_VESSEL_HOME = { x: DOSE_GRIP.x, y: 174, contactX: 0, contactY: 0, radiusX: 11, radiusY: 2 };
const PEA_CUP_HOME = { ...SMALL_VESSEL_HOME, x: 39, y: 176 };
const TABLE_SOURCE_HOMES = {
    sushi_rice: { ...SMALL_VESSEL_HOME, x: 39, y: 165, contactY: 15 },
    semolina: { ...SMALL_VESSEL_HOME, x: 28, y: 172, contactX: 12, contactY: 7 },
    sugar: { ...SMALL_VESSEL_HOME, x: 35, y: 182, radiusX: 16 },
    mayonnaise: { ...SMALL_VESSEL_HOME, x: 40, y: 161, contactY: 19 },
    buttercream: { ...SMALL_VESSEL_HOME, x: 41, y: 186, radiusX: 14 },
    maple: { ...SMALL_VESSEL_HOME, x: 32, y: 187 },
    chocolate: { ...SMALL_VESSEL_HOME, x: 43, y: 172, contactX: 13, contactY: 14 },
};
const PEA_CUP_PIVOT = { x: 33, y: 61 };
const PEA_CUP_WELL = [[6, 18], [9, 12], [17, 7], [30, 5], [41, 8], [52, 15], [59, 19], [52, 23],
    [47, 28], [40, 32], [26, 34], [15, 32], [8, 27]];
const PEAS_BY_LIP = [[50, 20], [46, 23], [43, 18], [42, 27], [38, 22], [36, 16], [35, 29], [31, 24],
    [29, 19], [26, 29], [23, 24], [21, 17], [17, 22], [16, 29], [11, 24]];
const WAFFLE_JUG_HOME = { ...SMALL_VESSEL_HOME, x: 25, y: 198 };
const PANCAKE_BOWL_HOME = { ...SMALL_VESSEL_HOME, x: 22, y: 193 };
const PUNCH_HOME = { x: 35, y: 171, contactX: 13, contactY: 29, radiusX: 19, radiusY: 3 };
const PUNCH_FOOT_OFFSET = { x: -5, y: 23.5 };
const SYRUP_WALL = [[-6, -8], [19, -8], [24, -8], [20, -5], [18, 12], [14, 17], [-2, 17], [-5, 12]];
const SYRUP_REST_LEVEL = -0.5;
const SYRUP_FLOOR_Y = 15;
const SYRUP_REACH_TILT = 0.56;
const SAME_JUG = { lipX: 42, lipY: -33, angle: 1 };
const SAME_PACKET = { lipX: 29, lipY: -31, angle: 1.08 };
export const BATTER_BOWL = { lipX: 39, lipY: -16, angle: 0.86, poses: TILT_STEPS };
const BATTER_BOWL_REST = { x: 41, y: 145, contactX: 12, contactY: 10, radiusX: 13, radiusY: 2.5 };
const BLINI_BOWL = { x: 34, rimY: 105, restY: 161, restScale: .66, bottomBelowRim: 44, lipX: 45, lipY: 2, angle: 0.81 };
const BLINI_BATTER_SHIFT_PX = { x: 29, y: -6 };
const MASH_MILK_REST = { x: 34, y: 184, contactX: 20, contactY: 7, radiusX: 15, radiusY: 2.5 };
const MOON_MILK_REST = { x: 46, y: 143, contactX: 20, contactY: 7, radiusX: 15, radiusY: 2.5 };
const MILK_REST = { x: 41, y: 170, contactX: 24, contactY: 7, radiusX: 13, radiusY: 2.5 };
const SYRUP_REST = { x: 42, y: 171, contactX: 10, contactY: 16, radiusX: 13, radiusY: 2.5 };
const WATER_REST = { x: 39, y: 169, contactX: 20, contactY: 14, radiusX: 13, radiusY: 2.5 };
const PITCHER_HOME_Y = 162;
const SOY_HOME = { x: 19, y: 182 };
const PITCHER_FOOT_Y = { coffee: 1, ramen_broth: 1, milkshake: 8, soy_sauce: 24 };
const CHOCOLATE_REST = { x: 29, y: 163, contactX: 13, contactY: 14, radiusX: 12, radiusY: 2.5 };
// Контуры горловины и корпуса в пикселях спрайта, по обе стороны переднего ободка.
const CHOCOLATE_OPENING = [[23, 9], [26, 6], [36, 3], [49, 4], [59, 5], [70, 5], [76, 8],
    [68, 9], [62, 11], [55, 13], [45, 14], [34, 14], [27, 12]];
const CHOCOLATE_BODY = [[24, 15], [31, 17], [42, 18], [54, 17], [64, 13], [72, 11],
    [67, 19], [66, 27], [68, 38], [67, 45], [63, 49], [55, 53], [44, 54], [32, 53],
    [24, 50], [19, 45], [17, 40], [18, 33], [21, 24]];
const CHOCOLATE_GLASS_PIVOT = { x: 20, y: 15 };
const CHOCOLATE_FULL_LEVEL_Y = -3.5;
const CHOCOLATE_FLOOR_Y = 12;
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
    sugar: { frame: 'big.powdered_sugar', oldLip: [15, -33], body: '#F3E4CF', light: '#FFFAE3', edge: '#BDB7A5', grains: true },
    water: { lipX: 38, lipY: -33, angle: 0.88, oldLip: [5, -19], body: '#F2EFE684', light: '#FFFDF4D8', edge: '#FAF9F48A' },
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
    const home = source === 'soy_sauce' ? SOY_HOME : { x: DOSE_GRIP.x, y: PITCHER_HOME_Y };
    const x = snapToScenePixel(home.x + (pourX - home.x) * reach);
    const restDrop = home.y - DOSE_GRIP.y;
    const descent = 1 - reach;
    const y = snapToScenePixel(DOSE_GRIP.y + restDrop * descent);
    return { x, y, angle, nose: { x: x + offsetX, y: y + offsetY, bend } };
}

// Внутренняя стенка кувшина в координатах относительно ручки.
const SHAKE_WALL = [[-18, -30], [16, -30], [24, -33], [18, -26], [14, 3], [9, 5], [-10, 5], [-16, 3]];
const SHAKE_FULL_Y = -15;
const SHAKE_EMPTY_Y = 6;
const SHAKE_POUR_TILT = 0.62;
const SHAKE_FOAM = [[-13, 1], [-7, 0], [-4, 2], [1, 1], [6, 0], [9, 2], [14, 1]];

function drawPitcherLiquid(ctx, pose, tilt, amount) {
    const restLevel = SHAKE_EMPTY_Y + (SHAKE_FULL_Y - SHAKE_EMPTY_Y) * amount;
    const reach = Math.min(1, tilt / SHAKE_POUR_TILT);
    const lip = pose.nose.y - pose.y;
    const level = snapToScenePixel(restLevel + (lip - restLevel) * reach * amount);
    ctx.save();
    ctx.beginPath();
    for (const [x, y] of SHAKE_WALL) ctx.lineTo(x, y);
    ctx.closePath();
    ctx.clip();
    const glass = ctx.createLinearGradient(-18, -14, 17, -8);
    glass.addColorStop(0, '#85859F');
    glass.addColorStop(.24, '#BEC2D6');
    glass.addColorStop(.59, '#9297B1');
    glass.addColorStop(.83, '#B3B7CE');
    glass.addColorStop(1, '#7C819E');
    ctx.fillStyle = glass;
    ctx.fillRect(-18, -33, 42, 39);
    const base = ctx.createRadialGradient(0, 3, 0, 0, 3, 15);
    base.addColorStop(0, '#DCE0E99C');
    base.addColorStop(1, '#DCE0E900');
    ctx.fillStyle = base;
    ctx.fillRect(-18, -7, 42, 13);
    ctx.save();
    // Стенка поворачивается, а поверхность напитка остаётся горизонтальной.
    ctx.rotate(-pose.angle);
    if (amount > 0) {
        ctx.fillStyle = '#F498B1';
        ctx.fillRect(-40, level, 80, 46);
        ctx.fillStyle = '#FFBED1';
        ctx.fillRect(-40, level, 80, 3);
        ctx.fillStyle = '#FFF1EA';
        for (const [x, y] of SHAKE_FOAM) ctx.fillRect(x, level + y, 1.5, 0.5);
    }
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
    const foot = PITCHER_FOOT_Y[state.source];
    if (!returningTilt && foot !== undefined) atlas.draw(ctx, 'serve.shadow', pose.x, pose.y + foot);
    ctx.save();
    ctx.translate(pose.x, pose.y);
    ctx.rotate(pose.angle);
    atlas.draw(ctx, `dose.${state.source}`, 0, 0);
    if (state.source === 'coffee') {
        const amount = doseSourceFill(state);
        if (amount > 0) {
            const scale = Math.sqrt(amount);
            const coffee = { body: '#533021', edge: '#402319', light: '#725037' };
            drawRecessedSurface(ctx, 6.5 + returningTilt * 3, -33.5 + (1 - amount) * 2.5, 14 * scale, 2.6 * scale, coffee);
        }
    }
    if (state.source === 'milkshake' && (returningTilt || state.amount)) {
        drawPitcherLiquid(ctx, pose, returningTilt, doseSourceFill(state));
    }
    ctx.restore();
    return { ...pose.nose, released: pitcherPose(state.source, targetX, state.tilt).nose };
}

function sourceRest(state, painted, moonMilk) {
    if (moonMilk) return MOON_MILK_REST;
    if (state.source === 'mash_milk') return MASH_MILK_REST;
    if (state.source === 'milk' && painted) return MILK_REST;
    if (state.source === 'water' && painted) return WATER_REST;
    if (state.source === 'peas') return PEA_CUP_HOME;
    if (state.source === 'syrup') return SYRUP_REST;
    if (painted && state.source === 'batter') return BATTER_BOWL_REST;
    if (state.vessel === 'trifle' && state.source === 'chocolate') return CHOCOLATE_REST;
    if (state.source === 'punch') return PUNCH_HOME;
    if (state.vessel === 'waffle_iron') return WAFFLE_JUG_HOME;
    if (state.source === 'pancake_batter') return PANCAKE_BOWL_HOME;
    if (SMALL_VESSELS.has(state.source)) return SMALL_VESSEL_HOME;
    return TABLE_SOURCE_HOMES[state.source];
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
    const fill = doseSourceFill(state);
    const rest = SYRUP_FLOOR_Y + (SYRUP_REST_LEVEL - SYRUP_FLOOR_Y) * fill;
    const reachingSpout = Math.min(1, state.tilt / SYRUP_REACH_TILT);
    const lip = placement.nose.y - placement.y;
    const level = snapToScenePixel(rest + (lip - rest) * reachingSpout * fill);
    ctx.save();
    ctx.beginPath();
    for (const [x, y] of SYRUP_WALL) ctx.lineTo(x, y);
    ctx.closePath();
    ctx.clip();
    const glass = ctx.createLinearGradient(-7, 5, 23, 10);
    glass.addColorStop(0, '#838E80');
    glass.addColorStop(.24, '#BBC9B5');
    glass.addColorStop(.62, '#9BA693');
    glass.addColorStop(.87, '#CAD0BC');
    glass.addColorStop(1, '#8C8D78');
    ctx.fillStyle = glass;
    ctx.fillRect(-8, -9, 34, 27);
    if (fill > 0) {
        ctx.save();
        ctx.rotate(-placement.angle);
        ctx.fillStyle = '#C68C31';
        ctx.fillRect(-30, level, 68, 40);
        ctx.fillStyle = '#E5B55C';
        ctx.fillRect(-30, level, 68, 1);
        ctx.fillStyle = '#FBD98B';
        ctx.fillRect(-4, level + 1, 21, 0.5);
        ctx.restore();
    }
    ctx.fillStyle = '#FFF1CE88';
    ctx.fillRect(-4, -7, 1, 20);
    ctx.fillRect(15, -7, 0.5, 17);
    ctx.restore();
}

function drawChocolateLiquid(ctx, placement, state) {
    const { angle, gripX, gripY, nose, y } = placement;
    const fill = doseSourceFill(state);
    const restLevel = CHOCOLATE_FLOOR_Y + (CHOCOLATE_FULL_LEVEL_Y - CHOCOLATE_FLOOR_Y) * fill;
    const reach = Math.min(1, state.tilt / CHOCOLATE_REACH_TILT);
    const level = snapToScenePixel(restLevel + (nose.y - y - restLevel) * reach * fill);
    for (const [wall, colors] of [
        [CHOCOLATE_OPENING, ['#89675C', '#C7A99A', '#9E7C6A']],
        [CHOCOLATE_BODY, ['#725951', '#AB8C7A', '#826459']],
    ]) {
        ctx.save();
        ctx.beginPath();
        for (const [x, y] of wall) {
            ctx.lineTo(x / 2 - CHOCOLATE_GLASS_PIVOT.x - gripX, y / 2 - CHOCOLATE_GLASS_PIVOT.y - gripY);
        }
        ctx.closePath();
        ctx.clip();
        const glass = ctx.createLinearGradient(-12, -8, 24, 4);
        glass.addColorStop(0, colors[0]);
        glass.addColorStop(.48, colors[1]);
        glass.addColorStop(1, colors[2]);
        ctx.fillStyle = glass;
        ctx.fillRect(-18, -16, 48, 34);
        ctx.fillStyle = '#5B302644';
        ctx.fillRect(-1, -14, 4, 29);
        ctx.fillRect(22, -13, 6, 26);
        if (fill > 0) {
            ctx.rotate(-angle);
            ctx.fillStyle = '#532311';
            ctx.fillRect(-34, level, 68, 40);
            ctx.fillStyle = '#71331D';
            ctx.fillRect(-34, level, 68, 3);
            ctx.fillStyle = '#AF684B';
            ctx.fillRect(-34, level, 68, 0.5);
            ctx.rotate(angle);
        }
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

function drawPeaCupFilling(ctx, atlas, amount, angle) {
    ctx.save();
    ctx.translate(-PEA_CUP_PIVOT.x / 2, -PEA_CUP_PIVOT.y / 2);
    ctx.beginPath();
    for (const [x, y] of PEA_CUP_WELL) ctx.lineTo(x / 2, y / 2);
    ctx.closePath();
    ctx.clip();
    const glaze = ctx.createLinearGradient(3, 5, 23, 17);
    glaze?.addColorStop(0, '#9d8a75');
    glaze?.addColorStop(.42, '#c6b59e');
    glaze?.addColorStop(1, '#e3ceb5');
    ctx.fillStyle = glaze ?? '#c6b59e';
    ctx.fillRect(0, 0, 33, 20);
    const count = Math.ceil(amount * PEAS_BY_LIP.length);
    const tilt = Math.min(1, angle / PEA_CUP_ANGLE);
    for (const [x, y] of PEAS_BY_LIP.slice(0, count).reverse()) {
        const horizontal = x - (1 - tilt) * (1 - amount) * 11;
        const vertical = y + (1 - tilt) * (1 - amount) * 6;
        atlas.draw(ctx, 'dose.olivier.pea', horizontal / 2, vertical / 2);
    }
    ctx.restore();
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
    if (painted) {
        const milk = state.source === 'milk' || state.source === 'mash_milk';
        const water = state.source === 'water';
        const amount = doseSourceFill(state);
        const level = milk ? vesselLevelFrame(`pour.milk.${pose}`, amount) : vesselLevelFrame(frame, amount);
        const drains = milk || water || state.source === 'batter';
        atlas.draw(ctx, drains && amount < 1 && atlas.has(level) ? level : frame, x, y);
    }
    else if (paintedPunch && pose > 0) {
        const tiltedShell = `pour.punch.shell.${pose}`;
        atlas.draw(ctx, atlas.has(tiltedShell) ? tiltedShell : `dose.punch.shell.${pose}`, x, y);
        const amount = doseSourceFill(state);
        if (amount > 0) {
            const scale = Math.sqrt(amount);
            ctx.save();
            const { nose } = placement;
            ctx.translate(nose.x, nose.y);
            ctx.scale(scale, scale);
            atlas.draw(ctx, punchPose, x - nose.x, y - nose.y);
            ctx.restore();
        }
        if (atlas.has(tiltedShell)) atlas.draw(ctx, `pour.punch.handle.${pose}`, x, y);
    } else if (paintedPunch) {
        const amount = doseSourceFill(state);
        const baseX = x - gripX;
        const baseY = y - gripY;
        if (amount === 1) atlas.draw(ctx, punchPose, baseX, baseY);
        else {
            atlas.draw(ctx, 'station.cauldron', baseX + PUNCH_FOOT_OFFSET.x, baseY + PUNCH_FOOT_OFFSET.y);
        }
    } else {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);
        if (state.source === 'maple') ctx.scale(-1, 1);
        const fallback = punchOutcome && atlas.has(punchOutcome) ? punchOutcome : SOURCES[state.source].frame ?? `dose.${state.source}`;
        const frame = SMALL_VESSELS.has(state.source) ? vesselLevelFrame(fallback, doseSourceFill(state)) : fallback;
        atlas.draw(ctx, frame, -gripX, -gripY);
        if (state.source === 'peas' && atlas.has(fallback)) {
            const amount = doseSourceFill(state);
            if (amount < 1 || angle) drawPeaCupFilling(ctx, atlas, amount, angle);
        }
        if (state.source === 'syrup' && atlas.has(fallback)) drawSyrupLiquid(ctx, placement, state);
        if (state.source === 'chocolate' && state.vessel === 'trifle' && atlas.has(fallback)) {
            drawChocolateLiquid(ctx, placement, state);
        }
        ctx.restore();
    }
}

function bliniBowlPose(targetX, tilt) {
    const { x, rimY, restY, restScale, lipX, lipY, angle: maxAngle } = BLINI_BOWL;
    const angle = tilt * maxAngle;
    const bend = 2 + 4 * tilt;
    const reach = Math.min(1, tilt / PITCHER_REACH_TILT);
    const scale = restScale + (1 - restScale) * reach;
    const offsetX = scale * (lipX * Math.cos(angle) - lipY * Math.sin(angle));
    const offsetY = scale * (lipX * Math.sin(angle) + lipY * Math.cos(angle));
    const bowlX = x + (targetX - offsetX - bend - x) * reach;
    const y = restY + (rimY - restY) * reach;
    return { x: bowlX, y, angle, scale, nose: { x: bowlX + offsetX, y: y + offsetY, bend } };
}

function drawBliniBowl(ctx, atlas, state, targetX, remaining) {
    const pose = bliniBowlPose(targetX, returnTilt(state.tilt, remaining));
    const bottom = BLINI_BOWL.bottomBelowRim;
    if (pose.angle === 0) atlas.draw(ctx, 'serve.shadow', pose.x, pose.y + bottom * pose.scale);
    ctx.save();
    ctx.translate(pose.x, pose.y);
    ctx.rotate(pose.angle);
    ctx.scale(pose.scale, pose.scale);
    atlas.draw(ctx, 'depth.mix.bowl', 0, bottom);
    const amount = doseSourceFill(state);
    if (amount > 0) {
        const scale = Math.sqrt(amount);
        ctx.save();
        const tilt = Math.min(1, pose.angle / BLINI_BOWL.angle);
        const slide = tilt * (1 - scale * .84);
        ctx.translate(slide * BLINI_BATTER_SHIFT_PX.x, bottom + slide * BLINI_BATTER_SHIFT_PX.y);
        ctx.scale(scale, scale * (1 - tilt * .24));
        atlas.draw(ctx, 'depth.mix.blini_batter.smooth', 0, 0);
        ctx.restore();
    }
    atlas.draw(ctx, 'depth.mix.bowl.front', 0, bottom);
    ctx.restore();
    return { ...pose.nose, released: bliniBowlPose(targetX, state.tilt).nose };
}

export function drawDoseSource(ctx, atlas, state, targetX, remaining = 1) {
    if (state.source === 'batter' && atlas.has('depth.mix.blini_batter.smooth')) {
        return drawBliniBowl(ctx, atlas, state, targetX, remaining);
    }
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
