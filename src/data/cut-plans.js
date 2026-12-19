/** Координаты продукта на доске, в логических пикселях сцены. */
export const CUT_BOARD = Object.freeze({ x: 42, y: 134, w: 96, h: 64 });
const STOCK_BOARDS = {
    'tomato.dice': { x: 82, y: 138, w: 60, h: 43 },
    taco_beef: { x: 78, y: 141, w: 72, h: 39 },
    asparagus: { x: 75, y: 141, w: 74, h: 37 },
    sushi_roll: { x: 54, y: 145, w: 94, h: 31 },
    salmon: { x: 78, y: 139, w: 72, h: 39 },
    avocado: { x: 79, y: 138, w: 69, h: 43 },
    caesar_chicken: { x: 77, y: 139, w: 75, h: 42 },
    romaine: { x: 76, y: 136, w: 76, h: 47 },
    cherry_tomato: { x: 82, y: 139, w: 66, h: 42 },
    pepperoni: { x: 80, y: 139, w: 70, h: 39 },
    boiled_egg: { x: 83, y: 139, w: 59, h: 40 },
    bologna: { x: 82, y: 140, w: 68, h: 39 },
    'potato.wedges': { x: 79, y: 138, w: 70, h: 43 },
    chicken: { x: 78, y: 141, w: 72, h: 39 },
    'potato.sticks': { x: 87, y: 132, w: 50, h: 64 },
    'potato.dice': { x: 78, y: 137, w: 72, h: 42 },
    'tomato': { x: 86, y: 137, w: 50, h: 47 },
    'cheese': { x: 86, y: 137, w: 50, h: 49 },
    'meat': { x: 77, y: 143, w: 76, h: 38 },
    bell_pepper: { x: 77, y: 136, w: 72, h: 44 },
    'carrot': { x: 77, y: 136, w: 72, h: 44 },
    'onion': { x: 82, y: 137, w: 66, h: 44 },
    'cucumber': { x: 78, y: 141, w: 75, h: 39 },
    'mushroom': { x: 84, y: 137, w: 60, h: 43 },
    'glowcap': { x: 78, y: 139, w: 70, h: 40 },
    'bread': { x: 82, y: 138, w: 66, h: 43 },
    lemon: { x: 82, y: 138, w: 69, h: 42 },
    'apple': { x: 83, y: 136, w: 64, h: 47 },
    'cabbage': { x: 58, y: 143, w: 66, h: 42 },
    'beet': { x: 75, y: 139, w: 74, h: 40 },
    'herbs': { x: 77, y: 138, w: 75, h: 40 },
};

export const cutStockKey = (product, mode) => mode === 'sticks' || product === 'potato' || product === 'tomato' && mode === 'dice' ? `${product}.${mode}` : product;

const fromEdge = (stock, count) => [{
    axis: 'x',
    positions: Array.from({ length: count }, (_, index) => (index + 1) / (count + 1)),
    board: STOCK_BOARDS[stock],
    sequential: true,
}];

export const CUT_PLANS = {
    taco_beef: { chop: fromEdge('taco_beef', 5) },
    asparagus: { chop: fromEdge('asparagus', 3) },
    sushi_roll: { slices: fromEdge('sushi_roll', 7) },
    salmon: { slices: fromEdge('salmon', 3) },
    avocado: { slices: fromEdge('avocado', 3) },
    caesar_chicken: { slices: fromEdge('caesar_chicken', 3) },
    romaine: { chop: fromEdge('romaine', 3) },
    cherry_tomato: { slices: fromEdge('cherry_tomato', 2) },
    pepperoni: { slices: fromEdge('pepperoni', 3) },
    boiled_egg: { dice: fromEdge('boiled_egg', 3) },
    bologna: { dice: fromEdge('bologna', 3) },
    chicken: { chunks: fromEdge('chicken', 3) },
    potato: { wedges: fromEdge('potato.wedges', 3), sticks: fromEdge('potato.sticks', 4), dice: fromEdge('potato.dice', 3) },
    bell_pepper: { sticks: fromEdge('bell_pepper', 3) },
    carrot: { dice: fromEdge('carrot', 3), sticks: fromEdge('carrot', 3) },
    meat: { chunks: fromEdge('meat', 3) },
    tomato: { dice: fromEdge('tomato.dice', 3), slices: fromEdge('tomato', 3) },
    onion: { dice: fromEdge('onion', 2) },
    bread: { slices: fromEdge('bread', 2) },
    mushroom: { slices: fromEdge('mushroom', 3) },
    glowcap: { slices: fromEdge('glowcap', 3) },
    cucumber: { slices: fromEdge('cucumber', 3) },
    cheese: { slices: fromEdge('cheese', 2) },
    herbs: { chop: fromEdge('herbs', 3) },
    lemon: { slices: fromEdge('lemon', 3) },
    apple: { slices: fromEdge('apple', 3) },
    cabbage: { chop: fromEdge('cabbage', 3) },
    loaf: { score: [{ axis: 'x', positions: [0.25, 0.5, 0.75], board: { x: 54, y: 151, w: 72, h: 20 }, sequential: true }] },
    beet: { dice: fromEdge('beet', 3) },
};

export function cutPlan(product, mode) {
    const stages = CUT_PLANS[product]?.[mode];
    if (!stages) throw new Error(`[cut] нет плана «${product}/${mode}»`);
    return { product, mode, stages: stages.map(({ positions, ...stage }) => ({ ...stage, positions: [...positions] })) };
}

/** Координата на исходной вырезке для запасной отрисовки. */
export function cutSourcePosition(plan, cut) {
    const stageIndex = Number(cut.id.split(':')[0]);
    const board = plan.stages[stageIndex].board;
    if (!board) return cut.at;
    const size = cut.axis === 'x' ? 'w' : 'h';
    const fraction = (cut.at - board[cut.axis]) / board[size];
    return CUT_BOARD[cut.axis] + Math.round(fraction * CUT_BOARD[size]);
}
