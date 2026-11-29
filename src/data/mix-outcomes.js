const MIX_OUTCOMES = {
    labels: { smooth: 'Однородно', lumpy: 'Комочки', splashed: 'Брызги' },
    titles: { lumpy: ['Архипелаг комочков'] },
};

const SALAD_OUTCOMES = {
    labels: { smooth: 'Перемешано', lumpy: 'Овощи кучками', splashed: 'Разлетелось' },
    titles: { lumpy: ['Каждый овощ сам по себе'] },
};

export function mixPresentation(step) {
    if (step?.verb !== 'mix') return;
    return step.params?.product === 'salad' ? SALAD_OUTCOMES : MIX_OUTCOMES;
}
