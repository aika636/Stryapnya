import { PARTY_THIRTEEN_TEMPLATES } from './party-thirteen-recipes.js?v=0.13.1';
import { BALANCE } from '../core/balance.js?v=0.13.1';
import { baseComponent, cutIngredient, fryEgg, mixEgg, plate, scoring } from './recipe-parts.js?v=0.13.1';
import { HOMESTYLE_TEMPLATES } from './homestyle-recipes.js?v=0.13.1';
import { DINNER_TEMPLATES } from './dinner-recipes.js?v=0.13.1';
import { BLINI_FILLINGS, foldFilledBlini, SPRAT_TOASTS_TEMPLATE } from './party-eleven-recipes.js?v=0.13.1';
import { POPULAR_TEMPLATES } from './popular-recipes.js?v=0.13.1';

const carrot = cutIngredient('carrot', 'dice', 'морковь');
const potato = { ...cutIngredient('potato', 'dice', 'картофель'), output: 'potato.diced' };
const onion = cutIngredient('onion', 'dice', 'лук');
const cucumber = cutIngredient('cucumber', 'slices', 'огурец');
const tomato = cutIngredient('tomato', 'slices', 'помидор');
const bread = cutIngredient('bread', 'slices', 'хлеб');
const cheese = cutIngredient('cheese', 'slices', 'сыр');
const apple = cutIngredient('apple', 'slices', 'яблоки');
const mushroom = cutIngredient('mushroom', 'slices', 'грибы');

function base(id, name, ingredients, steps, technique, state, serving = plate(steps.at(-1).output)) {
    const result = steps.at(-1).output;
    return {
        id, name, ingredients, steps: [...steps, serving],
        components: [baseComponent(result, technique)],
        requirements: [{ component: 'main', state, weight: 1 }],
        scoring: scoring(),
    };
}

function addition(step, attachTo, withLabel, withoutLabel, forms, included = false) {
    const product = step.params.product;
    return {
        product, steps: [step], portion: step.output, attachTo, included,
        weight: 1, requirement: { ingredient: product, present: true },
        withLabel, withoutLabel, forms, frames: [`${product}.raw`, `big.${product}`, step.output, `garnish.${product}`],
    };
}

const withTomato = target => addition(tomato, target, 'помидором', 'помидора',
    ['помидор', 'помидором', 'помидорами', 'помидора', 'помидоров', 'томат', 'томатом', 'томатами', 'томатов']);
const withMushroom = target => addition(mushroom, target, 'грибами', 'грибов',
    ['грибы', 'грибами', 'грибов', 'грибом', 'шампиньонами', 'шампиньонов']);
const withCheese = target => addition(cheese, target, 'сыром', 'сыра', ['сыр', 'сыром', 'сыра']);
const withHerbs = target => addition(cutIngredient('herbs', 'chop', 'зелень'), target, 'зеленью', 'зелени',
    ['зелень', 'зеленью', 'зелени', 'укропом', 'укропа', 'петрушкой', 'петрушки']);
const withOnion = target => addition(onion, target, 'луком', 'лука', ['лук', 'луком', 'лука'], true);
const withBeet = addition(cutIngredient('beet', 'dice', 'свёклу'), 'boil_soup', 'свёклой', 'свёклы',
    ['свекла', 'свеклой', 'свеклою', 'свеклы', 'свеклу'], true);

function panStep(id, label, product, inputs, turns, sideTargetSec) {
    return { id, label, verb: 'turn', zone: 'heat', inputs, output: `${product}.fried`,
        params: { vessel: 'pan', product, turns, sideTargetSec, windowSec: 2.5 } };
}

function boilStaple(product, label, targetSec) {
    return { id: `boil_${product}`, label, verb: 'heat', zone: 'heat',
        inputs: [product], output: `${product}.boiled`, params: { vessel: 'pot', targetSec, windowSec: 3, autoOutcome: 'burnt' } };
}

function eggStep(product, label, ingredient, targetSec, events = []) {
    const step = panStep(`fry_${product}`, label, product, [ingredient], 0, [targetSec]);
    return { ...step, params: { ...step.params, crack: true, events } };
}

