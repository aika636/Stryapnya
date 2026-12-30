import { baseComponent, scoring } from './recipe-parts.js?v=0.12.0';

export function assemble(id, label, layout, inputs, output, zone = 'table') {
    return { id, label, verb: 'assemble', zone, inputs, output, params: { layout, snap: true } };
}

export const serve = (layout, inputs) => assemble('plate', 'Подать блюдо', layout, inputs, 'dish', 'serve');

export function dish(id, name, ingredients, steps, result, technique, state) {
    return {
        id, name, ingredients, steps, components: [baseComponent(result, technique)], scoring: scoring(),
        requirements: [{ component: 'main', state, weight: 1 }],
    };
}

export function mix(id, label, product, inputs, output, clumps = true) {
    return { id, label, verb: 'mix', zone: 'table', inputs, output, params: { product, passes: 4, clumps } };
}

export function dose(id, label, zone, inputs, output, source) {
    return { id, label, verb: 'dose', zone, inputs, output, params: { source } };
}

export function turn(id, label, product, input, timing) {
    return { id, label, verb: 'turn', zone: 'heat', inputs: [input], output: `${product}.fried`,
        params: { vessel: 'pan', product, turns: 1, ...timing } };
}

export function cutGroup(id, label, inputs, output, products) {
    return { id, label, verb: 'cut', zone: 'table', inputs, output,
        params: { products: products.map(([product, mode]) => ({ product, mode })) } };
}

export function option(product, withLabel, forms, attachTo, cut) {
    return { product, withLabel, forms, attachTo, weight: 1, requirement: { ingredient: product, present: true },
        steps: cut ? [cut] : [], portion: cut?.output ?? product, frames: [`${product}.raw`] };
}

