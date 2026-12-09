export const READY_WORDS = {
    mashed_potatoes: 'готово', vareniki: 'готовы', doughnuts: 'готовы', cupcakes: 'готовы',
    rolls: 'готовы', carbonara: 'готова', caesar: 'готов', fried_potatoes: 'готова',
    pizza: 'готова', burger: 'готов', olivier: 'готов', pancakes: 'готовы',
    moon_porridge: 'готова', cookie_trifle: 'готов',
    chicken_broth: 'готов',
    cookies: 'готово', lemonade: 'готов', dragon_punch: 'готов',
    pelmeni: 'готовы', syrniki: 'готовы',
    semolina_porridge: 'готова', blini: 'готовы',
    charlotte: 'готова', glowcap_soup: 'готов',
    pirozhki_cabbage: 'готовы', pirozhki_apple: 'готовы', home_bread: 'готов',
    fries: 'готова',
    meat_with_fries: 'готово',
    omelette: 'готов',
    veg_soup: 'готов',
    omelette_plain: 'готов',
    mushroom_toast: 'готова',
    quick_salad: 'готов',
    cheese_sandwich: 'готов',
    meat_bites: 'готово',
    veg_salad: 'готов',
    toast_plain: 'готовы',
    hot_sandwich: 'готов',
    apple_compote: 'готов',
    beet_soup: 'готов',
    buckwheat_mushrooms: 'готова',
    fried_egg: 'готова',
    pasta_cheese: 'готовы',
    dragon_egg: 'готова',
};

export const MISSING_ADDITIONS = {
    meat_with_fries: 'без гарнира',
    omelette: 'без помидора',
    pasta_cheese: 'без сыра',
};

// Фразы для черновика привязаны к продукту и согласованы с названием блюда.
const PASTRY = { pale: 'тесто бледное', golden: 'корочка золотистая', overdone: 'донышки подгорели',
    burnt: 'сгорели до углей', uneven_crust: 'корочка подрумянилась с одного бока' };
const SHAPED = { crooked: 'форма неровная', underpressed: 'тесто осталось комком' };

const COOKIES = { pale: 'бледное и ещё сырое', golden: 'золотистое и рассыпчатое',
    overdone: 'края подгорели', burnt: 'превратилось в уголь', uneven_crust: 'один край темнее другого' };
const SOUP_FOAM = { cloudy: 'бульон мутный', foam_cap: 'пена полезла через край' };

const PANCAKES = { pale: 'бледные', golden: 'золотистые и пышные', overdone: 'резиновые', burnt: 'пригорели' };

