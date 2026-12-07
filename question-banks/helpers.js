'use strict';

const LEVELS = ['Beginner', 'Basic', 'Intermediate', 'Advanced', 'Expert'];
const DIFFICULTIES = ['Very Easy', 'Easy', 'Medium', 'Hard', 'Very Hard'];
const LEVEL_SCENARIOS = [
  'Core concept identification',
  'Practical everyday usage',
  'Applied problem solving',
  'Debugging, optimization, and edge cases',
  'Architecture, trade-offs, and system limitations'
];

const idFor = (skill, level, index) => Buffer.from(`v2|${skill}|${level}|${index}`).toString('base64url');

function makeEntry(skill, level, index, raw) {
  const [topic, question, options, correctAnswer, explanation, type = 'multiple_choice'] = raw;
  return {
    id: idFor(skill, level, index),
    skill,
    skillName: skill,
    level,
    question: String(question).trim(),
    type,
    options: options.map(o => String(o)),
    correctAnswer: Number(correctAnswer),
    marks: 1,
    explanation: String(explanation).trim(),
    difficulty: DIFFICULTIES[level - 1],
    topic: String(topic).trim(),
    scenario: LEVEL_SCENARIOS[level - 1],
    active: true
  };
}

function dedupeQuestions(list) {
  const seen = new Set();
  const out = [];
  for (const raw of list) {
    const key = String(raw[1] || '').trim().toLowerCase();
    if (!key || seen.has(key)) continue;
    const opts = Array.isArray(raw[2]) ? raw[2].map(x => String(x).trim()) : [];
    if (opts.length !== 4 || new Set(opts).size !== 4) continue;
    if (!Number.isInteger(raw[3]) || raw[3] < 0 || raw[3] > 3) continue;
    if (!raw[0] || !raw[4]) continue;
    seen.add(key);
    out.push([raw[0], raw[1], opts, raw[3], raw[4], raw[5] || 'multiple_choice']);
  }
  return out;
}

module.exports = { LEVELS, DIFFICULTIES, LEVEL_SCENARIOS, idFor, makeEntry, dedupeQuestions };

