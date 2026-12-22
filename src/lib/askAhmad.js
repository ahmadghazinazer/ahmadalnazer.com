// Shared, side-effect-free helpers for the "Ask Ahmad" assistant.
// Used by netlify/functions/ask.mjs (server) and the chat panel (client).

export const LIMITS = Object.freeze({
    maxTurns: 12,          // messages in one request (user + assistant)
    maxUserChars: 600,     // one visitor question
    maxAssistantChars: 4000,
    maxTotalChars: 12000,
});

export const projectAnchor = title => '#project-' + title.toLowerCase().replace(/[^a-z0-9]+/g, '-');

// Keys that only carry media paths or layout data; they add tokens but no facts.
const DROP_KEYS = /^(logo|image|images|profileImage|workspaceImage|screenshots|gallery|photos?|icon|thumbnail|src|alt|kind|cvFilename)$/i;

function clean(value) {
    if (Array.isArray(value)) return value.map(clean).filter(v => v !== undefined);
    if (value && typeof value === 'object') {
        const out = {};
        for (const [key, v] of Object.entries(value)) {
            if (DROP_KEYS.test(key)) continue;
            const c = clean(v);
            if (c !== undefined) out[key] = c;
        }
        return Object.keys(out).length ? out : undefined;
    }
    if (typeof value === 'string' && /^\/(pictures|images|logos)\//.test(value)) return undefined;
    return value;
}

// Only content that the site renders publicly. Keep the order stable:
// the result is a cached prompt prefix, so any change re-writes the cache.
export function buildSiteContext(kb) {
    const sections = [
        ['#home', 'Profile', kb.personalInfo],
        ['#about', 'Summary', kb.aboutData],
        ['#skills', 'Skills', kb.skillsData],
        ['#experience', 'Work Experience (Bank al Etihad entry: #experience-bank-al-etihad)', kb.experienceData],
        ['#projects', 'Recent Projects', kb.projectsData.map(p => ({ anchor: projectAnchor(p.title), ...p }))],
        ['#project-voice-ai', 'Bilingual voice agents & animated AI avatars (Bank al Etihad, in development)',
            'Voice agents and animated avatars that listen, reason, and answer aloud in Arabic and English, and appear on video. Speech recognition turns a spoken question into text, an LLM reasons through the response, and speech synthesis gives each character its voice in real time.'],
        ['#education', 'Education', kb.educationData],
        ['#leadership', 'Leadership & TEDxAmman (the TED journey timeline is at #ted-journey)', kb.leadershipData],
        ['#awards', 'Certifications', kb.certificationsData],
        ['#contact', 'Contact', kb.contactData],
    ];
    return sections.map(([anchor, title, data]) =>
        `<section anchor="${anchor}" title="${title}">\n${JSON.stringify(clean(data))}\n</section>`
    ).join('\n\n');
}

export function allowedLinks(kb) {
    const anchors = ['#home', '#about', '#skills', '#experience', '#experience-bank-al-etihad', '#projects',
        '#project-voice-ai', '#education', '#leadership', '#ted-journey', '#awards', '#contact',
        ...kb.projectsData.map(p => projectAnchor(p.title))];
    const external = Object.values(kb.personalInfo.socialLinks || {}).filter(l => !l.startsWith('tel:'));
    return { anchors: new Set(anchors), external: new Set(external) };
}

const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

// Returns { ok: true, messages } or { ok: false, status, error }.
export function validateAskPayload(body) {
    if (!body || typeof body !== 'object' || body.website) return { ok: false, status: 400, error: 'bad_request' };
    const list = body.messages;
    if (!Array.isArray(list) || list.length === 0 || list.length > LIMITS.maxTurns) return { ok: false, status: 400, error: 'bad_request' };
    let total = 0;
    const messages = [];
    for (let i = 0; i < list.length; i++) {
        const m = list[i];
        const role = i % 2 === 0 ? 'user' : 'assistant';
        if (!m || m.role !== role || typeof m.content !== 'string') return { ok: false, status: 400, error: 'bad_request' };
        const content = m.content.replace(CONTROL, '').trim();
        const max = role === 'user' ? LIMITS.maxUserChars : LIMITS.maxAssistantChars;
        if (!content || content.length > max) return { ok: false, status: 400, error: role === 'user' ? 'too_long' : 'bad_request' };
        total += content.length;
        messages.push({ role, content });
    }
    if (messages.at(-1).role !== 'user') return { ok: false, status: 400, error: 'bad_request' };
    if (total > LIMITS.maxTotalChars) return { ok: false, status: 400, error: 'too_long' };
    return { ok: true, messages };
}

// Keep markdown links only when they point at the site's own sections or
// Ahmad's published profiles; anything else becomes plain text.
export function sanitizeAnswer(text, links) {
    const sources = [];
    const answer = String(text).replace(/\[([^\]\n]{1,120})\]\(([^)\s]{1,300})\)/g, (_, label, href) => {
        if (links.anchors.has(href)) {
            if (!sources.includes(href)) sources.push(href);
            return `[${label}](${href})`;
        }
        if (links.external.has(href)) return `[${label}](${href})`;
        return label;
    }).trim();
    return { answer, sources };
}

export const isArabic = text => /[\u0600-\u06FF]/.test(text);
