import { recipientName, recoverWaitingOrders } from '../core/orders.js?v=0.9.0';
import { recipeForSelection } from '../data/catalog-selection.js?v=0.9.0';
import { RECIPES } from '../data/recipes.js?v=0.9.0';
import { TEMPLATES } from '../data/templates.js?v=0.9.0';

const EMPTY_ORDERS = Object.freeze([]);
const ORDER_STATUSES = new Set(['waiting', 'active', 'done']);

function isReadableNote(note) {
    if (note?.kind === 'disliked') return typeof note.ingredient === 'string';
    return note?.kind === 'unsupported' && typeof note.text === 'string';
}

function isReadableOrder(order) {
    if (!ORDER_STATUSES.has(order?.status) || typeof order.id !== 'string' ||
        typeof order.recipient !== 'string' || !Number.isInteger(order.portions) ||
        !Array.isArray(order.notes) || !order.notes.every(isReadableNote) ||
        (order.result?.summary != null && typeof order.result.summary !== 'string')) return false;
    const variant = order.variant;
    if (typeof variant?.recipeId !== 'string' || !Object.hasOwn(RECIPES, variant.recipeId) || RECIPES[variant.recipeId].quick ||
        !Array.isArray(variant.add) || !Array.isArray(variant.remove) ||
        (variant.templateId && (typeof variant.templateId !== 'string' || !Object.hasOwn(TEMPLATES, variant.templateId)))) return false;
    try {
        return Boolean(recipeForSelection(variant));
    } catch {
        return false;
    }
}

function uniqueOrderIds(orders) {
    const reserved = new Set(orders.map(order => order.id));
    if (reserved.size === orders.length) return orders;
    const seen = new Set();
    let suffix = 1;
    return orders.map(order => {
        if (!seen.has(order.id)) {
            seen.add(order.id);
            return order;
        }
        // Повторное чтение импорта до сохранения должно давать те же идентификаторы.
        while (reserved.has(`${order.id}-${suffix}`)) suffix++;
        const id = `${order.id}-${suffix}`;
        reserved.add(id);
        suffix++;
        return { ...order, id };
    });
}

export function recipientOptions(context, preferred) {
    const names = [preferred];
    for (const message of context.chat ?? []) {
        if (!message?.is_system) names.push(message?.name);
    }
    const characters = context.characters ?? [];
    if (context.groupId) {
        const group = context.groups?.find(item => String(item.id) === String(context.groupId));
        for (const avatar of group?.members ?? []) {
            names.push(characters.find(character => character?.avatar === avatar)?.name);
        }
    } else {
        names.push(characters[context.characterId]?.name);
    }
    return [...new Set(names.map(recipientName).filter(Boolean))];
}

export function createOrderStore(getContext, chatKey, onSaveSettled) {
    const running = new Map();
    let pendingSave = null;

    function forChat(sourceKey) {
        if (!running.has(sourceKey)) running.set(sourceKey, { activeId: null, batches: new Map() });
        const runtime = running.get(sourceKey);
        let lastRead;
        let lastRawOrders;
        let lastActiveId;
        let lastInherited;

        function scope() {
            const context = getContext();
            if (!sourceKey || sourceKey !== chatKey(context)) return { error: 'changed' };
            const metadata = context.chatMetadata;
            if (!metadata || typeof metadata !== 'object' || (typeof context.saveMetadata !== 'function' &&
                typeof context.saveMetadataDebounced !== 'function')) return { error: 'unavailable' };
            const stored = metadata.Stryapnya;
            return { context, metadata, stored, rawOrders: stored?.orders };
        }

        function readOrders(metadata, stored) {
            const rawOrders = Array.isArray(stored?.orders) ? stored.orders : EMPTY_ORDERS;
            const inherited = Boolean(metadata.main_chat);
            const { activeId } = runtime;
            if (rawOrders === lastRawOrders && inherited === lastInherited && activeId === lastActiveId) return lastRead;
            const valid = rawOrders.filter(isReadableOrder);
            const unread = rawOrders.length - valid.length;
            const unique = uniqueOrderIds(unread ? valid : rawOrders);
            // Ветка начинает с унаследованного тикета, даже если у неё ещё нет партии в памяти.
            const currentActive = activeId ?? (inherited ? unique.find(order => order.status === 'active')?.id : null);
            const orders = recoverWaitingOrders(unique, currentActive);
            lastRawOrders = rawOrders;
            lastActiveId = activeId;
            lastInherited = inherited;
            lastRead = unread ? { orders, unread } : { orders };
            return lastRead;
        }

        function read() {
            const { metadata, stored, error } = scope();
            if (error) return { error };
            return readOrders(metadata, pendingSave && stored === pendingSave.record ? pendingSave.previous : stored);
        }

        async function update(change) {
            if (pendingSave) return { error: 'busy' };
            const before = scope();
            if (before.error) return { error: before.error };
            const { orders } = readOrders(before.metadata, before.stored);
            const result = change(orders);
            if (result.error || result.orders === orders) return result;
            const now = scope();
            if (now.error) return { error: now.error };
            if (now.metadata !== before.metadata || now.stored !== before.stored || now.rawOrders !== before.rawOrders) {
                return { error: 'changed' };
            }
            const record = { ...now.stored, orders: result.orders };
            pendingSave = { record, previous: now.stored };
            now.metadata.Stryapnya = record;
            try {
                const saved = typeof now.context.saveMetadata === 'function'
                    ? await now.context.saveMetadata()
                    : await now.context.saveMetadataDebounced();
                if (saved === false) throw new Error('Metadata save failed');
                runtime.activeId = result.orders.find(order => order.status === 'active')?.id ?? null;
                const unfinished = new Set(result.orders.filter(order => order.status !== 'done').map(order => order.id));
                for (const id of runtime.batches.keys()) {
                    if (!unfinished.has(id)) runtime.batches.delete(id);
                }
            } catch {
                // ST может скопировать метаданные в новый объект во время сохранения.
                const current = getContext();
                const sameChatMetadata = chatKey(current) === sourceKey ? current.chatMetadata : null;
                for (const metadata of new Set([now.metadata, sameChatMetadata])) {
                    if (metadata?.Stryapnya !== record) continue;
                    if (now.stored === undefined) delete metadata.Stryapnya;
                    else metadata.Stryapnya = now.stored;
                }
                return { error: 'save' };
            } finally {
                pendingSave = null;
                onSaveSettled?.();
            }
            return result;
        }

        return {
            chatKey: sourceKey,
            status: () => scope().error ?? 'ready',
            saving: () => Boolean(pendingSave),
            read,
            update,
            batches: runtime.batches,
        };
    }

    return { forChat };
}
