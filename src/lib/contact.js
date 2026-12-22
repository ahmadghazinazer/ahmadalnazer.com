export function isLocalPreview(hostname) {
    return ['localhost', '127.0.0.1', '::1', '[::1]'].includes(hostname) || hostname.endsWith('.localhost');
}

export async function submitContact(data, { fetcher = fetch, timeoutMs = 15000 } = {}) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    try {
        const response = await fetcher('/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams(data).toString(),
            signal: controller.signal,
        });
        if (!response.ok) throw new Error('Message submission failed');
    } finally {
        clearTimeout(timeout);
    }
}
