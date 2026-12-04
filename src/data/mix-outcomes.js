const MIX_OUTCOMES = {
    labels: { smooth: 'Однородно', lumpy: 'Комочки', splashed: 'Брызги' },
    titles: { lumpy: ['Архипелаг комочков'] },
};

const SALAD_OUTCOMES = {
    labels: { smooth: 'Перемешано', lumpy: 'Овощи кучками', splashed: 'Разлетелось' },
    titles: { lumpy: ['Каждый овощ сам по себе'] },
};

const DOUGH_OUTCOMES = {
    labels: { ...MIX_OUTCOMES.labels, splashed: 'Мука по краям' },
    titles: { smooth: ['Гладкое, как щёчка'], lumpy: ['Липнет к пальцам'] },
    comments: { smooth: ['Мука собралась в мягкий ком.'], lumpy: ['Тесто цепляется за пальцы, будто просит ещё один круг.'] },
};

export function mixPresentation(step) {
    if (step?.verb !== 'mix') return;
    if (step.params?.product === 'dough') return DOUGH_OUTCOMES;
    return step.params?.product === 'salad' ? SALAD_OUTCOMES : MIX_OUTCOMES;
}
