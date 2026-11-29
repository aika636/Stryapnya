import { recipientName, recoverWaitingOrders } from '../core/orders.js?v=0.9.0';

const EMPTY_ORDERS = Object.freeze([]);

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

export function createOrderStore(getContext, chatKey) {
    const running = new Map();

    function forChat(sourceKey) {
        if (!running.has(sourceKey)) running.set(sourceKey, { activeId: null, batches: new Map() });
        const runtime = running.get(sourceKey);

        function scope() {
            const context = getContext();
            if (!sourceKey || sourceKey !== chatKey(context)) return { error: 'changed' };
            const metadata = context.chatMetadata;
            if (!metadata || typeof context.saveMetadataDebounced !== 'function') return { error: 'unavailable' };
            const stored = metadata.Stryapnya;
            if (stored?.ordersChatKey && stored.ordersChatKey !== sourceKey) return { error: 'changed' };
            const orders = Array.isArray(stored?.orders) ? stored.orders : EMPTY_ORDERS;
            return { context, metadata, stored, orders };
        }

        function update(change) {
            const before = scope();
            if (before.error) return { error: before.error };
            const orders = recoverWaitingOrders(before.orders, runtime.activeId);
            const result = change(orders);
            if (result.error || result.orders === before.orders) return result;
            const now = scope();
            if (now.error) return { error: now.error };
            if (now.metadata !== before.metadata || now.stored !== before.stored || now.orders !== before.orders) {
                return { error: 'changed' };
            }
            if (!now.stored || typeof now.stored !== 'object') now.metadata.Stryapnya = {};
            const record = now.metadata.Stryapnya;
            record.ordersChatKey = sourceKey;
            record.orders = result.orders;
            runtime.activeId = result.orders.find(order => order.status === 'active')?.id ?? null;
            now.context.saveMetadataDebounced();
            return result;
        }

        return {
            chatKey: sourceKey,
            status: () => scope().error ?? 'ready',
            read: () => update(orders => ({ orders })),
            update,
            batches: runtime.batches,
        };
    }

    return { forChat };
}
