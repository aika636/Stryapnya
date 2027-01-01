import { MAX_ORDER_PORTIONS, orderRevision, recipientName, recoverWaitingOrders } from '../core/orders.js?v=0.13.2';
import { legacyNoodleToppings, NOODLE_TOPPINGS } from '../core/noodle-toppings.js?v=0.13.2';
import { deriveSeed } from '../core/rng.js?v=0.13.2';
import { CATALOG } from '../data/catalog.js?v=0.13.2';
import { recipeForSelection } from '../data/catalog-selection.js?v=0.13.2';
import { INGREDIENTS } from '../data/ingredients.js?v=0.13.2';
import { RECIPES } from '../data/recipes.js?v=0.13.2';
import { TEMPLATES } from '../data/templates.js?v=0.13.2';

const EMPTY_ORDERS = Object.freeze([]);
const ORDER_STATUSES = new Set(['waiting', 'active', 'done']);
const PENDING_ORDER_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const UNSUPPORTED_WISH = 'Пожелание недоступно для этого блюда';
const GENERATED_ID = /^\d{1,16}-\d{1,10}$/u;
const HASHED_ID = /^import-\d{1,10}$/u;
const MESSAGE_DATE_FORMATS = [
    /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z)?$/u,
    /^\d{4}-\d{1,2}-\d{1,2}@\d{1,2}h\d{1,2}m\d{1,2}s(?:\d{1,3}ms)?$/u,
    /^\d{4}-\d{1,2}-\d{1,2} @\d{1,2}h \d{1,2}m \d{1,2}s \d{1,3}ms$/u,
    /^\d{1,16}$/u,
];
const MAX_MESSAGE_KEY_CHARS = 96;
const MAX_TEXT_HASH = 0xffffffff;

function isReadableNote(note) {
    if (note?.kind === 'disliked') return typeof note.ingredient === 'string';
    return note?.kind === 'unsupported' && typeof note.text === 'string';
}

function updateNoodleOrder(order) {
    const { variant } = order;
    if (variant.recipeId !== 'spicy_cream_noodles' || variant.templateId !== variant.recipeId) return order;
    const noodleHints = variant.add.flatMap(legacyNoodleToppings);
    return { ...order, variant: { recipeId: variant.recipeId, add: [], remove: [], noodleHints } };
}

