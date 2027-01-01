import { drawBoardPiece } from './cut-board-fit.js?v=0.13.0';

const SCATTER = [
    { x: -8, y: -3, size: 0.88, angle: -0.29 },
    { x: 2, y: -5, size: 1.07, angle: 0.19 },
    { x: 8, y: 1, size: 0.98, angle: 0.36 },
    { x: -2, y: 2, size: 1.13, angle: -0.15 },
    { x: 3, y: 7, size: 0.87, angle: 0.07 },
    { x: -9, y: 5, size: 0.94, angle: 0.31 },
    { x: 9, y: -5, size: 0.94, angle: -0.23 },
    { x: -5, y: -9, size: 1.08, angle: 0.26 },
    { x: -12, y: 1, size: 0.89, angle: 0.16 },
    { x: 12, y: 5, size: 1.05, angle: -0.35 },
    { x: -6, y: 9, size: 1.02, angle: 0.12 },
];
const SIZE_VARIATION = [0.78, 1.2, 0.88, 1.09, 1.27, 0.85];
const DICE_FRAME_COUNT = { okroshka_potato: 3, herring: 5 };
const MIN_CUBES = 3;
const MIN_DRAWABLE_AREA_PX2 = 3;
const CUBE_FILL = 0.64;
const PILE_OVERLAP = 1.12;
const SCATTER_CELL_PX = 8;
const SOFT_CONTACT = { rx: 4, ry: 1.5, opacity: 0.26 };
const LEAF_CONTACT = { rx: 2, ry: 1, opacity: 0.20 };
const CUBES_PER_COLUMN = 3;
const LEAF_SPREAD = 0.67;
const CUT_PILE_CENTER = { x: 69, y: 185 };
const PORTION_OFFSETS = [
    { x: -12, y: -3 }, { x: -4, y: 4 }, { x: 6, y: -3 },
    { x: 13, y: 3 }, { x: -11, y: 6 }, { x: 12, y: -6 },
];
const EXTRA_CHIPS = [
    { x: 1, y: -10, size: 0.91, angle: -0.37 },
    { x: -11, y: -7, size: 1.12, angle: 0.08 },
    { x: 5, y: 10, size: 0.83, angle: 0.42 },
    { x: 13, y: -1, size: 0.93, angle: -0.19 },
    { x: -13, y: 7, size: 0.85, angle: 0.27 },
];
const CHIP_POSITIONS = SCATTER.concat(EXTRA_CHIPS);
const CUBE_SIZES = {
    beet: 9.5, potato: 10, carrot: 8, bologna: 8.5, boiled_egg: 9,
    okroshka_sausage: 7.5, okroshka_cucumber: 8, onion: 8, herring: 10,
    tomato: 11.7, okroshka_potato: 8.4, okroshka_egg: 8.4, radish: 8.4,
};
const CUBE_PREFIX = {
    boiled_egg: 'cut.dice.egg',
    okroshka_sausage: 'cut.dice.bologna',
    okroshka_cucumber: 'cut.dice.cucumber',
    herring: 'cut.herring.piece',
    tomato: 'cut.tomato.dice.cube',
};
const STACKED_PRODUCTS = new Set(['okroshka_potato', 'okroshka_egg', 'radish']);
const LOOSE_LEAVES = {
    herbs: { prefix: 'cut.dice.herbs', variants: 4, size: 6, count: 14 },
    okroshka_dill: { prefix: 'thirteen.okroshka.piece.dill', variants: 2, size: 7.3, count: 14 },
    green_onion: { prefix: 'thirteen.okroshka.piece.onion', variants: 2, size: 7.5, count: 10 },
};
const TOMATO_PORTIONS = [
    { x: 51, y: 164, angle: -0.55 },
    { x: 63, y: 187, angle: 0.31 },
    { x: 91, y: 178, angle: -0.26 },
    { x: 119, y: 186, angle: 0.39 },
];
const OKROSHKA_PORTIONS = [
    { x: 48, y: 174, angle: -0.71 },
    { x: 56, y: 185, angle: 0.19 },
    { x: 65, y: 175, angle: 0.54 },
    { x: 73, y: 184, angle: -0.29 },
];

function cubePrefix(product, raw) {
    if (STACKED_PRODUCTS.has(product)) return `thirteen.cut.dice.${product}${raw ? '.raw' : ''}`;
    return CUBE_PREFIX[product] ?? `cut.dice.${product}`;
}

export function hasLooseDice(atlas, product, raw = false) {
    return Object.hasOwn(CUBE_SIZES, product) && atlas.has(`${cubePrefix(product, raw)}.0`);
}

function cubeAreaAtWidth(atlas, { frame, width }) {
    const outline = atlas.frameOutline?.(frame);
    if (!outline?.rows) return width ** 2 * CUBE_FILL;
    let pixels = 0;
    for (const row of outline.rows) {
        for (const [left, right] of row.solid ?? [[row.left, row.right]]) pixels += right - left;
    }
    return pixels * (width / outline.width) ** 2;
}

