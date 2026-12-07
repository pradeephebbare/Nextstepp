'use strict';
// These tests run the real server + store.js against a LOCAL STAND-IN for Supabase's REST API (tests/helpers.js).
// They prove our code builds the requests we expect. They do NOT prove behaviour of a real Supabase project.
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { execFile } = require('child_process');
const { startServer, Client, startMockSupabase, ROOT } = require('./helpers');

const PW = 'Sup3rSecret99', EM = n => `sb${n}@example.test`;
const scryptLegacy = (password, salt) => crypto.scryptSync(password, salt, 64).toString('hex'); // exactly what the ORIGINAL server.js did

test('server + Supabase store: full account and data lifecycle', async () => {
  const mock = await startMockSupabase();
  const s = await startServer({ SUPABASE_URL: mock.url, SUPABASE_SERVICE_ROLE_KEY: 'test-service-key', SIGNUP_IP_MAX: '1000' });
  try {
    assert.match(s.log(), /storage: supabase/); assert.ok(!fs.existsSync(path.join(s.dir, 'auth-users.json')), 'no local user file is used');
    const a = new Client(s.base), b = new Client(s.base);
    const r = await a.req('POST', '/api/auth/signup', { name: 'Sam Supa', email: EM(1), password: PW });
    assert.equal(r.status, 201);
    const row = mock.db.app_users[0];
    assert.equal(row.email, EM(1)); assert.match(row.password_hash, /^[0-9a-f]{128}$/); assert.ok(!JSON.stringify(row).includes(PW));
    assert.equal((await new Client(s.base).req('POST', '/api/auth/signup', { name: 'Sam Two', email: EM(1), password: PW })).status, 409, 'unique email -> 409');
    assert.equal((await new Client(s.base).req('POST', '/api/auth/login', { email: EM(1), password: 'Nope12345' })).status, 401);
    assert.equal((await b.req('POST', '/api/auth/signup', { name: 'Bea Two', email: EM(2), password: PW })).status, 201);
    assert.equal((await a.req('GET', '/api/auth/me')).json.user.email, EM(1));

    assert.equal((await a.req('PUT', '/api/state', { state: { p: { name: 'Sam' }, savedAt: 1 } })).status, 200);
    assert.equal((await b.req('PUT', '/api/state', { state: { p: { name: 'Bea' }, savedAt: 2 } })).status, 200);
    assert.equal((await a.req('PUT', '/api/state', { state: { p: { name: 'Sam v2' }, savedAt: 3 } })).status, 200, 'upsert');
    assert.equal(mock.db.student_state.length, 2);
    assert.equal((await a.req('GET', '/api/state')).json.state.p.name, 'Sam v2'); assert.equal((await b.req('GET', '/api/state')).json.state.p.name, 'Bea');

    const p = await a.req('POST', '/api/auth/profile', { name: 'Sam Renamed', prefs: { notify: true }, plans: [{ title: 'Web', next: 'React', at: 5, ready: 10 }] });
    assert.equal(p.status, 200); assert.equal(mock.db.app_users[0].name, 'Sam Renamed'); assert.equal(mock.db.app_users[0].prefs.notify, true);
    assert.equal((await new Client(s.base).req('POST', '/api/auth/login', { email: EM(1), password: PW })).json.user.plans[0].title, 'Web');

    assert.equal((await a.req('POST', '/api/auth/password', { current: PW, password: 'Changed123' })).status, 200);
    assert.equal(mock.db.app_users[0].session_version, 1); assert.equal((await a.req('GET', '/api/state')).status, 200);
    assert.equal((await new Client(s.base).req('POST', '/api/auth/login', { email: EM(1), password: 'Changed123' })).status, 200);

    await new Client(s.base).req('POST', '/api/auth/forgot', { email: EM(2) }); await new Promise(r => setTimeout(r, 200));
    const code = [...s.log().matchAll(/Password reset code[^:]*: (\d{6})/g)].pop()[1];
    assert.ok(mock.db.app_users[1].reset_hash && !mock.db.app_users[1].reset_hash.includes(code), 'only a hash of the code is stored');
    assert.equal((await new Client(s.base).req('POST', '/api/auth/reset', { email: EM(2), code, password: 'Reset12345' })).status, 200);
    assert.equal(mock.db.app_users[1].reset_hash, null); assert.equal((await b.req('GET', '/api/state')).status, 401);

    assert.equal((await a.req('DELETE', '/api/auth/account')).status, 200);
    assert.equal(mock.db.app_users.length, 1); assert.equal(mock.db.student_state.length, 1, 'student_state removed with the user (cascade)');

    assert.ok(mock.seen.headers.every(h => h.apikey === 'test-service-key'));
    assert.ok(mock.seen.headers.every(h => !h.authorization), 'non-JWT secret keys are sent only as apikey');
    assert.ok(mock.seen.paths.some(x => x.startsWith('POST /rest/v1/student_state?on_conflict=user_id')));
    assert.ok(!s.log().includes('test-service-key') && !/@example\.test/.test(s.log().replace(/Password reset code[^\n]*/g, '')));
  } finally { await s.stop(); mock.srv.close(); }
});