function isReadableOrder(order) {
    if (!ORDER_STATUSES.has(order?.status) || typeof order.id !== 'string' ||
        typeof order.recipient !== 'string' || !Number.isInteger(order.portions) ||
        !Array.isArray(order.notes) || !order.notes.every(isReadableNote) ||
        (order.result?.summary != null && typeof order.result.summary !== 'string')) return false;
    const variant = order.variant;
    if (typeof variant?.recipeId !== 'string' || !Object.hasOwn(RECIPES, variant.recipeId) ||
        !Array.isArray(variant.add) || !Array.isArray(variant.remove) ||
        (variant.templateId && typeof variant.templateId !== 'string')) return false;
    try {
        const selection = updateNoodleOrder(order).variant;
        return (!selection.templateId || Object.hasOwn(TEMPLATES, selection.templateId)) && Boolean(recipeForSelection(selection));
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

function journalId(id) {
    if (GENERATED_ID.test(id) || HASHED_ID.test(id)) return id;
    return `import-${deriveSeed(0, id)}`;
}

function journalMessageKey(key) {
    if (typeof key !== 'string' || key.length > MAX_MESSAGE_KEY_CHARS) return undefined;
    let parts;
    try {
        parts = JSON.parse(key);
    } catch {
        return undefined;
    }
    if (!Array.isArray(parts) || (parts.length !== 4 && parts.length !== 5) || JSON.stringify(parts) !== key) return undefined;
    const [index, swipe, date, ...hashes] = parts;
    const validDate = date === null || Number.isSafeInteger(date) ||
        (typeof date === 'string' && MESSAGE_DATE_FORMATS.some(format => format.test(date)));
    if (validDate && [index, swipe].every(value => Number.isSafeInteger(value) && value >= 0) &&
        hashes.every(hash => Number.isInteger(hash) && hash >= 0 && hash <= MAX_TEXT_HASH)) return key;
    return undefined;
}

function isIngredient(value) {
    return typeof value === 'string' && Object.hasOwn(INGREDIENTS, value);
}

function journalNotes(notes) {
    return notes.flatMap(note => {
        if (note.kind === 'unsupported') return [{ kind: 'unsupported', text: UNSUPPORTED_WISH }];
        if (isIngredient(note.ingredient)) return [{ kind: 'disliked', ingredient: note.ingredient }];
        return [];
    });
}

function journalResult({ summary, ingredients, stars, R, T, checks }) {
    const compactChecks = checks?.flatMap(check => {
        const flags = { met: check.met === true, present: check.present === true,
            weight: Number.isFinite(check.weight) ? check.weight : undefined };
        if (check.kind === 'unsupported') return [{ ...flags, kind: 'unsupported', text: UNSUPPORTED_WISH }];
        if (!isIngredient(check.ingredient)) return [];
        const kind = check.kind === 'disliked' ? 'disliked' : undefined;
        return [{ ...flags, kind, ingredient: check.ingredient }];
    });
    return {
        summary: typeof summary === 'string' ? summary : undefined,
        ingredients: ingredients?.filter(isIngredient), checks: compactChecks,
        stars: Number.isFinite(stars) ? stars : undefined,
        R: Number.isFinite(R) ? R : undefined,
        T: Number.isFinite(T) ? T : undefined,
    };
}

function journalOrder(ticket, served) {
    const { id, recipient, catalogId, variant, portions, notes, status, sourceMessageKey, createdAt, operationId } =
        updateNoodleOrder(ticket);
    const { recipeId, templateId, add, remove } = variant;
    const template = Object.hasOwn(TEMPLATES, templateId) ? TEMPLATES[templateId] : undefined;
    const noodleHints = recipeId === 'spicy_cream_noodles' && Array.isArray(variant.noodleHints)
        ? variant.noodleHints.filter(id => NOODLE_TOPPINGS.some(item => item.id === id)) : [];
    const order = {
        id: journalId(id), recipient: recipientName(recipient), status, revision: orderRevision(ticket),
        catalogId: CATALOG.some(entry => entry.id === catalogId) ? catalogId : recipeId,
        variant: {
            recipeId, templateId: template ? templateId : undefined,
            add: add.filter(product => template?.additions.some(item => item.product === product)),
            remove: remove.filter(product => template?.exclusions.includes(product)),
            ...(noodleHints.length && { noodleHints: [...new Set(noodleHints)] }),
        },
        portions: Math.min(MAX_ORDER_PORTIONS, Math.max(1, portions)),
        notes: journalNotes(notes), sourceMessageKey: journalMessageKey(sourceMessageKey),
        createdAt: Number.isSafeInteger(createdAt) ? createdAt : undefined,
        operationId: typeof operationId === 'string' && GENERATED_ID.test(operationId) ? operationId : undefined,
    };
    // Только команда подачи создаёт итог заново. Импортированный тикет может содержать произвольный result.
    if (served && ticket.result) order.result = journalResult(ticket.result);
    return order;
}

function orderChanges(before, { orders: after, order: target }) {
    const next = new Map(after.map(order => [order.id, order]));
    const changes = [];
    for (const previous of before) {
        const updated = next.get(previous.id);
        const revision = updated ? orderRevision(updated) : orderRevision(previous) + 1;
        if (revision > orderRevision(previous)) {
            const served = updated === target && updated?.status === 'done' && previous.status !== 'done';
            changes.push({ id: journalId(previous.id), revision, order: updated ? journalOrder(updated, served) : null });
        }
        next.delete(previous.id);
    }
    for (const ticket of next.values()) {
        const order = journalOrder(ticket);
        changes.push({ id: order.id, revision: order.revision, order });
    }
    return changes;
}

function applyChanges(rawOrders, changes) {
    const orders = uniqueOrderIds(rawOrders.filter(isReadableOrder));
    const next = new Map(orders.map(order => [order.id, order]));
    const ids = new Map(orders.map(order => [journalId(order.id), order.id]));
    let changed = false;
    for (const { id, revision, order } of changes) {
        const currentId = ids.get(id) ?? id;
        const current = next.get(currentId);
        if (revision <= orderRevision(current) || (current?.status === 'done' && order?.status !== 'done')) continue;
        if (order === null) {
            if (next.delete(currentId)) changed = true;
        } else {
            const notes = current?.notes ?? order.notes;
            const sourceMessageKey = current?.sourceMessageKey ?? order.sourceMessageKey;
            next.set(currentId, { ...order, id: currentId, notes, sourceMessageKey });
            changed = true;
        }
    }
    if (changed) return [...next.values(), ...rawOrders.filter(order => !isReadableOrder(order))];
    return rawOrders;
}

function isPendingEntry(entry, cutoff) {
    return Number.isFinite(entry?.time) && entry.time >= cutoff && typeof entry.sourceKey === 'string' &&
        Array.isArray(entry.changes) && entry.changes.every(change =>
            typeof change?.id === 'string' && journalId(change.id) === change.id && orderRevision(change) > 0 &&
            (change.order === null || (isReadableOrder(change.order) && change.order.id === change.id &&
                change.order.revision === change.revision)));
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
        const cutoff = Date.now() - PENDING_ORDER_TTL_MS;
        const fresh = entries.filter(entry => isPendingEntry(entry, cutoff));
        const settings = journalSettings(context);
        if (settings) {
            settings.pendingOrders = fresh;
            context.saveSettingsDebounced?.();
        } else memoryJournal = fresh;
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
            const unique = uniqueOrderIds(valid.map(updateNoodleOrder));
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

        async function update(change, operationId) {
            if (pendingSave) return { error: 'busy' };
            const before = scope(sourceKey);
            if (before.error) return { error: before.error };
            if (hasPending()) {
                const recovered = await recover();
                if (recovered.error) return recovered;
                return update(change, operationId);
            }
            const { orders } = readOrders(before.metadata, before.stored);
            if (operationId) {
                const order = orders.find(ticket => ticket.operationId === operationId);
                if (order) return { orders, order };
            }
            const result = change(orders);
            if (result.error || result.orders === orders) return result;
            const now = scope(sourceKey);
            if (now.error) return { error: now.error };
            if (now.metadata !== before.metadata || now.stored !== before.stored || now.rawOrders !== before.rawOrders) {
                return { error: 'changed' };
            }
            const rawOrders = Array.isArray(now.rawOrders) ? now.rawOrders : EMPTY_ORDERS;
            const persisted = uniqueOrderIds(rawOrders.filter(isReadableOrder));
            const changes = orderChanges(persisted, result);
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
