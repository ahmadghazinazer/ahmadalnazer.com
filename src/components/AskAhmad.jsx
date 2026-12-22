import { useEffect, useRef, useState } from 'react';
import { ArrowUp, MessageSquareText, RotateCcw, X } from 'lucide-react';
import { LIMITS, isArabic } from '../lib/askAhmad';
import './ask-ahmad.css';

const STORE = 'askAhmad.v1';
const SUGGESTIONS = [
    'What has Ahmad built with agentic AI?',
    'Which certifications does he hold?',
    'What was his role at TEDxAmman?',
    'ما هي خبرة أحمد في الذكاء الاصطناعي؟',
];
const ERRORS = {
    429: ['Too many questions in a short time. Please try again in a minute.', 'عدد كبير من الأسئلة خلال وقت قصير. حاول مرة أخرى بعد دقيقة.'],
    503: ['The assistant is offline right now. You can still reach Ahmad through the contact form.', 'المساعد غير متاح حالياً. يمكنك التواصل مع أحمد عبر نموذج التواصل.'],
    too_long: ['That question is a bit long. Please shorten it.', 'السؤال طويل قليلاً، يرجى اختصاره.'],
    default: ['Something went wrong. Please try again.', 'حدث خطأ ما. حاول مرة أخرى.'],
};

// Keep what we send inside the server's limits: start with a user turn,
// cap each answer, and drop the oldest turns first.
export function toPayload(history) {
    let list = history.map(m => ({ role: m.role, content: m.role === 'assistant' ? m.content.slice(0, LIMITS.maxAssistantChars) : m.content }));
    const size = l => l.reduce((n, m) => n + m.content.length, 0);
    while (list.length > LIMITS.maxTurns || size(list) > LIMITS.maxTotalChars || (list.length && list[0].role !== 'user')) list = list.slice(1);
    return list;
}

const safeHref = href => href.startsWith('#') || href.startsWith('https://') || href.startsWith('mailto:');

function Inline({ text, onAnchor }) {
    const parts = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g);
    return parts.map((part, i) => {
        const bold = part.match(/^\*\*([^*]+)\*\*$/);
        if (bold) return <strong key={i}>{bold[1]}</strong>;
        const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
        if (link && safeHref(link[2])) {
            const internal = link[2].startsWith('#');
            return <a key={i} href={link[2]} className="ask-cite" onClick={internal ? onAnchor : undefined}
                {...(internal ? {} : { target: '_blank', rel: 'noopener noreferrer' })}>{link[1]}</a>;
        }
        return link ? link[1] : part;
    });
}

function Answer({ text, onAnchor }) {
    const blocks = [];
    for (const line of text.split('\n')) {
        const item = line.match(/^\s*(?:[-*•]|\d+[.)])\s+(.*)$/);
        const last = blocks.at(-1);
        if (item) { if (last?.type === 'list') last.items.push(item[1]); else blocks.push({ type: 'list', items: [item[1]] }); }
        else if (line.trim()) blocks.push({ type: 'p', text: line });
    }
    return blocks.map((b, i) => b.type === 'list'
        ? <ul key={i}>{b.items.map((t, j) => <li key={j}><Inline text={t} onAnchor={onAnchor} /></li>)}</ul>
        : <p key={i}><Inline text={b.text} onAnchor={onAnchor} /></p>);
}

