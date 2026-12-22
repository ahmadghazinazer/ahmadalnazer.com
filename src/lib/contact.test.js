import test from 'node:test';
import assert from 'node:assert/strict';
import { isLocalPreview, submitContact } from './contact.js';

test('local development never represents a live message endpoint', () => {
    for (const host of ['localhost', '127.0.0.1', '::1', '[::1]', 'portfolio.localhost']) assert.equal(isLocalPreview(host), true);
    assert.equal(isLocalPreview('localhost.example.com'), false);
    assert.equal(isLocalPreview('ahmadghazialnazer.com'), false);
});

test('contact preserves Unicode, ampersands, and multiline messages in form encoding', async () => {
    const fields = new FormData();
    fields.set('form-name', 'contact');
    fields.set('name', 'أحمد');
    fields.set('message', 'RAG & agents\nA+B = C');
    await submitContact(fields, { fetcher: async (url, options) => {
        assert.equal(url, '/');
        assert.equal(options.method, 'POST');
        assert.equal(options.headers['Content-Type'], 'application/x-www-form-urlencoded');
        const decoded = new URLSearchParams(options.body);
        assert.equal(decoded.get('form-name'), 'contact');
        assert.equal(decoded.get('name'), 'أحمد');
        assert.equal(decoded.get('message'), 'RAG & agents\nA+B = C');
        return { ok: true };
    } });
});

test('server rejection is not reported as success', async () => {
    await assert.rejects(submitContact({ name: 'Preview' }, { fetcher: async () => ({ ok: false }) }), /Message submission failed/);
});

test('an unresponsive request is cancelled so the user can retry', async () => {
    await assert.rejects(submitContact({}, { timeoutMs: 10, fetcher: (_, { signal }) => new Promise((_, reject) => {
        signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')), { once: true });
    }) }), { name: 'AbortError' });
});
