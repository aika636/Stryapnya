import { DOSE_GRIP } from './dose-controls.js?v=0.11.0';
import { snapToScenePixel } from './scene-canvas.js?v=0.11.0';

const TILT_STEPS = 12;
const HAND_Y = 137;
const MAX_LIFT_PX = 24;
const LEGACY_ANGLE = 0.94;
const SAME_JUG = { lipX: 42, lipY: -33, angle: 1 };
const SAME_PACKET = { lipX: 29, lipY: -31, angle: 1.08 };
const SOURCES = {
    mash_milk: { ...SAME_JUG, oldLip: [19, -13], body: '#F6E9CE', light: '#FFFDF0', edge: '#C8C9B9' },
    cupcake_batter: { oldLip: [-19, -9], body: '#EFD19A', light: '#FFF3D2', edge: '#BB8F56' },
    donut_glaze: { oldLip: [-18, -10], body: '#F2DFC1', light: '#FFFAE3', edge: '#D5B482' },
    buttercream: { oldLip: [-13, -2], body: '#E9808D', light: '#FFC0B4', edge: '#A64A61' },
    sushi_rice: { oldLip: [11, -15], body: '#E8DBBB', light: '#FFF7E4', edge: '#BCAB83', grains: true },
    caesar_dressing: { oldLip: [-13, -7], body: '#E6D1A5', light: '#FFF0CD', edge: '#B49972' },
    peas: { oldLip: [12, -14], body: '#87A049', light: '#C6D56A', edge: '#526632', grains: true },
    mayonnaise: { oldLip: [10, -14], body: '#F3E2AE', light: '#FFF6D6', edge: '#BFA16D' },
    pancake_batter: { oldLip: [17, -11], body: '#EFD19A', light: '#FFF2C7', edge: '#C79658' },
    maple: { oldLip: [9, -18], body: '#BB6220', light: '#FFA942', edge: '#79370F' },
    milk: { ...SAME_JUG, oldLip: [19, -13], body: '#F6E9CE', light: '#FFFDF0', edge: '#C8C9B9' },
    semolina: { ...SAME_PACKET, oldLip: [17, -15], body: '#E8C387', light: '#FFF0BB', edge: '#B68B58', grains: true },
    batter: { lipX: 38, lipY: -9, angle: 0.86, oldLip: [28, 4], body: '#EAC387', light: '#FFF0C2', edge: '#A97542' },
    sugar: { ...SAME_PACKET, oldLip: [17, -15], body: '#F3E4CF', light: '#FFFAE3', edge: '#BDB7A5', grains: true },
    water: { ...SAME_JUG, oldLip: [5, -19], body: '#A9DCE2', light: '#EBFBF3', edge: '#6097A9' },
    syrup: { oldLip: [13, -15], oldGrip: [-12, -6], body: '#DEA12E', light: '#FFDB76', edge: '#A26429' },
    chocolate: { oldLip: [18, -11], oldGrip: [-13, 0], body: '#92523B', light: '#CD9270', edge: '#542C26' },
    punch: { oldLip: [18, -12], oldGrip: [-18, -6], body: '#CE6838', light: '#FFAE68', edge: '#8E3B28' },
};

export function doseMaterial(source) {
    return SOURCES[source];
}

export function drawDoseSource(ctx, atlas, state, targetX) {
    const source = SOURCES[state.source];
    const pose = Math.round(state.tilt * TILT_STEPS);
    const moonMilk = `pour.moon_milk.${pose}`;
    const paintedSource = state.source === 'mash_milk' ? 'milk' : state.source;
    const frame = state.rice && atlas.has(moonMilk) ? moonMilk : `pour.${paintedSource}.${pose}`;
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
    if (state.source === 'buttercream') angle = -state.tilt * LEGACY_ANGLE / 2;
    if (paintedPunch) angle = pose * LEGACY_ANGLE / TILT_STEPS;
    const offsetX = fromGripX * Math.cos(angle) - fromGripY * Math.sin(angle);
    const offsetY = fromGripX * Math.sin(angle) + fromGripY * Math.cos(angle);
    const bend = 2 + 4 * state.tilt;
    const x = snapToScenePixel(state.flow > 0 ? targetX - bend - offsetX : DOSE_GRIP.x + gripX);
    const restY = painted ? HAND_Y : DOSE_GRIP.y + gripY;
    const lift = painted ? MAX_LIFT_PX * state.tilt : 0;
    const y = snapToScenePixel(restY - lift);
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
        const frame = punchOutcome && atlas.has(punchOutcome) ? punchOutcome : `dose.${state.source}`;
        atlas.draw(ctx, frame, -gripX, -gripY);
        ctx.restore();
    }
    return { x: x + offsetX, y: y + offsetY, bend };
}
