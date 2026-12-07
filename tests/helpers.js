'use strict';
// Helpers shared by the test files. Everything runs locally; no real Groq, Supabase or email service is contacted.
const { spawn } = require('child_process'), http = require('http'), fs = require('fs'), os = require('os'), path = require('path'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..');

function startServer(extraEnv = {}) {
  return new Promise((resolve, reject) => {
    const port = 20000 + Math.floor(Math.random() * 20000);
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ep-test-'));
    const env = { PATH: process.env.PATH, SKIP_DOTENV: '1', PORT: String(port), DATA_DIR: dir, SESSION_SECRET: crypto.randomBytes(24).toString('hex'), ...extraEnv };
    const child = spawn(process.execPath, [path.join(ROOT, 'server.js')], { env, cwd: dir });
    let log = '';
    const onData = d => { log += d; if (/\[startup\] storage:/.test(log) && !child.ready) { child.ready = true; resolve(api); } };
    child.stdout.on('data', onData); child.stderr.on('data', d => { log += d; });
    child.on('exit', code => { if (!child.ready) reject(new Error('server exited early (' + code + '): ' + log)); });
    const api = { port, dir, child, base: 'http://127.0.0.1:' + port, log: () => log, stop: () => new Promise(r => { child.once('exit', r); child.kill(); }) };
  });
}
function exitCodeOf(extraEnv) {
  return new Promise(resolve => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ep-test-'));
    const child = spawn(process.execPath, [path.join(ROOT, 'server.js')], { env: { PATH: process.env.PATH, SKIP_DOTENV: '1', PORT: String(20000 + Math.floor(Math.random() * 20000)), DATA_DIR: dir, ...extraEnv }, cwd: dir });
    let out = ''; child.stdout.on('data', d => out += d); child.stderr.on('data', d => out += d);
    const timer = setTimeout(() => { child.kill(); resolve({ code: 'still-running', out }); }, 4000);
    child.on('exit', code => { clearTimeout(timer); resolve({ code, out }); });
  });
}

// A tiny browser: keeps cookies, sends same-origin requests with a JSON body.
class Client {
  constructor(base) { this.base = base; this.cookie = ''; }
  async req(method, url, body, headers = {}) {
    const h = { ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...(this.cookie ? { Cookie: this.cookie } : {}), ...headers };
    const r = await fetch(this.base + url, { method, headers: h, body: body === undefined ? undefined : (typeof body === 'string' ? body : JSON.stringify(body)) });
    const sc = r.headers.get('set-cookie');
    if (sc) { const pair = sc.split(';')[0]; this.cookie = /=$/.test(pair) ? '' : pair; }
    const text = await r.text(); let json = null; try { json = JSON.parse(text); } catch (e) { /* html */ }
    return { status: r.status, headers: r.headers, setCookie: sc, json, text };
  }
}

function startMockGroq(mode = 'ok') {
  return new Promise(resolve => {
    const srv = http.createServer((req, res) => {
      let b = ''; req.on('data', c => b += c); req.on('end', () => {
        srv.lastBody = b; srv.lastAuth = req.headers.authorization; srv.calls = (srv.calls || 0) + 1;
        if (mode === 'ok') { res.writeHead(200, { 'Content-Type': 'application/json' }); return res.end(JSON.stringify({ choices: [{ message: { content: 'Mock answer for ' + (JSON.parse(b).messages.length) + ' messages' } }] })); }
        if (mode === 'aptitude') {
          const questions = Array.from({ length: 15 }, (_, i) => ({ t: ['Quantitative', 'Logical', 'Verbal'][Math.floor(i / 5)], q: `Mock question ${i + 1}: choose the correct answer.`, o: [`Correct ${i + 1}`, `Wrong ${i + 1}-b`, `Wrong ${i + 1}-c`, `Wrong ${i + 1}-d`], a: 0, explanation: 'The first option is correct.' }));
          res.writeHead(200, { 'Content-Type': 'application/json' }); return res.end(JSON.stringify({ choices: [{ message: { content: JSON.stringify({ questions }) } }] }));
        }
        if (mode === 'malformed') { res.writeHead(200, { 'Content-Type': 'application/json' }); return res.end(JSON.stringify({ choices: [{ message: { content: 'not valid question JSON' } }] })); }
        res.writeHead(+mode, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ error: { message: 'SECRET-UPSTREAM-DETAIL' } }));
      });
    });
    srv.listen(0, '127.0.0.1', () => resolve({ srv, url: 'http://127.0.0.1:' + srv.address().port + '/v1/chat' }));
  });
}

