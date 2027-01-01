import { NOODLE_TOPPINGS } from './noodle-toppings.js?v=0.13.0';
import { CATALOG, COOKING_WORDS, NEGATION_WORDS, ORDER_FILLERS, ORDER_MARKERS,
    PAST_WORDS, UNAVAILABLE_DISHES } from '../data/catalog.js?v=0.13.0';

import { combinesForms, TEMPLATES } from '../data/templates.js?v=0.13.0';
import { selectionFor } from '../data/catalog-selection.js?v=0.13.0';
import { RECIPES } from '../data/recipes.js?v=0.13.0';
import { BALANCE } from './balance.js?v=0.13.0';

const MAX_MESSAGE_CHARS = 4000;
const ACTION_WINDOW_WORDS = 8;
const CONTEXT_WINDOW_WORDS = 4;
const HIDDEN_TAGS = new Set(['think', 'thinking', 'details', 'script', 'style', 'template']);
const BLOCK_TAGS = new Set(['br', 'p', 'div', 'li', 'blockquote', 'section', 'hr']);
const CLAUSE_BOUNDARIES = new Set(['а', 'но', 'зато', 'однако']);
const COOKING = new Set(COOKING_WORDS);
const NEGATION = new Set(NEGATION_WORDS);
const PAST = new Set(PAST_WORDS);
const REQUEST_MARKERS = ORDER_MARKERS.map(phrase => phrase.split(' '));
const REQUEST_FILLERS = new Set(ORDER_FILLERS);
const PORTION_WORDS = new Set(['порция', 'порцию', 'порции', 'порций']);
const PORTION_NUMBERS = { один: 1, одна: 1, одну: 1, два: 2, две: 2, три: 3, четыре: 4 };
const PEOPLE_NUMBERS = { одного: 1, двоих: 2, троих: 3, четверых: 4 };
const PORTION_CONNECTORS = new Set(['и', 'пожалуйста']);

function indexAliases() {
    const byFirstWord = new Map();
    for (const entry of [...CATALOG, ...UNAVAILABLE_DISHES]) {
        const groups = [
            [entry.synonyms, 'exact'],
            [entry.needsClarify ?? [], 'ambiguous'],
            [entry.withCooking ?? [], 'withCooking'],
            ...(entry.presetAliases ?? []).map(preset => [preset.phrases, 'exact', preset.add, preset.hints]),
        ];
        for (const [phrases, kind, add, hints] of groups) {
            for (const phrase of phrases) {
                const words = phrase.replaceAll('ё', 'е').split(' ');
                const aliases = byFirstWord.get(words[0]) ?? [];
                aliases.push({ entry, words, kind, add, hints });
                byFirstWord.set(words[0], aliases);
            }
        }
    }
    for (const aliases of byFirstWord.values()) aliases.sort((left, right) => right.words.length - left.words.length);
    return byFirstWord;
}

const ALIASES = indexAliases();

function tagEnd(text, start) {
    let quote = '';
    for (let index = start; index < text.length; index++) {
        const char = text[index];
        if (quote) {
            if (char === quote) quote = '';
        } else if (char === '"' || char === "'") {
            quote = char;
        } else if (char === '>') {
            return index + 1;
        } else if (char === '<') {
            return index;
        }
    }
    return text.length;
}