export default function AskAhmad() {
    const [open, setOpen] = useState(false);
    const [history, setHistory] = useState(() => {
        try { return JSON.parse(sessionStorage.getItem(STORE)) || []; } catch { return []; }
    });
    const [draft, setDraft] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const listRef = useRef(null);
    const inputRef = useRef(null);
    const launcherRef = useRef(null);

    useEffect(() => { try { sessionStorage.setItem(STORE, JSON.stringify(history.slice(-24))); } catch { /* optional */ } }, [history]);
    useEffect(() => { listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' }); }, [history, busy, error]);
    useEffect(() => {
        if (!open) return undefined;
        inputRef.current?.focus();
        const onKey = e => { if (e.key === 'Escape') close(); };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [open]);

    function close() { setOpen(false); launcherRef.current?.focus(); }
    const onAnchor = () => { if (window.matchMedia('(max-width: 767px)').matches) setOpen(false); };

    async function ask(question) {
        const q = question.trim();
        if (!q || busy || q.length > LIMITS.maxUserChars) return;
        const next = [...history, { role: 'user', content: q }];
        setHistory(next); setDraft(''); setError(''); setBusy(true);
        const ar = isArabic(q) ? 1 : 0;
        try {
            const res = await fetch('/api/ask', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ messages: toPayload(next), website: '' }),
                signal: AbortSignal.timeout(30000),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok || !data.answer) throw (ERRORS[data.error] || ERRORS[res.status] || ERRORS.default);
            setHistory(h => [...h, { role: 'assistant', content: data.answer }]);
        } catch (e) {
            const msg = Array.isArray(e) ? e : ERRORS.default;
            setError(msg[ar]);
            setHistory(h => h.slice(0, -1)); setDraft(q);
        } finally { setBusy(false); }
    }

    return <>
        <button ref={launcherRef} type="button" className={'ask-launcher' + (open ? ' is-hidden' : '')} onClick={() => setOpen(true)}
            aria-haspopup="dialog" aria-expanded={open}>
            <MessageSquareText size={18} aria-hidden="true" /><span>Ask about Ahmad</span>
        </button>
        {open && <section className="ask-panel" role="dialog" aria-modal="false" aria-labelledby="ask-title">
            <header className="ask-head">
                <div><p className="eyebrow">AI assistant · Beta</p><h2 id="ask-title">Ask about Ahmad</h2></div>
                <div className="ask-head-actions">
                    {history.length > 0 && <button type="button" className="icon-button" onClick={() => { setHistory([]); setError(''); }} aria-label="Start a new conversation"><RotateCcw size={16} /></button>}
                    <button type="button" className="icon-button" onClick={close} aria-label="Close the assistant"><X size={18} /></button>
                </div>
            </header>
            <div className="ask-log" ref={listRef} aria-live="polite">
                {history.length === 0 && <div className="ask-intro">
                    <p>Ask about Ahmad’s projects, experience, skills or TEDxAmman. Answers come only from this website and link to the section they use. Ahmad built this assistant: grounded answers, cited sections and guardrails.</p>
                    <p dir="rtl" lang="ar">اسأل بالعربية أو الإنجليزية عن مشاريع أحمد وخبراته ومهاراته.</p>
                    <div className="ask-suggestions">{SUGGESTIONS.map(s => <button key={s} type="button" onClick={() => ask(s)} dir="auto">{s}</button>)}</div>
                </div>}
                {history.map((m, i) => <div key={i} className={'ask-msg ask-' + m.role} dir="auto">
                    {m.role === 'assistant' ? <Answer text={m.content} onAnchor={onAnchor} /> : <p>{m.content}</p>}
                </div>)}
                {busy && <div className="ask-msg ask-assistant ask-typing" role="status"><span /><span /><span /><span className="sr-only">Writing an answer</span></div>}
                {error && <p className="ask-error" role="alert" dir="auto">{error}</p>}
            </div>
            <form className="ask-form" onSubmit={e => { e.preventDefault(); ask(draft); }}>
                <label htmlFor="ask-input" className="sr-only">Your question</label>
                <textarea id="ask-input" ref={inputRef} rows={1} dir="auto" value={draft} maxLength={LIMITS.maxUserChars}
                    placeholder="Ask a question… / اكتب سؤالك" onChange={e => setDraft(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); ask(draft); } }} />
                <button type="submit" className="ask-send" disabled={busy || !draft.trim()} aria-label="Send question"><ArrowUp size={18} /></button>
            </form>
            <p className="ask-note">AI can make mistakes.</p>
        </section>}
    </>;
}
