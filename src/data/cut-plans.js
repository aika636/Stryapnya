/** Координаты продукта на доске, в логических пикселях сцены. */
export const CUT_BOARD = Object.freeze({ x: 42, y: 134, w: 96, h: 64 });

const stage = (axis, count) => ({ axis, positions: Array.from({ length: count }, (_, i) => (i + 1) / (count + 1)) });
export const CUT_PLANS = {
    potato: { sticks: [stage('y', 3), stage('x', 3)], dice: [stage('x', 3), stage('y', 2)] },
    carrot: { dice: [stage('x', 4), stage('y', 1)] },
    meat: { chunks: [stage('x', 3), stage('y', 2)] },
    tomato: { slices: [stage('x', 3)], quick: [stage('x', 2)] },
    onion: { dice: [stage('x', 3), stage('y', 2)] },
    bread: { slices: [stage('x', 2)], quick: [stage('x', 1)] },
    mushroom: { slices: [stage('x', 3)], quick: [stage('x', 2)] },
    cucumber: { slices: [stage('x', 4)], quick: [stage('x', 2)] },
    cheese: { slices: [stage('x', 2)], quick: [stage('x', 1)] },
    herbs: { chop: [stage('x', 4)] },
    apple: { slices: [stage('x', 4)] },
    beet: { dice: [stage('x', 3), stage('y', 2)] },
};

export function cutPlan(product, mode) {
    const stages = CUT_PLANS[product]?.[mode];
    if (!stages) throw new Error(`[cut] нет плана «${product}/${mode}»`);
    return { product, mode, stages: stages.map(s => ({ axis: s.axis, positions: [...s.positions] })) };
}
