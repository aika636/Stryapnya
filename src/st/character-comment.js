import { buildCommentPrompt, cardVoice, cleanCommentReply, readVoice } from '../core/character-comment.js?v=0.11.0';
import { recipientName } from '../core/orders.js?v=0.11.0';
import { chatKey, getContext } from './chat.js?v=0.11.0';

const REPLY_TOKENS = 96;
const REQUEST_TIMEOUT_MS = 12_000;

export const COMMENT_DEFAULTS = Object.freeze({ characterComment: false, commentConnection: '' });

export function commentProfiles(context) {
    try {
        return context?.ConnectionManagerRequestService?.getSupportedProfiles() ?? [];
    } catch {
        return [];
    }
}

function uniqueNamedCharacter(characters, name) {
    const matches = characters.filter(character => recipientName(character.name) === name);
    return matches.length === 1 ? matches[0] : null;
}

export function commentCharacter(context, { recipient, sourceMessageKey } = {}) {
    const characters = context?.characters ?? [];
    const selected = characters[context?.characterId];
    if (!chatKey(context)) return null;
    if (!context.groupId) {
        return selected?.avatar && selected.name && (!recipient || recipientName(selected.name) === recipient) ? selected : null;
    }
    const group = context.groups?.find(item => String(item.id) === String(context.groupId));
    const members = characters.filter(character => character?.name && group?.members?.includes(character.avatar));
    if (recipient) return uniqueNamedCharacter(members, recipient);
    if (sourceMessageKey) {
        const [index] = JSON.parse(sourceMessageKey);
        const message = context.chat?.[index];
        if (message && !message.is_user && !message.is_system) {
            return members.find(member => member.avatar === message.original_avatar) ??
                uniqueNamedCharacter(members, recipientName(message.name));
        }
    }
    if (members.includes(selected)) return selected;
    return members.length === 1 ? members[0] : null;
}

function mainTransport(context) {
    if (typeof context.getTokenCountAsync !== 'function') return null;
    const count = text => context.getTokenCountAsync(text);
    if (context.mainApi === 'openai' && context.ChatCompletionService?.processRequest) {
        const settings = context.chatCompletionSettings;
        const source = settings?.chat_completion_source;
        if (!source) return null;
        const connection = {
            chat_completion_source: source,
            model: context.getChatCompletionModel?.(),
            reverse_proxy: settings.reverse_proxy,
            proxy_password: settings.proxy_password,
            custom_url: settings.custom_url,
            custom_include_headers: source === 'custom' ? settings.custom_include_headers : undefined,
            azure_base_url: settings.azure_base_url,
            azure_deployment_name: settings.azure_deployment_name,
            azure_api_version: settings.azure_api_version,
            vertexai_auth_mode: settings.vertexai_auth_mode,
            vertexai_region: settings.vertexai_region,
            vertexai_express_project_id: settings.vertexai_express_project_id,
            zai_endpoint: settings.zai_endpoint,
            siliconflow_endpoint: settings.siliconflow_endpoint,
            minimax_endpoint: settings.minimax_endpoint,
            pollinations_endpoint: settings.pollinations_endpoint,
            workers_ai_account_id: settings.workers_ai_account_id,
        };
        return {
            count,
            send: (prompt, signal) => context.ChatCompletionService.processRequest({
                ...connection, messages: [promptMessage(prompt)], max_tokens: REPLY_TOKENS, stream: false,
            }, {}, true, signal),
        };
    }
    if (context.mainApi === 'textgenerationwebui' && context.TextCompletionService?.processRequest) {
        const settings = context.textCompletionSettings;
        const type = settings?.type;
        if (!type) return null;
        const modelKey = type === 'ooba' ? 'custom_model' : `${type}_model`;
        const model = type === 'huggingface' ? 'tgi' : settings[modelKey];
        const server = context.getTextGenServer?.(type);
        return {
            count,
            send: (prompt, signal) => context.TextCompletionService.processRequest({
                api_type: type, api_server: server, model, prompt, max_tokens: REPLY_TOKENS, stream: false,
            }, {}, true, signal),
        };
    }
    return null;
}

