'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('fs'), path = require('path');
const { startServer, Client, startMockSupabase } = require('./helpers');

const PASSWORD = 'AssessPass123', email = n => `assessment${n}@example.test`;
const setProfileSkills = (client, skills) => client.req('PUT', '/api/state', { state: { assessmentSkills: skills } });
const signUp = async (client, n, name = 'Assessment Student') => {
  const result = await client.req('POST', '/api/auth/signup', { name, email: email(n), password: PASSWORD });
  if (result.status === 201) {
    const profile = await setProfileSkills(client, ['Python', 'SQL', 'JavaScript']);
    if (profile.status !== 200) throw new Error('Could not set test Skills & Tools profile.');
  }
  return result;
};
const storedAttempt = (server, id) => JSON.parse(fs.readFileSync(path.join(server.dir, 'skill-assessments.json'), 'utf8')).attempts.find(a => a.id === id);
const answerSet = attempt => Object.fromEntries(attempt.questionSet.map(q => [q.id, q.correctAnswer]));

test('profile skill checks provide ten one-mark practice questions with a fifteen-minute limit', async () => {
  const server = await startServer();
  try {
    const anon = new Client(server.base);
    assert.equal((await anon.req('GET', '/api/skills/check/questions?skill=Python')).status, 401);
    const client = new Client(server.base); await signUp(client, 0);
    const result = await client.req('GET', '/api/skills/check/questions?skill=Python');
    assert.equal(result.status, 200);
    assert.equal(result.json.totalMarks, 10);
    assert.equal(result.json.durationSeconds, 900);
    assert.equal(result.json.questions.length, 10);
    assert.equal(result.json.questions.reduce((sum, question) => sum + question.marks, 0), 10);
    assert.equal(new Set(result.json.questions.map(question => question.id)).size, 10);
    assert.ok(result.json.questions.every(question => Number.isInteger(question.correctAnswer)));
    assert.equal((await client.req('GET', '/api/skills/check/questions?skill=unsupported')).status, 400);
    assert.equal((await client.req('GET', '/api/skills/check/questions?skill=React')).status, 403);
  } finally { await server.stop(); }
});

test('assessment requires authentication and exposes no correct answers before submit', async () => {
  const server = await startServer();
  try {
    const anon = new Client(server.base);
    assert.equal((await anon.req('GET', '/api/skills/assessments')).status, 401);
    assert.equal((await anon.req('POST', '/api/skills/assessments/start', { skill: 'Python' })).status, 401);
    const client = new Client(server.base); assert.equal((await signUp(client, 1)).status, 201);
    assert.equal((await client.req('PUT', '/api/state', { state: { assessmentSkills: ['Python'], skills: { Python: 4 } } })).status, 200);
    const selfRated = await client.req('GET', '/api/state');
    assert.equal(selfRated.json.state.skills.Python, 4);
    assert.equal((await client.req('GET', '/api/skills/assessments')).json.progress.Python.verifiedLevel, 0);
    const started = await client.req('POST', '/api/skills/assessments/start', { skill: 'Python' });
    assert.equal(started.status, 201); assert.equal(started.json.attempt.level, 1);
    assert.equal(started.json.attempt.totalMarks, 10); assert.equal(started.json.attempt.durationSeconds, 900);
    assert.equal(started.json.attempt.questions.length, 10);
    assert.equal(started.json.attempt.questions.reduce((n, q) => n + q.marks, 0), 10);
    assert.equal(new Set(started.json.attempt.questions.map(q => q.id)).size, 10);
    for (const q of started.json.attempt.questions) {
      assert.equal(q.options.length, 4); assert.equal('correctAnswer' in q, false); assert.equal('explanation' in q, false);
    }
    const attempt = storedAttempt(server, started.json.attempt.id);
    const invalid = await client.req('PUT', `/api/skills/assessments/attempt/${attempt.id}/answers`, { answers: { [attempt.questionSet[0].id]: 9 } });
    assert.equal(invalid.status, 400);
    const wrongOwner = await new Client(server.base).req('GET', `/api/skills/assessments/attempt/${attempt.id}`);
    assert.equal(wrongOwner.status, 401);
  } finally { await server.stop(); }
});

