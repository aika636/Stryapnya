import { RECIPES } from '../data/recipes.js?v=0.10.0';
import { MISSING_ADDITIONS, READY_WORDS, SUMMARY_OUTCOMES } from '../data/summary-outcomes.js?v=0.10.0';

const MAX_SUMMARY_CHARS = 160;
const MAX_SUMMARY_FACTS = 3;
const DRAFT_SEPARATOR = '\n\n';
const SUMMARY_MARKUP = /[&<>"'`\\*_~[\]()!#|+=$]|(?<![\p{L}\p{N}])-|-(?![\p{L}\p{N}])|:(?=\/\/|[\w+-]+:)/gu;

export function createProposal({ chatKey, messageKey, match, selection }) {
    const proposal = { chatKey, messageKey, match: match ? structuredClone(match) : null };
    if (selection) proposal.selection = structuredClone(selection);
    return proposal;
}

function stepFacts(output, result) {
    const phrases = SUMMARY_OUTCOMES[output];
    if (!phrases || !result) return [];
    const codes = [result.outcome, ...(result.labels ?? [])]
        .filter(code => code !== 'clumped' || result.outcome !== 'monolith');
    return [...new Set(codes.filter(code => Object.hasOwn(phrases, code)).map(code => phrases[code]))];
}

function componentFacts(components, recipe) {
    const primary = [];
    const secondary = [];
    const preparation = [];
    for (const component of components) {
        const output = recipe.components.find(item => item.id === component.id)?.result;
        const [main, ...extra] = stepFacts(output, component.result);
        const prepared = [];
        for (const { stepId, result } of component.techniques) {
            const step = recipe.steps.find(item => item.id === stepId);
            if (step && step.output !== output) prepared.push(...stepFacts(step.output, result));
        }
        if (component.produced && main) {
            primary.push(output === 'potato.fried' && component.role !== 'base' ? `картошка фри ${main}` : main);
            secondary.push(...extra);
        } else if (prepared.length) {
            primary.push(prepared.shift());
        }
        preparation.push(...prepared);
    }
    return [...primary, ...secondary, ...preparation];
}

function cleanSummaryName(name) {
    return name.replace(/\{\{[^{}]*\}\}|[{}]/gu, '').replace(/\s+/gu, ' ').trim();
}

function formatSummary(heading, facts, status, recipient) {
    const unique = [...new Set(facts)];
    const available = MAX_SUMMARY_FACTS - status.length;
    const intro = recipient ? `${heading} — заказ: ${recipient}` : heading;
    const detailsSuffix = details => {
        if (!details) return '.';
        if (recipient) return `. ${details[0].toLocaleUpperCase('ru')}${details.slice(1)}.`;
        return `: ${details}.`;
    };
    for (let count = Math.min(unique.length, available); count >= 0; count--) {
        const details = [...unique.slice(0, count), ...status].join(', ');
        const line = intro + detailsSuffix(details);
        if (line.length <= MAX_SUMMARY_CHARS) return line;
    }
    const suffix = status.length ? '…' + detailsSuffix(status.join(', ')) : '…';
    return intro.slice(0, MAX_SUMMARY_CHARS - suffix.length).trimEnd() + suffix;
}

/** Строка для черновика из serve(session) и графа рецепта. */
export function summaryLine(result, recipe = RECIPES[result.recipeId], { early = false, name = recipe.name, facts = [], recipient = '' } = {}) {
    const components = [
        ...result.components.filter(component => component.role === 'base'),
        ...result.components.filter(component => component.role !== 'base'),
    ];
    const missing = components.filter(component => component.required && !component.produced);
    const incomplete = early || missing.length > 0 ||
        recipe.steps.some(step => step.verb === 'assemble' && !result.assemblies.some(assembly => assembly.stepId === step.id));
    const failed = components.some(component => component.critical || ['pale', 'lumpy'].includes(component.result?.outcome));
    const safeName = cleanSummaryName(name) || 'Блюдо';
    const ready = !incomplete && !failed && READY_WORDS[recipe.id];
    const heading = ready ? `${safeName} ${ready}` : safeName;

    const properties = componentFacts(components, recipe);
    const plate = result.assemblies.flatMap(({ result: assembly }) => stepFacts('dish', assembly));
    const status = [];
    const missingAddition = MISSING_ADDITIONS[recipe.id];
    if (missingAddition && missing.some(component => component.role === 'addition')) status.push(missingAddition);
    if (incomplete) status.push('не всё готово');
    const orderFacts = facts.slice(0, Math.max(0, MAX_SUMMARY_FACTS - status.length - 1));
    return formatSummary(heading, [...properties, ...plate], [...orderFacts, ...status], cleanSummaryName(recipient));
}

export function isSafeSummary(text) {
    // Макросы ST раскрываются при отправке сообщения.
    return Boolean(text.trim()) && !/\{\{|\}\}/u.test(text);
}

export function escapeSummary(text) {
    // Сущности раскрываются браузером после разбора Markdown и HTML в ST.
    return text.replace(/\s+/gu, ' ').trim()
        .replace(SUMMARY_MARKUP, char => `&#${char.codePointAt(0)};`)
        .replace(/^(\d+)\./u, '$1&#46;');
}

export function appendToDraft(draft, line, lastInserted) {
    const paragraph = line.trim();
    if (!paragraph) return draft;
    if (!draft.trim()) return paragraph;

    const end = draft.trimEnd();
    if (end === paragraph || end.endsWith('\n' + paragraph)) return draft;
    if (lastInserted?.trim() === paragraph) {
        const lines = draft.split('\n').map(text => text.trimEnd()).join('\n');
        if (`\n${lines}\n`.includes(`\n${paragraph}\n`)) return draft;
    }

    if (draft.endsWith(DRAFT_SEPARATOR)) return draft + paragraph;
    const separator = draft.endsWith('\n') ? '\n' : DRAFT_SEPARATOR;
    return draft + separator + paragraph;
}