const boilBuckwheat = boilStaple('buckwheat', 'Сварить гречку', 11);
const fryMushrooms = panStep('fry_mushrooms', 'Обжарить грибы с луком', 'mushroom_onion', [mushroom.output, onion.output], 0, [7]);
const boilPasta = boilStaple('pasta', 'Сварить макароны', 9);
const frySunnySideUp = eggStep('fried_egg', 'Пожарить глазунью', 'egg', 7);
const fryDragonEgg = eggStep('dragon_egg', 'Пожарить драконье яйцо', 'dragon_egg', 10,
    [{ type: 'sparks', atProgress: 0.6 }]);

function withSide(recipe, side, qualityWeight, technique, state) {
    const [main] = recipe.components;
    return {
        ...recipe,
        steps: [...recipe.steps.slice(0, -1), plate(main.result, side)],
        components: [
            { ...main, qualityWeight: 1 - qualityWeight },
            { id: 'side', role: 'addition', required: true, result: side, qualityWeight, technique },
        ],
        requirements: [{ ...recipe.requirements[0], weight: 1 - qualityWeight }, { component: 'side', state, weight: qualityWeight }],
    };
}

const boilSoup = { id: 'boil_soup', label: 'Сварить суп', verb: 'heat', zone: 'heat',
    inputs: [carrot.output, potato.output], output: 'soup.boiled',
    params: { vessel: 'pot', targetSec: 12, windowSec: 3, events: [{ type: 'skim' }] } };
const boilChicken = { id: 'boil_chicken', label: 'Сварить куриный бульон', verb: 'heat', zone: 'heat',
    inputs: ['chicken', carrot.output, onion.output], output: 'chicken_broth.boiled',
    params: { vessel: 'pot', targetSec: BALANCE.pot.chickenBrothSec, windowSec: 3, events: [{ type: 'skim' }],
        autoOutcome: 'burnt', cloudyAsOutcome: true } };
const serveChickenBroth = {
    ...plate(boilChicken.output, 'noodles'), label: 'Добавить лапшу и подать',
};
const mixSalad = { id: 'mix_salad', label: 'Перемешать овощи', verb: 'mix', zone: 'table',
    inputs: [cucumber.output, tomato.output], output: 'salad.mixed',
    params: { product: 'salad', passes: 4, targetUniformity: 1, clumps: false } };

const knead = { id: 'knead_dough', label: 'Замесить тесто', verb: 'mix', zone: 'table',
    inputs: ['flour', 'egg'], output: 'dough.mixed', params: { product: 'dough', passes: 4 } };
const shapePastry = { id: 'shape_pirozhok', label: 'Сформовать пирожок', verb: 'shape', zone: 'table',
    inputs: [knead.output], output: 'pirozhok.shaped', params: { form: 'pirozhok', presses: 3 } };
const shapeLoaf = { id: 'shape_loaf', label: 'Сформовать батон', verb: 'shape', zone: 'table',
    inputs: [knead.output], output: 'loaf.shaped', params: { form: 'loaf', presses: 3, thickness: 0.6 } };
const scoreLoaf = { id: 'score_loaf', label: 'Надрезать батон', verb: 'cut', zone: 'table',
    inputs: [shapeLoaf.output], output: 'loaf.scored', params: { product: 'loaf', mode: 'score' } };

function bake(product, label, input, targetSec) {
    return { id: 'bake', label, verb: 'heat', zone: 'heat', inputs: [input], output: `${product}.baked`,
        params: { vessel: 'oven', targetSec, events: [{ type: 'rotate', atProgress: 0.52 }] } };
}

function pastryBase(filling) {
    const id = `pirozhki_${filling}`;
    return base(id, 'Пирожки', knead.inputs,
        [knead, shapePastry, bake(id, 'Испечь пирожки', shapePastry.output, 12)],
        { knead_dough: 0.25, shape_pirozhok: 0.3, bake: 0.45 }, 'cooked');
}

const cabbagePastry = pastryBase('cabbage');
const cabbageFilling = addition(cutIngredient('cabbage', 'chop', 'капусту'), shapePastry.id, 'капустой', 'капусты',
    ['капуста', 'капусту', 'капусты', 'капустой', 'капустою']);
const appleFilling = addition(apple, shapePastry.id, 'яблоком', 'яблока',
    ['яблоко', 'яблоком', 'яблока', 'яблоки', 'яблок', 'яблоками']);

const whiskSponge = { id: 'whisk_sponge', label: 'Взбить яйца с сахаром', verb: 'mix', zone: 'table',
    inputs: ['egg', 'sugar'], output: 'sponge.foam', params: { product: 'sponge_foam', passes: 4, targetUniformity: 1, clumps: false } };
