export const READY_WORDS = {
    fries: 'готова',
    meat_with_fries: 'готово',
    omelette: 'готов',
    veg_soup: 'готов',
    omelette_plain: 'готов',
};

export const MISSING_ADDITIONS = {
    meat_with_fries: 'без гарнира',
    omelette: 'без помидора',
};

// Фразы для черновика привязаны к продукту и согласованы с названием блюда.
export const SUMMARY_OUTCOMES = {
    'potato.fried': {
        golden: 'золотистая', pale: 'недожарена', overdone: 'пережарена', burnt: 'сгорела', monolith: 'сгорела и слиплась',
        clumped: 'палочки слиплись', escaped: 'одной палочки не хватает',
    },
    'meat.fried': {
        golden: 'мясо румяное', pale: 'мясо сырое внутри', overdone: 'мясо пересушено', burnt: 'мясо сгорело',
    },
    'egg.fried': {
        golden: 'пышный', pale: 'жидковат', overdone: 'подгорел', burnt: 'сгорел',
    },
    'soup.boiled': {
        golden: 'наваристый', pale: 'недоварен', overdone: 'переварен', burnt: 'выкипел', monolith: 'выкипел',
    },
    'egg.mixed': {
        smooth: 'смесь однородная', lumpy: 'в смеси остались комочки',
    },
    'potato.cut': {
        even: 'картофель нарезан ровно', rustic: 'палочки разной толщины', chaos: 'картофель нарезан неровно',
    },
    'meat.cut': {
        even: 'мясо нарезано ровно', rustic: 'кусочки мяса разного размера', chaos: 'мясо нарезано неровно',
    },
    'tomato.cut': {
        even: 'помидор нарезан ровно', rustic: 'дольки помидора разной толщины', chaos: 'помидор нарезан неровно',
    },
    'vegetables.cut': {
        even: 'овощи нарезаны ровно', rustic: 'овощи нарезаны разными кусочками', chaos: 'овощи нарезаны неровно',
    },
    dish: { messy: 'порции разложены небрежно' },
};
