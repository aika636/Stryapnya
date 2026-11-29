import { BALANCE } from './balance.js?v=0.10.0';
import { isCooked } from './heat-timing.js?v=0.10.0';

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/** S = clamp(75T + 20R + 5P − B, 0, 100); capStars — потолок в звёздах (или null). */
function finalScore({ T, R, P, pen }, capStars, B) {
    let S = clamp(B.wT * T + B.wR * R + B.wP * P - pen, 0, 100);
    if (capStars != null) S = Math.min(S, capStars * 20);
    return { score: S, stars: toStars(S) };
}

/** Оценка одиночного результата фритюра. */
export function scoreFryer(result, B = BALANCE.score) {
    return finalScore({ T: result.quality, R: Number(isCooked(result.outcome)), P: 1, pen: 0 }, result.critical ? B.criticalCap / 20 : null, B);
}

/** Оценка блюда: recipe + итог serve(session). Отсутствующий компонент даёт q = 0 без перенормировки. */
export function scoreDish(recipe, dish, B = BALANCE.score) {
    const sc = recipe.scoring ?? {}, comps = recipe.components;
    const T = comps.reduce((a, c) => a + c.qualityWeight * dish.components.find(d => d.id === c.id).quality, 0);
    const requirements = (recipe.requirements ?? []).map(requirement => {
        const component = dish.components.find(item => item.id === requirement.component);
        return { ...requirement, met: component.produced && component.own.includes(requirement.state) };
    });
    const composition = (recipe.order ?? []).map(requirement => ({
        ...requirement,
        met: requirement.kind !== 'unsupported' &&
            Boolean(dish.ingredients?.includes(requirement.ingredient)) === requirement.present,
    }));
    const checks = [...requirements, ...composition];
    const totalWeight = checks.reduce((sum, check) => sum + check.weight, 0);
    const metWeight = checks.reduce((sum, check) => sum + (check.met ? check.weight : 0), 0);
    const R = totalWeight ? metWeight / totalWeight : 1;
    const forbidden = new Set(composition.filter(check => check.present === false).map(check => check.ingredient));
    const extras = dish.extras.filter(ingredient => !forbidden.has(ingredient));
    const pen = Math.min(B.maxPenalty, extras.length * B.extraPenalty);
    const bases = dish.components.filter(d => d.role === 'base');
    const critical = bases.some(d => d.produced && (d.critical || d.tags.some(t => (sc.criticalBaseTags ?? []).includes(t))));
    const missing = bases.some(d => d.required && !d.produced);
    const caps = [critical && (sc.criticalBaseStarCap ?? 2), missing && (sc.missingBaseStarCap ?? 2)].filter(x => x !== false);
    const cap = caps.length ? Math.min(...caps) : null;
    return { ...finalScore({ T, R, P: dish.P, pen }, cap, B), T, R, P: dish.P, B: pen, cap, composition };
}

export const toStars = S => Math.round(S / 20 * 2) / 2;

/** 3.5 → «★★★½☆» (5 позиций). */
export function starsText(stars) {
    const full = Math.floor(stars), half = stars - full >= 0.5 ? 1 : 0;
    return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(5 - full - half);
}
