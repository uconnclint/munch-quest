// curriculum.js — Munch Quest curriculum layer.
// Aggregates the per-grade generators, exposes the GRADES catalog, a random
// puzzle factory (generatePuzzle), and a self-check (validatePuzzle).
//
// Standards are Connecticut Core Standards for Mathematics (CCSS-M codes,
// verified against the CT jurisdiction). See js/generators/*.js for the
// generator that backs each topic.
import * as gradeK from './generators/gradeK.js';
import * as grade1 from './generators/grade1.js';
import * as grade2 from './generators/grade2.js';
import * as grade3 from './generators/grade3.js';
import * as grade4 from './generators/grade4.js';

const MODULES = [gradeK, grade1, grade2, grade3, grade4];

// Public catalog. Grades appear in order K, 1, 2, 3, 4.
export const GRADES = MODULES.map((m) => ({
  id: m.gradeMeta.id,
  label: m.gradeMeta.label,
  tagline: m.gradeMeta.tagline,
  topics: m.topics.map((t) => ({ ...t })),
}));

// topicId -> generator module
const TOPIC_MODULE = new Map();
for (const m of MODULES) {
  for (const t of m.topics) {
    if (TOPIC_MODULE.has(t.id)) throw new Error('curriculum: duplicate topicId "' + t.id + '"');
    TOPIC_MODULE.set(t.id, m);
  }
}

// Returns a fresh random puzzle every call. level is clamped to 1..5.
export function generatePuzzle(topicId, level) {
  const mod = TOPIC_MODULE.get(topicId);
  if (!mod) throw new Error('generatePuzzle: unknown topicId "' + topicId + '"');
  let lvl = Math.round(Number(level));
  if (!Number.isFinite(lvl)) lvl = 1;
  lvl = Math.max(1, Math.min(5, lvl));
  return mod.generate(topicId, lvl);
}

// Throws a clear Error if a puzzle violates the contract. Returns true otherwise.
// Core team runs this in dev after every generatePuzzle call.
export function validatePuzzle(p) {
  if (!p || typeof p !== 'object') throw new Error('validatePuzzle: puzzle must be an object');
  if (typeof p.rule !== 'string' || p.rule.length < 1 || p.rule.length > 26) {
    throw new Error('validatePuzzle: rule must be a 1..26 char string, got ' + JSON.stringify(p.rule));
  }
  if (typeof p.hint !== 'string' || p.hint.length < 1 || p.hint.length > 60) {
    throw new Error('validatePuzzle: hint must be a 1..60 char string, got ' + JSON.stringify(p.hint));
  }
  if (!Array.isArray(p.tiles)) throw new Error('validatePuzzle: tiles must be an array');
  if (p.tiles.length !== 30) throw new Error('validatePuzzle: expected 30 tiles, got ' + p.tiles.length);

  let nCorrect = 0;
  const correctTexts = new Set();
  for (const t of p.tiles) {
    if (!t || typeof t !== 'object') throw new Error('validatePuzzle: each tile must be an object');
    if (typeof t.text !== 'string') throw new Error('validatePuzzle: tile.text must be a string, got ' + JSON.stringify(t.text));
    if (t.text.length < 1 || t.text.length > 7) throw new Error('validatePuzzle: tile.text must be 1..7 chars, got ' + JSON.stringify(t.text));
    if (typeof t.correct !== 'boolean') throw new Error('validatePuzzle: tile.correct must be a boolean');
    if (t.correct) { nCorrect++; correctTexts.add(t.text); }
  }
  if (nCorrect < 6 || nCorrect > 10) throw new Error('validatePuzzle: correct count must be 6..10, got ' + nCorrect);
  if (correctTexts.size < 2) throw new Error('validatePuzzle: need >=2 distinct correct texts, got ' + correctTexts.size);
  if (nCorrect === p.tiles.length) throw new Error('validatePuzzle: puzzle must include incorrect tiles');
  return true;
}
