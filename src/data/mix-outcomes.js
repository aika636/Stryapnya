import { COCOA_OUTCOMES, MASH_OUTCOMES } from './dish-outcomes.js?v=0.13.0';
import { CAESAR_OUTCOMES, CARBONARA_OUTCOMES, OLIVIER_OUTCOMES } from './dish-outcomes.js?v=0.13.0';
import { LEMONADE_PRESENTATION, MOON_PORRIDGE_OUTCOMES, PORRIDGE_OUTCOMES } from './dish-outcomes.js?v=0.13.0';

const MIX_OUTCOMES = {
    labels: { smooth: 'Однородно', lumpy: 'Комочки', splashed: 'Брызги' },
    titles: { lumpy: ['Архипелаг комочков'] },
};

const SHAKE_MIX = {
    labels: { smooth: 'Воздушная пенка', lumpy: 'Кусочки пломбира', splashed: 'Брызги' },
    titles: { lumpy: ['Айсберг в стакане'] },
    comments: {
        smooth: ['Клубника окрасила молоко в розовый, пломбир растаял без следа.'],
        lumpy: ['Пломбир ещё можно выловить ложкой.'],
        splashed: ['Розовые веснушки теперь и на столе.'],
    },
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

const SPONGE_FOAM = {
    labels: { ...MIX_OUTCOMES.labels, smooth: 'Пышная пена', lumpy: 'Слабо взбито' },
    titles: { lumpy: ['Пена на полпути'] },
    comments: { smooth: ['Яйца с сахаром посветлели и поднялись.'], lumpy: ['Яйца ещё едва начали пениться.'],
        splashed: ['Несколько капель добрались до края миски.'] },
};

const SPONGE_BATTER = {
    labels: { ...MIX_OUTCOMES.labels, smooth: 'Тесто стекает лентой' },
    titles: { lumpy: ['Мучные островки'] },
    comments: { smooth: ['Тесто стекает со шпателя широкой лентой.'], lumpy: ['В тесте остались островки муки.'],
        splashed: ['Тесто добралось до края миски.'] },
};

const PORRIDGE = {
    ...PORRIDGE_OUTCOMES, labels: { ...MIX_OUTCOMES.labels, ...PORRIDGE_OUTCOMES.labels },
};

const MINCE = {
    labels: { ...MIX_OUTCOMES.labels, lumpy: 'Фарш комками', splashed: 'Фарш по краям' },
    titles: { lumpy: ['У фарша разный калибр'] },
    comments: { smooth: ['Фарш собрался в однородную начинку.'], lumpy: ['В начинке ещё попадаются комки.'] },
};
const CURD = {
    labels: { ...MIX_OUTCOMES.labels, lumpy: 'Мучные комочки', splashed: 'Творог по краям' },
    titles: { lumpy: ['Творог с островками муки'] },
    comments: { smooth: ['Мука и яйцо разошлись в твороге.'], lumpy: ['В твороге ещё видны островки муки.'] },
};

const LEMONADE = { ...LEMONADE_PRESENTATION, labels: {
    ...MIX_OUTCOMES.labels, ...LEMONADE_PRESENTATION.labels, smooth: 'Лёд перемешан',
} };

const CREAM = {
    labels: { ...MIX_OUTCOMES.labels, smooth: 'Устойчивые пики', lumpy: 'Крем ещё жидкий' },
    titles: { lumpy: ['Крем не держит форму'] },
    comments: { smooth: ['Крем держится на венчике.'], lumpy: ['Крем стекает с венчика.'] },
};
const MOON_PORRIDGE = {
    ...MOON_PORRIDGE_OUTCOMES,
    labels: { ...MOON_PORRIDGE_OUTCOMES.labels, smooth: 'Зёрна поднялись' },
};

const YOLKS = {
    labels: { ...MIX_OUTCOMES.labels, smooth: 'Желтки и сыр смешаны', lumpy: 'Крупинки сыра' },
    comments: { smooth: ['Сыр разошёлся в желтках, смесь стала гладкой.'], lumpy: ['Желтки ещё не связали сыр.'] },
};

const SHRIMP_CAESAR = {
    ...CAESAR_OUTCOMES,
    labels: { ...CAESAR_OUTCOMES.labels, dry_chicken: 'Сухие креветки', raw_shrimp: 'Креветки сыроваты',
        burnt_shrimp: 'Креветки сгорели' },
    titles: { ...CAESAR_OUTCOMES.titles, raw_shrimp: ['Бледные хвостики'], burnt_shrimp: ['Хвостики с угольком'] },
    comments: { ...CAESAR_OUTCOMES.comments, dry_chicken: ['Креветки стали упругими, как хвостики от пружин.'],
        raw_shrimp: ['Хвостики едва порозовели. Им ещё бы немного жара.'],
        burnt_shrimp: ['От розовых хвостиков осталась чёрная корочка.'] },
};

export function caesarPresentationKey(result) {
    return result?.labels?.find(label => ['raw_chicken', 'burnt_chicken', 'raw_shrimp', 'burnt_shrimp'].includes(label));
}

const OLIVIER = {
    ...OLIVIER_OUTCOMES,
    labels: { ...OLIVIER_OUTCOMES.labels, smooth: 'Равномерно перемешано', vegetables_overcooked: 'Овощи разварились' },
    titles: { ...OLIVIER_OUTCOMES.titles, vegetables_overcooked: ['Оливье с разваренными овощами'] },
};

const THIRTEEN_MIX_COMMENTS = {
    thirteen_noodles: ['Ложка распределила соус между прядями.', 'Сыр остался отдельными комками.'],
    thirteen_crumbs: ['Масло равномерно распределилось в крошке.', 'Среди крошки ещё видно масло.'],
    thirteen_filling: ['Венчик разбил комки сыра.', 'Начинка осталась комковатой.'],
    thirteen_avocado: ['Вилка размяла мякоть с лимоном.', 'Остались крупные куски мякоти.'],
    thirteen_vortex: ['Ложка закрутила воду в воронку.', 'Вода закрутилась слабо.'],
};

export function mixPresentation(step) {
    if (step?.verb !== 'mix') return;
    const comments = THIRTEEN_MIX_COMMENTS[step.params.product];
    if (comments) return { ...MIX_OUTCOMES, comments: { smooth: [comments[0]], lumpy: [comments[1]] } };
    if (step.params.product === 'latte_foam') return {
        labels: { ...MIX_OUTCOMES.labels, lumpy: 'Мало пены', smooth: 'Шёлковистая пена', coarse_foam: 'Крупные пузыри' },
        comments: { lumpy: ['Молоко ещё почти жидкое.'], smooth: ['Пена льётся тонкой лентой.'],
            coarse_foam: ['Пена стала слишком крупной.'] },
    };
    if (step.params.product === 'caesar') {
        return step.inputs.includes('caesar_shrimp.fried') ? SHRIMP_CAESAR : CAESAR_OUTCOMES;
    }
    if (step.params.product === 'milkshake') return SHAKE_MIX;
    if (step.params.product === 'cocoa') return COCOA_OUTCOMES;
    if (step.params.product === 'potato_mash') return MASH_OUTCOMES;
    if (step.params.product === 'carbonara') return CARBONARA_OUTCOMES;
    if (step.params.product === 'carbonara_yolks') return YOLKS;
    if (step.params.product === 'olivier') return OLIVIER;
    if (step.params.product === 'tom_yum_base') return {
        comments: {
            smooth: ['Бульон стал ярким, паста полностью растворилась.'],
            lumpy: ['На дне миски остались сгустки пасты.'],
            splashed: ['Несколько капель бульона попали на стол.'],
        },
        ...MIX_OUTCOMES, labels: { ...MIX_OUTCOMES.labels, smooth: 'Паста растворилась', lumpy: 'Остались комочки пасты' },
    };
    if (step.params.product === 'taco_dough') return DOUGH_OUTCOMES;
    if (step.params.product === 'pizza_dough') return DOUGH_OUTCOMES;
    if (['ginger_dough', 'medovik_dough'].includes(step.params.product)) return {
        ...MIX_OUTCOMES,
        comments: DOUGH_OUTCOMES.comments,
    };
    if (step.params.product === 'cream') return CREAM;
    if (step.params.product === 'moon_porridge') return MOON_PORRIDGE;
    if (step.params.product === 'lemonade') return LEMONADE;
    if (step.params.product === 'shortcrust') return DOUGH_OUTCOMES;
    if (step.params?.product === 'porridge') return PORRIDGE;
    if (step.params?.product === 'mince') return MINCE;
    if (step.params.product === 'meatball_mince') return {
        labels: { smooth: 'Фарш однородный', lumpy: 'Фарш комками', splashed: 'Фарш по краям' },
        comments: {
            smooth: ['Рис и лук равномерно распределились в фарше.'],
            lumpy: ['В фарше остались комки, рис и лук распределились неравномерно.'],
            splashed: ['Часть фарша осталась на стенках миски.'],
        },
    };
    if (step.params?.product === 'curd') return CURD;
    if (step.params?.product === 'dough') return DOUGH_OUTCOMES;
    if (step.params?.product === 'sponge_foam') return SPONGE_FOAM;
    if (step.params?.product === 'sponge_batter') return SPONGE_BATTER;
    return step.params?.product === 'salad' ? SALAD_OUTCOMES : MIX_OUTCOMES;
}
