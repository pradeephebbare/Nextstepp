'use strict';
// Configuration tests. The server is copied into a throw-away folder with its own .env, so your real .env is never touched or read.
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('fs'), os = require('os'), path = require('path'), { spawn, execFile } = require('child_process');
const { startMockSupabase, startMockGroq, Client, ROOT } = require('./helpers');
const { loadEnv, parse, PLACEHOLDER } = require('../loadenv');

const SECRET = 'a1b2c3d4e5f6'.repeat(5), KEY = 'gsk_FAKE_TEST_KEY_ABCDEFGHIJ';
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'ep-cfg-'));
function project(files = {}) { // a copy of the app in a fresh folder, plus any extra files (like .env)
  const dir = tmp();
  for (const f of ['server.js', 'store.js', 'loadenv.js', 'assessments.js', 'index.html']) fs.copyFileSync(path.join(ROOT, f), path.join(dir, f));
  for (const [name, content] of Object.entries(files)) fs.writeFileSync(path.join(dir, name), content);
  return dir;
}
function run(dir, extraEnv = {}, { cwd, wait = 700 } = {}) {
  return new Promise(resolve => {
    const port = 20000 + Math.floor(Math.random() * 20000);
    const child = spawn(process.execPath, [path.join(dir, 'server.js')], { cwd: cwd || os.tmpdir(), env: { PATH: process.env.PATH, PORT: String(port), DATA_DIR: dir, ...extraEnv } });
    let log = ''; child.stdout.on('data', d => log += d); child.stderr.on('data', d => log += d);
    let code = null; child.on('exit', c => code = c);
    setTimeout(() => resolve({ port, base: 'http://127.0.0.1:' + port, log: () => log, code: () => code, stop: () => new Promise(r => { if (code !== null) return r(); child.once('exit', r); child.kill(); }) }), wait);
  });
}
const utf16 = text => Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(text, 'utf16le')]);

test('loadenv understands Windows-style files: BOM, UTF-16, CRLF, quotes, export, comments', () => {
  const text = 'GROQ_API_KEY="' + KEY + '"\r\n# comment\r\nexport SESSION_SECRET=' + SECRET + ' # trailing\r\n\r\nGROQ_MODEL = openai/gpt-oss-20b\r\nMAIL_FROM=EngineerPath AI <no-reply@x.test>\r\n';
  const want = { GROQ_API_KEY: KEY, SESSION_SECRET: SECRET, GROQ_MODEL: 'openai/gpt-oss-20b', MAIL_FROM: 'EngineerPath AI <no-reply@x.test>' };
  assert.deepEqual(parse(text), want);
  for (const [label, buf] of [['utf8', Buffer.from(text)], ['utf8+BOM', Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), Buffer.from(text)])], ['utf16le+BOM', utf16(text)]]) {
    const dir = tmp(); fs.writeFileSync(path.join(dir, '.env'), buf);
    for (const k of Object.keys(want)) delete process.env[k];
    const info = loadEnv(dir);
    assert.ok(info.found, label); assert.equal(process.env.SESSION_SECRET, SECRET, label); assert.equal(process.env.GROQ_API_KEY, KEY, label);
    assert.deepEqual(info.loaded.sort(), Object.keys(want).sort(), label);
    assert.ok(!JSON.stringify(info).includes(KEY) && !JSON.stringify(info).includes(SECRET), 'diagnostics never contain values');
    for (const k of Object.keys(want)) delete process.env[k];
  }
});