// Minimal stand-in for Supabase's PostgREST API, covering only the calls store.js makes.
function startMockSupabase() {
  const db = { app_users: [], student_state: [], skill_assessment_question_bank: [], skill_assessment_attempts: [], skill_assessment_settings: [] }, seen = { headers: [], paths: [] };
  return new Promise(resolve => {
    const srv = http.createServer((req, res) => {
      let b = ''; req.on('data', c => b += c); req.on('end', () => {
        seen.headers.push(req.headers); seen.paths.push(req.method + ' ' + req.url);
        const u = new URL(req.url, 'http://x'), table = u.pathname.replace('/rest/v1/', ''), t = db[table];
        const out = (code, v) => { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(v === undefined ? '' : JSON.stringify(v)); };
        if (!t || req.headers.apikey !== 'test-service-key') return out(401, { message: 'bad key' });
        const eq = k => { const v = u.searchParams.get(k); return v && v.startsWith('eq.') ? v.slice(3) : null; };
        const match = r => {
          for (const [k, value] of u.searchParams) {
            if (value.startsWith('eq.') && String(r[k]) !== value.slice(3)) return false;
            if (k === 'submitted_at' && value === 'is.null' && r[k] != null) return false;
            if (k === 'submitted_at' && value === 'not.is.null' && r[k] == null) return false;
          }
          return true;
        };
        const body = b ? JSON.parse(b) : null;
        if (req.method === 'GET') {
          const rows = t.filter(match);
          const order = u.searchParams.get('order');
          if (order) { const [column, direction] = order.split('.'); rows.sort((a, b) => String(a[column] || '').localeCompare(String(b[column] || '')) * (direction === 'desc' ? -1 : 1)); }
          return out(200, rows.slice(0, +u.searchParams.get('limit') || 1000));
        }
        if (req.method === 'POST' && table === 'app_users') {
          if (t.some(r => r.id === body.id || r.email === body.email)) return out(409, { code: '23505' });
          const row = { role: 'student', prefs: { notify: false }, plans: [], session_version: 0, reset_hash: null, reset_expires_at: null, reset_attempts: 0, created_at: new Date().toISOString(), ...body }; t.push(row); return out(201, [row]);
        }
        if (req.method === 'POST') {
          const input = Array.isArray(body) ? body : [body], conflict = u.searchParams.get('on_conflict');
          const written = [];
          for (const item of input) {
            const i = conflict ? t.findIndex(r => r[conflict] === item[conflict]) : -1;
            if (i >= 0) {
              if (req.headers.prefer && req.headers.prefer.includes('resolution=merge-duplicates')) t[i] = { ...t[i], ...item };
              written.push(t[i]);
            } else { t.push(item); written.push(item); }
          }
          return req.headers.prefer && req.headers.prefer.includes('return=representation') ? out(201, written) : out(201);
        }
        if (req.method === 'PATCH') { const rows = t.filter(match); rows.forEach(r => Object.assign(r, body)); return out(200, rows); }
        if (req.method === 'DELETE') { const keep = t.filter(r => !match(r)); const gone = t.filter(match).map(r => r.id); t.length = 0; t.push(...keep); if (table === 'app_users') db.student_state = db.student_state.filter(s => !gone.includes(s.user_id)); return out(204); }
        out(405, {});
      });
    });
    srv.listen(0, '127.0.0.1', () => resolve({ srv, db, seen, url: 'http://127.0.0.1:' + srv.address().port }));
  });
}
module.exports = { startServer, exitCodeOf, Client, startMockGroq, startMockSupabase, ROOT };
