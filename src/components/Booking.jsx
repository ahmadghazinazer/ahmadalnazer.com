import BookingCalendar from './BookingCalendar';
import { Globe2, Video } from 'lucide-react';
import './booking.css';
import { slots as getSlots, schedule } from '../../shared/schedule';
import { useEffect, useRef, useState } from 'react';

const endpoint = '/api/calendar';
const date = new Intl.DateTimeFormat(undefined, { weekday:'short', month:'short', day:'numeric' });
const time = new Intl.DateTimeFormat(undefined, { hour:'numeric', minute:'2-digit', timeZoneName:'short' });
const label = start => date.format(new Date(start)) + ', ' + time.format(new Date(start));

export default function Booking({ onRequest, onClose }) {
    const details = useRef(null);
    const feedback = useRef(null);
    const [manual, setManual] = useState(false);
    const [slots, setSlots] = useState(null);
    const [day, setDay] = useState('');
    const [start, setStart] = useState('');
    const [meet, setMeet] = useState('');
    const [status, setStatus] = useState('');
    const [revision, refresh] = useState(0);
    useEffect(() => {
        const controller = new AbortController();
        fetch(endpoint, { signal: AbortSignal.any([controller.signal, AbortSignal.timeout(15000)]) })
            .then(r => r.json()).then(data => {
                if (!Array.isArray(data.slots)) throw Error();
                setManual(false);
                setSlots(data.slots);
                if (data.slots.length) setDay(data.slots[0]);
            }).catch(() => { if (!controller.signal.aborted) {
                const requested = getSlots(schedule, Date.now(), []);
                setManual(true);
                setSlots(requested);
                setDay(requested[0]);
            } });
        return () => controller.abort();
    }, [revision]);

    useEffect(() => {
        if (start) details.current?.scrollIntoView({ block:'nearest' });
    }, [start]);

    useEffect(() => {
        if (['confirmed','taken','error'].includes(status)) {
            feedback.current?.scrollIntoView({ block:'nearest' });
        }
    }, [status]);

    async function book(e) {
        e.preventDefault();
        if (status === 'sending') return;
        if (manual) {
            onRequest(label(start) + ' (' + new Date(start).getFullYear() + ', ' + date.resolvedOptions().timeZone + ')');
            return;
        }
        setStatus('sending');
        try {
            const body = { ...Object.fromEntries(new FormData(e.currentTarget)), start };
            const res = await fetch(endpoint, { method:'POST', headers:{'Content-Type':'application/json'},
                body:JSON.stringify(body), signal:AbortSignal.timeout(25000) });
            if (res.status === 409) {
                setStart(''); setStatus('taken'); refresh(n => n + 1); return;
            }
            const result = await res.json();
            if (!res.ok || !result.confirmed) throw Error();
            setMeet(result.meet);
            setStatus('confirmed');
        } catch { setStatus('error'); }
    }

    function selectDay(value) {
        if (day !== value) { setDay(value); setStart(''); }
        if (status === 'taken') setStatus('');
    }

    return <div className="contact-form booking" id="booking" tabIndex={-1}>
        <h3>30 minutes with Ahmad</h3>
        <div className="meeting-meta">
            <span><Video size={16} />Google Meet</span>
            <span><Globe2 size={15} />{date.resolvedOptions().timeZone.replaceAll('_', ' ')}</span>
        </div>
        <div ref={feedback} role="status">
            {slots === null && 'Checking availability…'}
            {status === 'confirmed' && <p>Booked for {label(start)}. Check your inbox for the Google Calendar invitation.</p>}
            {status === 'confirmed' && meet === 'ready' && <p>The invitation includes a Google Meet link.</p>}
            {status === 'confirmed' && meet === 'pending' && <p>Google is preparing the Meet link. Check the event shortly.</p>}
            {status === 'confirmed' && meet === 'unavailable' && <p>The meeting is booked, but we couldn’t verify a Meet link. Please contact Ahmad to arrange the call.</p>}
            {status === 'taken' && <p>This time is no longer available. Please choose another.</p>}
            {status === 'error' && <p>We couldn’t confirm the booking. Check your inbox before trying again.</p>}
        </div>
        {slots?.length === 0 && <p>No openings in the next two weeks. Send me a message to arrange another time.</p>}
        {manual && <p>Choose a preferred time. I’ll confirm by email after you send your request.</p>}
        {slots?.length > 0 && status !== 'confirmed' && <form onSubmit={book}>
            <fieldset disabled={status === 'sending'}>
                <BookingCalendar slots={slots} day={day} start={start} manual={manual}
                    onDay={selectDay} onTime={value => { setStart(value); setStatus(''); }} />
                <fieldset ref={details} disabled={!start} hidden={!start} className="meeting-details">
                    {start && <p aria-live="polite">{label(start)} · 30 minutes</p>}
                    {!manual && <>
                        <input name="website" hidden tabIndex={-1} autoComplete="off" />
                        <div className="form-row">
                            <label className="form-field">Name<input required name="name" autoComplete="name" maxLength={80} /></label>
                            <label className="form-field">Invitation email<input required type="email" name="email" autoComplete="email" maxLength={254} /></label>
                        </div>
                    </>}
                    <button disabled={!start} className="button-primary">{manual ? 'Continue to meeting request' : status === 'sending' ? 'Booking…' : 'Confirm meeting'}</button>
                </fieldset>
            </fieldset>
        </form>}
        <div className="booking-links">
            <button type="button" className="text-link" disabled={status === 'sending'} onClick={onClose}>Back to message form</button>
            <a className="text-link" href="/booking-privacy.html" target="_blank" rel="noopener noreferrer">Meeting privacy</a>
        </div>
    </div>;
}
