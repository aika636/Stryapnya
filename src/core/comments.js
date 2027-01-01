import { dishFault } from './titles.js?v=0.13.1';
import { isThirteen } from '../data/party-thirteen-art.js?v=0.13.1';
import { thirteenOutcome, THIRTEEN_EARLY, THIRTEEN_BASE_COMMENTS } from '../data/party-thirteen-outcomes.js?v=0.13.1';
import { TWELVE_DISHES } from '../data/party-twelve-art.js?v=0.13.1';
import { TWELVE_EARLY, twelveHeatLabel, twelveOutcome } from '../data/party-twelve-outcomes.js?v=0.13.1';
import { ELEVEN_EARLY, ELEVEN_HEAT_COMMENTS, elevenDishOutcome } from '../data/party-eleven-outcomes.js?v=0.13.1';
import { PARTY_ELEVEN_IDS } from '../data/party-eleven-art.js?v=0.13.1';
import { isServingStep } from './recipe.js?v=0.13.1';
import { heatProduct } from '../data/heat-outcomes.js?v=0.13.1';
import { cutMode, cutPresentation } from '../data/cut-outcomes.js?v=0.13.1';
import { dosePresentation } from '../data/dose-outcomes.js?v=0.13.1';
import { shapePresentation } from '../data/baking-outcomes.js?v=0.13.1';
import { caesarPresentationKey, mixPresentation } from '../data/mix-outcomes.js?v=0.13.1';
import { pickIdx } from './rng.js?v=0.13.1';
import { MASH_PLATE_OUTCOMES } from '../data/dish-outcomes.js?v=0.13.1';
import { mashPlateOutcome } from '../data/popular-frames.js?v=0.13.1';
import { COMMENTS, GENERIC_COMMENTS } from '../data/comments.js?v=0.13.1';
import { RECIPES } from '../data/recipes.js?v=0.13.1';
import { NEW_YEAR_DISH_COMMENTS } from '../data/new-year-outcomes.js?v=0.13.1';
import { newYearOutcome } from '../data/new-year-art.js?v=0.13.1';

export const COMMENT_CAPTION = 'Комментарий кухни';

function commentKey(result, step) {
    const outcome = result?.outcome;
    if (step?.verb === 'turn' && result?.auto) return 'auto_remove';
    if (outcome === 'done') return 'golden';
    if (outcome !== 'golden') return outcome;
    if (result.missed) return step?.params?.vessel === 'oven' ? 'uneven_crust' : 'clumped';
    if (result.escaped) return 'escaped';
    if (result.tossed) return 'tossed';
    return outcome;
}

/** Реплика по посуде, продукту и исходу; звёзды нужны только для запасной реплики. */
export function commentFor(result, seed, step, { stars = 0, served = false } = {}) {
    const twelve = twelveHeatLabel(commentKey(result, step), step);
    if (twelve) return twelve + '.';
    const product = heatProduct(step);
    let pool = step ? COMMENTS[step.params?.vessel]?.[product] : COMMENTS.fryer.potato;
    pool = ELEVEN_HEAT_COMMENTS[step?.params?.vessel]?.[product] ?? pool;
    if (step?.verb === 'cut') {
        const mode = cutMode(step);
        pool = cutPresentation(step)?.comments ?? COMMENTS.cut[`${product}.${mode}`] ?? COMMENTS.cut[product]
            ?? COMMENTS.cut[`default.${mode}`] ?? COMMENTS.cut.default;
    }
    if (step?.verb === 'mix') pool = step.params?.product === 'salad' ? COMMENTS.saladMix : COMMENTS.mix;
    if (step?.verb === 'mix') pool = mixPresentation(step).comments ?? pool;
    if (step?.verb === 'shape') pool = shapePresentation(step).comments;
    if (step?.verb === 'assemble') pool = COMMENTS.assemble[product];
    if (step?.verb === 'dose') pool = dosePresentation(step).comments;
    const lines = pool?.[caesarPresentationKey(result) ?? commentKey(result, step)];
    const available = served ? lines : lines?.filter(line => typeof line === 'string');
    const list = available?.length ? available : GENERIC_COMMENTS[stars === 5 ? 'perfect' : stars >= 2 ? 'ordinary' : 'failed'];
    const line = list[pickIdx(seed, list.length, 7)];
    return line.served ?? line;
}

