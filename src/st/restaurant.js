import { recipientName, recoverWaitingOrders } from '../core/orders.js?v=0.9.0';
import { recipeForSelection } from '../data/catalog-selection.js?v=0.9.0';
import { RECIPES } from '../data/recipes.js?v=0.9.0';
import { TEMPLATES } from '../data/templates.js?v=0.9.0';

const EMPTY_ORDERS = Object.freeze([]);
const ORDER_STATUSES = new Set(['waiting', 'active', 'done']);
const PENDING_ORDER_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const UNSUPPORTED_WISH = 'Пожелание недоступно для этого блюда';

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

function journalNote(note) {
    return note.kind === 'unsupported'
        ? { kind: note.kind, text: UNSUPPORTED_WISH }
        : { kind: note.kind, ingredient: note.ingredient };
}

function journalResult({ summary, ingredients, stars, R, T, checks }) {
    const validChecks = Array.isArray(checks) ? checks.filter(Boolean) : EMPTY_ORDERS;
    const compactChecks = validChecks.map(check => ({
        ...journalNote(check), met: check.met, weight: check.weight, present: check.present,
    }));
    return { summary, ingredients, stars, R, T, checks: compactChecks };
}

function journalOrder({ id, recipient, catalogId, variant, portions, notes, status, sourceMessageKey, createdAt, result }) {
    const { recipeId, templateId, add, remove } = variant;
    const order = {
        id, recipient: recipientName(recipient), catalogId, variant: { recipeId, templateId, add, remove },
        portions, notes: notes.map(journalNote), status, sourceMessageKey, createdAt,
    };
    if (result) order.result = journalResult(result);
    return order;
}

function orderChanges(before, after) {
    const next = new Map(after.map(order => [order.id, order]));
    const changes = [];
    for (const order of before) {
        const updated = next.get(order.id);
        if (updated !== order) changes.push({ id: order.id, order: updated ? journalOrder(updated) : null });
        next.delete(order.id);
    }
    for (const order of next.values()) changes.push({ id: order.id, order: journalOrder(order) });
    return changes;
}

function applyChanges(rawOrders, changes) {
    const orders = uniqueOrderIds(rawOrders.filter(isReadableOrder));
    const next = new Map(orders.map(order => [order.id, order]));
    let changed = false;
    for (const { id, order } of changes) {
        const current = next.get(id);
        if (order === null) {
            if (next.delete(id)) changed = true;
        } else if (!current || JSON.stringify(journalOrder(current)) !== JSON.stringify(order)) {
            const notes = current?.notes ?? order.notes;
            next.set(id, { ...order, notes });
            changed = true;
        }
    }
    if (changed) return [...next.values(), ...rawOrders.filter(order => !isReadableOrder(order))];
    return rawOrders;
}

function isPendingEntry(entry, cutoff) {
    return Number.isFinite(entry?.time) && entry.time >= cutoff && typeof entry.sourceKey === 'string' &&
        Array.isArray(entry.changes) && entry.changes.every(change =>
            typeof change?.id === 'string' && (change.order === null ||
                (isReadableOrder(change.order) && change.order.id === change.id)));
}