const foldFlour = { id: 'fold_flour', label: 'Вмешать муку', verb: 'mix', zone: 'table',
    inputs: [whiskSponge.output, 'flour'], output: 'sponge.batter', params: { product: 'sponge_batter', passes: 3, targetUniformity: 1 } };
const fillCakeTin = { id: 'fill_tin', label: 'Собрать шарлотку в форме', verb: 'assemble', zone: 'table',
    inputs: [apple.output, foldFlour.output], output: 'charlotte.prepared', params: { layout: 'cake_tin' } };
const powderedSugar = {
    product: 'powdered_sugar', steps: [], portion: 'powdered_sugar', attachTo: 'plate', layout: 'charlotte_dusted',
    weight: 1, requirement: { ingredient: 'powdered_sugar', present: true },
    withLabel: 'сахарной пудрой', withoutLabel: 'сахарной пудры',
    forms: ['сахарная пудра', 'сахарной пудрой', 'сахарной пудрою', 'сахарной пудры', 'сахарную пудру', 'пудрой', 'пудры'],
    frames: ['powdered_sugar.raw', 'big.powdered_sugar'],
};
const glowcap = cutIngredient('glowcap', 'slices', 'светогрибы');
const boilGlowcap = { id: 'boil_glowcap', label: 'Сварить суп из светогрибов', verb: 'heat', zone: 'heat',
    inputs: [glowcap.output], output: 'glowcap_soup.boiled',
    params: { vessel: 'pot', targetSec: 11, windowSec: 3, events: [{ type: 'glow' }], autoOutcome: 'burnt' } };

const pourMilk = { id: 'pour_milk', label: 'Налить молоко', verb: 'dose', zone: 'table',
    inputs: ['milk'], output: 'milk.poured', params: { source: 'milk' } };
const heatMilk = { id: 'heat_milk', label: 'Нагреть молоко', verb: 'heat', zone: 'heat',
    inputs: [pourMilk.output], output: 'milk.heated', params: { vessel: 'pot', targetSec: BALANCE.porridge.hotMilkSec,
        windowSec: BALANCE.porridge.hotMilkWindowSec, autoOutcome: 'burnt' } };
const pourSemolina = { id: 'pour_semolina', label: 'Всыпать манку', verb: 'dose', zone: 'heat',
    inputs: [heatMilk.output, 'semolina'], output: 'semolina.poured', params: { source: 'semolina' } };
const stirPorridge = { id: 'stir_porridge', label: 'Размешать кашу', verb: 'mix', zone: 'heat',
    inputs: [pourSemolina.output], output: 'porridge.mixed', params: { product: 'porridge', passes: BALANCE.mix.defaultPasses } };
const mixBlini = { id: 'mix_blini', label: 'Замесить жидкое тесто', verb: 'mix', zone: 'table',
    inputs: ['milk', 'flour', 'egg'], output: 'blini.batter', params: { product: 'blini_batter', passes: BALANCE.mix.defaultPasses } };
const pourBlini = { id: 'pour_blini', label: 'Налить тесто на сковороду', verb: 'dose', zone: 'heat',
    inputs: [mixBlini.output], output: 'blini.poured', params: { source: 'batter' } };
const fryBlini = { id: 'fry_blini', label: 'Пожарить блины', verb: 'turn', zone: 'heat',
    inputs: [pourBlini.output], output: 'blini.fried', params: { vessel: 'pan', product: 'blini', turns: 1,
        ...BALANCE.blini } };

const mixMince = { id: 'mix_mince', label: 'Замесить фарш', verb: 'mix', zone: 'table',
    inputs: ['mince'], output: 'mince.mixed', params: { product: 'mince', passes: BALANCE.mix.defaultPasses } };
const shapePelmeni = { id: 'shape_pelmeni', label: 'Защипнуть пельмени', verb: 'shape', zone: 'table',
    inputs: ['ready_dough', mixMince.output], output: 'pelmeni.shaped', params: { form: 'pelmeni', presses: 3 } };
const boilPelmeni = { id: 'boil_pelmeni', label: 'Сварить пельмени', verb: 'heat', zone: 'heat',
    inputs: [shapePelmeni.output], output: 'pelmeni.boiled',
    params: { vessel: 'pot', targetSec: BALANCE.pelmeni.targetSec, windowSec: BALANCE.pelmeni.windowSec,
        events: [{ type: 'float' }], autoOutcome: 'burnt' } };
