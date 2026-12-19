import { heatProduct } from '../data/heat-outcomes.js?v=0.11.0';
import { cutPresentation } from '../data/cut-outcomes.js?v=0.11.0';
import { dosePresentation } from '../data/dose-outcomes.js?v=0.11.0';
import { shapePresentation } from '../data/baking-outcomes.js?v=0.11.0';
import { mixPresentation } from '../data/mix-outcomes.js?v=0.11.0';
import { pickIdx } from './rng.js?v=0.11.0';
import { MASH_PLATE_OUTCOMES } from '../data/dish-outcomes.js?v=0.11.0';
import { mashPlateOutcome } from '../data/popular-frames.js?v=0.11.0';
import { COMMENTS, GENERIC_COMMENTS } from '../data/comments.js?v=0.11.0';
import { RECIPES } from '../data/recipes.js?v=0.11.0';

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
    const product = heatProduct(step);
    let pool = step ? COMMENTS[step.params?.vessel]?.[product] : COMMENTS.fryer.potato;
    if (step?.verb === 'cut') pool = cutPresentation(step)?.comments ?? COMMENTS.cut[product] ?? COMMENTS.cut.default;
    if (step?.verb === 'mix') pool = step.params?.product === 'salad' ? COMMENTS.saladMix : COMMENTS.mix;
    if (step?.verb === 'mix') pool = mixPresentation(step).comments ?? pool;
    if (step?.verb === 'shape') pool = shapePresentation(step).comments;
    if (step?.verb === 'assemble') pool = COMMENTS.assemble[product];
    if (step?.verb === 'dose') pool = dosePresentation(step).comments;
    const lines = pool?.[commentKey(result, step)];
    const available = served ? lines : lines?.filter(line => typeof line === 'string');
    const list = available?.length ? available : GENERIC_COMMENTS[stars === 5 ? 'perfect' : stars >= 2 ? 'ordinary' : 'failed'];
    const line = list[pickIdx(seed, list.length, 7)];
    return line.served ?? line;
}

export function commentForDish(dish, stars, seed, recipe = RECIPES[dish.recipeId]) {
    const bases = dish.components.filter(c => c.role === 'base');
    if (bases.some(c => c.required && !c.produced)) {
        const list = GENERIC_COMMENTS.missing;
        return list[pickIdx(seed, list.length, 7)];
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
