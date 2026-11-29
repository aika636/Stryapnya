const MIX_OUTCOMES = {
    labels: { smooth: 'Однородно', lumpy: 'Комочки', splashed: 'Брызги' },
    titles: { lumpy: ['Архипелаг комочков'] },
};

export const mixPresentation = step => step?.verb === 'mix' ? MIX_OUTCOMES : undefined;
