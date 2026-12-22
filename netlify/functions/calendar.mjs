import { createHash } from 'node:crypto';

import { slots, schedule, halfHour } from '../../shared/schedule.js';
const calendar = 'https://www.googleapis.com/calendar/v3/';
const reply = (status, data = {}) => Response.json(data, {
    status, headers: { 'Cache-Control': 'no-store' }
});

export const config = {
    path: '/api/calendar',
    rateLimit: { windowSize: 60, windowLimit: 10, aggregateBy: ['ip'] }
};

async function post(url, body, token) {
    const res = await fetch(url, {
        method: 'POST', signal: AbortSignal.timeout(7000),
        headers: token ? { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' } : {},
        body: token ? JSON.stringify(body) : new URLSearchParams(body)
    });
    if (!res.ok) throw new Error(String(res.status));
    return res.json();
}

export default async function handler(req) {
    const { GOOGLE_CLIENT_ID: client_id, GOOGLE_CLIENT_SECRET: client_secret,
        GOOGLE_REFRESH_TOKEN: refresh_token } = process.env;
    if (!client_id || !client_secret || !refresh_token) return reply(503);
    let booking;
    if (req.method === 'POST') {
        if (req.headers.get('origin') !== new URL(req.url).origin ||
            !req.headers.get('content-type')?.startsWith('application/json')) return reply(403);
        booking = await req.json().catch(() => null);
        if (!booking || booking.website || typeof booking.name !== 'string' ||
            !booking.name.trim() || booking.name.length > 80 || /[<>\r\n]/.test(booking.name) ||
            typeof booking.email !== 'string' || booking.email.length > 254 ||
            !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(booking.email)) return reply(400);
    } else if (req.method !== 'GET') return reply(405);

    try {
        const { access_token } = await post('https://oauth2.googleapis.com/token',
            { client_id, client_secret, refresh_token, grant_type: 'refresh_token' });
        if (!access_token) return reply(503);
        const now = Date.now();
        const free = await post(calendar + 'freeBusy', {
            timeMin: new Date(now).toISOString(), timeMax: new Date(now + 16 * 86400000).toISOString(),
            items: [{ id: 'primary' }]
        }, access_token);
        const primary = free.calendars.primary;
        if (primary.errors?.length || !Array.isArray(primary.busy)) return reply(503);
        const available = slots(schedule, now, primary.busy);
        if (!booking) return reply(200, { slots: available });
        const { start, email, name } = booking;
        if (!available.includes(start)) return reply(409);
        // Same calendar event ID for concurrent requests for the same slot.
        let id = createHash('sha256').update('portfolio:' + start).digest('hex');
        // A cancelled event can keep its Google ID. Use the same successor
        // for all retries, and never reuse an active or unknown event.
        const events = calendar + 'calendars/primary/events';
        for (let attempt = 0; attempt < 5; attempt++) {
            const prior = await fetch(events + '/' + id + '?fields=status,start', {
                headers: { Authorization: 'Bearer ' + access_token },
                signal: AbortSignal.timeout(3000)
            });
            if (prior.status === 404) break;
            if (prior.status !== 410) {
                if (!prior.ok) return reply(502);
                const existing = await prior.json();
                if (existing.status !== 'cancelled' &&
                    (!existing.start?.dateTime || Date.parse(existing.start.dateTime) === Date.parse(start))) return reply(409);
            }
            id = createHash('sha256').update(id).digest('hex');
            if (attempt === 4) return reply(409);
        }
        let event = await post(calendar + 'calendars/primary/events?sendUpdates=all&conferenceDataVersion=1', {
            id, summary: 'Conversation with Ahmad Al-Nazer',
            description: '30-minute conversation with ' + name.trim(),
            start: { dateTime: start }, end: { dateTime: new Date(Date.parse(start) + halfHour).toISOString() },
            attendees: [{ email }], guestsCanInviteOthers: false, visibility: 'private',
            conferenceData: { createRequest: { requestId: id, conferenceSolutionKey: { type: 'hangoutsMeet' } } }
        }, access_token);
        if (event.id !== id) return reply(502);
        // Google may finish creating the conference after accepting the event.
        // A failed status check must never cause a second invitation.
        for (const delay of [400, 900, 1500]) {
            if (event.conferenceData?.createRequest?.status?.statusCode !== 'pending') break;
            await new Promise(resolve => setTimeout(resolve, delay));
            try {
                const check = await fetch(calendar + 'calendars/primary/events/' + id, {
                    headers: { Authorization: 'Bearer ' + access_token },
                    signal: AbortSignal.timeout(1600)
                });
                if (!check.ok) break;
                event = await check.json();
            } catch { break; }
        }
        const video = event.conferenceData?.entryPoints?.find(point => point.entryPointType === 'video');
        const ready = (event.hangoutLink || video?.uri || '').startsWith('https://meet.google.com/');
        const pending = event.conferenceData?.createRequest?.status?.statusCode === 'pending';
        return reply(201, { confirmed: true, meet: ready ? 'ready' : pending ? 'pending' : 'unavailable' });
    } catch (error) {
        return reply(error.message === '409' ? 409 : 502);
    }
}