export const SUMMARY_OUTCOMES = {
    'potato_mash.mixed': { lumpy_mash: 'пюре с комками', tender: 'пюре нежное, в ямке тает масло', gluey: 'пюре тянется как клейстер' },
    'cutlet.fried': { pale: 'котлеты сырые внутри', golden: 'котлеты с румяной корочкой', overdone: 'котлеты суховаты', burnt: 'котлеты подгорели' },
    'vareniki.boiled': { pale: 'тесто недоварено', golden: 'швы целые, начинка внутри', overdone: 'вареники разошлись по швам', burnt: 'вареники слиплись' },
    'doughnuts.glazed': { pale: 'бледные и сырые', golden: 'золотистые и пышные', overdone: 'впитали масло', burnt: 'подгорели' },
    'cupcakes.frosted': { pale: 'сырые в середине', golden: 'пышные, с кремом', overdone: 'серединки осели', burnt: 'подгорели',
        crooked_cream: 'кремовые шапки съехали набок' },
    'patty.fried': { pale: 'котлета сочная', golden: 'котлета с корочкой', overdone: 'котлета суховата', burnt: 'котлета сгорела' },
    'sushi_roll.cut': { fallen_apart: 'развалились', neat_roll: 'аккуратные', raw_rice: 'рис сырой', mushy_rice: 'рис разварился' },
    'carbonara.mixed': { dry: 'суховата', creamy: 'кремовая', curdled: 'яйцо свернулось', burnt_bacon: 'бекон подгорел' },
    'caesar.mixed': { dry_chicken: 'суховат', juicy: 'сочный', wilted: 'листья заветрились', burnt_croutons: 'гренки подгорели' },
    'fried_potatoes.fried': { pale: 'бледная', golden: 'с золотой корочкой', overdone: 'разварилась в кашу', burnt: 'подгорела' },
    'pizza.baked': { pale: 'бледная', golden: 'золотистая, сыр запёкся пузырями', overdone: 'край подгорел', burnt: 'уголь' },
    'burger.stacked': { pale: 'с сочной котлетой', golden: 'котлета с корочкой', overdone: 'котлета суховата',
        burnt: 'котлета сгорела', scrambled: 'слои перепутаны' },
    'olivier.mixed': { dry: 'суховат', balanced: 'в самый раз', drowned: 'утонул в майонезе', undercooked: 'овощи недоварены' },
    'pancakes.fried': PANCAKES, 'pancakes.syrup': PANCAKES,
    'moon_rice.boiled': { pale: 'лунный рис ещё сырой', golden: 'лунный рис сварился', burnt: 'лунный рис пригорел' },
    'moon_porridge.mixed': { pale: 'сырая, как в новолуние', golden: 'мягкая и сияет, как полная луна',
        overdone: 'с комками и лунными кратерами', burnt: 'пригорела до затмения' },
    'cookie_trifle.poured': { runny: 'крем поплыл', layered: 'слои ровные',
        drowned: 'печенье утонуло в шоколадном сиропе', scrambled: 'слои перепутаны' },
    'chicken_broth.boiled': {
        ...SOUP_FOAM, pale: 'пустоватый', golden: 'золотистый и прозрачный', burnt: 'выкипел',
    },
    'cookie_round.baked': COOKIES, 'cookie_star.baked': COOKIES, 'cookie_heart.baked': COOKIES,
    'shortcrust.mixed': { lumpy: 'песочное тесто осталось комками' },
    'lemon.cut': { even: 'лимон нарезан ровными кружками', rustic: 'кружки лимона разной толщины', chaos: 'лимон нарезан неровно' },
    'lemonade.mixed': { sour: 'кислый', balanced: 'в самый раз, со льдом', sweet: 'приторный', diluted: 'разбавленный' },
    'dragon_punch.poured': { pale: 'как тёплый компот', golden: 'огненный, с дымными колечками',
        overdone: 'почти весь выкипел', burnt: 'в кружке маленький костёр' },
    'mince.mixed': { lumpy: 'фарш остался комками' },
    'curd.mixed': { lumpy: 'в творожной массе остались мучные комочки' },
    'pelmeni.shaped': { crooked: 'швы неровные', overpressed: 'у одного выросло огромное ухо', underpressed: 'швы раскрылись' },
    'pelmeni.boiled': { pale: 'остались сырыми', golden: 'сварились в самый раз',
        overdone: 'разварились, тесто расползлось', burnt: 'слиплись в один ком' },
    'syrniki.shaped': { crooked: 'шайбы разной толщины', overpressed: 'расплющились при формовании', underpressed: 'остались творожными комками' },
    'syrniki.fried': { pale: 'бледные и разваливаются', golden: 'румяные с обеих сторон',
        overdone: 'пересушены', burnt: 'подгорели' },
    'porridge.mixed': { pale: 'получилась жидкой', golden: 'нежная и однородная',
        overdone: 'с комками', burnt: 'пригорела ко дну' },
    'blini.batter': { smooth: 'тесто однородное', lumpy: 'в тесте остались комочки' },
    'blini.fried': { pale: 'первый блин вышел комом', golden: 'тонкие, с кружевными краями',
        overdone: 'толстые как оладьи', burnt: 'подгорели' },
    'charlotte.baked': { pale: 'осела и осталась сырой внутри', golden: 'пышная и золотистая',
        overdone: 'подгорела сверху', burnt: 'сгорела до угля', uneven_crust: 'корочка подрумянилась с одного бока' },
    'glowcap_soup.boiled': { pale: 'светогрибы не проснулись', golden: 'мягко сияет',
        overdone: 'помутнел и потускнел', burnt: 'погас, грибы ушли спать' },
    'sponge.foam': { lumpy: 'яйца взбиты слабо' },
    'glowcap.cut': { even: 'светогрибы нарезаны ровно', rustic: 'ломтики светогрибов разной толщины', chaos: 'светогрибы нарезаны неровно' },
    'sponge.batter': { lumpy: 'в тесте остались комочки муки' },
    'pirozhki_cabbage.baked': PASTRY,
    'pirozhki_apple.baked': PASTRY,
    'home_bread.baked': { ...PASTRY, pale: 'корочка бледная', overdone: 'донышко подгорело', burnt: 'сгорел до угля' },
    'dough.mixed': { lumpy: 'в тесте остались комочки' },
    'pirozhok.shaped': { ...SHAPED, overpressed: 'начинка вылезла' },
    'loaf.shaped': { ...SHAPED, overpressed: 'батон расплющился' },
    'buckwheat.boiled': {
        pale: 'хрустит', golden: 'рассыпчатая', overdone: 'разварилась в кашу', burnt: 'пригорела ко дну',
    },
    'mushroom_onion.fried': {
        pale: 'грибы едва прогрелись', golden: 'грибы с луком подрумянились',
        overdone: 'грибы подсохли', burnt: 'грибы с луком подгорели',
    },
    'pasta.boiled': {
        pale: 'рожки остались твёрдыми', golden: 'аль денте', overdone: 'рожки разварились', burnt: 'рожки слиплись комом',
    },
    'fried_egg.fried': {
        pale: 'белок жидковат', golden: 'желток жидкий', overdone: 'желток затвердел', burnt: 'кайма подгорела',
    },
    'dragon_egg.fried': {
        pale: 'белок ещё дрожит', golden: 'желток блестит', overdone: 'желток затвердел', burnt: 'кайма стала угольной',
        sparks: 'со сковороды вылетели искры',
    },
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
        ...SOUP_FOAM,
        golden: 'наваристый', pale: 'недоварен', overdone: 'переварен', burnt: 'выкипел', monolith: 'выкипел',
    },
    'beet_soup.boiled': {
        ...SOUP_FOAM,
        golden: 'наваристый со свёклой', pale: 'недоварен', overdone: 'переварен', burnt: 'выкипел', monolith: 'выкипел',
    },
    'compote.boiled': {
        golden: 'яблоки отдали сок', pale: 'недоварен', overdone: 'яблоки разварились', burnt: 'выкипел', monolith: 'выкипел',
    },
    'plain_toast.fried': { golden: 'хрустящие', pale: 'хлеб едва подрумянился', overdone: 'с подпалинами', burnt: 'сгорели' },
    'mushroom.cut': { even: 'грибы нарезаны ровно', rustic: 'грибы разного размера', chaos: 'грибы нарезаны неровно' },
    'cheese.cut': { even: 'сыр нарезан ровно', rustic: 'сыр разной толщины', chaos: 'сыр нарезан неровно' },
    'herbs.cut': { even: 'зелень нарезана ровно', rustic: 'зелень разного размера', chaos: 'зелень нарезана неровно' },
    'carrot.cut': { even: 'морковь нарезана ровно', rustic: 'морковь разного размера', chaos: 'морковь нарезана неровно' },
    'egg.mixed': {
        smooth: 'яйца взбиты ровно', lumpy: 'в яйцах остались комочки',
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
        even: 'овощи нарезаны ровно', rustic: 'кусочки овощей разного размера', chaos: 'овощи нарезаны неровно',
    },
    'toast.fried': { golden: 'хрустящая', pale: 'хлеб едва подрумянился', overdone: 'с подпалинами', burnt: 'сгорела' },
    'toast.cut': { even: 'хлеб и грибы нарезаны ровно', rustic: 'грибы нарезаны неровными ломтиками', chaos: 'нарезка неровная' },
    'salad.mixed': { smooth: 'овощи перемешаны', lumpy: 'огурцы и помидоры остались по отдельности' },
    'salad.cut': { even: 'огурец и помидор нарезаны ровно', rustic: 'ломтики разной толщины', chaos: 'овощи нарезаны неровно' },
    'sandwich.fried': { golden: 'хлеб румяный, сыр расплавился', pale: 'хлеб едва подрумянился', overdone: 'хлеб с подпалинами', burnt: 'сгорел' },
    'sandwich.cut': { even: 'хлеб и сыр нарезаны ровно', rustic: 'ломтики разной толщины', chaos: 'нарезка неровная' },
    dish: { messy: 'порции разложены небрежно' },
};