function fenceEnd(text, start, fenceLength) {
    const fences = /`{3,}/g;
    fences.lastIndex = start;
    for (const fence of text.matchAll(fences)) {
        if (fence[0].length >= fenceLength) return fence.index + fence[0].length;
    }
    return text.length;
}

function visibleTail(text, start) {
    // Начало скрытого блока может быть до хвоста, а его содержимое — внутри хвоста.
    const markup = /<!--|`{3,}|<\/?([a-z][\w:-]*)(?=[\s/>])|<!doctype(?=[\s>])|&(?:nbsp|#160|#xa0|#8199|#x2007);/gi;
    const hidden = [];
    const parts = [];
    let cursor = 0;
    const append = (end, mask = false, boundary = false) => {
        const from = Math.max(cursor, start);
        if (end > from) {
            if (mask) parts.push((boundary ? '\n' : '') + ' '.repeat(end - from - Number(boundary)));
            else parts.push(text.slice(from, end));
        }
        cursor = end;
    };
    let marker;
    while ((marker = markup.exec(text))) {
        append(marker.index, hidden.length > 0);
        const [token, tag] = marker;
        let end = markup.lastIndex;
        let boundary = false;
        if (token === '<!--') {
            const close = text.indexOf('-->', end);
            end = close < 0 ? text.length : close + '-->'.length;
        } else if (token[0] === '`') {
            end = fenceEnd(text, end, token.length);
            boundary = hidden.length === 0;
        } else if (token[0] === '<') {
            end = tagEnd(text, end);
            const name = tag?.toLowerCase();
            boundary = hidden.length === 0 && (BLOCK_TAGS.has(name) || HIDDEN_TAGS.has(name));
            if (HIDDEN_TAGS.has(name)) {
                if (token.startsWith('</')) {
                    if (hidden.at(-1) === name) hidden.pop();
                    boundary = hidden.length === 0;
                } else {
                    hidden.push(name);
                }
            }
        }
        append(end, true, boundary);
        markup.lastIndex = end;
    }
    append(text.length, hidden.length > 0);
    return parts.join('');
}

function closestCooking(words, first, after) {
    for (let distance = 1; distance <= ACTION_WINDOW_WORDS; distance++) {
        const left = first - distance;
        if (COOKING.has(words[left]?.word)) return left;
        const right = after + distance - 1;
        if (COOKING.has(words[right]?.word)) return right;
    }
    return -1;
}

function weakened(words, first, after, action) {
    const start = Math.min(first, action);
    const end = Math.max(after, action + 1);
    for (let index = start; index < end; index++) {
        const { word } = words[index];
        if (PAST.has(word) || NEGATION.has(word)) return true;
    }
    for (let distance = 1; distance <= CONTEXT_WINDOW_WORDS; distance++) {
        const word = words[start - distance]?.word;
        if (!word || word === 'и' || COOKING.has(word)) break;
        if (PAST.has(word) || NEGATION.has(word)) return true;
    }
    for (let distance = 0; distance < CONTEXT_WINDOW_WORDS; distance++) {
        const word = words[end + distance]?.word;
        if (!word || word === 'и' || COOKING.has(word)) break;
        if (PAST.has(word) || NEGATION.has(word)) return true;
    }
    return false;
}

function portionPhrase(words, index, end) {
    if (index + 1 >= end) return undefined;
    const { word } = words[index];
    const next = words[index + 1].word;
    if (word === 'на' && Object.hasOwn(PEOPLE_NUMBERS, next)) return PEOPLE_NUMBERS[next];
    if (!PORTION_WORDS.has(next)) return undefined;
    if (Object.hasOwn(PORTION_NUMBERS, word)) return PORTION_NUMBERS[word];
    if (/^\d+$/u.test(word)) return Number(word);
    return undefined;
}

function orderRequestStart(words, first) {
    const start = Math.max(0, first - ACTION_WINDOW_WORDS);
    for (let index = start; index < first; index++) {
        const marker = REQUEST_MARKERS.find(phrase => phrase.every((word, offset) => words[index + offset]?.word === word));
        if (!marker) continue;
        const after = index + marker.length;
        if (after > first) continue;
        let cursor = after;
        while (cursor < first) {
            const { word } = words[cursor];
            if (portionPhrase(words, cursor, first) !== undefined) cursor += 2;
            else if (REQUEST_FILLERS.has(word) || /^\d+$/u.test(word)) cursor++;
            else break;
        }
        if (cursor !== first) continue;
        const prefix = words.slice(Math.max(0, index - CONTEXT_WINDOW_WORDS), index);
        if (prefix.some(({ word }) => NEGATION.has(word) || PAST.has(word))) continue;
        return after;
    }
    return -1;
}

function explicitPortionCount(words, index, end, visible) {
    const count = portionPhrase(words, index, end);
    if (count === undefined) return undefined;
    const number = words[index];
    const next = words[index + 1];
    if (!/^\s+$/u.test(visible.slice(number.end, next.start))) return undefined;
    if (/^\d+$/u.test(number.word)) {
        const previous = words[index - 1];
        const gap = visible.slice(previous?.end ?? 0, number.start);
        if (/[−–—-]$/u.test(gap)) return undefined;
        if (/^\d+$/u.test(previous?.word) && /^[\s,–—−-]*$/u.test(gap)) return undefined;
    }
    return count;
}

function orderPortions(words, requestStart, first, after, visible) {
    const counts = new Set();
    for (let index = requestStart; index + 1 < first; index++) {
        const count = explicitPortionCount(words, index, first, visible);
        if (count !== undefined) counts.add(count);
    }
    for (let index = after; index + 1 < words.length && !aliasAt(words, index); index++) {
        const count = explicitPortionCount(words, index, words.length, visible);
        if (count === undefined) {
            if (PORTION_CONNECTORS.has(words[index].word)) continue;
            break;
        }
        if (words[index + 2]?.word === 'или') return undefined;
        const next = words[index + 2];
        const gap = visible.slice(words[index + 1].end, next?.start);
        // Существительное после количества может быть блюдом вне каталога.
        const takeaway = next?.word === 'на' && words[index + 3]?.word === 'вынос';
        if (next && /^\s*$/u.test(gap) && !takeaway && !PORTION_CONNECTORS.has(next.word) &&
            portionPhrase(words, index + 2, words.length) === undefined) break;
        counts.add(count);
        index++;
    }
    const [count] = counts;
    if (counts.size === 1 && count >= 1 && count <= BALANCE.restaurant.maxPortions) return count;
    return undefined;
}

const MODIFIERS = { с: 'add', со: 'add', без: 'remove', из: 'from' };
const MAX_MODIFIERS = 8;
const MAX_MODIFIER_CHARS = 40;
const UNAVAILABLE_PRODUCT_FORMS = { креветкой: 'креветки', креветками: 'креветок' };
const BASE_PRODUCT_FORMS = {
    potato: ['картофель', 'картофелем', 'картофеля', 'картошкой', 'картошкою', 'картошки'],
    meat: ['мясо', 'мясом', 'мяса'],
    egg: ['яйцо', 'яйцом', 'яйца', 'яйцами', 'яиц'],
    vegetables: ['овощи', 'овощами', 'овощей'],
    bread: ['хлеб', 'хлебом', 'хлеба'],
    cucumber: ['огурец', 'огурцом', 'огурцами', 'огурца', 'огурцов'],
    carrot: ['морковь', 'морковью', 'моркови', 'морковка', 'морковкой', 'морковки'],
    apple: ['яблоко', 'яблоком', 'яблоками', 'яблока', 'яблок'],
};
for (const template of Object.values(TEMPLATES)) {
    for (const { product, forms } of template.additions) BASE_PRODUCT_FORMS[product] ??= forms;
}

function aliasAt(words, first) {
    return ALIASES.get(words[first]?.word)?.find(({ words: phrase }) =>
        phrase.every((word, index) => word === words[first + index]?.word));
}

function readModifiers(words, after, mode, orders) {
    const wishes = [];
    let index = after;
    for (let count = 0; count < MAX_MODIFIERS; count++) {
        let connector = words[index]?.word;
        if (connector === 'и' && Object.hasOwn(MODIFIERS, words[index + 1]?.word)) {
            index++;
            connector = words[index].word;
        }
        if (Object.hasOwn(MODIFIERS, connector)) mode = MODIFIERS[connector];
        else if (connector !== 'и' || !mode) break;

        const word = words[index + 1]?.word;
        if (orders && connector === 'и' && portionPhrase(words, index + 1, words.length) !== undefined) break;
        if (!word || COOKING.has(word) || NEGATION.has(word) || aliasAt(words, index + 1)) break;
        wishes.push({ mode, word: word.slice(0, MAX_MODIFIER_CHARS) });
        index += 2;
    }
    return { after: index, wishes };
}

function resolveModifiers(wishes, recipe, template, initialAdd) {
    const add = new Set(initialAdd);
    const remove = new Set();
    const adjustments = [];
    const base = template?.base.ingredients ?? recipe?.ingredients ?? [];
    for (const { mode, word } of wishes) {
        if (mode !== 'remove' && base.some(product => BASE_PRODUCT_FORMS[product]?.includes(word))) continue;
        const item = template?.additions.find(item => item.forms.includes(word));
        if (mode === 'add' && item && !remove.has(item.product)) {
            if (template.choices && add.size && !add.has(item.product)) {
                adjustments.push('для пирожков можно выбрать одну начинку');
            } else if (item.form && template.defaultForm && add.size === 1 && add.has(template.defaultForm)) {
                if (item.product !== template.defaultForm) add.delete(template.defaultForm);
                add.add(item.product);
            } else if (item.form && [...add].some(product => product !== item.product && Object.hasOwn(template.forms, product)) &&
                !combinesForms(template, [...add, item.product])) {
                adjustments.push(recipe.id === 'blini' ? 'выбери одну начинку' : 'в этом блюде можно выбрать один вариант');
            } else if (!item.included) add.add(item.product);
        } else if (mode === 'remove' && item && template.exclusions.includes(item.product)) {
            remove.add(item.product);
        } else {
            if (mode === 'remove') adjustments.push(`без «${word}» приготовить пока нельзя`);
            else if (mode === 'from' || item) adjustments.push(`вариант с «${word}» пока недоступен`);
            else if (Object.hasOwn(UNAVAILABLE_PRODUCT_FORMS, word)) {
                adjustments.push(`без ${UNAVAILABLE_PRODUCT_FORMS[word]} — их нет на кухне`);
            } else {
                adjustments.push(`добавка «${word}» недоступна для этого блюда`);
            }
        }
    }
    return { add: [...add], remove: [...remove], adjustments };
}

export function resolveOrderSelection(recipeId, wishes) {
    const selection = selectionFor(recipeId);
    const { add, remove, adjustments } = resolveModifiers(wishes, RECIPES[recipeId], TEMPLATES[selection.templateId], selection.add);
    return { selection: { ...selection, add, remove }, adjustments };
}

const toppingForms = NOODLE_TOPPINGS.flatMap(item => [item.with, ...item.aliases].map(form => ({
    ids: [item.id], words: form.replaceAll('ё', 'е').split(' '),
}))).sort((left, right) => right.words.length - left.words.length);
toppingForms.push({ words: ['овощами'], ids: ['onion', 'corn', 'bok_choy'] });

function noodleHints(words, index, initial = []) {
    const hints = new Set(initial);
    for (let count = 0; count < NOODLE_TOPPINGS.length; count++) {
        const connector = words[index]?.word;
        if (connector === 'без') break;
        const next = index + Number(['с', 'со', 'и'].includes(connector));
        const topping = toppingForms.find(form => form.words.every((part, offset) => words[next + offset]?.word === part));
        if (!topping) break;
        for (const id of topping.ids) hints.add(id);
        index = next + topping.words.length;
    }
    return { hints: [...hints], after: index };
}

function collectMatches(words, start, matches, orders, visible) {
    for (let first = 0; first < words.length; first++) {
        const alias = aliasAt(words, first);
        if (!alias) continue;

        const { entry, kind } = alias;
        const initialAdd = alias.add ?? entry.add ?? [];
        const template = TEMPLATES[entry.templateId ?? entry.versions?.[0]?.templateId];
        const next = first + alias.words.length;
        const tray = entry.recipeId === 'spicy_cream_noodles' && (alias.hints || words[next]?.word === 'с')
            ? noodleHints(words, next, alias.hints) : null;
        const { after, wishes } = readModifiers(words, tray?.hints.length ? tray.after : next, initialAdd.length ? 'add' : null, orders);
        const { add, remove, adjustments } = resolveModifiers(wishes, RECIPES[entry.recipeId], template, initialAdd);
        let confidence = 'sure';
        let portions;
        if (orders) {
            const requestStart = orderRequestStart(words, first);
            if (!entry.recipeId || requestStart < 0) continue;
            portions = orderPortions(words, requestStart, first, after, visible);
        } else {
            const action = closestCooking(words, first, after);
            if (kind === 'withCooking' && action < 0) continue;
            const clarify = kind === 'ambiguous' || adjustments.length > 0 || Object.hasOwn(MODIFIERS, words[after]?.word);
            if (action < 0 || clarify || weakened(words, first, after, action)) confidence = 'maybe';
        }
        const span = { start: start + words[first].start, end: start + words[after - 1].end };
        const match = { catalogId: entry.id, recipeId: entry.recipeId, confidence, span };
        if (portions !== undefined) match.portions = portions;
        if (alias.add || remove.length || add.some(product => !entry.add?.includes(product))) match.variant = { add, remove };
        if (tray?.hints.length) match.variant = { ...match.variant, noodleHints: tray.hints };
        if (adjustments.length) match.adjustments = adjustments;
        if (initialAdd.length || wishes.length) {
            match.wishes = [...initialAdd.map(product => ({ mode: 'add', word: BASE_PRODUCT_FORMS[product][0] })), ...wishes];
        }
        if (!entry.recipeId) match.unavailable = { name: entry.name, notice: entry.notice, similar: entry.similar, versions: entry.versions ?? [] };

        const variantKey = JSON.stringify([entry.id, add, remove, adjustments]);
        const previous = matches.get(variantKey);
        if (!previous || (previous.confidence === 'maybe' && confidence === 'sure')) {
            // Повышенный кандидат занимает позицию уверенного упоминания.
            matches.delete(variantKey);
            matches.set(variantKey, match);
        } else if (orders && previous.portions !== portions) {
            delete previous.portions;
        }
        first = after - 1;
    }
}

function scan(text, maxChars, orders) {
    if (typeof text !== 'string' || !text) return [];
    const limit = Number.isFinite(maxChars) ? Math.min(MAX_MESSAGE_CHARS, Math.floor(maxChars)) : MAX_MESSAGE_CHARS;
    if (limit <= 0) return [];
    const start = Math.max(0, text.length - limit);
    let visible = visibleTail(text, start);
    const wordChar = /[\p{L}\p{N}_-]/u;
    if (start && wordChar.test(text[start - 1])) {
        visible = visible.replace(/^[\p{L}\p{N}_-]+/u, prefix => ' '.repeat(prefix.length));
    }

    const matches = new Map();
    let words = [];
    for (const token of visible.matchAll(/[\p{L}\p{N}_]+(?:-[\p{L}\p{N}_]+)*|[.!?…;|\r\n\u2028\u2029]+/gu)) {
        const word = token[0].toLowerCase().replaceAll('ё', 'е');
        if (wordChar.test(word) && !CLAUSE_BOUNDARIES.has(word)) {
            words.push({ word, start: token.index, end: token.index + token[0].length });
        } else {
            collectMatches(words, start, matches, orders, visible);
            words = [];
        }
    }
    collectMatches(words, start, matches, orders, visible);
    return [...matches.values()];
}

/** span — полуинтервал индексов UTF-16 в исходном тексте. */
export function recognize(text, { maxChars = MAX_MESSAGE_CHARS } = {}) {
    const candidates = scan(text, maxChars, false);
    return { matches: [...candidates.filter(match => match.confidence === 'sure'), ...candidates.filter(match => match.confidence === 'maybe')] };
}

export function recognizeOrders(text) {
    return scan(text, MAX_MESSAGE_CHARS, true);
}