test('loadenv: placeholders and empty values are ignored, real environment wins, unknown names are reported', () => {
  const dir = tmp();
  fs.writeFileSync(path.join(dir, '.env'), fs.readFileSync(path.join(ROOT, '.env.example')));
  for (const k of ['GROQ_API_KEY', 'SESSION_SECRET', 'SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY', 'RESEND_API_KEY']) delete process.env[k];
  const info = loadEnv(dir);
  for (const k of ['GROQ_API_KEY', 'SESSION_SECRET', 'SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY']) { assert.ok(info.placeholders.includes(k), k + ' flagged as placeholder'); assert.equal(process.env[k], undefined, k + ' not set'); }
  assert.ok(info.empty.includes('RESEND_API_KEY'));
  fs.writeFileSync(path.join(dir, '.env'), 'SESSION_SECRET=' + SECRET + '\nSUPABSE_URL=https://x.supabase.co\n'); process.env.SESSION_SECRET = 'from-the-real-environment';
  const i2 = loadEnv(dir); assert.equal(process.env.SESSION_SECRET, 'from-the-real-environment', 'host environment variables beat the file'); assert.deepEqual(i2.unknown, ['SUPABSE_URL']);
  delete process.env.SESSION_SECRET;
  assert.ok(PLACEHOLDER.test('your_groq_api_key_here') && PLACEHOLDER.test('replace_with_a_long_random_string') && !PLACEHOLDER.test('gsk_realLookingKey123') && !PLACEHOLDER.test(SECRET));
});

test('loadenv: missing .env reports look-alike names such as .env.txt', () => {
  const dir = tmp(); fs.writeFileSync(path.join(dir, '.env.txt'), 'X=1'); fs.writeFileSync(path.join(dir, '.env.example'), 'X=1'); fs.writeFileSync(path.join(dir, 'env'), 'X=1');
  const info = loadEnv(dir); assert.equal(info.found, false); assert.deepEqual(info.lookalikes.sort(), ['.env.txt', 'env']);
});

test('server reads a UTF-16 .env from its own folder even when started from a different folder', async () => {
  const dir = project({ '.env': utf16('SESSION_SECRET=' + SECRET + '\r\nGROQ_API_KEY=' + KEY + '\r\nGROQ_MODEL=llama-3.3-70b-versatile\r\n') });
  const s = await run(dir, {}, { cwd: os.homedir() });
  try {
    const log = s.log();
    assert.match(log, /\.env found at .*settings read: .*SESSION_SECRET/); assert.ok(!/temporary one/.test(log), 'no temporary secret');
    assert.match(log, /AI key configured: true/); assert.match(log, /was shut down by Groq\. Using openai\/gpt-oss-120b/); assert.match(log, /AI model: openai\/gpt-oss-120b/);
    assert.ok(!log.includes(KEY) && !log.includes(SECRET), 'values never printed');
    assert.equal((await fetch(s.base + '/api/chat/status').then(r => r.json())).configured, true);
    assert.equal((await fetch(s.base + '/')).status, 200);
  } finally { await s.stop(); }
});

test('a .env copied from the example without editing is NOT trusted, and the terminal says why', async () => {
  const dir = project({ '.env': fs.readFileSync(path.join(ROOT, '.env.example')) });
  const s = await run(dir);
  try {
    assert.match(s.log(), /Still the example placeholder, so IGNORED.*GROQ_API_KEY/); assert.match(s.log(), /SESSION_SECRET is not set: using a temporary one/);
    assert.match(s.log(), /AI key configured: false/); assert.match(s.log(), /AI chat is OFF/); assert.match(s.log(), /storage: file/);
    assert.equal((await fetch(s.base + '/api/chat/status').then(r => r.json())).configured, false);
  } finally { await s.stop(); }
});

