'use strict';
// Checks your REAL Supabase connection using the settings in .env.
//   npm run check:supabase             read-only: confirms the address, the key and that both tables are reachable
//   npm run check:supabase -- --write  also does a full round trip with ONE temporary test account
//                                      (create -> read -> save progress -> read -> delete). Only that test row is touched.
// Nothing secret is printed. Exit code 0 = everything checked passed.
const path = require('path'), crypto = require('crypto');
require('../loadenv').loadEnv(path.join(__dirname, '..'), { skip: process.env.SKIP_DOTENV === '1' });
const { supabaseStore } = require('../store');

const write = process.argv.includes('--write');
let failed = false;
const step = (ok, text, hint) => { console.log((ok ? 'PASS  ' : 'FAIL  ') + text); if (!ok) { failed = true; if (hint) console.log('      FIX: ' + hint); } return ok; };

(async () => {
  const { SUPABASE_URL: url, SUPABASE_SERVICE_ROLE_KEY: key } = process.env;
  if (!url || !key) { step(false, 'SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are both set in .env', 'Fill both in (see .env.example). Placeholder values are ignored.'); return; }
  let store;
  try { store = supabaseStore(url, key); step(true, 'SUPABASE_URL looks valid'); }
  catch (e) { step(false, 'SUPABASE_URL looks valid', e.message); return; }

  const problems = await store.check();
  step(!problems.some(p => p.table === 'app_users'), 'table app_users is reachable', (problems.find(p => p.table === 'app_users') || {}).hint);
  step(!problems.some(p => p.table === 'student_state'), 'table student_state is reachable', (problems.find(p => p.table === 'student_state') || {}).hint);
  const aProblems = store.checkAssessments ? await store.checkAssessments() : [];
  for (const t of ['skill_assessment_question_bank', 'skill_assessment_attempts', 'skill_assessment_settings']) {
    const p = aProblems.find(x => x.table === t);
    step(!p, 'table ' + t + ' is reachable', p && p.hint);
  }
  if (problems.length || aProblems.length) return;

  if (!write) { console.log('\nRead-only check finished. Run with "-- --write" to also test creating and saving data.'); return; }

  const id = crypto.randomUUID(), email = 'ep-selftest-' + id.slice(0, 8) + '@example.invalid';
  let created = false;
  try {
    await store.createUser({ id, name: 'Self Test', email, salt: 'aa'.repeat(16), hash: 'bb'.repeat(64), role: 'student', createdAt: Date.now(), prefs: { notify: false }, plans: [] });
    created = true; step(true, 'create a test account');
    const found = await store.findUserByEmail(email);
    step(!!found && found.id === id, 'read the test account back by email');
    await store.putState(id, { selftest: true, savedAt: 1 });
    const st = await store.getState(id);
    step(!!st && st.state && st.state.selftest === true, 'save and read back student progress');
    let dup = false; try { await store.createUser({ id: crypto.randomUUID(), name: 'Self Test', email, salt: 'aa', hash: 'bb', role: 'student', createdAt: Date.now() }); } catch (e) { dup = e.code === 'DUPLICATE'; }
    step(dup, 'a second account with the same email is rejected (unique index works)');
  } catch (e) { step(false, 'database round trip', e.message); }
  finally {
    if (created) {
      try { await store.deleteUser(id); step((await store.findUserByEmail(email)) === null && (await store.getState(id)) === null, 'the temporary test account and its progress were removed'); }
      catch (e) { step(false, 'remove the temporary test account', 'Delete the row with email ' + email + ' in Supabase -> Table Editor -> app_users.'); }
    }
  }
})().catch(e => { console.log('FAIL  unexpected error: ' + e.message); failed = true; }).finally(() => process.exit(failed ? 1 : 0));
