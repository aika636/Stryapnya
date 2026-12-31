import { BALANCE } from '../core/balance.js?v=0.12.1';
import { baseComponent } from './recipe-parts.js?v=0.12.1';
import { dish, dose, mix, option, serve, turn } from './popular-recipe-parts.js?v=0.12.1';

function heat(id, label, vessel, inputs, output, timing, events = []) {
    return { id, label, verb: 'heat', zone: 'heat', inputs, output, params: { vessel, ...timing, events } };
}

function shape(id, label, form, inputs, output, presses) {
    return { id, label, verb: 'shape', zone: 'table', inputs, output, params: { form, presses } };
}

const top = (product, label, forms) => option(product, label, forms, 'plate');
const fitPlate = family => recipe => ({
    ...recipe,
    steps: recipe.steps.map(step => step.id === 'plate'
        ? { ...step, params: { ...step.params, layout: family + '_' + step.inputs.length } } : step),
});

const potatoes = heat('boil_mash_potatoes', 'Сварить картофель', 'pot', ['potato', 'water'],
    'mash_potato.boiled', BALANCE.mashedPotatoes.pot);
const milk = dose('dose_mash_milk', 'Влить молоко', 'table', [potatoes.output, 'milk'], 'mash_potato.milk', 'mash_milk');
const mash = mix('mash_potatoes', 'Размять картофель с маслом', 'potato_mash', [milk.output, 'butter'], 'potato_mash.mixed');
const mince = mix('mix_cutlet_mince', 'Смешать фарш с луком', 'cutlet_mince', ['mince', 'onion'], 'cutlet_mince.mixed');
const patties = shape('shape_cutlets', 'Слепить две котлеты', 'cutlet', [mince.output], 'cutlet.shaped', 2);
const cutlets = turn('fry_cutlets', 'Обжарить котлеты', 'cutlet', patties.output, BALANCE.mashedPotatoes.pan);
const mashPlate = serve('mashed_potatoes_2', [mash.output, cutlets.output]);
const mashDish = dish('mashed_potatoes', 'Картофельное пюре с котлетой',
    ['potato', 'water', 'milk', 'butter', 'mince', 'onion'], [potatoes, milk, mash, mince, patties, cutlets, mashPlate],
    mash.output, { boil_mash_potatoes: 0.26, dose_mash_milk: 0.24, mash_potatoes: 0.5 }, 'tender');

const mashedPotatoes = {
    base: {
        ...mashDish,
        components: [
            { ...mashDish.components[0], qualityWeight: 0.5 },
            { ...baseComponent(cutlets.output, { mix_cutlet_mince: 0.15, shape_cutlets: 0.25, fry_cutlets: 0.6 }),
                id: 'cutlets', qualityWeight: 0.5 },
        ],
        requirements: [{ component: 'main', state: 'tender', weight: 0.5 }, { component: 'cutlets', state: 'golden', weight: 0.5 }],
    },
    additions: [
        top('gravy', 'подливой', ['подлива', 'подливой', 'подливу', 'подливкой']),
        top('pickle', 'солёным огурчиком', ['соленый огурец', 'соленым огурцом', 'соленым огурчиком', 'соленые огурчики']),
        top('dill', 'укропом', ['укроп', 'укропом', 'укропа']),
    ],
    additionConnector: ' и ',
    exclusions: [],
    adjustRecipe: fitPlate('mashed_potatoes'),
};

function varenikiBase(withCherry) {
    const filling = withCherry ? 'sour_cherry' : 'potato';
    const topping = withCherry ? 'sugar' : 'fried_onion';
    const dough = mix('mix_vareniki', 'Замесить тесто для вареников', 'dough', ['flour', 'egg'], 'vareniki.dough');
    const boiledFilling = { ...potatoes, id: 'boil_vareniki_potato', output: 'vareniki_potato.boiled' };
    const prep = withCherry ? [] : [boiledFilling];
    const preparedFilling = withCherry ? filling : boiledFilling.output;
    const crescents = shape('shape_vareniki', 'Наполнить и защипнуть полумесяцы', 'vareniki',
        [dough.output, preparedFilling], 'vareniki.shaped', 3);
    const boil = heat('boil_vareniki', 'Сварить до всплытия', 'pot', [crescents.output, ...(withCherry ? ['water'] : [])],
        'vareniki.boiled', { ...BALANCE.vareniki.pot, product: 'vareniki', autoOutcome: 'burnt' }, [{ type: 'float' }]);
    const name = withCherry ? 'Вареники с вишней' : 'Вареники с картошкой';
    const technique = withCherry ? { mix_vareniki: 0.25, shape_vareniki: 0.35, boil_vareniki: 0.4 }
        : { mix_vareniki: 0.2, boil_vareniki_potato: 0.12, shape_vareniki: 0.28, boil_vareniki: 0.4 };
    return dish('vareniki', name, ['flour', 'egg', 'water', filling, 'sour_cream', topping],
        [dough, ...prep, crescents, boil, serve('vareniki', [boil.output, 'sour_cream', topping])], boil.output, technique, 'golden');
}

