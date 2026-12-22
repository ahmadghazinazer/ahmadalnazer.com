// Run locally with the Desktop app OAuth JSON downloaded from Google Cloud.
import { createServer } from 'node:http';
import { randomBytes, createHash } from 'node:crypto';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const output = join(homedir(), '.portfolio-calendar.env');
if (existsSync(output)) throw Error('Move the existing ' + output + ' before starting.');
const { installed } = JSON.parse(readFileSync(process.argv[2], 'utf8'));
if (!installed?.client_id || !installed.client_secret) throw Error('Choose a Desktop app OAuth client.');
const { client_id, client_secret } = installed;
const state = randomBytes(32).toString('hex');
const code_verifier = randomBytes(48).toString('base64url');
const code_challenge = createHash('sha256').update(code_verifier).digest('base64url');
let redirect_uri;
const server = createServer(async (req,res) => {
    const params = new URL(req.url, redirect_uri).searchParams;
    if (params.get('state') !== state) return res.writeHead(400).end();
    server.close();
    clearTimeout(timer);
    try {
        if (!params.has('code')) throw Error();
        const response = await fetch('https://oauth2.googleapis.com/token', {
            method:'POST', signal:AbortSignal.timeout(15000),
            body:new URLSearchParams({ client_id, client_secret, redirect_uri, code_verifier,
                code:params.get('code'), grant_type:'authorization_code' })
        });
        const { refresh_token } = await response.json();
        if (!refresh_token) throw Error();
        writeFileSync(output, ['GOOGLE_CLIENT_ID='+client_id,'GOOGLE_CLIENT_SECRET='+client_secret,
            'GOOGLE_REFRESH_TOKEN='+refresh_token,''].join('\n'), {flag:'wx',mode:0o600});
        console.log('Saved private settings to ' + output);
        res.setHeader('Content-Type','text/plain');
        res.end('Authorization complete. Return to your terminal.');
    } catch {
        res.writeHead(400).end('Could not save authorization. Check consent and try again.');
        process.exitCode = 1;
    }
});
const timer = setTimeout(()=>server.close(), 300000);
server.listen(0,'127.0.0.1',()=>{
    redirect_uri = 'http://127.0.0.1:' + server.address().port + '/';
    const scope = ['calendar.events.owned','calendar.freebusy'].map(s=>'https://www.googleapis.com/auth/'+s).join(' ');
    console.log('Open this URL within five minutes and sign in with your calendar account.\n' +
        'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({
            client_id, redirect_uri, scope, state, response_type:'code', access_type:'offline',
            prompt:'consent', code_challenge, code_challenge_method:'S256'
        }));
});
