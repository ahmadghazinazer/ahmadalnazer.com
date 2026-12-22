export const halfHour = 1800000;
export const schedule = { Sun:[18,20], Mon:[18,20], Tue:[18,20], Wed:[18,20], Thu:[18,20] };

// Schedule keys are local weekdays, values are half-open hour ranges.
export function slots(schedule, now, busy) {
    const clock = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Amman', hourCycle: 'h23', weekday: 'short', hour: '2-digit'
    });
    const result = [];
    const first = Math.ceil(now / halfHour) + 48;
    for (let i = first; i < first + 14 * 48; i++) {
        const t = i * halfHour;
        const parts = clock.formatToParts(t);
        const get = type => parts.find(p => p.type === type).value;
        const range = schedule[get('weekday')];
        if (!range || +get('hour') < range[0] || +get('hour') >= range[1]) continue;
        if (!busy.some(b => Date.parse(b.start) < t + halfHour && Date.parse(b.end) > t))
            result.push(new Date(t).toISOString());
    }
    return result;
}