function promptMessage(content) {
    return { role: 'user', content };
}

async function countProfileTokens(context, model, prompt, signal) {
    // getTokenCountAsync привязан к основному подключению. Серверный счётчик принимает модель профиля.
    const query = new URLSearchParams({ model });
    const response = await fetch(`/api/tokenizers/openai/count?${query}`, {
        method: 'POST',
        headers: context.getRequestHeaders(),
        body: JSON.stringify([promptMessage(prompt)]),
        signal,
    });
    if (!response.ok) return null;
    return (await response.json()).token_count;
}

function profileTransport(context, profileId) {
    const profile = commentProfiles(context).find(item => item.id === profileId);
    if (!profile || !context.getRequestHeaders) return null;
    const api = context.CONNECT_API_MAP?.[profile.api];
    const model = String(profile.model || api?.source || '').toLowerCase();
    return {
        count: (prompt, signal) => countProfileTokens(context, model, prompt, signal),
        send: (prompt, signal) => context.ConnectionManagerRequestService.sendRequest(profileId, prompt, REPLY_TOKENS, {
            stream: false, includePreset: false, includeInstruct: false, signal,
        }),
    };
}

export function createCharacterComments(readSettings, currentContext = getContext) {
    const pending = new Set();
    let revision = 0;

    return {
        chatKey: () => chatKey(currentContext()),
        cancelPending() {
            revision++;
            for (const controller of pending) controller.abort();
        },
        start({ sourceChatKey, sourceMessageKey, recipient, scene, dish }) {
            const settings = readSettings();
            if (settings.characterComment !== true) return null;
            const context = currentContext();
            if (!sourceChatKey || sourceChatKey !== chatKey(context)) return null;
            let character;
            let transport;
            const profileId = settings.commentConnection;
            try {
                character = commentCharacter(context, { sourceMessageKey, recipient });
                if (!character) return null;
                transport = profileId ? profileTransport(context, profileId) : mainTransport(context);
            } catch {
                console.warn('[Stryapnya] подключение для комментария недоступно');
                return null;
            }
            if (!transport) return null;

            const controller = new AbortController();
            const { signal } = controller;
            const requestRevision = revision;
            function isCurrent() {
                if (signal.aborted || revision !== requestRevision || sourceChatKey !== chatKey(currentContext())) return false;
                const current = readSettings();
                return current.characterComment === true && current.commentConnection === profileId;
            }
            const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
            pending.add(controller);
            signal.addEventListener('abort', () => {
                clearTimeout(timeout);
                pending.delete(controller);
            }, { once: true });

            async function request() {
                try {
                    const voice = readVoice(settings, character.avatar);
                    let cardExcerpt = '';
                    if (!Object.values(voice).some(Boolean)) {
                        if (character.shallow) {
                            await context.unshallowCharacter?.(context.characters.indexOf(character));
                            if (!isCurrent()) return null;
                        }
                        const card = currentContext().characters.find(item => item?.avatar === character.avatar);
                        cardExcerpt = cardVoice(card ?? character);
                    }
                    const prompt = await buildCommentPrompt({ voice, cardExcerpt, scene, dish }, text => {
                        return isCurrent() ? transport.count(text, signal) : null;
                    });
                    if (!prompt || !isCurrent()) return null;
                    const result = await transport.send(prompt, signal);
                    if (!isCurrent()) return null;
                    const text = cleanCommentReply(result?.content);
                    return text ? { name: character.name, text } : null;
                } catch {
                    if (isCurrent()) console.warn('[Stryapnya] комментарий персонажа недоступен');
                    return null;
                } finally {
                    clearTimeout(timeout);
                    pending.delete(controller);
                }
            }

            return { reply: request(), isCurrent, cancel: () => controller.abort() };
        },
    };
}
