'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
const { startServer, exitCodeOf, Client, startMockGroq } = require('./helpers');

const PW = 'Sup3rSecret99', EM = n => `student${n}@example.test`;
let S; // the server under test (file storage in a temp folder)
const signup = (c, n, pw = PW, name = 'Test Student') => c.req('POST', '/api/auth/signup', { name, email: EM(n), password: pw });

// The IP-level limits are raised here only because this suite creates dozens of accounts from one IP; a separate test checks the defaults.
test.before(async () => { S = await startServer({ SIGNUP_IP_MAX: '1000', LOGIN_IP_MAX: '1000' }); });
test.after(async () => { await S.stop(); });

test('serves the app with security headers and exposes no private files', async () => {
  const c = new Client(S.base), r = await c.req('GET', '/');
  assert.equal(r.status, 200); assert.match(r.text, /<title>NextStep<\/title>/);
  const logo = await fetch(S.base + '/assets/nextstep-logo.png');
  assert.equal(logo.status, 200); assert.match(logo.headers.get('content-type'), /^image\/png/);
  assert.deepEqual([...new Uint8Array(await logo.arrayBuffer()).slice(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
  const animation = await fetch(S.base + '/assets/nextstep-landing-animation.gif');
  assert.equal(animation.status, 200); assert.match(animation.headers.get('content-type'), /^image\/gif/);
  assert.equal(Buffer.from(await animation.arrayBuffer()).subarray(0, 6).toString('ascii'), 'GIF87a');
  assert.match(r.text, /Start video interview/);
  assert.match(r.text, /Interviewer voice/);
  assert.match(r.text, /Preview voice/);
  assert.doesNotMatch(r.text, /MediaRecorder/);
  assert.doesNotMatch(r.text, /Continue with Google|googleSignIn|\/api\/auth\/google\/status/);
  assert.equal(r.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(r.headers.get('x-frame-options'), 'DENY');
  assert.match(r.headers.get('permissions-policy'), /camera=\(self\)/);
  assert.match(r.headers.get('permissions-policy'), /microphone=\(self\)/);
  assert.match(r.headers.get('content-security-policy'), /frame-ancestors 'none'/);
  assert.match(r.headers.get('content-security-policy'), /connect-src 'self'/);
  for (const p of ['/.env', '/server.js', '/store.js', '/auth-users.json', '/local-state.json', '/package.json']) assert.equal((await c.req('GET', p)).status, 404, p);
});

test('Google OAuth is disabled without credentials and starts a state-protected authorization request when configured', async () => {
  assert.deepEqual((await new Client(S.base).req('GET', '/api/auth/google/status')).json, { configured: false });
  assert.equal((await new Client(S.base).req('GET', '/api/auth/google/start')).status, 503);

  const g = await startServer({ GOOGLE_CLIENT_ID: 'test-client.apps.googleusercontent.com', GOOGLE_CLIENT_SECRET: 'test-secret', GOOGLE_CALLBACK_URL: 'http://localhost:3000/api/auth/google/callback' });
  try {
    const start = await fetch(g.base + '/api/auth/google/start', { redirect: 'manual' });
    assert.equal(start.status, 302);
    const target = new URL(start.headers.get('location'));
    assert.equal(target.origin, 'https://accounts.google.com');
    assert.equal(target.searchParams.get('client_id'), 'test-client.apps.googleusercontent.com');
    assert.equal(target.searchParams.get('redirect_uri'), 'http://localhost:3000/api/auth/google/callback');
    assert.ok(target.searchParams.get('state'));
    const stateCookie = start.headers.get('set-cookie');
    assert.match(stateCookie, /ep_gstate=/); assert.match(stateCookie, /HttpOnly/); assert.match(stateCookie, /SameSite=Lax/);

    const cancelled = await fetch(g.base + '/api/auth/google/callback?error=access_denied', { redirect: 'manual', headers: { Cookie: stateCookie.split(';')[0] } });
    assert.equal(cancelled.status, 302);
    assert.match(cancelled.headers.get('location'), /google_error=Google%20sign-in%20was%20cancelled/);
    assert.match(cancelled.headers.get('set-cookie'), /Max-Age=0/);
  } finally { await g.stop(); }
});

test('signup validates input', async () => {
  const c = new Client(S.base);
  assert.equal((await c.req('POST', '/api/auth/signup', { name: 'A', email: EM(1), password: PW })).status, 400);
  assert.equal((await c.req('POST', '/api/auth/signup', { name: 'Ann Lee', email: 'not-an-email', password: PW })).status, 400);
  assert.equal((await c.req('POST', '/api/auth/signup', { name: 'Ann Lee', email: EM(1), password: 'short1' })).status, 400);
  assert.equal((await c.req('POST', '/api/auth/signup', { name: 'Ann Lee', email: EM(1), password: 'onlyletters' })).status, 400);
  assert.equal((await c.req('POST', '/api/auth/signup', { name: 'Ann Lee', email: EM(1), password: 'a1' + 'x'.repeat(200) })).status, 400);
  assert.equal((await c.req('POST', '/api/auth/signup', { name: 'Ann Lee', email: EM(1), password: 12345678 })).status, 400);
  assert.equal((await c.req('POST', '/api/auth/signup', '{not json')).status, 400);
});

test('signup creates an account, sets a hardened cookie, and never returns the hash or salt', async () => {
  const c = new Client(S.base), r = await signup(c, 2);
  assert.equal(r.status, 201); assert.equal(r.json.user.email, EM(2));
  assert.ok(!('hash' in r.json.user) && !('salt' in r.json.user) && !/hash|salt/i.test(r.text));
  assert.match(r.setCookie, /^ep_sid=/); assert.match(r.setCookie, /HttpOnly/); assert.match(r.setCookie, /SameSite=Lax/); assert.match(r.setCookie, /Max-Age=604800/);
  const stored = fs.readFileSync(path.join(S.dir, 'auth-users.json'), 'utf8');
  assert.ok(!stored.includes(PW), 'plain password must never be stored');
  assert.match(stored, /"hash": "[0-9a-f]{128}"/);
});

test('duplicate email is rejected and does not log the requester in', async () => {
  const c = new Client(S.base); await signup(c, 3);
  const c2 = new Client(S.base), r = await signup(c2, 3);
  assert.equal(r.status, 409); assert.equal(r.setCookie, null); assert.equal(c2.cookie, '');
  assert.equal((await signup(new Client(S.base), 3, PW, 'Other Name')).status, 409);
  assert.equal((await new Client(S.base).req('POST', '/api/auth/signup', { name: 'X Y', email: '  ' + EM(3).toUpperCase() + ' ', password: PW })).status, 409, 'email is case/space-insensitive');
});

test('wrong password and unknown email give the SAME response (no account enumeration)', async () => {
  await signup(new Client(S.base), 4);
  const a = await new Client(S.base).req('POST', '/api/auth/login', { email: EM(4), password: 'WrongPass123' });
  const b = await new Client(S.base).req('POST', '/api/auth/login', { email: 'nobody-here@example.test', password: 'WrongPass123' });
  assert.equal(a.status, 401); assert.equal(b.status, 401); assert.deepEqual(a.json, b.json); assert.equal(a.setCookie, null);
});

test('login works with the right password and the session is verified by the server', async () => {
  await signup(new Client(S.base), 5);
  const c = new Client(S.base), r = await c.req('POST', '/api/auth/login', { email: EM(5).toUpperCase(), password: PW });
  assert.equal(r.status, 200); assert.match(r.setCookie, /HttpOnly/);
  const me = await c.req('GET', '/api/auth/me'); assert.equal(me.json.user.email, EM(5));
  assert.equal((await new Client(S.base).req('GET', '/api/auth/me')).json.user, null, 'no cookie = no user');
});

test('two tabs can keep separate logged-in accounts at the same time', async () => {
  const a = new Client(S.base), b = new Client(S.base);
  await signup(a, 18, PW, 'Tab Alice');
  await signup(b, 19, PW, 'Tab Bob');
  const tabA = '11111111-1111-4111-8111-111111111111', tabB = '22222222-2222-4222-8222-222222222222';
  const loginA = await a.req('POST', '/api/auth/login', { email: EM(18), password: PW }, { 'X-NextStep-Tab': tabA });
  const loginB = await b.req('POST', '/api/auth/login', { email: EM(19), password: PW }, { 'X-NextStep-Tab': tabB });
  assert.equal(loginA.status, 200);
  assert.equal(loginB.status, 200);
  assert.match(loginA.setCookie, new RegExp('ep_sid_' + tabA + '='));
  assert.match(loginB.setCookie, new RegExp('ep_sid_' + tabB + '='));

  const meA = await a.req('GET', '/api/auth/me', undefined, { 'X-NextStep-Tab': tabA });
  const meB = await b.req('GET', '/api/auth/me', undefined, { 'X-NextStep-Tab': tabB });
  assert.equal(meA.json.user.email, EM(18));
  assert.equal(meB.json.user.email, EM(19));
  assert.equal((await a.req('POST', '/api/auth/logout', {}, { 'X-NextStep-Tab': tabA })).status, 200);
  assert.equal((await b.req('GET', '/api/auth/me', undefined, { 'X-NextStep-Tab': tabB })).json.user.email, EM(19));
});

test('forged, tampered or expired cookies are rejected', async () => {
  const c = new Client(S.base); await signup(c, 6);
  const good = c.cookie; assert.equal((await c.req('GET', '/api/state')).status, 200);
  const [name, val] = good.split('='), [payload, sig] = val.split('.');
  const bad = [name + '=' + payload + '.' + sig.slice(0, -2) + (sig.endsWith('AA') ? 'BB' : 'AA'), name + '=' + payload, name + '=garbage', name + '=' + Buffer.from(JSON.stringify({ u: '161bb160-e6a6-48d5-8534-4860de78758f', v: 0, e: Date.now() + 1e9 })).toString('base64url') + '.' + sig];
  for (const cookie of bad) { const x = new Client(S.base); x.cookie = cookie; assert.equal((await x.req('GET', '/api/state')).status, 401, cookie.slice(0, 30)); }
});

test('every private endpoint refuses anonymous requests', async () => {
  const c = new Client(S.base);
  const calls = [['GET', '/api/state'], ['PUT', '/api/state', { state: {} }], ['POST', '/api/auth/profile', { name: 'Zed Zed' }], ['POST', '/api/auth/password', { current: PW, password: 'NewPass123' }], ['DELETE', '/api/auth/account'], ['POST', '/api/chat', { messages: [{ role: 'user', content: 'hi' }] }]];
  for (const [m, u, b] of calls) assert.equal((await c.req(m, u, b)).status, 401, m + ' ' + u);
});

test('CSRF: cross-site Origin is blocked, same-origin and non-JSON handled', async () => {
  const c = new Client(S.base); await signup(c, 7);
  assert.equal((await c.req('POST', '/api/auth/profile', { name: 'Hacked Me' }, { Origin: 'https://evil.example' })).status, 403);
  assert.equal((await c.req('POST', '/api/auth/logout', {}, { Origin: 'https://evil.example' })).status, 403);
  assert.equal((await c.req('POST', '/api/auth/profile', { name: 'Fine Name' }, { Origin: S.base })).status, 200);
  assert.equal((await c.req('POST', '/api/auth/profile', { name: 'Fine Name' }, { 'Sec-Fetch-Site': 'cross-site' })).status, 403);
  assert.equal((await c.req('POST', '/api/auth/profile', 'name=x', { 'Content-Type': 'text/plain' })).status, 415);
  assert.equal((await c.req('GET', '/api/auth/me')).json.user.name, 'Fine Name');
});

test('profile updates are validated', async () => {
  const c = new Client(S.base); await signup(c, 8);
  assert.equal((await c.req('POST', '/api/auth/profile', { name: 'A' })).status, 400);
  assert.equal((await c.req('POST', '/api/auth/profile', { prefs: { notify: 'yes' } })).status, 400);
  assert.equal((await c.req('POST', '/api/auth/profile', { plans: [{ title: 'x'.repeat(101), next: 'n', at: 1, ready: 5 }] })).status, 400);
  assert.equal((await c.req('POST', '/api/auth/profile', { plans: new Array(11).fill({ title: 't', next: 'n', at: 1, ready: 5 }) })).status, 400);
  const ok = await c.req('POST', '/api/auth/profile', { prefs: { notify: true }, plans: [{ title: 'AI / ML Engineer', next: 'NumPy', at: 1, ready: 42, role: 'admin' }], role: 'admin' });
  assert.equal(ok.status, 200); assert.equal(ok.json.user.prefs.notify, true); assert.equal(ok.json.user.role, 'student', 'role cannot be self-assigned'); assert.ok(!('role' in ok.json.user.plans[0]));
});

test('student data is isolated, while self-ratings remain distinct from verified skill levels', async () => {
  const a = new Client(S.base), b = new Client(S.base); await signup(a, 9); await signup(b, 10);
  assert.equal((await new Client(S.base).req('GET', '/api/data/export')).status, 401, 'data export requires authentication');
  assert.equal((await a.req('GET', '/api/state')).json.state, null);
  assert.equal((await a.req('PUT', '/api/state', { state: { p: { name: 'Alice' }, skills: { Python: 4 }, assessmentSkills: ['Python'], savedAt: 5 } })).status, 200);
  const exportA = await a.req('GET', '/api/data/export');
  assert.equal(exportA.status, 200);
  assert.equal(exportA.json.student.email, EM(9));
  assert.equal(exportA.json.state.p.name, 'Alice');
  assert.deepEqual(exportA.json.assessments, []);
  const started = await a.req('POST', '/api/skills/assessments/start', { skill: 'Python' });
  assert.equal(started.status, 201);
  const activeExport = await a.req('GET', '/api/data/export');
  assert.equal(activeExport.json.assessments.length, 1);
  assert.equal(activeExport.json.assessments[0].id, started.json.attempt.id);
  assert.equal('correctAnswer' in activeExport.json.assessments[0].questionSet[0], false, 'active assessment answers stay hidden');
  assert.equal((await a.req('POST', `/api/skills/assessments/attempt/${started.json.attempt.id}/submit`, { answers: {} })).status, 200);
  const completedExport = await a.req('GET', '/api/data/export');
  assert.equal(completedExport.json.assessments[0].submittedAt != null, true);
  assert.equal('correctAnswer' in completedExport.json.assessments[0].questionSet[0], true, 'completed assessments include their answer review');
  const exportB = await b.req('GET', '/api/data/export');
  assert.deepEqual(exportB.json.assessments, [], 'student B cannot export student A assessments');
  assert.equal((await a.req('GET', '/api/state')).json.state.skills.Python, 4, 'an unverified self-rating remains editable');
  assert.equal((await b.req('GET', '/api/state')).json.state, null, 'user B must not see user A data');
  await b.req('PUT', '/api/state', { state: { p: { name: 'Bob' } } });
  assert.equal((await a.req('GET', '/api/state')).json.state.p.name, 'Alice');
  assert.equal((await b.req('GET', '/api/state')).json.state.p.name, 'Bob');
  // the browser cannot choose whose data to write
  assert.equal((await a.req('PUT', '/api/state', { state: { x: 1 }, user_id: 'x', userId: 'x' })).status, 200);
  assert.equal((await b.req('GET', '/api/state')).json.state.p.name, 'Bob');
  assert.equal((await a.req('PUT', '/api/state', { state: [] })).status, 400);
  assert.equal((await a.req('PUT', '/api/state', { state: 'str' })).status, 400);
  assert.equal((await a.req('PUT', '/api/state', '{"state":{"__proto__":{"admin":true}}}')).status, 400, 'prototype pollution key');
  assert.equal((await a.req('PUT', '/api/state', { state: { big: 'x'.repeat(700000) } })).status, 413, 'size limit');
  let deep = {}; let cur = deep; for (let i = 0; i < 30; i++) { cur.n = {}; cur = cur.n; }
  assert.equal((await a.req('PUT', '/api/state', { state: deep })).status, 400, 'depth limit');
});

test('community rooms persist shared task work and broadcast live presence and updates', async () => {
  const a = new Client(S.base), b = new Client(S.base);
  await signup(a, 16, PW, 'Community Alice');
  await signup(b, 17, PW, 'Community Bob');
  assert.equal((await new Client(S.base).req('GET', '/api/community/rooms')).status, 401);

  const created = await a.req('POST', '/api/community/rooms', { title: 'DSA sprint', task: 'Solve binary search problems' });
  assert.equal(created.status, 201);
  const roomId = created.json.room.id;
  assert.equal(created.json.room.state.messages.length, 0);
  assert.equal((await b.req('GET', '/api/community/rooms')).json.rooms[0].id, roomId);

  const openStream = async (client) => {
    const controller = new AbortController();
    const stream = await fetch(S.base + '/api/community/rooms/' + roomId + '/events', {
      headers: { Cookie: client.cookie }, signal: controller.signal
    });
    assert.equal(stream.status, 200);
    assert.match(stream.headers.get('content-type'), /^text\/event-stream/);
    const reader = stream.body.getReader(), decoder = new TextDecoder();
    let buffer = '';
    const readEvent = async () => {
      for (;;) {
        const boundary = buffer.indexOf('\n\n');
        if (boundary >= 0) {
          const event = buffer.slice(0, boundary);
          buffer = buffer.slice(boundary + 2);
          const data = event.split('\n').find(line => line.startsWith('data: '));
          if (data) return JSON.parse(data.slice(6));
        }
        const chunk = await reader.read();
        if (chunk.done) throw new Error('community stream closed');
        buffer += decoder.decode(chunk.value, { stream: true });
      }
    };
    return { controller, reader, readEvent };
  };
  const aliceStream = await openStream(a);
  const initial = await aliceStream.readEvent();
  assert.equal(initial.room.id, roomId);
  assert.equal(initial.presence[0].name, 'Community Alice');
  const bobStream = await openStream(b);
  const bobInitial = await bobStream.readEvent();
  assert.deepEqual(bobInitial.presence.map(peer => peer.name), ['Community Alice', 'Community Bob']);

  const added = await b.req('POST', '/api/community/rooms/' + roomId + '/action', { type: 'add_check', text: 'Review lower-bound pattern' });
  assert.equal(added.status, 200);
  const message = await b.req('POST', '/api/community/rooms/' + roomId + '/action', { type: 'message', text: 'I will start with two problems.' });
  assert.equal(message.status, 200);
  let update;
  for (;;) {
    const event = await aliceStream.readEvent();
    if (event.type === 'room' && event.room.state.messages.length) { update = event; break; }
  }
  assert.equal(update.room.state.checklist[0].text, 'Review lower-bound pattern');
  assert.equal(update.room.state.messages[0].text, 'I will start with two problems.');
  assert.equal(update.presence.length, 2);
  let bobUpdate;
  for (;;) {
    const event = await bobStream.readEvent();
    if (event.type === 'room' && event.room.state.messages.length) { bobUpdate = event; break; }
  }
  assert.equal(bobUpdate.room.state.messages[0].text, 'I will start with two problems.');
  assert.equal(bobUpdate.presence.length, 2);

  const note = await a.req('POST', '/api/community/rooms/' + roomId + '/action', { type: 'note', text: 'Use first and last index carefully.' });
  assert.equal(note.status, 200);
  assert.equal((await a.req('GET', '/api/community/rooms/' + roomId)).json.room.state.notes, 'Use first and last index carefully.');

  const topic = await a.req('POST', '/api/community/rooms/' + roomId + '/action', { type: 'topic', text: 'Binary search boundary cases' });
  assert.equal(topic.status, 200);
  const resource = await b.req('POST', '/api/community/rooms/' + roomId + '/action', { type: 'add_resource', title: 'Binary search guide', text: 'https://example.test/binary-search' });
  assert.equal(resource.status, 200);
  const timer = await a.req('POST', '/api/community/rooms/' + roomId + '/action', { type: 'timer', mode: 'start', durationSeconds: 1500 });
  assert.equal(timer.status, 200);
  assert.equal(timer.json.room.state.timer.running, true);
  assert.equal(timer.json.room.state.timer.durationSeconds, 1500);
  assert.equal(timer.json.room.state.resources[0].title, 'Binary search guide');
  assert.equal(timer.json.room.state.focusTopic, 'Binary search boundary cases');
  assert.equal((await b.req('POST', '/api/community/rooms/' + roomId + '/action', { type: 'add_resource', title: 'Bad link', text: 'javascript:alert(1)' })).status, 400);

  let studyUpdate;
  for (;;) {
    const event = await aliceStream.readEvent();
    if (event.type === 'room' && event.room.state.timer.running && event.room.state.resources.length) { studyUpdate = event; break; }
  }
  assert.equal(studyUpdate.room.state.focusTopic, 'Binary search boundary cases');
  assert.equal(studyUpdate.room.state.resources[0].url, 'https://example.test/binary-search');

  assert.equal((await b.req('DELETE', '/api/community/rooms/' + roomId)).status, 403);
  assert.equal((await a.req('DELETE', '/api/community/rooms/' + roomId)).status, 200);
  assert.equal((await b.req('GET', '/api/community/rooms/' + roomId)).status, 404);
  let deleted;
  for (;;) {
    const event = await bobStream.readEvent();
    if (event.type === 'deleted') { deleted = event; break; }
  }
  assert.equal(deleted.roomId, roomId);

  assert.equal((await b.req('POST', '/api/community/rooms/' + roomId + '/action', { type: 'message', text: '   ' })).status, 404);
  aliceStream.controller.abort();
  bobStream.controller.abort();
  await aliceStream.reader.cancel().catch(() => {});
  await bobStream.reader.cancel().catch(() => {});
});

test('changing the password signs out other devices but keeps this one', async () => {
  const a = new Client(S.base); await signup(a, 11);
  const other = new Client(S.base); await other.req('POST', '/api/auth/login', { email: EM(11), password: PW });
  assert.equal((await other.req('GET', '/api/state')).status, 200);
  assert.equal((await a.req('POST', '/api/auth/password', { current: 'WrongCurrent1', password: 'BrandNew123' })).status, 400);
  assert.equal((await a.req('POST', '/api/auth/password', { current: PW, password: 'weak' })).status, 400);
  assert.equal((await a.req('POST', '/api/auth/password', { current: PW, password: 'BrandNew123' })).status, 200);
  assert.equal((await a.req('GET', '/api/state')).status, 200, 'this device stays signed in');
  assert.equal((await other.req('GET', '/api/state')).status, 401, 'other device is signed out');
  assert.equal((await new Client(S.base).req('POST', '/api/auth/login', { email: EM(11), password: PW })).status, 401);
  assert.equal((await new Client(S.base).req('POST', '/api/auth/login', { email: EM(11), password: 'BrandNew123' })).status, 200);
});

test('logout clears the cookie', async () => {
  const c = new Client(S.base); await signup(c, 12);
  const r = await c.req('POST', '/api/auth/logout', {}); assert.equal(r.status, 200); assert.match(r.setCookie, /Max-Age=0/);
  assert.equal((await c.req('GET', '/api/state')).status, 401);
});

test('login is rate limited per email', async () => {
  await signup(new Client(S.base), 13);
  const codes = []; for (let i = 0; i < 10; i++) codes.push((await new Client(S.base).req('POST', '/api/auth/login', { email: EM(13), password: 'Wrong' + i + 'xxxx' })).status);
  assert.deepEqual(codes.slice(0, 8), new Array(8).fill(401)); assert.equal(codes[8], 429); assert.equal(codes[9], 429);
  const blocked = await new Client(S.base).req('POST', '/api/auth/login', { email: EM(13), password: PW });
  assert.equal(blocked.status, 429, 'even the right password is refused while locked'); assert.ok(blocked.headers.get('retry-after'));
});

test('password reset: generic answers, wrong code counts, correct code works once', async () => {
  const c = new Client(S.base); await signup(c, 14);
  const known = await new Client(S.base).req('POST', '/api/auth/forgot', { email: EM(14) });
  const unknown = await new Client(S.base).req('POST', '/api/auth/forgot', { email: 'ghost@example.test' });
  assert.equal(known.status, 200); assert.deepEqual(known.json, unknown.json);
  await new Promise(r => setTimeout(r, 200));
  const code = [...S.log().matchAll(/Password reset code[^:]*: (\d{6})/g)].pop()[1];
  const anon = () => new Client(S.base);
  assert.equal((await anon().req('POST', '/api/auth/reset', { email: EM(14), code: code === '000000' ? '111111' : '000000', password: 'ResetPass123' })).status, 400);
  assert.equal((await anon().req('POST', '/api/auth/reset', { email: EM(14), code, password: 'weak' })).status, 400);
  assert.equal((await anon().req('POST', '/api/auth/reset', { email: EM(14), code, password: 'ResetPass123' })).status, 200);
  assert.equal((await c.req('GET', '/api/state')).status, 401, 'old sessions are signed out after a reset');
  assert.equal((await anon().req('POST', '/api/auth/reset', { email: EM(14), code, password: 'AnotherOne123' })).status, 400, 'code is single-use');
  assert.equal((await anon().req('POST', '/api/auth/login', { email: EM(14), password: 'ResetPass123' })).status, 200);
});

test('password reset locks the code after 5 wrong guesses', async () => {
  await signup(new Client(S.base), 15);
  await new Client(S.base).req('POST', '/api/auth/forgot', { email: EM(15) }); await new Promise(r => setTimeout(r, 200));
  const code = [...S.log().matchAll(/Password reset code[^:]*: (\d{6})/g)].pop()[1], wrong = code === '123456' ? '654321' : '123456';
  for (let i = 0; i < 5; i++) assert.equal((await new Client(S.base).req('POST', '/api/auth/reset', { email: EM(15), code: wrong, password: 'ResetPass123' })).status, 400);
  assert.equal((await new Client(S.base).req('POST', '/api/auth/reset', { email: EM(15), code, password: 'ResetPass123' })).status, 400, 'correct code refused after too many guesses');
});

test('deleting the account removes the user and their progress', async () => {
  const c = new Client(S.base); await signup(c, 20); await c.req('PUT', '/api/state', { state: { a: 1 } });
  assert.equal((await c.req('DELETE', '/api/auth/account')).status, 200);
  assert.equal((await c.req('GET', '/api/state')).status, 401);
  assert.equal((await new Client(S.base).req('POST', '/api/auth/login', { email: EM(20), password: PW })).status, 401);
  assert.ok(!fs.readFileSync(path.join(S.dir, 'local-state.json'), 'utf8').includes('"a": 1'));
});

test('server logs contain no emails, passwords, hashes or secrets', async () => {
  const log = S.log();
  assert.ok(log.length > 50);
  assert.ok(!/@example\.test/.test(log.replace(/Password reset code[^\n]*/g, '')), 'no email addresses in logs');
  for (const secret of [PW, 'BrandNew123', 'ResetPass123', 'WrongPass123']) assert.ok(!log.includes(secret), secret);
  assert.ok(!/[0-9a-f]{64}/.test(log), 'no long hex strings (hashes, secrets)');
});

test('chat: needs login, refuses without an API key, hides internals', async () => {
  const c = new Client(S.base); await signup(c, 21);
  const r = await c.req('POST', '/api/chat', { messages: [{ role: 'user', content: 'hello' }] });
  assert.equal(r.status, 503); assert.equal(r.json.code, 'no_key'); assert.ok(!/GROQ/.test(r.text));
});

test('startup checks: production refuses to run without secrets and database', async () => {
  const a = await exitCodeOf({ NODE_ENV: 'production' }); assert.equal(a.code, 1); assert.match(a.out, /SESSION_SECRET/);
  const b = await exitCodeOf({ NODE_ENV: 'production', SESSION_SECRET: 'x'.repeat(40) }); assert.equal(b.code, 1); assert.match(b.out, /SUPABASE_URL/);
  assert.ok(!/x{40}/.test(a.out + b.out), 'secret not printed');
  const d = await exitCodeOf({}); assert.equal(d.code, 'still-running', 'development mode starts with a warning'); assert.match(d.out, /temporary one/);
});

test('a corrupt user file produces a generic 500 and is never overwritten', async () => {
  const s = await startServer(); const file = path.join(s.dir, 'auth-users.json');
  try {
    fs.writeFileSync(file, '{this is corrupt'); const c = new Client(s.base);
    const r = await signup(c, 99); assert.equal(r.status, 500);
    assert.equal(r.json.error, 'Something went wrong on the server. Please try again.'); assert.ok(!/SyntaxError|JSON|at |\.js/.test(r.text), 'no stack or internal text');
    assert.equal(fs.readFileSync(file, 'utf8'), '{this is corrupt', 'file untouched');
  } finally { await s.stop(); }
});

test('chat with a (mock) Groq: success, per-user daily cap, upstream errors, key never leaked', async () => {
  const ok = await startMockGroq('ok'); const s = await startServer({ GROQ_API_KEY: 'gsk_test_KEY_123', GROQ_API_URL: ok.url, CHAT_DAILY_LIMIT: '3' });
  try {
    const c = new Client(s.base); await signup(c, 20);
    const body = { messages: [{ role: 'user', content: 'What next?' }], context: { branch: 'CSE' } };
    const r = await c.req('POST', '/api/chat', body);
    assert.equal(r.status, 200); assert.match(r.json.reply, /Mock answer/); assert.ok(!r.text.includes('gsk_test'));
    assert.equal(ok.srv.lastAuth, 'Bearer gsk_test_KEY_123'); assert.match(ok.srv.lastBody, /Student profile context/); assert.match(ok.srv.lastBody, /"model":"openai\/gpt-oss-120b"/); assert.match(ok.srv.lastBody, /"max_completion_tokens":2500/); assert.match(ok.srv.lastBody, /"reasoning_effort":"low"/);
    assert.equal((await c.req('POST', '/api/chat', { messages: [{ role: 'assistant', content: 'x' }] })).status, 400);
    assert.equal((await c.req('POST', '/api/chat', body)).status, 200);
    assert.equal((await c.req('POST', '/api/chat', body)).status, 429, 'daily cap protects the Groq quota');
    assert.ok(!s.log().includes('gsk_test'), 'key not in logs');
  } finally { await s.stop(); ok.srv.close(); }
  for (const [mode, expected] of [['429', 429], ['500', 502], ['401', 502]]) {
    const m = await startMockGroq(mode), s2 = await startServer({ GROQ_API_KEY: 'k', GROQ_API_URL: m.url });
    try { const c = new Client(s2.base); await signup(c, 21); const r = await c.req('POST', '/api/chat', { messages: [{ role: 'user', content: 'hi' }] }); assert.equal(r.status, expected, mode); assert.ok(!r.text.includes('SECRET-UPSTREAM-DETAIL'), 'upstream error text not forwarded'); }
    finally { await s2.stop(); m.srv.close(); }
  }
});

test('live interview mode uses its interviewer prompt, validates turns, and requires login', async () => {
  const m = await startMockGroq('ok'), s = await startServer({ GROQ_API_KEY: 'gsk_interview_test', GROQ_API_URL: m.url });
  try {
    assert.equal((await new Client(s.base).req('POST', '/api/chat', { mode: 'interview', turn: 0, messages: [{ role: 'user', content: 'Begin.' }] })).status, 401);
    const c = new Client(s.base); await signup(c, 24);
    assert.equal((await c.req('POST', '/api/chat', { mode: 'interview', turn: 6, messages: [{ role: 'user', content: 'Begin.' }] })).status, 400);
    const r = await c.req('POST', '/api/chat', { mode: 'interview', turn: 0, messages: [{ role: 'user', content: 'Begin.' }], context: { careerGoal: 'Embedded Systems Engineer' } });
    assert.equal(r.status, 200); assert.match(r.json.reply, /Mock answer/);
    const payload = JSON.parse(m.srv.lastBody);
    assert.match(payload.messages[0].content, /professional, encouraging interviewer/);
    assert.match(payload.messages[0].content, /Interview turn: 0 of 5/);
    assert.match(payload.messages[0].content, /Embedded Systems Engineer/);
    assert.ok(!s.log().includes('gsk_interview_test'));
  } finally { await s.stop(); m.srv.close(); }
});

test('AI aptitude sets require login and valid difficulty, and return a validated fresh set', async () => {
  const m = await startMockGroq('aptitude'), s = await startServer({ GROQ_API_KEY: 'gsk_aptitude_test', GROQ_API_URL: m.url });
  try {
    const body = { mode: 'aptitude', level: 'intermediate', attemptId: 'attempt-one', messages: [{ role: 'user', content: 'Generate original aptitude questions. Attempt identifier: attempt-one.' }] };
    assert.equal((await new Client(s.base).req('POST', '/api/chat', body)).status, 401);
    const c = new Client(s.base); await signup(c, 25);
    assert.equal((await c.req('POST', '/api/chat', { ...body, level: 'expert' })).status, 400);
    assert.equal(m.srv.calls || 0, 0, 'invalid difficulty does not call Groq');
    const first = await c.req('POST', '/api/chat', body);
    assert.equal(first.status, 200); assert.equal(first.json.questions.length, 15);
    assert.deepEqual(first.json.questions.reduce((out, q) => { out[q.t] = (out[q.t] || 0) + 1; return out; }, {}), { Quantitative: 5, Logical: 5, Verbal: 5 });
    const sent = JSON.parse(m.srv.lastBody);
    assert.match(sent.messages[0].content, /original questions/i);
    assert.match(sent.messages[1].content, /attempt-one/);
    assert.match(sent.messages[0].content, /Difficulty: intermediate/);
    assert.match(sent.messages[0].content, /Do NOT reproduce/);
    assert.match(m.srv.lastBody, /"max_completion_tokens":5000/);
    const second = await c.req('POST', '/api/chat', { ...body, level: 'pro', attemptId: 'attempt-two', messages: [{ role: 'user', content: 'Generate original aptitude questions. Attempt identifier: attempt-two.' }] });
    assert.equal(second.status, 200); assert.match(JSON.parse(m.srv.lastBody).messages[1].content, /attempt-two/);
    assert.ok(!s.log().includes('gsk_aptitude_test'));
  } finally { await s.stop(); m.srv.close(); }

  const malformed = await startMockGroq('malformed'), s2 = await startServer({ GROQ_API_KEY: 'k', GROQ_API_URL: malformed.url });
  try {
    const c = new Client(s2.base); await signup(c, 26);
    const r = await c.req('POST', '/api/chat', { mode: 'aptitude', level: 'beginner', messages: [{ role: 'user', content: 'Generate questions.' }] });
    assert.equal(r.status, 502); assert.match(r.json.error, /valid question set/i);
  } finally { await s2.stop(); malformed.srv.close(); }
});

test('signup is rate limited per IP with the default settings', async () => {
  const s = await startServer();
  try {
    const codes = []; for (let i = 0; i < 12; i++) codes.push((await new Client(s.base).req('POST', '/api/auth/signup', { name: 'Rate Test', email: `rate${i}@example.test`, password: PW })).status);
    assert.deepEqual(codes.slice(0, 10), new Array(10).fill(201)); assert.equal(codes[10], 429); assert.equal(codes[11], 429);
  } finally { await s.stop(); }
});
