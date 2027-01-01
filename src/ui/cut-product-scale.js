import { CUT_PRODUCT_CM, CUT_STOCK_BOUNDS, CUT_THICKNESS_CM } from '../data/cut-product-sizes.js?v=0.13.1';
import { PRODUCT_SIZES, SIZE_POWER } from '../data/product-sizes.js?v=0.13.1';

const BOARD_SCALE = 11.6;
const MIN_STOCK_PX = 41;
const MAX_STOCK_PX = 114;
const MAX_STOCK_DEPTH_PX = 63;
const BOARD_LEFT_PX = 31;
const BOARD_RIGHT_PX = 169;
const STOCK_TOP_PX = 124;
const STOCK_BOTTOM_PX = 183;
const STOCK_LENGTH_PX = { cucumber: 78, okroshka_cucumber: 78 };
const STOCK_LANES = {
    olivier: { potato: 90, carrot: 83, boiled_egg: 98, bologna: 94 },
    pilaf: { onion: 95, carrot: 94 },
};

export function cutProductCm(product) {
    return CUT_PRODUCT_CM[product] ?? Math.max(...PRODUCT_SIZES[product]);
}

export function cutProductThicknessCm(product) {
    return CUT_THICKNESS_CM[product] ?? Math.min(...PRODUCT_SIZES[product]);
}

function stockKey(product, mode, recipe) {
    if (product === 'okroshka_cucumber') return 'cucumber';
    if (product === 'potato' || product === 'cherry_tomato' || product === 'cucumber' && mode === 'sticks' ||
        (product === 'boiled_egg' || product === 'tomato') && mode === 'slices') return `${product}.${mode}`;
    if (product === 'carrot' && recipe === 'pilaf') return `${recipe}.${product}`;
    if (product === 'meat' && ['shashlik', 'pilaf'].includes(recipe)) return 'classic.meat';
    return product;
}

export function cutProductScale(state, recipe, index = state.productIndex) {
    const { product, mode, stages } = state.p.products[index];
    if (!recipe || mode === 'wedge' || stages.length > 1 && state.stage > 0) return null;
    const bounds = CUT_STOCK_BOUNDS[stockKey(product, mode, recipe?.id)];
    if (!bounds) return null;
    const [left, top, width, height] = bounds;
    const naturalLength = BOARD_SCALE * cutProductCm(product) ** SIZE_POWER;
    const length = STOCK_LENGTH_PX[product] ?? Math.min(MAX_STOCK_PX, Math.max(MIN_STOCK_PX, naturalLength));
    const lane = STOCK_LANES[recipe.id]?.[product] ?? BOARD_LEFT_PX;
    const availableWidth = BOARD_RIGHT_PX - lane;
    const scale = Math.min(length / Math.max(width, height), MAX_STOCK_DEPTH_PX / height, availableWidth / width);
    const scaledWidth = width * scale;
    const scaledHeight = height * scale;
    const x = Math.max(lane, Math.min(BOARD_RIGHT_PX - scaledWidth, left + (width - scaledWidth) / 2));
    const y = Math.max(STOCK_TOP_PX, Math.min(STOCK_BOTTOM_PX - scaledHeight, top + height - scaledHeight));
    return { scaleX: scale, scaleY: scale, x: x - left * scale, y: y - top * scale };
}

export function unscaleCutPoint(point, geometry) {
    return { x: (point.x - geometry.x) / geometry.scaleX, y: (point.y - geometry.y) / geometry.scaleY };
}

export function scaleCutLine(line, geometry) {
    if (!geometry) return line;
    const vertical = line.axis === 'x';
    const crossScale = vertical ? geometry.scaleX : geometry.scaleY;
    const alongScale = vertical ? geometry.scaleY : geometry.scaleX;
    const crossOffset = vertical ? geometry.x : geometry.y;
    const alongOffset = vertical ? geometry.y : geometry.x;
    return {
        ...line, at: line.at * crossScale + crossOffset,
        start: line.start * alongScale + alongOffset, end: line.end * alongScale + alongOffset,
        slope: line.slope && line.slope * crossScale / alongScale,
        sideDepth: line.sideDepth == null ? undefined : line.sideDepth * geometry.scaleY,
    };
}