test('missing .env and short secrets give specific messages', async () => {
  const a = await run(project({ '.env.txt': 'SESSION_SECRET=x' }));
  try { assert.match(a.log(), /No \.env file at/); assert.match(a.log(), /similar names instead: \.env\.txt/); } finally { await a.stop(); }
  const b = await run(project({ '.env': 'SESSION_SECRET=tooshort\n' }));
  try { assert.match(b.log(), /SESSION_SECRET is too short \(8 characters/); assert.ok(!b.log().includes('tooshort')); } finally { await b.stop(); }
});

test('half-configured Supabase stops the server instead of silently using local files', async () => {
  const a = await run(project(), { SUPABASE_URL: 'https://abcdefgh.supabase.co' }); assert.equal(a.code(), 1); assert.match(a.log(), /SUPABASE_SERVICE_ROLE_KEY is missing/);
  const b = await run(project(), { SUPABASE_SERVICE_ROLE_KEY: 'k' }); assert.equal(b.code(), 1); assert.match(b.log(), /SUPABASE_URL is missing/);
  const c = await run(project({ '.env': 'SUPABASE_URL=https://your-project-ref.supabase.co\nSUPABASE_SERVICE_ROLE_KEY=your_supabase_secret_or_service_role_key_here\n' }));
  try { assert.match(c.log(), /storage: file/); assert.match(c.log(), /IGNORED.*SUPABASE_URL/); } finally { await c.stop(); }
  const d = await run(project({ '.env': 'SUPABASE_URL=https://your-project-ref.supabase.co\nSUPABASE_SERVICE_ROLE_KEY=your_supabase_secret_or_service_role_key_here\n' }), { NODE_ENV: 'production', SESSION_SECRET: SECRET });
  assert.equal(d.code(), 1); assert.match(d.log(), /Production needs SUPABASE_URL/);
});

test('production behind a proxy: HTTP is redirected to HTTPS, cookies are Secure, health check is exempt', async () => {
  const s = await run(project(), { NODE_ENV: 'production', ALLOW_FILE_STORE: '1', TRUST_PROXY: '1', SESSION_SECRET: SECRET });
  try {
    const r1 = await fetch(s.base + '/api/auth/me', { redirect: 'manual', headers: { 'x-forwarded-proto': 'http' } });
    assert.equal(r1.status, 308); assert.match(r1.headers.get('location'), /^https:\/\/127\.0\.0\.1:\d+\/api\/auth\/me$/);
    assert.equal((await fetch(s.base + '/api/health', { redirect: 'manual', headers: { 'x-forwarded-proto': 'http' } })).status, 200);
    const c = new Client(s.base), r2 = await c.req('POST', '/api/auth/signup', { name: 'Prod User', email: 'p@example.test', password: 'Passw0rd99' }, { 'x-forwarded-proto': 'https' });
    assert.equal(r2.status, 201); assert.match(r2.setCookie, /; Secure/); assert.match(r2.headers.get('strict-transport-security'), /max-age=/);
  } finally { await s.stop(); }
});

test('logout makes the old cookie useless on the server (replay is rejected)', async () => {
  const s = await run(project(), { SESSION_SECRET: SECRET, SIGNUP_IP_MAX: '99' });
  try {
    const a = new Client(s.base); await a.req('POST', '/api/auth/signup', { name: 'Out User', email: 'o@example.test', password: 'Passw0rd99' });
    const stolen = a.cookie; assert.equal((await a.req('GET', '/api/state')).status, 200);
    assert.equal((await a.req('POST', '/api/auth/logout', {})).status, 200);
    const thief = new Client(s.base); thief.cookie = stolen;
    assert.equal((await thief.req('GET', '/api/state')).status, 401, 'the copied cookie no longer works');
    assert.equal((await thief.req('GET', '/api/auth/me')).json.user, null);
    const again = new Client(s.base); assert.equal((await again.req('POST', '/api/auth/login', { email: 'o@example.test', password: 'Passw0rd99' })).status, 200);
    assert.equal((await again.req('GET', '/api/state')).status, 200, 'logging in again works');
    assert.equal((await new Client(s.base).req('POST', '/api/auth/logout', {})).status, 200, 'logout without a session is harmless');
  } finally { await s.stop(); }
});

test('AI request uses the right parameters for the model and never a retired one', async () => {
  for (const [model, expect] of [['', { model: 'openai/gpt-oss-120b', reasoning: true }], ['llama-3.1-8b-instant', { model: 'openai/gpt-oss-120b', reasoning: true }], ['openai/gpt-oss-20b', { model: 'openai/gpt-oss-20b', reasoning: true }], ['some/other-model', { model: 'some/other-model', reasoning: false }]]) {
    const g = await startMockGroq('ok'), env = { SESSION_SECRET: SECRET, GROQ_API_KEY: KEY, GROQ_API_URL: g.url }; if (model) env.GROQ_MODEL = model;
    const s = await run(project(), env);
    try {
      const c = new Client(s.base); await c.req('POST', '/api/auth/signup', { name: 'Model Test', email: 'm@example.test', password: 'Passw0rd99' });
      assert.equal((await c.req('POST', '/api/chat', { messages: [{ role: 'user', content: 'hi' }] })).status, 200, model);
      const body = JSON.parse(g.srv.lastBody); assert.equal(body.model, expect.model, model);
      assert.equal('reasoning_effort' in body, expect.reasoning); assert.equal('max_completion_tokens' in body, expect.reasoning); assert.equal('max_tokens' in body, !expect.reasoning);
    } finally { await s.stop(); g.srv.close(); }
  }
});

test('check-supabase script: read-only pass, write round trip leaves no data behind, failures explain the fix, no secrets printed', async () => {
  const mock = await startMockSupabase(), KEYV = 'test-service-key';
  const script = args => new Promise(res => execFile(process.execPath, [path.join(ROOT, 'scripts/check-supabase.js'), ...args], { env: { PATH: process.env.PATH, SKIP_DOTENV: '1', SUPABASE_URL: mock.url, SUPABASE_SERVICE_ROLE_KEY: KEYV } }, (err, stdout, stderr) => res({ code: err ? err.code : 0, out: stdout + stderr })));
  try {
    const ro = await script([]); assert.equal(ro.code, 0); assert.match(ro.out, /PASS  table app_users is reachable/); assert.match(ro.out, /PASS  table student_state is reachable/); assert.equal(mock.db.app_users.length, 0);
    const rw = await script(['--write']); assert.equal(rw.code, 0, rw.out);
    for (const t of ['create a test account', 'read the test account back', 'save and read back student progress', 'same email is rejected', 'temporary test account and its progress were removed']) assert.match(rw.out, new RegExp('PASS  .*' + t));
    assert.equal(mock.db.app_users.length, 0); assert.equal(mock.db.student_state.length, 0, 'test data removed');
    assert.ok(!rw.out.includes(KEYV) && !/@example\.invalid/.test(rw.out), 'no key or email printed');
  } finally { mock.srv.close(); }
  const bad = await new Promise(res => execFile(process.execPath, [path.join(ROOT, 'scripts/check-supabase.js')], { env: { PATH: process.env.PATH, SKIP_DOTENV: '1', SUPABASE_URL: 'http://127.0.0.1:1', SUPABASE_SERVICE_ROLE_KEY: 'k' } }, (err, stdout) => res({ code: err ? err.code : 0, out: stdout })));
  assert.equal(bad.code, 1); assert.match(bad.out, /FAIL  table app_users/); assert.match(bad.out, /FIX: .*cannot reach Supabase/);
  const none = await new Promise(res => execFile(process.execPath, [path.join(ROOT, 'scripts/check-supabase.js')], { env: { PATH: process.env.PATH, SKIP_DOTENV: '1' } }, (err, stdout) => res({ code: err ? err.code : 0, out: stdout })));
  assert.equal(none.code, 1); assert.match(none.out, /both set in \.env/);
});

test('the real .env is ignored by git, and the tests never read it', () => {
  const g = fs.readFileSync(path.join(ROOT, '.gitignore'), 'utf8').split('\n').map(x => x.trim());
  for (const entry of ['.env', '.env.*', '!.env.example', 'auth-users.json', 'local-state.json', 'node_modules/']) assert.ok(g.includes(entry), entry);
  const helpers = fs.readFileSync(path.join(ROOT, 'tests/helpers.js'), 'utf8'); assert.equal((helpers.match(/SKIP_DOTENV: '1'/g) || []).length, 2);
});
