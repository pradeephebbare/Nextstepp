'use strict';
// One-time import of the old auth-users.json accounts into Supabase.
//   node scripts/migrate-users.js --dry-run     (check only, writes nothing)
//   node scripts/migrate-users.js               (import)
// Existing scrypt password hashes are copied as they are, so students keep the SAME password.
// Nothing is deleted. Emails, hashes and keys are never printed.
const fs = require('fs'), path = require('path');
const { supabaseStore, DuplicateError } = require('../store');
require('../loadenv').loadEnv(path.join(__dirname, '..'), { skip: process.env.SKIP_DOTENV === '1' });

const dry = process.argv.includes('--dry-run');
const file = process.argv.find(a => a.endsWith('.json')) || path.join(__dirname, '..', 'auth-users.json');

(async () => {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) { console.error('Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env first.'); process.exit(1); }
  const users = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (!Array.isArray(users)) { console.error('The users file must contain a JSON array.'); process.exit(1); }
  const store = supabaseStore(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);
  let ok = 0, skipped = 0, invalid = 0;
  for (const u of users) {
    const valid = u && /^[0-9a-f-]{36}$/i.test(u.id) && typeof u.name === 'string' && typeof u.email === 'string' && /^[0-9a-f]+$/i.test(u.salt || '') && /^[0-9a-f]{128}$/i.test(u.hash || '');
    if (!valid) { invalid++; continue; }
    if (dry) { ok++; continue; }
    try {
      await store.createUser({ id: u.id, name: u.name.trim(), email: u.email.trim().toLowerCase(), salt: u.salt, hash: u.hash, role: u.role || 'student', createdAt: u.createdAt || Date.now(), prefs: u.prefs || { notify: false }, plans: u.plans || [] });
      ok++;
    } catch (e) {
      if (e instanceof DuplicateError) skipped++;
      else { console.error('Import stopped:', e.message); process.exit(1); }
    }
  }
  console.log((dry ? '[dry run] accounts that would be imported: ' : 'accounts imported: ') + ok + ' | already present: ' + skipped + ' | invalid records: ' + invalid);
  if (!dry) console.log("The original file was left untouched. Each student's saved progress uploads automatically the next time they log in.");
})().catch(e => { console.error('Migration failed:', e.message); process.exit(1); });
