'use strict';
// Storage layer. server.js only talks to the small interface below, so the
// backend can be swapped without touching any route code:
//   findUserByEmail, findUserById, createUser, updateUser, deleteUser, getState, putState
//
//  - supabaseStore: production. Talks to Supabase PostgreSQL over its REST API
//    using the SERVER-ONLY service-role key. The browser never sees this key.
//  - fileStore: local development only. Writes JSON files and is NOT suitable for
//    hosting platforms whose disk is wiped on restart.
const fs = require('fs'), path = require('path');
const { allQuestions } = require('./assessments');

class DuplicateError extends Error { constructor() { super('duplicate'); this.code = 'DUPLICATE'; } }
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const needId = id => { if (!UUID.test(String(id))) throw new Error('Invalid id'); return id; };
const withDefaults = u => u && ({ prefs: { notify: false }, plans: [], sessionVersion: 0, resetHash: null, resetExp: 0, resetAttempts: 0, googleId: null, ...u });

function fileStore(dir) {
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  const usersFile = path.join(dir, 'auth-users.json'), stateFile = path.join(dir, 'local-state.json');
  const communityRoomsFile = path.join(dir, 'community-rooms.json');
  const assessmentsFile = path.join(dir, 'skill-assessments.json');
  // A corrupt file throws instead of silently returning [] so a later write can never wipe real accounts.
  const read = (f, d) => { try { const v = JSON.parse(fs.readFileSync(f, 'utf8')); return v == null ? d : v; } catch (e) { if (e.code === 'ENOENT') return d; throw e; } };
  const write = (f, v) => { const t = f + '.tmp'; fs.writeFileSync(t, JSON.stringify(v, null, 2), { mode: 0o600 }); fs.renameSync(t, f); };
  const users = () => { const v = read(usersFile, []); return Array.isArray(v) ? v : []; };
  const assessmentData = () => { const v = read(assessmentsFile, { questions: [], attempts: [], settings: {} }); return { questions: Array.isArray(v.questions) ? v.questions : [], attempts: Array.isArray(v.attempts) ? v.attempts : [], settings: v.settings && typeof v.settings === 'object' ? v.settings : {} }; };
  const communityRooms = () => { const v = read(communityRoomsFile, []); return Array.isArray(v) ? v : []; };
  const saveCommunityRooms = rooms => write(communityRoomsFile, rooms);
  const saveAssessmentData = data => write(assessmentsFile, data);
  const sameId = (a, b) => String(a).toLowerCase() === String(b).toLowerCase();
  return {
    kind: 'file',
    async findUserByEmail(email) { return withDefaults(users().find(u => u.email === email) || null); },
    async findUserById(id) { return withDefaults(users().find(u => u.id === id) || null); },
    async findUserByGoogleId(googleId) { return withDefaults(users().find(u => u.googleId === googleId) || null); },
    async createUser(user) { const a = users(); if (a.some(u => u.email === user.email)) throw new DuplicateError(); a.push(user); write(usersFile, a); return withDefaults(user); },
    async updateUser(id, patch) { const a = users(), i = a.findIndex(u => u.id === id); if (i < 0) return null; a[i] = { ...a[i], ...patch }; write(usersFile, a); return withDefaults(a[i]); },
    async deleteUser(id) { write(usersFile, users().filter(u => u.id !== id)); const s = read(stateFile, {}); delete s[id]; write(stateFile, s); },
    async getState(id) { return read(stateFile, {})[id] || null; },
    async putState(id, state) { const s = read(stateFile, {}), updatedAt = new Date().toISOString(); s[id] = { state, updatedAt }; write(stateFile, s); return updatedAt; },
    async listCommunityRooms(limit = 50) {
      return communityRooms().sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt)).slice(0, limit);
    },
    async getCommunityRoom(id) { return communityRooms().find(room => room.id === id) || null; },
    async createCommunityRoom(room) { const rooms = communityRooms(); rooms.push(room); saveCommunityRooms(rooms); return room; },
    async putCommunityRoom(id, room) {
      const rooms = communityRooms(), index = rooms.findIndex(item => item.id === id);
      if (index < 0) return null;
      rooms[index] = room; saveCommunityRooms(rooms); return room;
    },
    async deleteCommunityRoom(id) {
      const rooms = communityRooms(), next = rooms.filter(room => room.id !== id);
      if (next.length === rooms.length) return false;
      saveCommunityRooms(next); return true;
    },
    async ensureAssessmentBank() {
      const data = assessmentData(), known = new Map(data.questions.map((q, i) => [q.id, i]));
      for (const q of allQuestions()) {
        const index = known.get(q.id);
        if (index === undefined) { known.set(q.id, data.questions.length); data.questions.push(q); }
      }
      saveAssessmentData(data);
    },
    async listAssessmentQuestions(skill, level, includeInactive = false) {
      const data = assessmentData();
      return data.questions.filter(q => (includeInactive || q.active !== false) && (!skill || q.skill === skill) && (!level || q.level === level));
    },
    async listUsersBasic() {
      return users().map(u => ({ id: u.id, name: u.name, email: u.email, role: u.role }));
    },
    async saveAssessmentQuestion(question) {
      const data = assessmentData(), i = data.questions.findIndex(q => q.id === question.id);
      if (i < 0) data.questions.push(question); else data.questions[i] = question;
      saveAssessmentData(data); return question;
    },
    async createAssessmentAttempt(attempt) {
      const data = assessmentData(); data.attempts.push(attempt); saveAssessmentData(data); return attempt;
    },
    async getAssessmentAttempt(id, userId) {
      const a = assessmentData().attempts.find(x => sameId(x.id, id) && sameId(x.userId, userId));
      return a || null;
    },
    async listAssessmentAttempts(userId, skill) {
      return assessmentData().attempts.filter(a => (!userId || sameId(a.userId, userId)) && (!skill || a.skill === skill)).sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt));
    },
    async saveAssessmentAnswers(id, userId, answers) {
      const data = assessmentData(), a = data.attempts.find(x => sameId(x.id, id) && sameId(x.userId, userId) && !x.submittedAt);
      if (!a) return null;
      a.answers = answers; a.updatedAt = new Date().toISOString(); saveAssessmentData(data); return a;
    },
    async finishAssessmentAttempt(id, userId, result) {
      const data = assessmentData(), a = data.attempts.find(x => sameId(x.id, id) && sameId(x.userId, userId) && !x.submittedAt);
      if (!a) return null;
      Object.assign(a, result); saveAssessmentData(data); return a;
    },
    async updateAssessmentAttempt(id, patch) {
      const data = assessmentData(), a = data.attempts.find(x => sameId(x.id, id));
      if (!a) return null;
      Object.assign(a, patch); saveAssessmentData(data); return a;
    },
    async getAssessmentSettings() { return assessmentData().settings; },
    async setAssessmentSettings(settings) { const data = assessmentData(); data.settings = settings; saveAssessmentData(data); return settings; }
  };
}


