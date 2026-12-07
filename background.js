const cache = new Map();
const pending = new Map();
async function lookup(id) {
    const previous = cache.get(id);
    if (previous && Date.now() - previous.at < 300000)
        return previous.value;
    if (pending.has(id))
        return pending.get(id);
    const request = (async () => {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 8000);
        try {
            const res = await fetch('https://returnyoutubedislikeapi.com/votes?videoId=' + encodeURIComponent(id), { signal: controller.signal, credentials: 'omit', cache: 'no-store' });
            if (!res.ok)
                return null;
            const data = await res.json();
            const value = typeof data.dislikes === 'number' && Number.isFinite(data.dislikes) && data.dislikes >= 0 ? Math.round(data.dislikes) : null;
            if (value !== null) {
                if (cache.size >= 100)
                    cache.delete(cache.keys().next().value);
                cache.set(id, { at: Date.now(), value });
            }
            return value;
        }
        catch {
            return null;
        }
        finally {
            clearTimeout(timeout);
        }
    })();
    pending.set(id, request);
    try {
        return await request;
    }
    finally {
        pending.delete(id);
    }
}
chrome.runtime.onMessage.addListener((message, sender, reply) => {
    if (message?.type !== 'bt:dislikes' || !/^([\w-]{11})$/.test(message.id || '') || !/^https:\/\/(www\.)?youtube\.com\//.test(sender.url || ''))
        return;
    lookup(message.id).then(value => reply({ value }), () => reply({ value: null }));
    return true;
});