const potatoVareniki = varenikiBase(false);
const vareniki = {
    base: potatoVareniki,
    defaultForm: 'potato',
    forms: { potato: potatoVareniki, sour_cherry: varenikiBase(true) },
    additions: [
        { ...option('potato', 'картошкой', ['картошкой', 'картофелем']), form: true },
        { ...option('sour_cherry', 'вишней', ['вишня', 'вишней', 'вишнею']), form: true },
    ],
    exclusions: [],
};

const yeastDough = mix('mix_doughnuts', 'Замесить дрожжевое тесто', 'dough', ['flour', 'yeast', 'milk', 'egg'], 'doughnuts.dough');
const rings = shape('shape_doughnuts', 'Вырезать кольца', 'doughnut', [yeastDough.output], 'doughnuts.shaped', 3);
const fry = heat('fry_doughnuts', 'Обжарить пончики во фритюре', 'fryer', [rings.output], 'doughnuts.fried',
    { ...BALANCE.doughnuts.fryer, product: 'doughnuts' }, [{ type: 'flip', atProgress: BALANCE.doughnuts.flipAt }]);
const glaze = dose('glaze_doughnuts', 'Полить пончики глазурью', 'table', [fry.output, 'donut_glaze'], 'doughnuts.glazed', 'donut_glaze');
const powderedSugar = top('powdered_sugar', 'сахарной пудрой', ['пудрой', 'сахарной пудрой', 'сахарная пудра']);
const sprinkles = top('sprinkles', 'цветной посыпкой', ['посыпкой', 'цветной посыпкой', 'посыпку']);
const chocolate = top('dark_chocolate', 'шоколадом', ['шоколад', 'шоколадом', 'шоколада']);
const doughnuts = {
    base: dish('doughnuts', 'Пончики', ['flour', 'yeast', 'milk', 'egg', 'donut_glaze'],
        [yeastDough, rings, fry, glaze, serve('doughnuts_1', [glaze.output])], glaze.output,
        { mix_doughnuts: 0.17, shape_doughnuts: 0.18, fry_doughnuts: 0.44, glaze_doughnuts: 0.21 }, 'golden'),
    additions: [powderedSugar, chocolate, sprinkles],
    exclusions: [],
    adjustRecipe: fitPlate('doughnuts'),
};

const batter = mix('mix_cupcakes', 'Смешать тесто для капкейков', 'cupcake_batter',
    ['flour', 'egg', 'milk', 'sugar', 'baking_powder'], 'cupcakes.batter');
const fill = dose('fill_cupcakes', 'Разлить тесто по формочкам', 'table', [batter.output], 'cupcakes.filled', 'cupcake_batter');
const bake = heat('bake_cupcakes', 'Испечь и повернуть противень', 'oven', [fill.output], 'cupcakes.baked',
    { targetSec: BALANCE.cupcakes.targetSec, product: 'cupcakes' }, [{ type: 'rotate', atProgress: BALANCE.cupcakes.rotateAt }]);
const frost = dose('frost_cupcakes', 'Отсадить крем спиралью', 'table', [bake.output, 'buttercream'], 'cupcakes.frosted', 'buttercream');
const cupcakes = {
    base: dish('cupcakes', 'Капкейки', [...batter.inputs, 'buttercream'],
        [batter, fill, bake, frost, serve('cupcakes_1', [frost.output])], frost.output,
        { mix_cupcakes: 0.18, fill_cupcakes: 0.21, bake_cupcakes: 0.38, frost_cupcakes: 0.23 }, 'golden'),
    additions: [top('raspberry', 'малиной', ['ягодой', 'ягодами', 'малиной', 'малина']), sprinkles, chocolate],
    exclusions: [],
    adjustRecipe: fitPlate('cupcakes'),
};

export const HOMESTYLE_TEMPLATES = { mashed_potatoes: mashedPotatoes, vareniki, doughnuts, cupcakes };
