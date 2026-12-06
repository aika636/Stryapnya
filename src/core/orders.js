import { BALANCE } from './balance.js?v=0.11.0';
import { summaryLine } from './proposal.js?v=0.11.0';
import { scoreDish } from './score.js?v=0.11.0';
import { templateBase, TEMPLATES } from '../data/templates.js?v=0.11.0';

export const { waitingLimit: WAITING_ORDER_LIMIT, maxPortions: MAX_ORDER_PORTIONS,
    recipientChars: MAX_RECIPIENT_CHARS } = BALANCE.restaurant;

export function recipientName(value) {
    if (typeof value !== 'string') return '';
    const plain = value.replace(/[\s\p{Cc}]+/gu, ' ').trim();
    return Array.from(plain).slice(0, MAX_RECIPIENT_CHARS).join('').trimEnd();
}

export function acceptedOrder(orders, sourceMessageKey, recipeId) {
    if (!sourceMessageKey || !recipeId) return undefined;
    return orders.find(order => order.sourceMessageKey === sourceMessageKey && order.variant.recipeId === recipeId);
}

export function acceptOrder(orders, draft) {
    const order = acceptedOrder(orders, draft.sourceMessageKey, draft.variant?.recipeId);
    return order ? { orders, order } : addOrder(orders, draft);
}

export function orderRevision(order) {
    const revision = order?.revision;
    return Number.isSafeInteger(revision) && revision > 0 ? revision : 0;
}

function withStatus(order, status) {
    return { ...order, status, revision: orderRevision(order) + 1 };
}

// Переходы возвращают новый список либо причину, по которой запись не состоялась.
export function addOrder(orders, { id, recipient, catalogId, variant, portions = 1, notes = [], sourceMessageKey, createdAt, operationId }) {
    if (orders.filter(order => order.status === 'waiting').length >= WAITING_ORDER_LIMIT) {
        return { error: 'full' };
    }
    const name = recipientName(recipient);
    if (!name || !catalogId || !variant?.recipeId || !id || !Number.isInteger(portions) || portions < 1 ||
        portions > MAX_ORDER_PORTIONS || orders.some(order => order.id === id)) return { error: 'invalid' };
    const order = {
        id, recipient: name, catalogId, variant: structuredClone(variant), portions, notes: structuredClone(notes),
        status: 'waiting', revision: 1, sourceMessageKey, createdAt,
    };
    if (operationId) order.operationId = operationId;
    return { orders: [...orders, order], order };
}

export function activateOrder(orders, id) {
    const target = orders.find(order => order.id === id);
    if (!target || target.status === 'done') return { error: 'missing' };
    if (target.status === 'active') return { orders, order: target };
    const order = withStatus(target, 'active');
    return {
        order,
        orders: orders.map(item => {
            if (item.id === id) return order;
            return item.status === 'active' ? withStatus(item, 'waiting') : item;
        }),
    };
}

export function completeOrder(orders, id, result) {
    const target = orders.find(order => order.id === id);
    if (target?.status !== 'active') return { error: 'missing' };
    const order = { ...withStatus(target, 'done'), result: structuredClone(result) };
    return { orders: orders.map(item => item.id === id ? order : item), order };
}

export function cancelOrder(orders, id) {
    const target = orders.find(order => order.id === id);
    if (!target || target.status === 'done') return { error: 'missing' };
    return { orders: orders.filter(order => order.id !== id), order: target };
}

export function repeatOrder(orders, id, { id: newId, createdAt, operationId }) {
    const order = orders.find(item => item.id === id);
    if (order?.status !== 'done') return { error: 'missing' };
    return addOrder(orders, { ...order, id: newId, createdAt, operationId });
}

export function recoverWaitingOrders(orders, activeId) {
    if (!orders.some(order => order.status === 'active' && order.id !== activeId)) return orders;
    return orders.map(order => order.status === 'active' && order.id !== activeId ? withStatus(order, 'waiting') : order);
}

export function scoreOrder(order, recipe, dish) {
    const composition = new Map((recipe.order ?? []).map(check => [check.ingredient, check]));
    const unsupported = [];
    const noteWeight = BALANCE.restaurant.noteWeight;
    for (const note of order.notes) {
        if (note.kind === 'unsupported') {
            unsupported.push({ ...note, weight: noteWeight });
        } else if (note.kind === 'disliked') {
            const previous = composition.get(note.ingredient);
            // Явное исключение и нелюбимый продукт — одно требование к составу.
            if (previous?.present === false) continue;
            composition.set(note.ingredient, { ...note, present: false, weight: previous?.weight ?? noteWeight });
        }
    }
    return scoreDish({ ...recipe, order: [...composition.values(), ...unsupported] }, dish);
}

export function orderSummary(order, recipe, dish, checks, { early = false } = {}) {
    const template = TEMPLATES[order.variant.templateId];
    const baseName = template ? templateBase(template, order.variant.add).name : recipe.name;
    const facts = [];
    for (const check of checks) {
        const item = template?.additions.find(addition => addition.product === check.ingredient);
        if (!item) continue;
        if (check.present && check.met && !order.variant.add.includes(item.product)) continue;
        const present = dish.ingredients.includes(item.product);
        facts.push(present ? `с ${item.withLabel}` : `${item.withoutLabel} нет`);
    }
    return summaryLine(dish, recipe, { early, name: baseName, facts, recipient: recipientName(order.recipient) });
}