// Accepts the Project URL exactly as Supabase shows it. Tolerates quotes, trailing slashes and an accidental "/rest/v1".
// Rejects dashboard links and the placeholder from .env.example with a clear message instead of a confusing 404 later.
function normalizeSupabaseUrl(raw) {
  const u = String(raw || '').trim().replace(/^["']|["']$/g, '').replace(/\/+$/, '').replace(/\/rest\/v1$/i, '').replace(/\/+$/, '');
  let p; try { p = new URL(u); } catch (e) { throw new Error('SUPABASE_URL is not a valid web address. Use the Project URL from Supabase, for example https://abcdefghijkl.supabase.co'); }
  if (/your-project-ref/i.test(u)) throw new Error('SUPABASE_URL is still the placeholder from .env.example. Paste your real Project URL (Supabase -> Project Settings -> API).');
  if (p.pathname !== '/') throw new Error('SUPABASE_URL must be only the project address, like https://abcdefghijkl.supabase.co (no /dashboard/... or other path).');
  return p.origin;
}
function validateSupabaseKey(projectUrl, key) {
  if (typeof key !== 'string' || !key.trim()) throw new Error('SUPABASE_SERVICE_ROLE_KEY is empty.');
  if (key.startsWith('sb_publishable_')) throw new Error('SUPABASE_SERVICE_ROLE_KEY is a publishable key. Use the secret or service_role key from the same Supabase project instead.');
  if (!key.startsWith('eyJ')) return;
  let claims;
  try {
    const parts = key.split('.');
    if (parts.length !== 3) throw new Error();
    claims = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
  } catch (e) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY is not a valid legacy Supabase key.');
  }
  if (claims.role && claims.role !== 'service_role') throw new Error('SUPABASE_SERVICE_ROLE_KEY is not a service_role key. Use the secret or service_role key from the same Supabase project instead.');
  const project = new URL(projectUrl);
  const expectedRef = project.hostname.endsWith('.supabase.co') ? project.hostname.split('.')[0] : '';
  let keyRef = typeof claims.ref === 'string' ? claims.ref : '';
  if (!keyRef && typeof claims.iss === 'string') {
    try { keyRef = new URL(claims.iss).hostname.split('.')[0]; } catch (e) { /* issuer does not identify a project */ }
  }
  if (expectedRef && keyRef && keyRef !== expectedRef) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY belongs to a different Supabase project than SUPABASE_URL. Copy the service_role key from the project matching the configured URL.');
  }
}
// Plain-English next step for each kind of Supabase failure.
function supabaseHint(e, table) {
  if (e.status === 0) return 'The server cannot reach Supabase. Check the spelling of SUPABASE_URL and your internet connection.';
  if (e.status === 404 && e.pg === 'PGRST205') {
    const mig = table.startsWith('skill_assessment')
      ? 'supabase/migrations/006_twenty_mark_assessments.sql'
      : 'supabase/migrations/001_init1.sql and then 002_service2_role_grants.sql';
    return 'Table public.' + table + ' is not visible to the API. Run ' + mig + ' in the SQL Editor of the SAME Supabase project that SUPABASE_URL points to.';
  }
  if (e.status === 404) return 'Supabase did not recognise this address (no database error came back). Check SUPABASE_URL for typos, and that the project is not paused or deleted.';
  if (e.status === 401 || e.pg === 'PGRST301' || e.pg === 'PGRST302') return 'Supabase rejected the key. Use the secret / service_role key of THIS project, copied completely, as SUPABASE_SERVICE_ROLE_KEY.';
  if (e.status === 403 || e.pg === '42501') return 'The service role has no permission on public.' + table + '. Run supabase/migrations/002_service2_role_grants.sql or 006_twenty_mark_assessments.sql in the SQL Editor.';
  return 'Unexpected Supabase response. Check the project status in the Supabase dashboard.';
}