test('assessment and quick-check availability is limited to each student profile and removed skills keep history', async () => {
  const server = await startServer();
  try {
    const owner = new Client(server.base); await signUp(owner, 20);
    const initial = await owner.req('GET', '/api/skills/assessments');
    assert.deepEqual(Object.keys(initial.json.progress).sort(), ['JavaScript', 'Python', 'SQL']);
    assert.deepEqual(initial.json.profileSkills.sort(), ['JavaScript', 'Python', 'SQL']);
    assert.equal((await owner.req('POST', '/api/skills/assessments/start', { skill: 'React' })).status, 403);
    assert.equal((await owner.req('GET', '/api/skills/check/questions?skill=React')).status, 403);

    const started = await owner.req('POST', '/api/skills/assessments/start', { skill: 'Python' });
    assert.equal(started.status, 201);
    const attemptId = started.json.attempt.id;
    assert.equal((await setProfileSkills(owner, ['SQL'])).status, 200);
    const removed = await owner.req('GET', '/api/skills/assessments');
    assert.deepEqual(Object.keys(removed.json.progress), ['SQL']);
    assert.equal((await owner.req('POST', '/api/skills/assessments/start', { skill: 'Python' })).status, 403);
    assert.equal((await owner.req('GET', `/api/skills/assessments/attempt/${attemptId}`)).json.attempt.skill, 'Python');
    assert.ok(storedAttempt(server, attemptId), 'removing a profile skill does not delete its stored attempt');

    assert.equal((await setProfileSkills(owner, ['Python'])).status, 200);
    const restored = await owner.req('GET', '/api/skills/assessments');
    assert.ok(restored.json.progress.Python.activeAttempt, 're-adding the skill restores access to its in-progress attempt');

    const other = new Client(server.base); await signUp(other, 21);
    assert.equal((await setProfileSkills(other, [])).status, 200);
    assert.deepEqual((await other.req('GET', '/api/skills/assessments')).json.progress, {});
    assert.equal((await other.req('POST', '/api/skills/assessments/start', { skill: 'Python' })).status, 403);
  } finally { await server.stop(); }
});

test('a passing score updates the verified skill level and exact result counts immediately', async () => {
  const server = await startServer({ ASSESSMENT_RETAKE_HOURS: '0' });
  try {
    const client = new Client(server.base); await signUp(client, 22);
    const started = await client.req('POST', '/api/skills/assessments/start', { skill: 'Python' });
    const attempt = storedAttempt(server, started.json.attempt.id);
    const answers = Object.fromEntries(attempt.questionSet.map((q, index) => [q.id, index < 6 ? q.correctAnswer : (q.correctAnswer + 1) % 4]));
    const submitted = await client.req('POST', `/api/skills/assessments/attempt/${attempt.id}/submit`, { answers });
    assert.equal(submitted.status, 200);
    assert.equal(submitted.json.result.score, 6);
    assert.equal(submitted.json.result.passed, true);
    assert.equal(submitted.json.result.correctCount, 6);
    assert.equal(submitted.json.result.incorrectCount, 4);
    assert.equal(submitted.json.result.verifiedLevel, 1);
    assert.equal((await client.req('GET', '/api/skills/assessments')).json.progress.Python.verifiedLevel, 1);
    assert.equal((await client.req('GET', '/api/state')).json.state.skills.Python, 1);
  } finally { await server.stop(); }
});