const mixCurd = { id: 'mix_curd', label: 'Смешать творог, яйцо и муку', verb: 'mix', zone: 'table',
    inputs: ['curd', 'egg', 'flour'], output: 'curd.mixed', params: { product: 'curd', passes: BALANCE.mix.defaultPasses } };
const shapeSyrniki = { id: 'shape_syrniki', label: 'Сформовать сырники', verb: 'shape', zone: 'table',
    inputs: [mixCurd.output], output: 'syrniki.shaped', params: { form: 'syrniki', presses: 3 } };
const frySyrniki = { id: 'fry_syrniki', label: 'Пожарить сырники', verb: 'turn', zone: 'heat',
    inputs: [shapeSyrniki.output], output: 'syrniki.fried', params: { vessel: 'pan', product: 'syrniki', turns: 1, ...BALANCE.syrniki } };

function topping(product, layout, withLabel, withoutLabel, forms) {
    return { product, steps: [], portion: product, attachTo: 'plate', layout,
        weight: 1, requirement: { ingredient: product, present: true },
        withLabel, withoutLabel, forms, frames: [`${product}.raw`] };
}

const butter = topping('butter', 'porridge_topped', 'маслом', 'масла',
    ['масло', 'масла', 'маслом', 'сливочное масло', 'сливочным маслом', 'сливочного масла']);
const sourCream = layout => ({
    ...topping('sour_cream', layout, 'сметаной', 'сметаны',
        ['сметана', 'сметану', 'сметаны', 'сметаной', 'сметаною']),
    connector: ' со ',
});
const dill = topping('dill', 'pelmeni_topped', 'укропом', 'укропа', ['укроп', 'укропа', 'укропом']);
const jam = layout => topping('jam', layout, 'вареньем', 'варенья',
    ['варенье', 'вареньем', 'варенья', 'джем', 'джемом', 'джема']);

const mixShortcrust = { id: 'mix_shortcrust', label: 'Замесить песочное тесто', verb: 'mix', zone: 'table',
    inputs: ['flour', 'butter', 'sugar'], output: 'shortcrust.mixed', params: { product: 'shortcrust', passes: 4 } };

function cookiesBase(form, name) {
    const shape = { id: 'shape_cookies', label: 'Вырезать формочкой', verb: 'shape', zone: 'table',
        inputs: [mixShortcrust.output], output: `${form}.shaped`, params: { form, presses: 3 } };
    return base('cookies', name, mixShortcrust.inputs,
        [mixShortcrust, shape, bake(form, 'Испечь печенье', shape.output, BALANCE.cookies.targetSec)],
        { mix_shortcrust: 0.25, shape_cookies: 0.25, bake: 0.5 }, 'cooked');
}

const cookieForms = {
    cookie_round: cookiesBase('cookie_round', 'Песочное печенье'),
    cookie_star: cookiesBase('cookie_star', 'Печенье звёздочками'),
    cookie_heart: cookiesBase('cookie_heart', 'Печенье сердечками'),
};
function cutter(product, label, forms) {
    return { product, label, forms, form: true, frames: [`shape.${product}`] };
}

const lemon = cutIngredient('lemon', 'slices', 'лимон');
const pourWater = { id: 'pour_water', label: 'Налить воду', verb: 'dose', zone: 'table',
    inputs: [lemon.output, 'water'], output: 'lemonade.water', params: { source: 'water' } };
const pourSyrup = { id: 'pour_syrup', label: 'Налить сироп', verb: 'dose', zone: 'table',
    inputs: [pourWater.output, 'syrup'], output: 'lemonade.syrup', params: { source: 'syrup' } };
const mixLemonade = { id: 'mix_lemonade', label: 'Размешать со льдом', verb: 'mix', zone: 'table',
    inputs: [pourSyrup.output, 'ice'], output: 'lemonade.mixed',
    params: { product: 'lemonade', passes: BALANCE.lemonade.passes, targetUniformity: 1, clumps: false } };
const heatPunch = { id: 'heat_punch', label: 'Нагреть ягоды в котелке', verb: 'heat', zone: 'heat',
    inputs: ['fireberries'], output: 'dragon_punch.heated',
    params: { vessel: 'pot', targetSec: BALANCE.dragonPunch.targetSec, windowSec: BALANCE.dragonPunch.windowSec,
        events: [{ type: 'flare' }], autoOutcome: 'burnt' } };
