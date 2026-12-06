export const COMMENT_TOKEN_BUDGET = 300;
const CHAT_FORMAT_RESERVE = 12;
const MAX_REPLY_WORDS = 25;
const MAX_REPLY_CHARS = 1000;
const VOICE_CHARS = 80;
const SCENE_CHARS = 100;
const CARD_SOURCE_CHARS = 800;
const PROMPT_DETAIL_LEVELS = [1, 0.6, 0.3, 0];
const RULES = 'Дай одну короткую реплику персонажа по-русски, до 25 слов. Обыграй реальную деталь блюда. Не описывай действия или мысли повара. Без пояснений и разметки.';

export const VOICE_FIELDS = Object.freeze([
    { key: 'manner', label: 'Манера', maxLength: VOICE_CHARS },
    { key: 'attitude', label: 'Отношение к повару', maxLength: VOICE_CHARS },
    { key: 'phrase', label: 'Характерный оборот', maxLength: VOICE_CHARS },
]);

function stripMarkup(text) {
    return text.replace(/&(?:lt|#0*60|#x0*3c);/giu, '<')
        .replace(/&(?:gt|#0*62|#x0*3e);/giu, '>')
        .replace(/<!--[\s\S]*?(?:-->|$)/gu, '')
        .replace(/<(script|style)\b[^>]*>[\s\S]*?(?:<\/\1\s*>|$)/giu, '')
        .replace(/<\/?[a-z][^>]*>/giu, ' ');
}

function promptText(value, maxLength) {
    if (typeof value !== 'string') return '';
    return stripMarkup(value).replace(/\{\{[^{}]*\}\}|[{}]/gu, '')
        .replace(/[\s\p{Cc}]+/gu, ' ').replace(/ +([,.;!?])/gu, '$1')
        .trim().slice(0, maxLength).trimEnd();
}

export function readVoice(settings, avatar) {
    const profiles = settings.commentVoices;
    const saved = profiles && Object.hasOwn(profiles, avatar) ? profiles[avatar] : null;
    return Object.fromEntries(VOICE_FIELDS.map(({ key, maxLength }) => [key, promptText(saved?.[key], maxLength)]));
}

export function cardVoice(character) {
    const personality = character.data?.personality || character.personality;
    const description = character.data?.description || character.description;
    const excerpt = value => typeof value === 'string' ? promptText(value.slice(0, CARD_SOURCE_CHARS), VOICE_CHARS) : '';
    return excerpt(personality) || excerpt(description);
}

function voiceText(voice, cardExcerpt) {
    const fields = VOICE_FIELDS.filter(({ key }) => voice[key]);
    if (fields.length) return fields.map(({ key, label }) => `${label}: ${voice[key]}`).join('. ');
    if (cardExcerpt) return `По карточке, точность ниже: ${cardExcerpt}`;
    return 'Профиль голоса пуст, точность ниже.';
}

export async function buildCommentPrompt({ voice, cardExcerpt, scene, dish }, countTokens) {
    const voiceDetails = voiceText(voice, cardExcerpt);
    const sceneDetails = promptText(scene, SCENE_CHARS);
    const dishDetails = promptText(dish);
    for (const fraction of PROMPT_DETAIL_LEVELS) {
        const voiceLine = voiceDetails.slice(0, Math.floor(voiceDetails.length * fraction)).trimEnd();
        const sceneLine = sceneDetails.slice(0, Math.floor(sceneDetails.length * fraction)).trimEnd();
        const prompt = [
            `ПРАВИЛА\n${RULES}`,
            voiceLine && `ГОЛОС\n${voiceLine}`,
            sceneLine && `СЦЕНА\n${sceneLine}`,
            `БЛЮДО\n${dishDetails}`,
        ].filter(Boolean).join('\n\n');
        const tokens = await countTokens(prompt);
        if (!Number.isFinite(tokens) || tokens <= 0) return null;
        if (tokens + CHAT_FORMAT_RESERVE <= COMMENT_TOKEN_BUDGET) return prompt;
    }
    return null;
}

export function cleanCommentReply(reply) {
    if (typeof reply !== 'string') return '';
    const plain = stripMarkup(reply.slice(0, MAX_REPLY_CHARS))
        .replace(/&(?:quot|laquo|raquo|apos|nbsp|#0*34|#0*39|#x0*22|#x0*27);/giu, ' ')
        .replace(/['"«»‹›„“”‟‚‘’\x60*<>\p{Cf}]/gu, '');
    const line = plain.split(/[\r\n]+/u).map(part => part.trim()).find(part => /[а-яё]/iu.test(part));
    if (!line) return '';
    const words = line.replace(/\s+([,.;!?])/gu, '$1').split(/\s+/u);
    if (words.length <= MAX_REPLY_WORDS) return words.join(' ');
    return words.slice(0, MAX_REPLY_WORDS).join(' ').replace(/[,;:.!?…]+$/u, '') + '…';
}
