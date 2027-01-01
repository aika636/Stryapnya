/** Координаты продукта на доске, в логических пикселях сцены. */
export const CUT_BOARD = Object.freeze({ x: 42, y: 134, w: 96, h: 64 });
export const SCALLION_BOARD = Object.freeze({ x: 62, y: 145, w: 64, h: 26 });
const STOCK_TOP_PX = 126;
const HORIZONTAL_CUT_END_PX = 96;
const CAKE_SHIFT = { x: -28, y: -4 };
const LOAF_SHIFT = { x: 0, y: 0 };
const RADISH_TOP_PX = 134;
export const STACKED_CUTS = new Set(['okroshka_egg', 'okroshka_potato', 'radish']);
const ORANGE_SHIFT_X_PX = 3;
const STOCK_BOARDS = {
    okroshka_potato: { x: 78, y: 137, w: 72, h: 42 },
    okroshka_egg: { x: 83, y: 139, w: 59, h: 40 },
    okroshka_cucumber: { x: 78, y: 141, w: 75, h: 39 },
    okroshka_sausage: { x: 76, y: 143, w: 44, h: 40 },
    okroshka_dill: { x: 74, y: 139, w: 48, h: 44 },
    radish: { x: 80, y: 140, w: 66, h: 39 },
    green_onion: SCALLION_BOARD,
    toast_avocado: { x: 53, y: 133, w: 42, h: 31 },
    herring: { x: 67, y: 143, w: 77, h: 38 },
    orange: { x: 89, y: 137, w: 49, h: 46 },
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
    'potato.wedges': { x: 99, y: 138, w: 30, h: 43 },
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
    'cucumber.sticks': { x: 78, y: 126, w: 75, h: 129 },
    'mushroom': { x: 84, y: 137, w: 60, h: 43 },
    'glowcap': { x: 78, y: 139, w: 70, h: 40 },
    baton: { x: 82, y: 138, w: 66, h: 43 },
    'bread': { x: 82, y: 138, w: 66, h: 43 },
    lemon: { x: 82, y: 138, w: 69, h: 42 },
    'apple': { x: 83, y: 136, w: 64, h: 47 },
    'cabbage': { x: 58, y: 143, w: 66, h: 42 },
    'beet': { x: 75, y: 139, w: 74, h: 40 },
    'herbs': { x: 77, y: 138, w: 75, h: 40 },
};

export const cutStockKey = (product, mode) => mode === 'sticks' || product === 'potato' ||
    product === 'tomato' && mode === 'dice' || product === 'boiled_egg' && mode === 'slices'
    ? `${product}.${mode}` : product;

const edgeStage = (stock, positions) => ({
    axis: 'x',
    positions,
    board: STOCK_BOARDS[stock],
    sequential: true,
});

const fromEdge = (stock, count) => [
    edgeStage(stock, Array.from({ length: count }, (_, index) => (index + 1) / (count + 1))),
];

function diceOnBoard(stock, whole = STOCK_BOARDS[stock], sliceBoard) {
    const board = STOCK_BOARDS[stock];
    return [
        { label: 'Ломтики', axis: 'x', positions: [0.33, 0.66], board: whole, sequential: true },
        { label: sliceBoard ? 'Разрезать ломтики' : 'Брусочки', axis: 'y', positions: [0.35, 0.64], board: sliceBoard ?? board, sequential: true },
        { label: sliceBoard ? 'Мелкие кусочки' : 'Кубики', axis: 'x', positions: [0.25, 0.5, 0.75], board, sequential: true },
    ];
}

function diceStack(stock, whole, stack) {
    const horizontal = { ...stack, x: HORIZONTAL_CUT_END_PX - stack.w };
    return [
        diceOnBoard(stock, whole)[0],
        { label: 'Разрезать ломтики', axis: 'y', positions: [0.35, 0.64], board: horizontal, sequential: true },
        { label: 'Мелкие кусочки', axis: 'x', positions: [0.25, 0.5, 0.75], board: stack, sequential: true },
    ];
}

