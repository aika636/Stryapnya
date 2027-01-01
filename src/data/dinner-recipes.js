import { BALANCE } from '../core/balance.js?v=0.13.1';
import { cutIngredient } from './recipe-parts.js?v=0.13.1';
import { assemble, cutGroup, dish, dose, mix, option, serve, turn } from './popular-recipe-parts.js?v=0.13.1';

function boil(product, label, inputs, timing) {
    return { id: `boil_${product}`, label, verb: 'heat', zone: 'heat', inputs, output: `${product}.boiled`,
        params: { vessel: 'pot', ...timing, autoOutcome: 'burnt' } };
}

function fitLayout(recipe, stepId, prefix) {
    const steps = recipe.steps.map(step => step.id === stepId
        ? { ...step, params: { ...step.params, layout: `${prefix}_${step.inputs.length}` } } : step);
    return { ...recipe, steps };
}

const riceDose = dose('dose_rice', 'Отмерить рис', 'table', ['sushi_rice'], 'sushi_rice.measured', 'sushi_rice');
const rice = boil('sushi_rice', 'Сварить рис', [riceDose.output, 'water'], BALANCE.rolls.pot);
const cucumber = cutIngredient('cucumber', 'sticks', 'огурец вдоль');
const salmon = cutIngredient('salmon', 'slices', 'лосось');
const avocado = cutIngredient('avocado', 'slices', 'авокадо');
const rollBuild = assemble('build_roll', 'Разложить рис и начинку на нори', 'rolls_build_4',
    ['nori', rice.output, 'cream_cheese', cucumber.output], 'roll.prepared');
const rollShape = { id: 'shape_roll', label: 'Скатать ролл', verb: 'shape', zone: 'table',
    inputs: [rollBuild.output], output: 'sushi_roll.shaped', params: { form: 'sushi_roll', presses: 3 } };
const rollCut = { ...cutIngredient('sushi_roll', 'slices', 'ролл на восемь кусочков'), inputs: [rollShape.output] };
const rollTechnique = { dose_rice: 0.1, boil_sushi_rice: 0.25, cut_cucumber: 0.1, build_roll: 0.15,
    shape_roll: 0.2, cut_sushi_roll: 0.2 };
const cucumberRolls = dish('rolls', 'Роллы', ['sushi_rice', 'water', 'nori', 'cream_cheese', 'cucumber'],
        [riceDose, rice, cucumber, rollBuild, rollShape, rollCut, serve('rolls', [rollCut.output])],
        rollCut.output, rollTechnique, 'neat_roll');

const rolls = {
    base: cucumberRolls,
    forms: { cucumber: { ...cucumberRolls, name: 'Роллы с огурцом' } },
    additions: [
        option('salmon', 'лососем', ['лосось', 'лосося', 'лососем', 'семгой'], rollBuild.id, salmon),
        { ...option('cucumber', 'огурцом', ['огурец', 'огурцом', 'огурца'], rollBuild.id), form: true },
        option('avocado', 'авокадо', ['авокадо'], rollBuild.id, avocado),
        option('sesame', 'кунжутом', ['кунжут', 'кунжутом', 'кунжута'], rollBuild.id),
    ],
    exclusions: [],
    adjustRecipe(recipe, selected) {
        const adjusted = fitLayout(recipe, rollBuild.id, 'rolls_build');
        const withSalmon = selected.some(item => item.product === 'salmon');
        const extras = selected.filter(item => item.product !== 'salmon').map(item => item.withLabel);
        if (!withSalmon) {
            if (!recipe.name.startsWith('Роллы с огурцом') || !extras.length) return adjusted;
            return { ...adjusted, name: 'Роллы с ' + new Intl.ListFormat('ru').format(['огурцом', ...extras]) };
        }
        const garnish = extras.length ? ' с ' + new Intl.ListFormat('ru').format(extras) : '';
        return { ...adjusted, name: 'Роллы «Филадельфия»' + garnish };
    },
};

const spaghetti = boil('spaghetti', 'Сварить спагетти', ['spaghetti', 'water'], BALANCE.carbonara.pot);
const bacon = turn('fry_bacon', 'Подрумянить бекон', 'bacon', 'bacon', BALANCE.carbonara.pan);
const yolks = mix('mix_yolks', 'Смешать желтки с сыром', 'carbonara_yolks', ['egg', 'parmesan'], 'carbonara.sauce', false);
const combinePasta = { ...mix('mix_carbonara', 'Соединить пасту с соусом', 'carbonara',
    [spaghetti.output, bacon.output, yolks.output], 'carbonara.mixed', false), zone: 'heat' };