test('passes unlock each level, forged scores are ignored, and Expert needs admin practical validation', async () => {
  const server = await startServer({ ASSESSMENT_RETAKE_HOURS: '0' });
  try {
    const client = new Client(server.base); await signUp(client, 2, 'Skill Admin');
    let level = 1, previousIds = null, expertId = null;
    for (; level <= 5; level++) {
      const start = await client.req('POST', '/api/skills/assessments/start', { skill: 'Python' });
      assert.equal(start.status, 201); assert.equal(start.json.attempt.level, level);
      const q = start.json.attempt.questions;
      assert.equal(q.length, 10);
      assert.equal(q.reduce((sum, item) => sum + item.marks, 0), 10);
      const ids = q.map(item => item.id).sort();
      if (previousIds && level === 2) assert.notDeepEqual(ids, previousIds, 'retakes must not repeat the preceding level question set exactly');
      previousIds = ids;
      const stored = storedAttempt(server, start.json.attempt.id);
      const answers = answerSet(stored);
      const saved = await client.req('PUT', `/api/skills/assessments/attempt/${stored.id}/answers`, { answers });
      assert.equal(saved.status, 200);
      const submitted = await client.req('POST', `/api/skills/assessments/attempt/${stored.id}/submit`, { answers, score: 0, passed: false });
      assert.equal(submitted.status, 200);
      assert.equal(submitted.json.result.score, 10, 'server grades against its own question bank');
      assert.equal(submitted.json.result.totalMarks, 10);
      assert.equal(submitted.json.result.percentage, 100);
      assert.equal(submitted.json.result.passed, true);
      assert.equal(submitted.json.result.correctCount, 10);
      assert.equal(submitted.json.result.verifiedLevel, level === 5 ? 4 : level);
      assert.equal(submitted.json.result.questions.length, 10);
      assert.ok(submitted.json.result.roadmap.sequence.length >= 5);
      if (level < 5) assert.equal(submitted.json.result.nextLevelName, ['Basic', 'Intermediate', 'Advanced', 'Expert'][level - 1]);
      if (level === 5) { expertId = stored.id; assert.equal(submitted.json.result.practicalRequired, true); }
      const forged = await client.req('PUT', '/api/state', { state: { skills: { Python: 5 } } });
      assert.equal(forged.status, 200);
      assert.equal((await client.req('GET', '/api/state')).json.state.skills.Python, level === 5 ? 4 : level);
    }
    const resultsBefore = await client.req('GET', '/api/skills/assessments');
    assert.equal(resultsBefore.json.progress.Python.verifiedLevel, 4);
    assert.equal(resultsBefore.json.progress.Python.unlockedLevel, 5);
    assert.deepEqual(resultsBefore.json.progress.Python.completedLevels, [1, 2, 3, 4]);
    assert.equal((await client.req('POST', '/api/admin/skill-assessments/' + expertId + '/verify-practical', {})).status, 403);

    const usersFile = path.join(server.dir, 'auth-users.json'), users = JSON.parse(fs.readFileSync(usersFile, 'utf8'));
    users[0].role = 'admin'; fs.writeFileSync(usersFile, JSON.stringify(users));
    const admin = await client.req('GET', '/api/admin/skill-assessments');
    assert.equal(admin.status, 200); assert.equal(admin.json.attempts.length, 5);
    assert.equal(admin.json.settings.retakeMinutes, 0);
    const savedSettings = await client.req('PATCH', '/api/admin/skill-assessments/settings', { retakeMinutes: 13 });
    assert.equal(savedSettings.status, 200); assert.equal(savedSettings.json.settings.retakeMinutes, 13);
    const verified = await client.req('POST', '/api/admin/skill-assessments/' + expertId + '/verify-practical', {});
    assert.equal(verified.status, 200); assert.equal(verified.json.verifiedLevel, 5);
    const finalState = await client.req('GET', '/api/state');
    assert.equal(finalState.json.state.skills.Python, 5);
    const finalProgress = await client.req('GET', '/api/skills/assessments');
    assert.equal(finalProgress.json.progress.Python.verifiedName, 'Expert');
    assert.deepEqual(finalProgress.json.progress.Python.completedLevels, [1, 2, 3, 4, 5]);
    assert.equal(finalProgress.json.progress.Python.history[0].roadmap.practicalValidation.validated, true);
  } finally { await server.stop(); }
});

