export function isReplyGeneration(type, _options, dryRun) {
    return dryRun !== true && type !== 'quiet' && type !== 'impersonate';
}

export function replyStatus({ generating, hasReply, stopped }) {
    if (generating) return 'waiting';
    if (hasReply) return 'ready';
    return stopped ? 'stopped' : 'failed';
}

export function createQuickParty(reply = null) {
    return { reply, minimized: false, noticeDismissed: false };
}

export function updateQuickParty(party, event) {
    switch (event) {
        case 'ready':
        case 'stopped':
        case 'failed':
            return party.reply === 'waiting' ? { ...party, reply: event } : party;
        case 'dismiss':
            return { ...party, noticeDismissed: true };
        case 'read':
            if (party.reply !== 'ready' || party.noticeDismissed) return party;
            return { ...party, minimized: true, noticeDismissed: true };
        case 'minimize':
            return { ...party, minimized: true };
        case 'resume':
            return { ...party, minimized: false };
        default:
            return party;
    }
}