const carbonara = {
    base: dish('carbonara', 'Паста карбонара', ['spaghetti', 'water', 'bacon', 'egg', 'parmesan'],
        [spaghetti, bacon, yolks, combinePasta, serve('carbonara_1', [combinePasta.output])],
        combinePasta.output, { boil_spaghetti: 0.24, fry_bacon: 0.24, mix_yolks: 0.17, mix_carbonara: 0.35 }, 'creamy'),
    additions: [
        option('black_pepper', 'перцем', ['перец', 'перцем', 'перца', 'черным перцем'], 'plate'),
        { ...option('extra_parmesan', 'добавочным пармезаном', ['пармезан', 'пармезаном', 'пармезана', 'добавочным пармезаном'], 'plate'),
            frames: ['parmesan.raw'] },
    ],
    exclusions: [],
    adjustRecipe: recipe => fitLayout(recipe, 'plate', 'carbonara'),
};

const croutons = turn('fry_croutons', 'Поджарить гренки', 'croutons', 'bread', BALANCE.caesar.croutons);
const chicken = turn('fry_caesar_chicken', 'Обжарить курицу', 'caesar_chicken', 'chicken', BALANCE.caesar.chicken);
const shrimp = turn('fry_caesar_shrimp', 'Обжарить креветки', 'caesar_shrimp', 'shrimp', BALANCE.caesar.shrimp);
const romaine = cutIngredient('romaine', 'chop', 'ромэн');
const cherries = cutIngredient('cherry_tomato', 'slices', 'помидоры черри');
const dressing = dose('dose_caesar', 'Добавить соус', 'table', ['caesar.greens', 'caesar_dressing'], 'caesar.dressed', 'caesar_dressing');

function caesarBase(protein, name) {
    const withChicken = protein === chicken;
    const greens = withChicken
        ? cutGroup('cut_caesar', 'Нарезать курицу и ромэн', [protein.output, 'romaine'], 'caesar.greens',
            [['caesar_chicken', 'slices'], ['romaine', 'chop']])
        : { ...romaine, id: 'cut_caesar', output: 'caesar.greens' };
    const inputs = [dressing.output, croutons.output];
    if (!withChicken) inputs.push(protein.output);
    const salad = mix('mix_caesar', 'Перемешать цезарь', 'caesar', inputs, 'caesar.mixed', false);
    return dish('caesar', name, [...protein.inputs, 'bread', 'romaine', 'caesar_dressing'],
        [protein, croutons, greens, dressing, salad, serve('caesar', [salad.output])],
        salad.output, { [protein.id]: 0.26, fry_croutons: 0.2, cut_caesar: 0.16, dose_caesar: 0.16, mix_caesar: 0.22 }, 'juicy');
}

const chickenCaesar = caesarBase(chicken, 'Цезарь');
const caesar = {
    base: chickenCaesar,
    defaultForm: 'chicken',
    forms: { chicken: chickenCaesar, shrimp: caesarBase(shrimp, 'Цезарь с креветками') },
    additions: [
        { ...option('chicken', 'курицей', ['курица', 'курицей', 'курицы']), form: true },
        { ...option('shrimp', 'креветками', ['креветки', 'креветками', 'креветок', 'креветкой']), form: true },
        option('cherry_tomato', 'черри', ['черри', 'помидорами черри', 'томатами черри'], 'dose_caesar', cherries),
        option('parmesan', 'пармезаном', ['пармезан', 'пармезаном', 'пармезана'], 'mix_caesar'),
    ],
    exclusions: [],
    adjustRecipe(recipe, selected) {
        if (!recipe.ingredients.includes('shrimp') || !selected.length) return recipe;
        const extras = new Intl.ListFormat('ru').format(['креветками', ...selected.map(item => item.withLabel)]);
        return { ...recipe, name: 'Цезарь с ' + extras };
    },
};

const potatoes = cutGroup('cut_fried_potatoes', 'Нарезать картофель, грибы и лук',
    ['potato', 'mushroom', 'onion'], 'fried_potatoes.cut', [['potato', 'sticks'], ['mushroom', 'slices'], ['onion', 'dice']]);
const fryPotatoes = turn('fry_potatoes', 'Обжарить и перемешать картошку', 'fried_potatoes', potatoes.output, BALANCE.friedPotatoes.pan);
const friedPotatoes = {
    base: dish('fried_potatoes', 'Жареная картошка с грибами и луком', potatoes.inputs,
        [potatoes, fryPotatoes, serve('fried_potatoes_1', [fryPotatoes.output])],
        fryPotatoes.output, { cut_fried_potatoes: 0.3, fry_potatoes: 0.7 }, 'golden'),
    additions: [option('dill', 'укропом', ['укроп', 'укропом', 'укропа'], 'plate')],
    additionConnector: ' и ',
    exclusions: [],
    adjustRecipe: recipe => fitLayout(recipe, 'plate', 'fried_potatoes'),
};

export const DINNER_TEMPLATES = { rolls, carbonara, caesar, fried_potatoes: friedPotatoes };