const pourPunch = { id: 'pour_punch', label: 'Разлить пунш по кружкам', verb: 'dose', zone: 'table',
    inputs: [heatPunch.output], output: 'dragon_punch.poured', params: { source: 'punch' } };
const servePunch = { ...plate(pourPunch.output), label: 'Подать кружку пунша' };

const soakMoonRice = {
    ...pourMilk, inputs: ['moon_rice', 'milk'], output: 'moon_rice.soaked',
};
const boilMoonRice = { id: 'boil_moon_rice', label: 'Сварить лунный рис', verb: 'heat', zone: 'heat',
    inputs: [soakMoonRice.output], output: 'moon_rice.boiled',
    params: { vessel: 'pot', targetSec: BALANCE.moonPorridge.targetSec, windowSec: BALANCE.moonPorridge.windowSec,
        events: [{ type: 'moon' }], autoOutcome: 'burnt' } };
const stirMoonPorridge = { id: 'stir_moon_porridge', label: 'Перемешать лунную кашу', verb: 'mix', zone: 'heat',
    inputs: [boilMoonRice.output], output: 'moon_porridge.mixed',
    params: { product: 'moon_porridge', passes: BALANCE.moonPorridge.passes, targetUniformity: 1, clumps: false } };

const whipCream = { id: 'whip_cream', label: 'Взбить сливки до пиков', verb: 'mix', zone: 'table',
    inputs: ['cream'], output: 'cream.whipped',
    params: { product: 'cream', passes: BALANCE.cookieTrifle.whipPasses, targetUniformity: 1, clumps: false } };
const stackTrifle = { id: 'stack_trifle', label: 'Собрать слои в стакане', verb: 'assemble', zone: 'table',
    inputs: ['biscuit', whipCream.output], output: 'cookie_trifle.stacked', params: { layout: 'trifle_layers' } };
const drizzleTrifle = { id: 'drizzle_trifle', label: 'Полить шоколадным сиропом', verb: 'dose', zone: 'table',
    inputs: [stackTrifle.output, 'chocolate_syrup'], output: 'cookie_trifle.poured', params: { source: 'chocolate' } };

const bliniBase = base('blini', 'Блины', mixBlini.inputs, [mixBlini, pourBlini, fryBlini],
    { mix_blini: 0.25, pour_blini: 0.3, fry_blini: 0.45 }, 'cooked');
const bliniAdditions = [sourCream('blini_topped'), jam('blini_topped'),
    { ...topping('condensed_milk', 'blini_topped', 'сгущёнкой', 'сгущёнки',
        ['сгущенка', 'сгущенкой', 'сгущенным молоком']), connector: ' со ' },
    topping('curd', 'blini_topped', 'творогом', 'творога', ['творог', ...BLINI_FILLINGS.curd]),
    topping('ham_cheese', 'blini_topped', 'ветчиной и сыром', 'ветчины и сыра', ['ветчина', 'ветчиной'])];