test('failed attempts retain verified level, report weak topics, enforce retake wait, and persist roadmap progress', async () => {
  const server = await startServer({ ASSESSMENT_RETAKE_HOURS: '24' });
  try {
    const client = new Client(server.base); await signUp(client, 3);
    const start = await client.req('POST', '/api/skills/assessments/start', { skill: 'SQL' });
    const attempt = storedAttempt(server, start.json.attempt.id);
    const wrong = Object.fromEntries(attempt.questionSet.map(q => [q.id, (q.correctAnswer + 1) % 4]));
    const result = await client.req('POST', `/api/skills/assessments/attempt/${attempt.id}/submit`, { answers: wrong });
    assert.equal(result.json.result.score, 0); assert.equal(result.json.result.passed, false);
    assert.equal(result.json.result.verifiedName, 'None');
    assert.equal(result.json.result.incorrectCount, 10);
    assert.ok(result.json.result.improvementTopics.length > 0);
    assert.ok(result.json.result.roadmap.recommendedDate);
    assert.equal((await client.req('POST', '/api/skills/assessments/start', { skill: 'SQL' })).status, 429);

    const task = result.json.result.roadmap.sequence[0];
    const updated = await client.req('PATCH', `/api/skills/assessments/attempt/${attempt.id}/roadmap`, { itemId: task.id, done: true });
    assert.equal(updated.status, 200); assert.equal(updated.json.progress[task.id], true);
    const viewed = await client.req('GET', `/api/skills/assessments/attempt/${attempt.id}`);
    assert.equal(viewed.json.result.roadmap.progress[task.id], true);
    assert.equal((await client.req('POST', `/api/skills/assessments/attempt/${attempt.id}/submit`, { answers: wrong })).json.alreadySubmitted, true);
    assert.equal((await client.req('PUT', `/api/skills/assessments/attempt/${attempt.id}/answers`, { answers: wrong })).status, 409);
  } finally { await server.stop(); }
});

test('default retake wait is ten minutes and permits a retry after it expires', async () => {
  const server = await startServer();
  try {
    const client = new Client(server.base); await signUp(client, 23);
    const started = await client.req('POST', '/api/skills/assessments/start', { skill: 'Python' });
    const attempt = storedAttempt(server, started.json.attempt.id);
    const wrong = Object.fromEntries(attempt.questionSet.map(q => [q.id, (q.correctAnswer + 1) % 4]));
    const submitted = await client.req('POST', `/api/skills/assessments/attempt/${attempt.id}/submit`, { answers: wrong });
    assert.equal(submitted.status, 200);
    assert.equal(Date.parse(submitted.json.result.retakeAt) - Date.parse(submitted.json.result.completedAt), 10 * 60 * 1000);
    assert.equal((await client.req('POST', '/api/skills/assessments/start', { skill: 'Python' })).status, 429);

    const dataFile = path.join(server.dir, 'skill-assessments.json'), data = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
    data.attempts.find(a => a.id === attempt.id).submittedAt = new Date(Date.now() - 10 * 60 * 1000 - 1000).toISOString();
    fs.writeFileSync(dataFile, JSON.stringify(data));
    const retry = await client.req('POST', '/api/skills/assessments/start', { skill: 'Python' });
    assert.equal(retry.status, 201);
    assert.equal(retry.json.attempt.level, 1, 'a failed attempt does not advance verified progression');
  } finally { await server.stop(); }
});

test('expired attempts are automatically graded from server-saved answers, not late client submissions', async () => {
  const server = await startServer();
  try {
    const client = new Client(server.base); await signUp(client, 5);
    const start = await client.req('POST', '/api/skills/assessments/start', { skill: 'JavaScript' });
    const attempt = storedAttempt(server, start.json.attempt.id), first = attempt.questionSet[0];
    assert.equal((await client.req('PUT', `/api/skills/assessments/attempt/${attempt.id}/answers`, { answers: { [first.id]: first.correctAnswer } })).status, 200);
    const dataFile = path.join(server.dir, 'skill-assessments.json'), data = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
    const saved = data.attempts.find(a => a.id === attempt.id);
    saved.startedAt = new Date(Date.now() - 16 * 60 * 1000).toISOString();
    fs.writeFileSync(dataFile, JSON.stringify(data));
    const lateAnswers = answerSet(saved);
    const submitted = await client.req('POST', `/api/skills/assessments/attempt/${attempt.id}/submit`, { answers: lateAnswers });
    assert.equal(submitted.status, 200); assert.equal(submitted.json.result.score, 1);
    assert.equal(submitted.json.result.correctCount, 1);
    assert.equal(submitted.json.result.timeTakenSeconds, 900);
    assert.equal(submitted.json.result.passed, false);
    assert.equal((await client.req('GET', `/api/skills/assessments/attempt/${attempt.id}`)).json.result.score, 1);
  } finally { await server.stop(); }
});

