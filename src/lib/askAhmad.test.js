import test from 'node:test';
import assert from 'node:assert/strict';
import * as kb from '../data/knowledgeBase.js';
import { buildSiteContext, allowedLinks, validateAskPayload, sanitizeAnswer, isArabic, projectAnchor } from './askAhmad.js';
import { createAskHandler } from '../../netlify/functions/ask.mjs';

test('site context covers public sections, without media paths', () => {
    const ctx = buildSiteContext(kb);
    for (const a of ['#about', '#skills', '#experience', '#projects', '#awards', '#contact']) assert.ok(ctx.includes(`anchor="${a}"`), a);
    assert.ok(ctx.includes(projectAnchor('Etihadi Assist')));
    assert.ok(!ctx.includes('/pictures/'));
    assert.equal(buildSiteContext(kb), ctx, 'stable output keeps the prompt cache valid');
});

test('payload validation', () => {
    assert.equal(validateAskPayload({ messages: [{ role: 'user', content: 'Hi' }] }).ok, true);
    assert.equal(validateAskPayload({ messages: [{ role: 'assistant', content: 'Hi' }] }).ok, false);
    assert.equal(validateAskPayload({ messages: [{ role: 'user', content: 'x'.repeat(601) }] }).error, 'too_long');
    assert.equal(validateAskPayload({ messages: [{ role: 'user', content: 'a' }, { role: 'assistant', content: 'b' }] }).ok, false);
    assert.equal(validateAskPayload({ website: 'bot', messages: [{ role: 'user', content: 'Hi' }] }).ok, false);
    assert.equal(validateAskPayload({ messages: Array.from({ length: 13 }, (_, i) => ({ role: i % 2 ? 'assistant' : 'user', content: 'x' })) }).ok, false);
});

test('answers keep only site anchors and published profiles', () => {
    const links = allowedLinks(kb);
    const { answer, sources } = sanitizeAnswer('See [Assist](#project-etihadi-assist), [bad](https://evil.example) and [LinkedIn](https://www.linkedin.com/in/ahmadghazinazer/).', links);
    assert.equal(answer, 'See [Assist](#project-etihadi-assist), bad and [LinkedIn](https://www.linkedin.com/in/ahmadghazinazer/).');
    assert.deepEqual(sources, ['#project-etihadi-assist']);
    assert.ok(isArabic('ما هي خبرة أحمد؟'));
});

const request = (body, origin = 'https://ahmadalnazer.com') => new Request('https://ahmadalnazer.com/api/ask', {
    method: 'POST', headers: { origin, 'content-type': 'application/json' }, body: JSON.stringify(body),
});

test('handler: guards and a mocked Gemini call', async () => {
    let sent;
    const fetcher = async (url, init) => { sent = { url, init, body: JSON.parse(init.body) }; return Response.json({
        candidates: [{ finishReason: 'STOP', content: { role: 'model', parts: [{ text: 'He builds RAG systems ([Work Experience](#experience)).' }] } }],
        usageMetadata: {},
    }); };
    const handler = createAskHandler({ getKey: () => 'test-key', fetcher });
    const q = { messages: [{ role: 'user', content: 'What does Ahmad do?' }] };

    assert.equal((await handler(request(q, 'https://evil.example'))).status, 403);
    assert.equal((await createAskHandler({ getKey: () => undefined, fetcher })(request(q))).status, 503);
    assert.equal((await handler(request({ messages: [] }))).status, 400);

    const res = await handler(request(q));
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { answer: 'He builds RAG systems ([Work Experience](#experience)).', sources: ['#experience'] });
    assert.ok(!sent.url.includes('test-key'), 'key stays out of the URL');
    assert.equal(sent.init.headers['x-goog-api-key'], 'test-key');
    assert.deepEqual(sent.body.contents, [{ role: 'user', parts: [{ text: 'What does Ahmad do?' }] }]);
    assert.ok(sent.body.systemInstruction.parts[0].text.includes('anchor="#projects"'));

    const blocked = createAskHandler({ getKey: () => 'k', fetcher: async () => Response.json({ promptFeedback: { blockReason: 'SAFETY' } }) });
    assert.match((await (await blocked(request(q))).json()).answer, /can't help/);
    const busy = createAskHandler({ getKey: () => 'k', fetcher: async () => new Response('{}', { status: 429 }) });
    assert.equal((await busy(request(q))).status, 429);
    let calls = 0;
    const flaky = createAskHandler({ getKey: () => 'k', fetcher: async () => ++calls === 1
        ? new Response('{}', { status: 503 })
        : Response.json({ candidates: [{ finishReason: 'STOP', content: { parts: [{ text: 'OK' }] } }] }) });
    assert.equal((await flaky(request(q))).status, 200);
    assert.equal(calls, 2, 'retries once after a 503');
});