function supabaseStore(url, key) {
  const projectUrl = normalizeSupabaseUrl(url);
  validateSupabaseKey(projectUrl, key);
  const base = projectUrl + '/rest/v1';
  // Legacy service_role keys are JWTs ("eyJ...") and are sent as both apikey and Bearer.
  // Newer "sb_secret_..." keys go in the apikey header only.
  const auth = { apikey: key }; if (key.startsWith('eyJ')) auth.Authorization = 'Bearer ' + key;
  async function rq(method, p, body, prefer) {
    let r;
    try { r = await fetch(base + p, { method, signal: AbortSignal.timeout(15000), headers: { ...auth, 'Content-Type': 'application/json', ...(prefer ? { Prefer: prefer } : {}) }, body: body === undefined ? undefined : JSON.stringify(body) }); }
    catch (err) { const e = new Error('Could not reach Supabase (' + ((err.cause && (err.cause.code || err.cause.message)) || err.name) + ')'); e.status = 0; throw e; }
    const text = await r.text(); let data = null; try { data = text ? JSON.parse(text) : null; } catch (e) { /* non-JSON body */ }
    if (!r.ok) {
      // Keep only PostgREST's short error code and message (for example PGRST205 "Could not find the table...").
      // The body is never copied wholesale, and nothing here is ever sent to the browser.
      const pg = data && typeof data === 'object' ? data : {};
      const e = new Error('Supabase request failed with status ' + r.status + (pg.code ? ' [' + pg.code + '] ' + String(pg.message || '').slice(0, 160) : ' (no database error details came back)'));
      e.status = r.status; e.pg = pg.code; throw e;
    }
    return data;
  }
  const fromRow = r => r && withDefaults({ id: r.id, name: r.name, email: r.email, salt: r.password_salt, hash: r.password_hash, role: r.role, createdAt: Date.parse(r.created_at), prefs: r.prefs || undefined, plans: r.plans || undefined, sessionVersion: r.session_version, resetHash: r.reset_hash, resetExp: r.reset_expires_at ? Date.parse(r.reset_expires_at) : 0, resetAttempts: r.reset_attempts, googleId: r.google_id || null });
  const COLS = { id: 'id', name: 'name', email: 'email', salt: 'password_salt', hash: 'password_hash', role: 'role', prefs: 'prefs', plans: 'plans', sessionVersion: 'session_version', resetHash: 'reset_hash', resetAttempts: 'reset_attempts', googleId: 'google_id' };
  const toRow = p => { const o = {}; for (const k of Object.keys(p)) { if (COLS[k]) o[COLS[k]] = p[k]; else if (k === 'createdAt') o.created_at = new Date(p[k]).toISOString(); else if (k === 'resetExp') o.reset_expires_at = p[k] ? new Date(p[k]).toISOString() : null; } return o; };
  const one = async (p) => { const a = await rq('GET', p); return Array.isArray(a) && a[0] ? fromRow(a[0]) : null; };
  const questionFromRow = r => ({
    id: r.id, skill: r.skill_id, skillName: r.skill_name || r.skill_id, level: r.level, question: r.question_text, type: r.question_type,
    options: r.options, correctAnswer: r.correct_answer, marks: r.marks, explanation: r.explanation,
    difficulty: r.difficulty, topic: r.topic, scenario: r.scenario, active: r.active
  });
  const questionToRow = q => ({
    id: q.id, skill_id: q.skill, skill_name: q.skillName || q.skill, level: q.level, question_text: q.question,
    question_type: q.type, options: q.options, correct_answer: q.correctAnswer,
    marks: q.marks, explanation: q.explanation, difficulty: q.difficulty,
    topic: q.topic, scenario: q.scenario, active: q.active !== false
  });
  const attemptFromRow = r => ({
    id: r.id, userId: r.user_id, skill: r.skill_id, skillName: r.skill_name || r.skill_id, level: r.level, questionSet: r.question_set,
    answers: r.answers || {}, score: r.score, passed: r.passed, startedAt: r.started_at,
    submittedAt: r.submitted_at, timeTakenSeconds: r.time_taken_seconds,
    verifiedLevel: r.verified_skill_level, roadmap: r.roadmap || {},
    practicalSubmission: r.practical_submission || null,
    practicalValidatedAt: r.practical_validated_at, createdAt: r.created_at
  });
  const attemptToRow = a => ({
    id: a.id, user_id: a.userId, skill_id: a.skill, skill_name: a.skillName || a.skill, level: a.level,
    question_set: a.questionSet, answers: a.answers || {}, score: a.score,
    passed: a.passed, started_at: a.startedAt, submitted_at: a.submittedAt,
    time_taken_seconds: a.timeTakenSeconds, verified_skill_level: a.verifiedLevel,
    roadmap: a.roadmap, practical_submission: a.practicalSubmission || null,
    practical_validated_at: a.practicalValidatedAt || null
  });
  const needUuid = id => { if (!UUID.test(String(id))) throw new Error('Invalid assessment id'); return id; };
  const communityFromRow = r => r && ({
    id: r.id, title: r.title, task: r.task, createdBy: r.created_by, createdByName: r.created_by_name,
    createdAt: r.created_at, updatedAt: r.updated_at, version: r.version, state: r.state || {}
  });
  const communityToRow = room => ({
    id: room.id, title: room.title, task: room.task, created_by: room.createdBy,
    created_by_name: room.createdByName, state: room.state, version: room.version,
    created_at: room.createdAt, updated_at: room.updatedAt
  });
  const filterSkill = skill => skill ? '&skill_id=eq.' + encodeURIComponent(skill) : '';
  return {
    kind: 'supabase',
    // Startup self-check: tries both tables and returns a list of problems, each with a plain-English hint. Never throws.
    async check() {
      const problems = [];
      for (const [table, col] of [['app_users', 'id'], ['student_state', 'user_id']]) {
        try { await rq('GET', '/' + table + '?select=' + col + '&limit=1'); }
        catch (e) { problems.push({ table, message: e.message, hint: supabaseHint(e, table) }); }
      }
      return problems;
    },
    async checkAssessments() {
      const problems = [];
      for (const [table, col] of [['skill_assessment_question_bank', 'id'], ['skill_assessment_attempts', 'id'], ['skill_assessment_settings', 'key']]) {
        try { await rq('GET', '/' + table + '?select=' + col + '&limit=1'); }
        catch (e) { problems.push({ table, message: e.message, hint: supabaseHint(e, table) }); }
      }
      return problems;
    },
    findUserByEmail: email => one('/app_users?select=*&limit=1&email=eq.' + encodeURIComponent(email)),
    findUserById: id => one('/app_users?select=*&limit=1&id=eq.' + needId(id)),
    findUserByGoogleId: googleId => one('/app_users?select=*&limit=1&google_id=eq.' + encodeURIComponent(googleId)),
    async createUser(user) {
      try { const a = await rq('POST', '/app_users', toRow(user), 'return=representation'); return fromRow(a[0]); }
      catch (e) { if (e.status === 409) throw new DuplicateError(); throw e; }
    },
    async updateUser(id, patch) { const a = await rq('PATCH', '/app_users?id=eq.' + needId(id), toRow(patch), 'return=representation'); return Array.isArray(a) && a[0] ? fromRow(a[0]) : null; },
    async deleteUser(id) { await rq('DELETE', '/app_users?id=eq.' + needId(id)); }, // student_state rows are removed by ON DELETE CASCADE
    async getState(id) { const a = await rq('GET', '/student_state?select=state,updated_at&limit=1&user_id=eq.' + needId(id)); return Array.isArray(a) && a[0] ? { state: a[0].state, updatedAt: a[0].updated_at } : null; },
    async putState(id, state) {
      const updatedAt = new Date().toISOString();
      await rq('POST', '/student_state?on_conflict=user_id', { user_id: needId(id), state, updated_at: updatedAt }, 'resolution=merge-duplicates,return=minimal');
      return updatedAt;
    },
    async listCommunityRooms(limit = 50) {
      const rows = await rq('GET', '/community_rooms?select=*&order=updated_at.desc&limit=' + limit);
      return Array.isArray(rows) ? rows.map(communityFromRow) : [];
    },
    async getCommunityRoom(id) {
      const rows = await rq('GET', '/community_rooms?select=*&limit=1&id=eq.' + needUuid(id));
      return Array.isArray(rows) && rows[0] ? communityFromRow(rows[0]) : null;
    },
    async createCommunityRoom(room) {
      const rows = await rq('POST', '/community_rooms', communityToRow(room), 'return=representation');
      return Array.isArray(rows) && rows[0] ? communityFromRow(rows[0]) : room;
    },
    async putCommunityRoom(id, room) {
      const rows = await rq('PATCH', '/community_rooms?id=eq.' + needUuid(id), communityToRow(room), 'return=representation');
      return Array.isArray(rows) && rows[0] ? communityFromRow(rows[0]) : null;
    },
    async deleteCommunityRoom(id) {
      await rq('DELETE', '/community_rooms?id=eq.' + needUuid(id));
      return true;
    },
    async ensureAssessmentBank() {
      const questions = allQuestions();
      for (let i = 0; i < questions.length; i += 100) {
        await rq('POST', '/skill_assessment_question_bank?on_conflict=id', questions.slice(i, i + 100).map(questionToRow), 'resolution=ignore-duplicates,return=minimal');
      }
    },
    async listAssessmentQuestions(skill, level, includeInactive = false) {
      const filters = (includeInactive ? '' : '&active=eq.true') + (skill ? '&skill_id=eq.' + encodeURIComponent(skill) : '') + (level ? '&level=eq.' + level : '');
      const rows = await rq('GET', '/skill_assessment_question_bank?select=*&limit=2000' + filters + '&order=topic.asc');
      return Array.isArray(rows) ? rows.map(questionFromRow) : [];
    },
    async listUsersBasic() {
      const rows = await rq('GET', '/app_users?select=id,name,email,role&limit=1000');
      return Array.isArray(rows) ? rows : [];
    },
    async saveAssessmentQuestion(question) {
      const rows = await rq('POST', '/skill_assessment_question_bank?on_conflict=id', questionToRow(question), 'resolution=merge-duplicates,return=representation');
      return Array.isArray(rows) && rows[0] ? questionFromRow(rows[0]) : question;
    },
    async createAssessmentAttempt(attempt) {
      const rows = await rq('POST', '/skill_assessment_attempts', attemptToRow(attempt), 'return=representation');
      return Array.isArray(rows) && rows[0] ? attemptFromRow(rows[0]) : attempt;
    },
    async getAssessmentAttempt(id, userId) {
      const rows = await rq('GET', '/skill_assessment_attempts?select=*&limit=1&id=eq.' + needUuid(id) + '&user_id=eq.' + needId(userId));
      return Array.isArray(rows) && rows[0] ? attemptFromRow(rows[0]) : null;
    },
    async listAssessmentAttempts(userId, skill) {
      const owner = userId ? '&user_id=eq.' + needId(userId) : '';
      const rows = await rq('GET', '/skill_assessment_attempts?select=*&order=started_at.desc&limit=1000' + owner + filterSkill(skill));
      return Array.isArray(rows) ? rows.map(attemptFromRow) : [];
    },
    async saveAssessmentAnswers(id, userId, answers) {
      const rows = await rq('PATCH', '/skill_assessment_attempts?id=eq.' + needUuid(id) + '&user_id=eq.' + needId(userId) + '&submitted_at=is.null', { answers }, 'return=representation');
      return Array.isArray(rows) && rows[0] ? attemptFromRow(rows[0]) : null;
    },
    async finishAssessmentAttempt(id, userId, result) {
      const rows = await rq('PATCH', '/skill_assessment_attempts?id=eq.' + needUuid(id) + '&user_id=eq.' + needId(userId) + '&submitted_at=is.null', attemptToRow(result), 'return=representation');
      return Array.isArray(rows) && rows[0] ? attemptFromRow(rows[0]) : null;
    },
    async updateAssessmentAttempt(id, patch) {
      const columns = {};
      if ('practicalValidatedAt' in patch) columns.practical_validated_at = patch.practicalValidatedAt;
      if ('practicalSubmission' in patch) columns.practical_submission = patch.practicalSubmission;
      if ('verifiedLevel' in patch) columns.verified_skill_level = patch.verifiedLevel;
      if ('roadmap' in patch) columns.roadmap = patch.roadmap;
      const rows = await rq('PATCH', '/skill_assessment_attempts?id=eq.' + needUuid(id) + '&submitted_at=not.is.null', columns, 'return=representation');
      return Array.isArray(rows) && rows[0] ? attemptFromRow(rows[0]) : null;
    },
    async getAssessmentSettings() {
      const rows = await rq('GET', '/skill_assessment_settings?select=value&key=eq.retake&limit=1');
      return Array.isArray(rows) && rows[0] ? rows[0].value : {};
    },
    async setAssessmentSettings(settings) {
      await rq('POST', '/skill_assessment_settings?on_conflict=key', { key: 'retake', value: settings, updated_at: new Date().toISOString() }, 'resolution=merge-duplicates,return=minimal');
      return settings;
    }
  };
}

module.exports = { fileStore, supabaseStore, normalizeSupabaseUrl, validateSupabaseKey, DuplicateError, UUID };