test('existing five-question assessments retain their original twenty-minute timer and marks', async () => {
  const server = await startServer();
  try {
    const client = new Client(server.base); await signUp(client, 6);
    const start = await client.req('POST', '/api/skills/assessments/start', { skill: 'Python' });
    const attempt = storedAttempt(server, start.json.attempt.id);
    attempt.questionSet = attempt.questionSet.slice(0, 5).map(q => ({ ...q, marks: 4 }));
    attempt.answers = { [attempt.questionSet[0].id]: attempt.questionSet[0].correctAnswer };
    attempt.startedAt = new Date(Date.now() - 19 * 60 * 1000).toISOString();
    const dataFile = path.join(server.dir, 'skill-assessments.json'), data = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
    const saved = data.attempts.find(a => a.id === attempt.id);
    Object.assign(saved, attempt);
    fs.writeFileSync(dataFile, JSON.stringify(data));

    const resumed = await client.req('GET', `/api/skills/assessments/attempt/${attempt.id}`);
    assert.equal(resumed.json.attempt.durationSeconds, 1200);
    assert.equal(resumed.json.attempt.totalMarks, 20);
    saved.startedAt = new Date(Date.now() - 21 * 60 * 1000).toISOString();
    fs.writeFileSync(dataFile, JSON.stringify(data));
    const expired = await client.req('GET', `/api/skills/assessments/attempt/${attempt.id}`);
    assert.equal(expired.json.result.totalMarks, 20);
    assert.equal(expired.json.result.score, 4);
    assert.equal(expired.json.result.timeTakenSeconds, 1200);
  } finally { await server.stop(); }
});

test('assessment supports every core and profile skill at all five levels', () => {
  const { SKILLS, TAGS, LEVELS, skillBank } = require('../assessments');
  const skills = [...new Set([...Object.keys(SKILLS), ...Object.keys(TAGS)])];
  assert.ok(skills.includes('Python') && skills.includes('Aspen Plus') && skills.includes('TypeScript'));
  for (const skill of skills) for (let level = 1; level <= LEVELS.length; level++) {
    const questions = skillBank(skill, level);
    assert.ok(questions.length >= 10, `${skill} level ${level} has enough questions for a ten-question assessment`);
    assert.ok(questions.every(q => q.skill === skill && q.level === level && q.marks === 1 && q.explanation && q.topic));
  }
});

test('Supabase-backed assessments persist the bank, answers, grades, and progression', async () => {
  const mock = await startMockSupabase();
  const server = await startServer({ SUPABASE_URL: mock.url, SUPABASE_SERVICE_ROLE_KEY: 'test-service-key', ASSESSMENT_RETAKE_HOURS: '0' });
  try {
    const client = new Client(server.base); await signUp(client, 4);
    const started = await client.req('POST', '/api/skills/assessments/start', { skill: 'Python' });
    assert.equal(started.status, 201);
    assert.ok(mock.db.skill_assessment_question_bank.length >= 1000, 'seeded bank is stored remotely');
    const attempt = started.json.attempt;
    const savedAttempt = mock.db.skill_assessment_attempts.find(a => a.id === attempt.id);
    assert.ok(savedAttempt && savedAttempt.user_id);
    const stored = { questionSet: savedAttempt.question_set };
    const answers = Object.fromEntries(stored.questionSet.map(q => [q.id, q.correctAnswer]));
    assert.equal((await client.req('PUT', `/api/skills/assessments/attempt/${attempt.id}/answers`, { answers })).status, 200);
    const submitted = await client.req('POST', `/api/skills/assessments/attempt/${attempt.id}/submit`, { answers });
    assert.equal(submitted.status, 200); assert.equal(submitted.json.result.score, 10);
    const row = mock.db.skill_assessment_attempts.find(a => a.id === attempt.id);
    assert.equal(row.score, 10); assert.equal(row.passed, true); assert.ok(row.submitted_at);
    assert.deepEqual((await client.req('GET', '/api/skills/assessments')).json.progress.Python.completedLevels, [1]);
    assert.ok(mock.seen.paths.some(url => url.includes('skill_assessment_question_bank')));
    assert.ok(mock.seen.paths.some(url => url.startsWith('PATCH /rest/v1/skill_assessment_attempts')));
  } finally { await server.stop(); mock.srv.close(); }
});