export function dicePortion(atlas, product, index, area, rough, { geometry, center = CUT_PILE_CENTER, raw } = {}) {
    const size = CUBE_SIZES[product];
    const scaleX = geometry?.scaleX ?? 1;
    const scaleY = geometry?.scaleY ?? 1;
    const worldArea = area * scaleX * scaleY;
    const offset = PORTION_OFFSETS[index];
    const pose = dicePose(product, index) ?? { x: center.x + offset.x, y: center.y + offset.y };
    const target = { x: pose.x, y: pose.y };
    // У крайнего реза может остаться только прозрачная рамка или отдельные пиксели кромки.
    if (worldArea < MIN_DRAWABLE_AREA_PX2) return { target, dice: [], scatter: true, chop: true };

    const count = Math.max(MIN_CUBES, Math.min(CHIP_POSITIONS.length, Math.round(worldArea / (size ** 2 * CUBE_FILL))));
    const prefix = cubePrefix(product, raw);
    const variants = DICE_FRAME_COUNT[product] ?? 4;
    const turn = pose.angle ?? (index % 2 ? 0.24 : -0.13);
    const dice = CHIP_POSITIONS.slice(0, count).map((chip, chipIndex) => {
        const variation = SIZE_VARIATION[(chipIndex + index * 2) % SIZE_VARIATION.length];
        const width = size * chip.size * (rough ? variation : 1);
        const x = index % 2 ? -chip.x : chip.x;
        const frame = `${prefix}.${(chipIndex + index) % variants}`;
        return { x, y: chip.y, angle: chip.angle + turn, frame, width };
    });
    const opaqueArea = dice.reduce((sum, cube) => sum + cubeAreaAtWidth(atlas, cube), 0);
    const resize = Math.sqrt(worldArea * PILE_OVERLAP / opaqueArea);
    const spread = size * resize / SCATTER_CELL_PX;
    for (const cube of dice) {
        const { x, y } = cube;
        cube.x = (x * Math.cos(turn) - y * Math.sin(turn)) * spread / scaleX;
        cube.y = (x * Math.sin(turn) + y * Math.cos(turn)) * spread / scaleY;
        cube.width *= resize / scaleX;
    }
    dice.sort((back, front) => back.y - front.y);
    return { target, dice, scatter: true, chop: true,
        columns: Math.ceil(count / CUBES_PER_COLUMN) };
}

function dicePose(product, index) {
    if (product === 'tomato') return TOMATO_PORTIONS[index];
    if (STACKED_PRODUCTS.has(product)) return OKROSHKA_PORTIONS[index];
    return null;
}

export function looseLeafPortion(atlas, product, index, ratio, rough, geometry) {
    const art = LOOSE_LEAVES[product];
    if (!art || !atlas.has(`${art.prefix}.0`)) return null;
    const count = Math.max(2, Math.min(CHIP_POSITIONS.length, Math.round(art.count * ratio)));
    const spread = Math.max(0.57, Math.sqrt(count / art.count)) * LEAF_SPREAD;
    const offset = PORTION_OFFSETS[index];
    const target = { x: CUT_PILE_CENTER.x + offset.x * LEAF_SPREAD, y: CUT_PILE_CENTER.y + offset.y * LEAF_SPREAD };
    const dice = Array.from({ length: count }, (_, chipIndex) => {
        const chip = CHIP_POSITIONS[(chipIndex * 5 + index * 3) % CHIP_POSITIONS.length];
        const variation = SIZE_VARIATION[(chipIndex + index * 2) % SIZE_VARIATION.length];
        const variant = (chipIndex + index) % art.variants;
        return {
            x: chip.x * spread / (geometry?.scaleX ?? 1),
            y: chip.y * spread * 0.72 / (geometry?.scaleY ?? 1),
            angle: chip.angle + (index % 2 ? 0.24 : -0.13),
            frame: `${art.prefix}.${variant}`,
            width: art.size * chip.size * (rough ? variation : 1) / (geometry?.scaleX ?? 1),
            shadow: LEAF_CONTACT,
        };
    }).sort((back, front) => back.y - front.y);
    return { target, dice, scatter: true };
}

export function drawDicePortion(ctx, atlas, dice, pose, geometry, spacing = 1) {
    for (const { x, y, angle, frame, width, shadow = SOFT_CONTACT } of dice) {
        const source = atlas.frameSize?.(frame);
        const height = source ? width * source.height / source.width : width;
        const box = { x: -width / 2, y: -height / 2, w: width, h: height };
        const position = { x: pose.x + x * spacing, y: pose.y + y * spacing, angle };
        drawBoardPiece(ctx, atlas, frame, position, { box, geometry, shadow });
    }
}
