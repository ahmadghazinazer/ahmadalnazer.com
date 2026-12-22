import { slots, schedule } from '../../shared/schedule.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import handler from '../../netlify/functions/calendar.mjs';

test('Amman windows exclude conflicts but keep adjacent appointments', () => {
    const list = slots({ Sun: [18,20] }, Date.parse('2026-12-18T00:00Z'),
        [{start:'2026-12-20T15:30Z',end:'2026-12-20T16:00Z'}]);
    assert.equal(list.length,7);
    assert.deepEqual(list.slice(0,3), ['15:00','16:00','16:30'].map(t=>'2026-12-20T'+t+':00.000Z'));
});

test('calendar rechecks availability before sending invitations and hides busy data', async t => {
    const saved = process.env;
    process.env = {...saved, GOOGLE_CLIENT_ID:'test', GOOGLE_CLIENT_SECRET:'test',
        GOOGLE_REFRESH_TOKEN:'test'};
    t.after(()=>{ process.env = saved; });
    const origin = 'https://example.org';
    const request = data => new Request(origin+'/api/calendar',data ? { method:'POST',
        headers:{origin,'Content-Type':'application/json'},body:JSON.stringify(data)} : {});
    const busy = [];
    let inserted = 0;
    const ids = [];
    t.mock.method(globalThis,'fetch',async (url,opts)=>{
        if(url.includes('oauth2')) return Response.json({access_token:'test'});
        if(url.includes('freeBusy')) return Response.json({calendars:{primary:{busy}}});
        if (url.includes('?fields=')) {
            if (ids.some(id => url.includes(id))) return Response.json({ status:'cancelled' });
            return new Response(null, {status:404});
        }
        if (!opts.body) return Response.json({ hangoutLink:'https://meet.google.com/abc-defg-hij' });
        assert.match(url,/sendUpdates=all/);
        assert.match(url,/conferenceDataVersion=1/);
        const event = JSON.parse(opts.body);
        assert.equal(event.attendees[0].email,'guest@example.org');
        assert.equal(Date.parse(event.end.dateTime)-Date.parse(event.start.dateTime),1800000);
        ids.push(event.id);
        inserted++;
        assert.equal(event.conferenceData.createRequest.conferenceSolutionKey.type, 'hangoutsMeet');
        return Response.json({id:event.id, conferenceData:{createRequest:{status:{statusCode:'pending'}}}});
    });
    const data = await (await handler(request())).json();
    assert.deepEqual(Object.keys(data),['slots']);
    const guest = {name:'Guest',email:'guest@example.org',start:data.slots[0]};
    assert.equal((await handler(request({...guest,website:'bot'}))).status,400);
    assert.equal((await handler(request({...guest,start:'invalid'}))).status,409);
    const booked = await handler(request(guest));
    assert.equal(booked.status,201);
    assert.deepEqual(await booked.json(),{confirmed:true,meet:'ready'});
    busy.push({start:guest.start,end:data.slots[1]});
    assert.equal((await handler(request(guest))).status,409);
    assert.equal(inserted,1);
    busy.pop();
    const rebooked = await handler(request(guest));
    assert.equal(rebooked.status,201);
    assert.notEqual(ids[0],ids[1]);
    delete process.env.GOOGLE_REFRESH_TOKEN;
    assert.equal((await handler(request())).status,503);
});

test('portfolio offers four half hours per weekday Sunday to Thursday in Amman', () => {
    const times = slots(schedule, Date.parse('2026-12-18T00:00Z'), []);
    assert.equal(times.length, 40);
    assert.equal(times[0], '2026-12-20T15:00:00.000Z');
    assert.equal(times[19], '2026-12-24T16:30:00.000Z');
    assert.equal(times[20], '2026-12-27T15:00:00.000Z');
});