export function createOrderStore(getContext, chatKey, onSaveSettled) {
    const running = new Map();
    let pendingSave = null;
    let recoverRequested = false;
    let chatVisit = 0;
    let memoryJournal = [];

    function journalSettings(context) {
        if (!context?.extensionSettings) return null;
        if (typeof context.extensionSettings.Stryapnya !== 'object') context.extensionSettings.Stryapnya = {};
        return context.extensionSettings.Stryapnya ??= {};
    }

    function journal(context) {
        const entries = journalSettings(context)?.pendingOrders ?? memoryJournal;
        return Array.isArray(entries) ? entries : EMPTY_ORDERS;
    }

    function writeJournal(context, entries) {
        const settings = journalSettings(context);
        if (settings) {
            settings.pendingOrders = entries;
            context.saveSettingsDebounced?.();
        } else memoryJournal = entries;
    }

    function removeEntry(context, entry) {
        writeJournal(context, journal(context).filter(item => item !== entry));
    }

    function scope(sourceKey, context = getContext()) {
        if (!sourceKey || sourceKey !== chatKey(context)) return { error: 'changed' };
        const metadata = context.chatMetadata;
        if (!metadata || typeof metadata !== 'object' || (typeof context.saveMetadata !== 'function' &&
            typeof context.saveMetadataDebounced !== 'function')) return { error: 'unavailable' };
        const stored = metadata.Stryapnya;
        return { context, metadata, stored, rawOrders: stored?.orders };
    }

    function finishRuntime(sourceKey, orders) {
        const runtime = runtimeFor(sourceKey);
        runtime.activeId = orders.find(order => order?.status === 'active')?.id ?? null;
        const unfinished = new Set(orders.filter(order => order && order.status !== 'done').map(order => order.id));
        for (const id of runtime.batches.keys()) {
            if (!unfinished.has(id)) runtime.batches.delete(id);
        }
    }

    async function save(before, orders, entry) {
        const { context, metadata, stored } = before;
        const { sourceKey } = entry;
        const visit = chatVisit;
        const record = { ...stored, orders };
        pendingSave = { record, previous: stored };
        metadata.Stryapnya = record;

        function restore(currentMetadata) {
            if (currentMetadata?.Stryapnya !== record) return;
            if (stored === undefined) delete currentMetadata.Stryapnya;
            else currentMetadata.Stryapnya = stored;
        }

        try {
            const saved = typeof context.saveMetadata === 'function'
                ? await context.saveMetadata()
                : await context.saveMetadataDebounced();
            const current = getContext();
            if (sourceKey !== chatKey(current) || visit !== chatVisit || current.chatMetadata?.Stryapnya !== record) {
                restore(metadata);
                return { error: 'pending' };
            }
            if (saved === false) throw new Error('Metadata save failed');
            finishRuntime(sourceKey, orders);
            removeEntry(context, entry);
            return {};
        } catch {
            restore(metadata);
            const current = getContext();
            if (sourceKey !== chatKey(current) || visit !== chatVisit) return { error: 'pending' };
            restore(current.chatMetadata);
            return { error: 'save' };
        } finally {
            pendingSave = null;
            onSaveSettled?.();
            if (recoverRequested) {
                recoverRequested = false;
                queueMicrotask(recover);
            }
        }
    }

    async function recover() {
        if (pendingSave) {
            recoverRequested = true;
            return { error: 'busy' };
        }
        const context = getContext();
        const entries = journal(context);
        const cutoff = Date.now() - PENDING_ORDER_TTL_MS;
        const fresh = entries.filter(entry => isPendingEntry(entry, cutoff));
        if (fresh.length !== entries.length) writeJournal(context, fresh);
        const sourceKey = chatKey(context);
        const entry = fresh.find(item => item.sourceKey === sourceKey);
        if (!entry) return {};
        const before = scope(sourceKey, context);
        if (before.error) return { error: before.error };
        const rawOrders = Array.isArray(before.rawOrders) ? before.rawOrders : EMPTY_ORDERS;
        const orders = applyChanges(rawOrders, entry.changes);
        if (orders !== rawOrders) return save(before, orders, entry);
        finishRuntime(sourceKey, orders);
        removeEntry(context, entry);
        onSaveSettled?.();
        return {};
    }

    function rename(oldKey, newKey) {
        const context = getContext();
        const entries = journal(context);
        const entry = entries.find(item => item?.sourceKey === oldKey);
        if (entry) {
            entry.sourceKey = newKey;
            writeJournal(context, entries);
        }
        if (running.has(oldKey)) {
            running.set(newKey, running.get(oldKey));
            running.delete(oldKey);
        }
        return recover();
    }

    function runtimeFor(sourceKey) {
        if (!running.has(sourceKey)) running.set(sourceKey, { activeId: null, batches: new Map() });
        return running.get(sourceKey);
    }

    function forChat(sourceKey) {
        const runtime = runtimeFor(sourceKey);
        let lastRead;
        let lastRawOrders;
        let lastActiveId;
        let lastInherited;
        let lastVisit;

        function readOrders(metadata, stored) {
            const rawOrders = Array.isArray(stored?.orders) ? stored.orders : EMPTY_ORDERS;
            const inherited = Boolean(metadata.main_chat);
            const { activeId } = runtime;
            if (rawOrders === lastRawOrders && inherited === lastInherited &&
                activeId === lastActiveId && chatVisit === lastVisit) return lastRead;
            const valid = rawOrders.filter(isReadableOrder);
            const unread = rawOrders.length - valid.length;
            const unique = uniqueOrderIds(unread ? valid : rawOrders);
            // Ветка начинает с унаследованного тикета, даже если у неё ещё нет партии в памяти.
            const currentActive = activeId || inherited ? unique.find(order => order.status === 'active')?.id : null;
            const orders = recoverWaitingOrders(unique, currentActive);
            lastRawOrders = rawOrders;
            lastActiveId = activeId;
            lastInherited = inherited;
            lastVisit = chatVisit;
            lastRead = unread ? { orders, unread } : { orders };
            return lastRead;
        }

        function read() {
            const { metadata, stored, error } = scope(sourceKey);
            if (error) return { error };
            return readOrders(metadata, pendingSave && stored === pendingSave.record ? pendingSave.previous : stored);
        }

        async function update(change) {
            if (pendingSave) return { error: 'busy' };
            const before = scope(sourceKey);
            if (before.error) return { error: before.error };
            if (hasPending()) {
                const recovered = await recover();
                if (recovered.error) return recovered;
                return update(change);
            }
            const { orders } = readOrders(before.metadata, before.stored);
            const result = change(orders);
            if (result.error || result.orders === orders) return result;
            const now = scope(sourceKey);
            if (now.error) return { error: now.error };
            if (now.metadata !== before.metadata || now.stored !== before.stored || now.rawOrders !== before.rawOrders) {
                return { error: 'changed' };
            }
            const rawOrders = Array.isArray(now.rawOrders) ? now.rawOrders : EMPTY_ORDERS;
            const persisted = uniqueOrderIds(rawOrders.filter(isReadableOrder));
            const changes = structuredClone(orderChanges(persisted, result.orders));
            const entry = { sourceKey, time: Date.now(), changes };
            writeJournal(now.context, [...journal(now.context), entry]);
            const saved = await save(now, result.orders, entry);
            return saved.error ? saved : result;
        }

        function hasPending() {
            return journal(getContext()).some(entry => entry?.sourceKey === sourceKey);
        }

        return {
            chatKey: sourceKey,
            status: () => scope(sourceKey).error ?? 'ready',
            saving: () => Boolean(pendingSave),
            pending: hasPending,
            recover: () => sourceKey === chatKey(getContext()) && recover(),
            read,
            update,
            batches: runtime.batches,
        };
    }

    return {
        forChat, recover, rename,
        chatChanged() {
            chatVisit++;
            return recover();
        },
    };
}
