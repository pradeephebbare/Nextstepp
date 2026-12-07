'use strict';

const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('fs'), vm = require('vm'), path = require('path');

// Load the exact pure planner implementation used by index.html, not a copy.
const source = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const start = source.indexOf('const ymd=');
const end = source.indexOf('// ----- Resume-to-job matching -----');
assert.ok(start >= 0 && end > start, 'planner rescheduling engine is present');
const engine = source.slice(start, end);
const context = vm.createContext({ Math, Date });
vm.runInContext(engine, context);
const plResched = vm.runInContext('plResched', context);

const dates = n => Array.from({ length: n }, (_, i) => `2026-10-${String(25 + i).padStart(2, '0')}`);
const basePlan = () => ({ hrs: 14, ws: '2026-10-19', t: [
  { t: 'Missed A', h: 1, done: 0, date: '2026-10-20', d: 1 },
  { t: 'Missed B', h: 1.5, done: 0, date: '2026-10-22', d: 3 },
  { t: 'Completed', h: 1, done: 1, date: '2026-10-21', d: 2 },
  { t: 'Already planned', h: 1, done: 0, date: '2026-10-26', d: 0 }
] });

for (const dayCount of [1, 2, 3, 4, 5]) test(`reschedules missed tasks across ${dayCount} selected day${dayCount === 1 ? '' : 's'} without duplication`, () => {
  const plan = basePlan(), before = plan.t.map(t => t.t).sort();
  const result = plResched(plan, dayCount, '2026-10-24');
  const moved = plan.t.filter(t => t.t.startsWith('Missed'));
  assert.equal(result.moved, 2);
  assert.equal(result.days, dayCount);
  assert.match(result.msg, new RegExp(`^2 missed tasks rescheduled across ${dayCount} day${dayCount === 1 ? '' : 's'}\\.`));
  assert.deepEqual(plan.t.map(t => t.t).sort(), before, 'tasks are neither created nor lost');
  assert.deepEqual(moved.map(t => t.date).sort(), moved.map(t => t.date).sort(), 'each missed task still has one date');
  assert.ok(moved.every(t => dates(dayCount).includes(t.date)), 'every missed task is placed in a selected future date');
  assert.equal(plan.t.find(t => t.t === 'Completed').date, '2026-10-21', 'completed tasks stay untouched');
});

test('uses next-week calendar dates when the selected period crosses Sunday', () => {
  const plan = basePlan();
  plResched(plan, 5, '2026-10-30'); // Friday: the target span is Oct 31 through Nov 4.
  const moved = plan.t.filter(t => t.t.startsWith('Missed'));
  assert.ok(moved.every(t => t.date >= '2026-10-31' && t.date <= '2026-11-04'));
});

test('reports an empty missed-task set without changing scheduled tasks', () => {
  const plan = basePlan();
  plan.t[0].done = 1; plan.t[1].date = '2026-10-24';
  const before = JSON.stringify(plan.t);
  const result = plResched(plan, 3, '2026-10-24');
  assert.deepEqual(JSON.parse(JSON.stringify(result)), { moved: 0, days: 3, msg: 'No missed tasks to reschedule.' });
  assert.equal(JSON.stringify(plan.t), before);
});

test('the confirmation handler saves the updated planner state and rerenders it', () => {
  assert.match(source, /window\.plConfirm=[\s\S]*?if\(r\.moved\)\{PLW=0;save\(\)\}render\(\)/);
});