export const TEMPLATES = {
    ...PARTY_THIRTEEN_TEMPLATES,
    sprat_toasts: SPRAT_TOASTS_TEMPLATE,
    ...HOMESTYLE_TEMPLATES,
    ...DINNER_TEMPLATES,
    ...POPULAR_TEMPLATES,
    moon_porridge: {
        base: base('moon_porridge', 'Лунная каша', ['moon_rice', 'milk'], [soakMoonRice, boilMoonRice, stirMoonPorridge],
            { pour_milk: 0.2, boil_moon_rice: 0.45, stir_moon_porridge: 0.35 }, 'cooked'),
        additions: [topping('star_sugar', 'moon_porridge_topped', 'звёздным сахаром', 'звёздного сахара',
            ['звездный сахар', 'звездным сахаром', 'звездного сахара'])],
        exclusions: [],
    },
    cookie_trifle: {
        base: base('cookie_trifle', 'Десерт из печенья с кремом', ['biscuit', 'cream', 'chocolate_syrup'],
            [whipCream, stackTrifle, drizzleTrifle], { whip_cream: 0.35, stack_trifle: 0.4, drizzle_trifle: 0.25 }, 'layered'),
        additions: [topping('berries', 'cookie_trifle_topped', 'ягодами', 'ягод', ['ягоды', 'ягодами', 'ягод', 'ягодой'])],
        additionConnector: ' и ',
        exclusions: [],
    },
    chicken_broth: {
        base: {
            ...base('chicken_broth', 'Куриный бульон с лапшой', ['chicken', 'carrot', 'onion', 'noodles'],
                [carrot, onion, boilChicken], { cut_carrot: 0.15, cut_onion: 0.15, boil_chicken: 0.7 }, 'cooked', serveChickenBroth),
            order: [{ ingredient: 'noodles', present: true, weight: 1 }],
        },
        additions: [topping('herbs', 'chicken_broth_herbs', 'зеленью', 'зелени', ['зелень', 'зеленью', 'зелени', 'укропом', 'петрушкой'])],
        additionConnector: ' и ',
        exclusions: [],
    },
    cookies: {
        base: cookieForms.cookie_round,
        forms: cookieForms,
        defaultForm: 'cookie_round',
        additions: [
            cutter('cookie_round', 'Круг', ['кругом', 'кружочками', 'кругами']),
            cutter('cookie_star', 'Звезда', ['звездой', 'звездами', 'звездочками']),
            cutter('cookie_heart', 'Сердце', ['сердцем', 'сердцами', 'сердечками']),
            topping('icing', 'cookies_iced', 'глазурью', 'глазури', ['глазурь', 'глазурью', 'глазури']),
        ],
        exclusions: [],
    },
    lemonade: {
        base: base('lemonade', 'Лимонад', ['lemon', 'water', 'syrup', 'ice'], [lemon, pourWater, pourSyrup, mixLemonade],
            { cut_lemon: 0.15, pour_water: 0.2, pour_syrup: 0.25, mix_lemonade: 0.4 }, 'balanced'),
        additions: [topping('mint', 'lemonade_mint', 'мятой', 'мяты', ['мята', 'мятой', 'мяту', 'мяты'])],
        exclusions: [],
    },
    dragon_punch: {
        base: base('dragon_punch', 'Драконий пунш', heatPunch.inputs, [heatPunch, pourPunch],
            { heat_punch: 0.7, pour_punch: 0.3 }, 'cooked', servePunch),
        additions: [],
        exclusions: [],
    },
    pelmeni: {
        base: base('pelmeni', 'Пельмени', ['mince', 'ready_dough'], [mixMince, shapePelmeni, boilPelmeni],
            { mix_mince: 0.2, shape_pelmeni: 0.35, boil_pelmeni: 0.45 }, 'cooked'),
        additions: [sourCream('pelmeni_topped'), dill],
        combinedPlateLayout: 'pelmeni_both',
        exclusions: [],
    },
    syrniki: {
        base: base('syrniki', 'Сырники', mixCurd.inputs, [mixCurd, shapeSyrniki, frySyrniki],
            { mix_curd: 0.25, shape_syrniki: 0.25, fry_syrniki: 0.5 }, 'cooked'),
        additions: [sourCream('syrniki_topped'), jam('syrniki_topped')],
        combinedPlateLayout: 'syrniki_both',
        exclusions: [],
    },
    semolina_porridge: {
        base: base('semolina_porridge', 'Манная каша', ['milk', 'semolina'],
            [pourMilk, heatMilk, pourSemolina, stirPorridge],
            { pour_milk: 0.15, heat_milk: 0.25, pour_semolina: 0.25, stir_porridge: 0.35 }, 'cooked'),
        additions: [butter, jam('porridge_topped')],
        combinedPlateLayout: 'porridge_both',
        exclusions: [],
    },
    blini: {
        base: bliniBase,
        additions: bliniAdditions.map(item => ({ ...item, form: true })),
        forms: Object.fromEntries(bliniAdditions.map(({ product, withLabel, connector = ' с ' }) => [product, {
            ...bliniBase, name: bliniBase.name + connector + withLabel, filling: product,
            ingredients: [...bliniBase.ingredients, product],
        }])),
        combinedForms: ['sour_cream', 'jam'],
        adjustRecipe: foldFilledBlini,
        combinedPlateLayout: 'blini_both',
        exclusions: [],
    },
    charlotte: {
        base: base('charlotte', 'Яблочная шарлотка', [...whiskSponge.inputs, 'flour', 'apple'],
            [apple, whiskSponge, foldFlour, fillCakeTin, bake('charlotte', 'Испечь шарлотку', fillCakeTin.output, 14)],
            { cut_apple: 0.1, whisk_sponge: 0.15, fold_flour: 0.15, fill_tin: 0.15, bake: 0.45 }, 'cooked'),
        additions: [powderedSugar],
        exclusions: [],
    },
    glowcap_soup: {
        base: base('glowcap_soup', 'Суп из светогрибов', ['glowcap'], [glowcap, boilGlowcap],
            { cut_glowcap: 0.25, boil_glowcap: 0.75 }, 'cooked'),
        additions: [],
        exclusions: [],
    },
    pirozhki: {
        base: cabbagePastry,
        choices: { cabbage: cabbagePastry, apple: pastryBase('apple') },
        additions: [cabbageFilling, appleFilling],
        exclusions: [],
    },
    home_bread: {
        base: base('home_bread', 'Домашний хлеб', knead.inputs,
            [knead, shapeLoaf, scoreLoaf, bake('home_bread', 'Испечь хлеб', scoreLoaf.output, 14)],
            { knead_dough: 0.2, shape_loaf: 0.25, score_loaf: 0.1, bake: 0.45 }, 'cooked'),
        additions: [],
        exclusions: [],
    },
    buckwheat_mushrooms: {
        base: withSide(base('buckwheat_mushrooms', 'Гречка с грибами', ['buckwheat', 'mushroom', 'onion'],
            [mushroom, onion, fryMushrooms, boilBuckwheat], { boil_buckwheat: 1 }, 'cooked'),
        fryMushrooms.output, 0.4, { cut_mushroom: 0.2, cut_onion: 0.2, fry_mushrooms: 0.6 }, 'cooked'),
        additions: [withHerbs(fryMushrooms.id)],
        additionConnector: ' и ',
        exclusions: [],
    },
    fried_egg: {
        base: base('fried_egg', 'Яичница-глазунья', ['egg'], [frySunnySideUp], { fry_fried_egg: 1 }, 'cooked'),
        additions: [withTomato(frySunnySideUp.id), withCheese(frySunnySideUp.id), withHerbs(frySunnySideUp.id)],
        exclusions: [],
    },
    pasta_cheese: {
        base: withSide(base('pasta_cheese', 'Макароны с сыром', ['pasta', 'cheese'],
            [cheese, boilPasta], { boil_pasta: 1 }, 'cooked'), cheese.output, 0.25, { cut_cheese: 1 }, 'cut'),
        additions: [],
        exclusions: [],
    },
    dragon_egg: {
        base: base('dragon_egg', 'Драконья яичница', ['dragon_egg'], [fryDragonEgg], { fry_dragon_egg: 1 }, 'cooked'),
        additions: [],
        exclusions: [],
    },
    omelette: {
        base: base('omelette_plain', 'Омлет', ['egg'], [mixEgg, fryEgg], { mix_egg: 0.4, fry_egg: 0.6 }, 'cooked'),
        additions: [withTomato('fry_egg'), withMushroom('fry_egg'), withCheese('fry_egg'), withHerbs('fry_egg')],
        exclusions: [],
    },
    soup: {
        base: base('veg_soup', 'Овощной суп', ['carrot', 'potato'], [carrot, potato, boilSoup],
            { cut_carrot: 0.15, cut_potato: 0.15, boil_soup: 0.7 }, 'cooked'),
        additions: [withOnion('boil_soup')],
        exclusions: ['onion'],
    },
    beet_soup: {
        base: base('beet_soup', 'Борщ', ['carrot', 'potato'],
            [carrot, potato, { ...boilSoup, label: 'Сварить борщ', output: 'beet_soup.boiled' }],
            { cut_carrot: 0.15, cut_potato: 0.15, boil_soup: 0.7 }, 'cooked'),
        additions: [withOnion('boil_soup'), withBeet],
        exclusions: ['onion'],
        gameVersion: true,
    },
    salad: {
        base: base('veg_salad', 'Овощной салат', ['cucumber', 'tomato'], [cucumber, tomato, mixSalad],
            { cut_cucumber: 0.25, cut_tomato: 0.25, mix_salad: 0.5 }, 'smooth'),
        additions: [withOnion('mix_salad'), withHerbs('mix_salad')],
        exclusions: ['onion'],
    },
    toast: {
        base: base('toast_plain', 'Гренки', ['bread'],
            [bread, panStep('fry_toast', 'Подрумянить гренки', 'plain_toast', [bread.output], 1, [6, 6])],
            { cut_bread: 0.35, fry_toast: 0.65 }, 'cooked'),
        additions: [withMushroom('fry_toast'), withCheese('fry_toast')],
        exclusions: [],
    },
    sandwich: {
        base: base('hot_sandwich', 'Горячий бутерброд', ['bread', 'cheese'],
            [bread, cheese, panStep('fry_sandwich', 'Поджарить бутерброд', 'sandwich', [bread.output, cheese.output], 1, [6, 6])],
            { cut_bread: 0.15, cut_cheese: 0.15, fry_sandwich: 0.7 }, 'cooked'),
        additions: [withTomato('fry_sandwich'), withMushroom('fry_sandwich'), withHerbs('fry_sandwich')],
        exclusions: [],
    },
};