export const THIRTEEN_CUT_PLANS = {
    cheesecake_wedge: { wedge: [
        { axis: 'y', positions: [.5], board: { x: 98, y: 132, w: 29, h: 26 }, slope: .26, sideDepth: 23 },
        { axis: 'x', positions: [.5], board: { x: 85, y: 145, w: 26, h: 14 }, slope: .66, sideDepth: 22 },
    ] },
    okroshka_potato: { dice: diceStack('okroshka_potato', { x: 77, y: 146, w: 42, h: 37 }, { x: 69, y: 148, w: 64, h: 29 }) },
    okroshka_egg: { dice: diceStack('okroshka_egg', undefined, { x: 74, y: 148, w: 54, h: 25 }) },
    okroshka_cucumber: { dice: diceOnBoard('okroshka_cucumber', undefined, { x: 78, y: 150, w: 69, h: 31 }) },
    okroshka_sausage: { dice: fromEdge('okroshka_sausage', 5) },
    radish: { dice: diceStack('radish', { x: 90, y: 150, w: 28, h: 30 }, { x: 73, y: 148, w: 56, h: 25 }) },
    okroshka_dill: { chop: fromEdge('okroshka_dill', 3) },
    green_onion: { chop: fromEdge('green_onion', 5) },
    toast_avocado: { halves: fromEdge('toast_avocado', 1) },
};

export const CUT_PLANS = {
    herring: { dice: fromEdge('herring', 4) },
    orange: { slices: fromEdge('orange', 3) },
    taco_beef: { chop: fromEdge('taco_beef', 5) },
    asparagus: { chop: fromEdge('asparagus', 3) },
    sushi_roll: { slices: fromEdge('sushi_roll', 7) },
    salmon: { slices: fromEdge('salmon', 3) },
    avocado: { slices: fromEdge('avocado', 3) },
    caesar_chicken: { slices: fromEdge('caesar_chicken', 3) },
    romaine: { chop: fromEdge('romaine', 3) },
    cherry_tomato: { slices: fromEdge('cherry_tomato', 2), halves: fromEdge('cherry_tomato', 3) },
    pepperoni: { slices: fromEdge('pepperoni', 3) },
    boiled_egg: { dice: fromEdge('boiled_egg', 3), slices: fromEdge('boiled_egg', 3) },
    baton: { slices: [{ ...edgeStage('baton', [0.32]), keepRemainder: true, slicesPerCut: 2 }] },
    bologna: { dice: fromEdge('bologna', 3) },
    chicken: { chunks: fromEdge('chicken', 3) },
    potato: { wedges: fromEdge('potato.wedges', 3), sticks: fromEdge('potato.sticks', 4), dice: fromEdge('potato.dice', 3) },
    bell_pepper: { sticks: fromEdge('bell_pepper', 3) },
    carrot: { dice: fromEdge('carrot', 3), sticks: fromEdge('carrot', 3) },
    meat: { chunks: fromEdge('meat', 3) },
    tomato: { dice: fromEdge('tomato.dice', 3), slices: fromEdge('tomato', 3) },
    onion: { dice: fromEdge('onion', 2) },
    bread: { slices: [{ ...edgeStage('bread', [0.18, 0.35]), keepRemainder: true }] },
    mushroom: { slices: [{ axis: 'x', positions: [.48, .63, .78], board: STOCK_BOARDS.mushroom, sequential: true }] },
    glowcap: { slices: fromEdge('glowcap', 3) },
    cucumber: { slices: fromEdge('cucumber', 3), sticks: fromEdge('cucumber.sticks', 3) },
    cheese: { slices: fromEdge('cheese', 2) },
    herbs: { chop: fromEdge('herbs', 3) },
    lemon: { slices: fromEdge('lemon', 3) },
    apple: { slices: fromEdge('apple', 3) },
    cabbage: { chop: fromEdge('cabbage', 3) },
    loaf: { score: [{ axis: 'x', positions: [0.25, 0.5, 0.75], board: { x: 54, y: 151, w: 72, h: 18 }, sequential: true }] },
    beet: { dice: [edgeStage('beet', [0.27, 0.46, 0.64])] },
};

export function cutPlan(product, mode) {
    const stages = (THIRTEEN_CUT_PLANS[product] ?? CUT_PLANS[product])?.[mode];
    if (!stages) throw new Error(`[cut] нет плана «${product}/${mode}»`);
    return { product, mode, stages: stages.map((stage, index) => placeStock(product, stage, index)) };
}

function placeStock(product, stage, index) {
    const { board, positions } = stage;
    const top = product === 'radish' && index === 0 ? RADISH_TOP_PX : STOCK_TOP_PX;
    let shift = { x: product === 'orange' ? ORANGE_SHIFT_X_PX : 0, y: Math.min(0, top - board.y) };
    if (product === 'loaf') shift = LOAF_SHIFT;
    else if (product === 'cheesecake_wedge') shift = CAKE_SHIFT;
    else if (index > 0 && STACKED_CUTS.has(product)) shift = { x: 0, y: 0 };
    else if (stage.axis === 'y') shift = { x: HORIZONTAL_CUT_END_PX - board.x - board.w, y: 0 };
    return {
        ...stage, positions: [...positions], shift,
        board: { ...board, x: board.x + shift.x, y: board.y + shift.y },
    };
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