test('legacy JWT-style service key is sent as apikey and Bearer', async () => {
  const mock = await startMockSupabase(), key = `eyJhbGciOiJIUzI1NiJ9.${Buffer.from(JSON.stringify({ role: 'service_role' })).toString('base64url')}.signature`;
  mock.srv.removeAllListeners('request');
  mock.srv.on('request', (req, res) => { mock.seen.headers.push(req.headers); res.writeHead(200, { 'Content-Type': 'application/json' }); res.end('[]'); });
  const { supabaseStore } = require('../store'); const st = supabaseStore(mock.url, key);
  assert.equal(await st.findUserByEmail('a@b.test'), null);
  assert.equal(mock.seen.headers[0].apikey, key); assert.equal(mock.seen.headers[0].authorization, 'Bearer ' + key);
  mock.srv.close();
});

test('wrong Supabase key: generic 500, no secrets or upstream details leaked', async () => {
  const mock = await startMockSupabase();
  const s = await startServer({ SUPABASE_URL: mock.url, SUPABASE_SERVICE_ROLE_KEY: 'WRONG-KEY-VALUE' });
  try {
    const r = await new Client(s.base).req('POST', '/api/auth/signup', { name: 'No Key', email: EM(9), password: PW });
    assert.equal(r.status, 500); assert.equal(r.json.error, 'Something went wrong on the server. Please try again.'); assert.ok(!/WRONG-KEY|supabase|rest\/v1/i.test(r.text));
    assert.ok(!s.log().includes('WRONG-KEY-VALUE'), 'key never logged');
  } finally { await s.stop(); mock.srv.close(); }
});

test('accounts made by the ORIGINAL scrypt code still log in (file store)', async () => {
  const s = await startServer({ LOGIN_IP_MAX: '1000' });
  try {
    const salt = crypto.randomBytes(16).toString('hex'), legacy = [{ id: crypto.randomUUID(), name: 'Old Student', email: 'old@example.test', salt, hash: scryptLegacy('OldPass123', salt), role: 'student', createdAt: 1, prefs: { notify: false }, plans: [] }];
    fs.writeFileSync(path.join(s.dir, 'auth-users.json'), JSON.stringify(legacy, null, 2));
    const c = new Client(s.base), ok = await c.req('POST', '/api/auth/login', { email: 'OLD@example.test', password: 'OldPass123' });
    assert.equal(ok.status, 200); assert.equal(ok.json.user.name, 'Old Student');
    assert.equal((await new Client(s.base).req('POST', '/api/auth/login', { email: 'old@example.test', password: 'OldPass124' })).status, 401);
    assert.equal((await c.req('PUT', '/api/state', { state: { a: 1 } })).status, 200);
  } finally { await s.stop(); }
});