export const COMPOTE = {
    ...base('apple_compote', 'Компот из яблок', ['apple'], [
        apple,
        { id: 'boil_compote', label: 'Сварить компот', verb: 'heat', zone: 'heat',
            inputs: [apple.output], output: 'compote.boiled',
            params: { vessel: 'pot', targetSec: 10, windowSec: 3, events: [] } },
    ], { cut_apple: 0.3, boil_compote: 0.7 }, 'cooked'),
    showComposition: true,
};

const dishList = new Intl.ListFormat('ru');

const normalizeWeights = components => {
    const total = components.reduce((sum, component) => sum + component.qualityWeight, 0);
    return components.map(component => ({ ...component, qualityWeight: component.qualityWeight / total }));
};

export function combinesForms(template, add) {
    return template.combinedForms?.length === add.length && template.combinedForms.every(product => add.includes(product));
}

export function templateBase(template, add = []) {
    if (combinesForms(template, add)) return template.base;
    if (!template.forms) return template.base;
    const form = add.find(product => Object.hasOwn(template.forms, product));
    return template.forms[form] ?? template.base;
}

export function instantiate(template, { add = [], remove = [] } = {}) {
    const { base: fallback, choices, additions, exclusions, gameVersion, additionConnector = ' с ' } = template;
    const recipe = choices ? choices[add[0]] : templateBase(template, add);
    const forms = additions.filter(item => item.form && add.includes(item.product));
    const allowed = additions.filter(item => !item.included).map(item => item.product);
    const combinedForms = combinesForms(template, add);
    if (forms.length > 1 && !combinedForms || choices && add.length !== 1 || add.some(product => !allowed.includes(product)) ||
        remove.some(product => !exclusions.includes(product))) {
        throw new Error(`[template] недоступный состав для «${fallback.id}»`);
    }
    const selected = additions.filter(item => (!item.form || combinedForms) &&
        (item.included || add.includes(item.product)) && !remove.includes(item.product));
    const extras = selected.filter(item => !item.included);
    const excluded = additions.filter(item => remove.includes(item.product));
    const withExtras = dishList.format(extras.map(item => item.withLabel));
    const without = dishList.format(excluded.map(item => item.withoutLabel));
    const joint = extras[0]?.connector ?? additionConnector;
    const connector = joint === ' и ' && extras.length > 1 ? ', ' : joint;
    const name = recipe.name + (withExtras ? connector + withExtras : '') + (without ? ` без ${without}` : '');
    const steps = recipe.steps.flatMap(step => {
        const attachments = selected.filter(item => item.attachTo === step.id);
        if (!attachments.length) return [step];
        const combined = attachments.length > 1 && template.combinedPlateLayout;
        const layout = combined || attachments.find(item => item.layout)?.layout;
        const params = layout ? { ...step.params, layout } : step.params;
        return [...attachments.flatMap(item => item.steps),
            { ...step, params, inputs: [...step.inputs, ...attachments.map(item => item.portion)] }];
    });
    const components = [...recipe.components, ...selected.filter(item => item.steps.length).map(item => ({
        id: item.product, role: 'addition', required: true, result: item.portion,
        qualityWeight: BALANCE.recipe.additionQualityWeight * item.weight, technique: { [item.steps.at(-1).id]: 1 },
    }))];
    const order = [
        ...(recipe.order ?? []),
        ...selected.map(item => ({ ...item.requirement, weight: item.weight })),
        ...excluded.map(item => ({ ingredient: item.product, present: false, weight: item.weight })),
    ];
    const variant = { ...recipe, name, steps, components: normalizeWeights(components),
        ingredients: [...recipe.ingredients, ...selected.map(item => item.product)],
        order, gameVersion: Boolean(gameVersion), showComposition: true };
    return template.adjustRecipe?.(variant, selected) ?? variant;
}