export function commentForDish(dish, stars, seed, recipe = RECIPES[dish.recipeId]) {
    const fault = dishFault(dish, recipe);
    if (fault?.comments) return fault.comments[pickIdx(seed, fault.comments.length, 7)];
    if (fault) return commentFor(fault.result, seed, fault.step, { stars, served: true });
    if (isThirteen(recipe)) {
        const main = dish.components.find(component => component.role === 'base');
        if (!dish.assemblies && THIRTEEN_BASE_COMMENTS[recipe.id]) {
            const lines = main?.produced
                ? THIRTEEN_BASE_COMMENTS[recipe.id][main.result?.outcome] ?? thirteenOutcome(recipe, [main]).comments
                : GENERIC_COMMENTS.missing;
            return lines[pickIdx(seed, lines.length, 7)];
        }
        const serving = recipe.steps.find(isServingStep);
        const served = dish.assemblies?.some(assembly => assembly.stepId === serving.id);
        const lines = served ? thirteenOutcome(recipe, dish.components)?.comments ?? THIRTEEN_EARLY : THIRTEEN_EARLY;
        return lines[pickIdx(seed, lines.length, 7)];
    }
    if (Object.hasOwn(TWELVE_DISHES, recipe?.id)) {
        const serving = recipe.steps.find(isServingStep);
        const served = dish.assemblies?.some(assembly => assembly.stepId === serving.id);
        const lines = served ? twelveOutcome(recipe.id, dish.components)?.comments ?? TWELVE_EARLY : TWELVE_EARLY;
        return lines[pickIdx(seed, lines.length, 7)];
    }
    if (PARTY_ELEVEN_IDS.includes(recipe?.id) || recipe?.filling) {
        const serving = recipe.steps.find(isServingStep);
        const served = dish.assemblies?.some(assembly => assembly.stepId === serving.id);
        const lines = served ? elevenDishOutcome(recipe, dish.components)?.comments ?? ELEVEN_EARLY : ELEVEN_EARLY;
        return lines[pickIdx(seed, lines.length, 7)];
    }
    const bases = dish.components.filter(c => c.role === 'base');
    if (bases.some(c => c.required && !c.produced)) {
        const list = GENERIC_COMMENTS.missing;
        return list[pickIdx(seed, list.length, 7)];
    }
    const newYearComments = NEW_YEAR_DISH_COMMENTS[recipe?.id];
    if (newYearComments && bases[0]?.produced) {
        const preparation = newYearOutcome(recipe.id, bases[0].tags);
        const plating = dish.assemblies?.find(assembly => assembly.result.layout === recipe.id)?.result.outcome;
        const outcome = preparation === 'golden' && Object.hasOwn(newYearComments, plating) ? plating : preparation;
        const lines = newYearComments[outcome];
        return lines[pickIdx(seed, lines.length, 7)];
    }
    if (recipe?.id === 'mashed_potatoes') {
        const mash = dish.components.find(component => component.id === 'main');
        const cutlets = dish.components.find(component => component.id === 'cutlets');
        if (mash?.produced && cutlets?.produced) {
            const outcome = mashPlateOutcome({ ...mash, id: 'potato_mash.mixed', outcome: mash.result.outcome }, cutlets.result);
            const lines = MASH_PLATE_OUTCOMES.comments[outcome];
            return lines[pickIdx(seed, lines.length, 7)];
        }
    }
    const burntGarnish = recipe?.id === 'steak'
        ? dish.components.find(c => c.id === 'vegetables' && c.produced && c.critical) : null;
    const base = bases.find(c => c.produced && c.critical) ?? burntGarnish ?? bases.find(c => c.produced);
    const component = recipe?.components.find(c => c.id === base?.id);
    const step = recipe?.steps.find(s => s.output === component?.result);
    return commentFor(base?.result, seed, step ?? {}, { stars, served: true });
}