test('import script copies accounts to Supabase, keeps passwords working, is repeatable, prints no secrets', async () => {
  const mock = await startMockSupabase(), dir = fs.mkdtempSync(path.join(require('os').tmpdir(), 'ep-mig-')), file = path.join(dir, 'users.json');
  const mk = (n, pw) => { const salt = crypto.randomBytes(16).toString('hex'); return { id: crypto.randomUUID(), name: 'Legacy ' + n, email: `legacy${n}@example.test`, salt, hash: scryptLegacy(pw, salt), role: 'student', createdAt: 1700000000000 + n, prefs: { notify: false }, plans: [] }; };
  fs.writeFileSync(file, JSON.stringify([mk(1, 'LegacyPass1'), mk(2, 'LegacyPass2'), { id: 'bad', name: 'x' }]));
  const env = { PATH: process.env.PATH, SKIP_DOTENV: '1', SUPABASE_URL: mock.url, SUPABASE_SERVICE_ROLE_KEY: 'test-service-key' };
  // async on purpose: the mock Supabase lives in THIS process, so a blocking spawnSync would freeze it
  const run = args => new Promise(res => execFile(process.execPath, [path.join(ROOT, 'scripts/migrate-users.js'), ...args], { env, encoding: 'utf8' }, (err, stdout, stderr) => res({ status: err ? err.code : 0, stdout, stderr })));
  try {
    const dry = await run(['--dry-run', file]); assert.equal(dry.status, 0); assert.match(dry.stdout, /would be imported: 2.*invalid records: 1/); assert.equal(mock.db.app_users.length, 0, 'dry run writes nothing');
    const real = await run([file]); assert.equal(real.status, 0); assert.match(real.stdout, /imported: 2/); assert.equal(mock.db.app_users.length, 2);
    const again = await run([file]); assert.match(again.stdout, /imported: 0 \| already present: 2/); assert.equal(mock.db.app_users.length, 2);
    for (const out of [dry.stdout + dry.stderr, real.stdout + real.stderr]) assert.ok(!/legacy\d@|[0-9a-f]{64}|test-service-key/.test(out), 'no emails/hashes/keys printed');
    const s = await startServer({ SUPABASE_URL: mock.url, SUPABASE_SERVICE_ROLE_KEY: 'test-service-key' });
    try { assert.equal((await new Client(s.base).req('POST', '/api/auth/login', { email: 'legacy2@example.test', password: 'LegacyPass2' })).status, 200, 'same password works after import'); } finally { await s.stop(); }
  } finally { mock.srv.close(); }
});

// ---- Regression tests for the Supabase "HTTP 404" problem ----
const http = require('http');
test('SUPABASE_URL is normalised; dashboard links and the placeholder are rejected with a clear message', () => {
  const { normalizeSupabaseUrl: n } = require('../store');
  assert.equal(n('https://abc.supabase.co'), 'https://abc.supabase.co');
  assert.equal(n(' "https://abc.supabase.co/" '), 'https://abc.supabase.co');
  assert.equal(n('https://abc.supabase.co/rest/v1/'), 'https://abc.supabase.co');
  assert.throws(() => n('https://supabase.com/dashboard/project/abc'), /no \/dashboard/);
  assert.throws(() => n('https://your-project-ref.supabase.co'), /placeholder/);
  assert.throws(() => n('abc.supabase.co'), /valid web address/);
  assert.throws(() => n(''), /valid web address/);
});

test('a URL pasted with /rest/v1 on the end still works end to end, and startup reports the tables are reachable', async () => {
  const mock = await startMockSupabase();
  const s = await startServer({ SUPABASE_URL: mock.url + '/rest/v1/', SUPABASE_SERVICE_ROLE_KEY: 'test-service-key' });
  try {
    await new Promise(r => setTimeout(r, 300)); assert.match(s.log(), /Supabase check OK/);
    assert.equal((await new Client(s.base).req('POST', '/api/auth/signup', { name: 'Url Test', email: EM(30), password: PW })).status, 201);
    assert.ok(mock.seen.paths.every(p => !p.includes('/rest/v1/rest/v1')), 'no doubled path');
  } finally { await s.stop(); mock.srv.close(); }
});

