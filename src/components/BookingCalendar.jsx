import { Check, ChevronLeft, ChevronRight } from 'lucide-react';

const monthLabel = new Intl.DateTimeFormat('en-US', { month:'long', year:'numeric' });
const fullDay = new Intl.DateTimeFormat('en-US', { dateStyle:'full' });
const shortDay = new Intl.DateTimeFormat('en-US', { weekday:'long', month:'short', day:'numeric' });
const clock = new Intl.DateTimeFormat(undefined, { hour:'numeric', minute:'2-digit' });
const dayKey = d => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

export default function BookingCalendar({ slots, day, start, onDay, onTime, manual }) {
    // Group UTC instants by the visitor's local date, including across year boundaries.
    const days = new Map();
    for (const slot of slots) {
        const key = dayKey(new Date(slot));
        if (!days.has(key)) days.set(key, []);
        days.get(key).push(slot);
    }
    const selected = new Date(day);
    const year = selected.getFullYear();
    const month = selected.getMonth();
    const first = new Date(year, month, 1);
    const count = new Date(year, month + 1, 0).getDate();
    const keys = [...days.keys()];
    const previous = keys.filter(key => key < first.getTime()).at(-1);
    const next = keys.find(key => key >= new Date(year, month + 1, 1).getTime());
    const today = dayKey(new Date());
    const times = days.get(dayKey(selected)) || [];

    return <div className="booking-picker">
        <div className="booking-month">
            <div className="month-bar">
                <h4 aria-live="polite">{monthLabel.format(selected)}</h4>
                <button type="button" aria-label="Previous month" disabled={previous === undefined}
                    onClick={() => onDay(days.get(previous)[0])}><ChevronLeft size={18} /></button>
                <button type="button" aria-label="Next month" disabled={next === undefined}
                    onClick={() => onDay(days.get(next)[0])}><ChevronRight size={18} /></button>
            </div>
            <div className="month-days" role="group" aria-label="Choose a date">
                {['Su','Mo','Tu','We','Th','Fr','Sa'].map(w => <span aria-hidden="true" key={w}>{w}</span>)}
                {Array.from({ length:count }, (_, i) => {
                    const d = new Date(year, month, i + 1);
                    const key = d.getTime();
                    const options = days.get(key);
                    return <button key={i} type="button" aria-label={fullDay.format(d)}
                        style={i === 0 ? { gridColumnStart:first.getDay() + 1 } : undefined}
                        aria-pressed={key === dayKey(selected)} aria-current={key === today ? 'date' : undefined}
                        disabled={!options} onClick={() => onDay(options[0])}>{i + 1}</button>;
                })}
            </div>
            <div className="calendar-key"><span>{manual ? 'Request a time' : 'Available'}</span><span>Selected</span></div>
        </div>
        <div className="booking-times">
            <h5 aria-live="polite">{shortDay.format(selected)}</h5>
            <div className="times" role="group" aria-label="Choose a time">
                {times.map(slot => <button key={slot} type="button" aria-pressed={slot === start}
                    onClick={() => onTime(slot)}>
                    {slot === start && <Check size={15} aria-hidden="true" />}
                    {clock.format(new Date(slot))}
                </button>)}
            </div>
        </div>
    </div>;
}
