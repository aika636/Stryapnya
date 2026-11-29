export function isReplyGeneration(type, _options, dryRun) {
    return dryRun !== true && type !== 'quiet' && type !== 'impersonate';
}

export function createReplyTracker() {
    return { reply: 'waiting', hasReply: false, ended: false, followup: false };
}

export function updateReplyTracker(tracker, event) {
    if (tracker.reply !== 'waiting') return tracker;
    switch (event.type) {
        case 'message':
            if (tracker.ended || tracker.followup) return tracker;
            return { ...tracker, hasReply: event.hasReply };
        case 'followup':
            if (tracker.ended) return tracker;
            return { ...tracker, hasReply: false, followup: true };
        case 'stage':
            return createReplyTracker();
        case 'end':
            return { ...tracker, ended: true, hasReply: event.hasReply ?? tracker.hasReply };
        case 'settle':
            if (!tracker.ended) return tracker;
            return { ...tracker, reply: tracker.hasReply ? 'ready' : 'failed' };
        case 'stop':
            return { ...tracker, reply: 'cancelled' };
        case 'interrupted':
            return { ...tracker, reply: 'failed' };
        default:
            return tracker;
    }
}

export function createQuickParty(reply = null) {
    return { reply, minimized: false, noticeDismissed: false };
}

export function updateQuickParty(party, event) {
    switch (event) {
        case 'ready':
        case 'cancelled':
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