test('missing tables: startup names the table, the PostgREST code and the exact fix; browser still gets a generic error', async () => {
  const fake = http.createServer((q, r) => { r.writeHead(404, { 'Content-Type': 'application/json' }); r.end(JSON.stringify({ code: 'PGRST205', message: "Could not find the table 'public.app_users' in the schema cache" })); });
  await new Promise(r => fake.listen(0, '127.0.0.1', r));
  const s = await startServer({ SUPABASE_URL: 'http://127.0.0.1:' + fake.address().port, SUPABASE_SERVICE_ROLE_KEY: 'SECRET-KEY-VALUE' });
  try {
    await new Promise(r => setTimeout(r, 400));
    assert.match(s.log(), /PGRST205/); assert.match(s.log(), /001_init1\.sql/); assert.match(s.log(), /002_service2_role_grants\.sql/);
    const r = await new Client(s.base).req('POST', '/api/auth/signup', { name: 'No Table', email: EM(31), password: PW });
    assert.equal(r.status, 500); assert.ok(!/PGRST|supabase|table/i.test(r.text), 'details never reach the browser');
    assert.ok(!s.log().includes('SECRET-KEY-VALUE'), 'key never logged');
  } finally { await s.stop(); fake.close(); }
});

test('legacy service-role keys must match the configured Supabase project', () => {
  const { supabaseStore } = require('../store');
  const jwt = claims => `eyJhbGciOiJIUzI1NiJ9.${Buffer.from(JSON.stringify(claims)).toString('base64url')}.signature`;
  assert.throws(
    () => supabaseStore('https://project-a.supabase.co', jwt({ role: 'service_role', ref: 'project-b' })),
    /belongs to a different Supabase project/
  );
  assert.throws(
    () => supabaseStore('https://project-a.supabase.co', jwt({ role: 'anon', ref: 'project-a' })),
    /not a service_role key/
  );
  assert.throws(
    () => supabaseStore('https://project-a.supabase.co', 'sb_publishable_public-client-key'),
    /is a publishable key/
  );
  assert.doesNotThrow(() => supabaseStore('https://project-a.supabase.co', jwt({ role: 'service_role', ref: 'project-a' })));
});

test('wrong address, rejected key and missing permission each get their own hint', async () => {
  for (const [status, body, expected] of [[404, 'Not Found', /SUPABASE_URL for typos/], [401, JSON.stringify({ message: 'Invalid API key' }), /rejected the key/], [403, JSON.stringify({ code: '42501', message: 'permission denied' }), /002_service2_role_grants/]]) {
    const fake = http.createServer((q, r) => { r.writeHead(status, { 'Content-Type': 'application/json' }); r.end(body); });
    await new Promise(r => fake.listen(0, '127.0.0.1', r));
    const { supabaseStore } = require('../store'), problems = await supabaseStore('http://127.0.0.1:' + fake.address().port, 'k').check();
    assert.equal(problems.length, 2); assert.match(problems[0].hint, expected, String(status)); fake.close();
  }
  const dead = await require('../store').supabaseStore('http://127.0.0.1:1', 'k').check();
  assert.match(dead[0].hint, /cannot reach Supabase/);
});

test('bad SUPABASE_URL stops the server at startup with a clear message', async () => {
  const { exitCodeOf } = require('./helpers');
  const a = await exitCodeOf({ SUPABASE_URL: 'https://supabase.com/dashboard/project/abc', SUPABASE_SERVICE_ROLE_KEY: 'SECRET-KEY-VALUE' });
  assert.equal(a.code, 1); assert.match(a.out, /no \/dashboard/); assert.ok(!a.out.includes('SECRET-KEY-VALUE'));
  const b = await exitCodeOf({ SUPABASE_URL: 'https://your-project-ref.supabase.co', SUPABASE_SERVICE_ROLE_KEY: 'k' });
  assert.equal(b.code, 1); assert.match(b.out, /placeholder/);
});
