// grade1.js — Grade 1 generators.
// Domains covered: OA (add/subtract within 20), NBT (tens & ones), MD (length), G (shapes).
import { rint, pick, puzzle } from './_shared.js';

export const gradeMeta = { id: '1', label: 'Grade 1', tagline: 'Tens & Take-Aways' };

export const topics = [
  {
    id: '1-add', title: 'Sum Snacks', category: 'addition',
    skill: 'Add numbers up to 20',
    standard: '1.OA.C.6',
    standardText: 'Add and subtract within 20, demonstrating fluency for addition and subtraction within 10.',
    levels: 5,
  },
  {
    id: '1-sub', title: 'Take-Away Time', category: 'subtraction',
    skill: 'Subtract numbers up to 20',
    standard: '1.OA.C.6',
    standardText: 'Add and subtract within 20, demonstrating fluency for addition and subtraction within 10.',
    levels: 5,
  },
  {
    id: '1-place', title: 'Tens Detective', category: 'place',
    skill: 'Find the tens digit',
    standard: '1.NBT.B.2',
    standardText: 'Understand that the two digits of a two-digit number represent amounts of tens and ones.',
    levels: 5,
  },
  {
    id: '1-length', title: 'Long or Short', category: 'measurement',
    skill: 'Compare lengths in centimeters',
    standard: '1.MD.A.2',
    standardText: 'Express the length of an object as a whole number of same-size length units, end to end with no gaps.',
    levels: 5,
  },
  {
    id: '1-shapes', title: 'Shape Builder', category: 'geometry',
    skill: 'Sort flat and solid shapes',
    standard: '1.G.A.2',
    standardText: 'Compose 2-D or 3-D shapes to make a composite shape, and compose new shapes from the composite shape.',
    levels: 5,
  },
];

function add(level) {
  const ranges = [[5, 10], [8, 14], [10, 16], [12, 18], [13, 20]];
  const [lo, hi] = ranges[level - 1];
  const N = rint(lo, hi);
  const sums = (m) => {
    const out = [];
    for (let a = 1; a < m; a++) { const b = m - a; if (b >= 1 && a <= 12 && b <= 12) out.push(a + '+' + b); }
    return out;
  };
  const diffs = (m) => {
    const out = [];
    for (let c = m + 1; c <= 20; c++) { const d = c - m; if (d >= 1 && d <= 12) out.push(c + '-' + d); }
    return out;
  };
  const correct = sums(N).concat(diffs(N)); // mix + and - equivalents
  if (level >= 3) correct.push(String(N)); // bare-value equivalent
  const offs = level <= 2 ? [1, 2, 3] : [1, 2];
  const wrong = [];
  for (const k of offs) for (const m of [N - k, N + k]) if (m >= 2) { wrong.push(...sums(m)); wrong.push(...diffs(m)); }
  return puzzle('Add to ' + N, 'Which sums make ' + N + '?', correct, wrong);
}

function sub(level) {
  const ranges = [[2, 6], [3, 9], [4, 11], [5, 13], [6, 15]];
  const caps = [10, 14, 16, 18, 20];
  const [lo, hi] = ranges[level - 1];
  const cap = caps[level - 1];
  const N = rint(lo, hi);
  const diffs = (m) => {
    const out = [];
    for (let c = m + 1; c <= cap; c++) { const d = c - m; if (d >= 1) out.push(c + '-' + d); }
    return out;
  };
  const sums = (m) => {
    const out = [];
    for (let a = 1; a < m; a++) { const b = m - a; if (b >= 1 && a <= 12 && b <= 12) out.push(a + '+' + b); }
    return out;
  };
  const correct = diffs(N).concat(sums(N)); // mix - and + equivalents
  if (level >= 3) correct.push(String(N)); // bare-value equivalent
  const offs = level <= 2 ? [1, 2, 3] : [1, 2];
  const wrong = [];
  for (const k of offs) for (const m of [N - k, N + k]) if (m >= 1) { wrong.push(...diffs(m)); wrong.push(...sums(m)); }
  return puzzle('Equals ' + N, 'Subtract to get ' + N + '.', correct, wrong);
}

function place(level) {
  const rng = [[1, 3], [1, 4], [1, 6], [1, 8], [1, 9]];
  const [lo, hi] = rng[level - 1];
  const N = rint(lo, hi);
  const correct = [];
  for (let o = 0; o <= 9; o++) correct.push(String(N * 10 + o));
  const wrong = [];
  for (const t of [N - 1, N + 1]) { if (t < 1 || t > 9) continue; for (let o = 0; o <= 9; o++) wrong.push(String(t * 10 + o)); }
  if (level >= 3) for (let t = 1; t <= 9; t++) { if (t !== N) wrong.push(String(t * 10 + N)); } // reversal trap
  if (level >= 4) wrong.push(String(N)); // lone-digit trap
  return puzzle(N + ' tens', 'Tens digit must be ' + N + '.', correct, wrong);
}

function length(level) {
  const maxes = [10, 15, 20, 25, 35];
  const max = maxes[level - 1];
  const dir = pick(['more', 'less']);
  const correct = [], wrong = [];
  let X;
  if (dir === 'more') {
    X = rint(3, max - 3);
    for (let v = 1; v <= max; v++) (v > X ? correct : wrong).push(v + 'cm');
  } else {
    X = rint(4, max - 2);
    for (let v = 1; v <= max; v++) (v < X ? correct : wrong).push(v + 'cm');
  }
  const rule = (dir === 'more' ? 'Longer than ' : 'Shorter than ') + X + 'cm';
  return puzzle(rule, 'Compare the lengths in cm.', correct, wrong);
}

function shapes(level) {
  const R = [
    { rule: 'Flat shape', hint: 'Flat shapes are 2D.', correct: ['circle', 'square', 'oval', 'star', 'hexagon', 'diamond', 'rhombus'], wrong: ['cube', 'cone', 'sphere', 'pyramid', 'prism'] },
    { rule: 'Round shape', hint: 'Round shapes have no corners.', correct: ['circle', 'oval', 'sphere'], wrong: ['square', 'star', 'cube', 'hexagon', 'pyramid'] },
    { rule: 'Has corners', hint: 'Corners are pointy edges.', correct: ['square', 'star', 'cube', 'hexagon', 'diamond', 'rhombus', 'pyramid'], wrong: ['circle', 'oval', 'sphere'] },
    { rule: 'Has 4 sides', hint: 'Four straight sides.', correct: ['square', 'rhombus', 'diamond'], wrong: ['circle', 'oval', 'star', 'hexagon', 'sphere'] },
    { rule: 'Solid shape', hint: 'Solid shapes are 3D.', correct: ['cube', 'cone', 'sphere', 'pyramid', 'prism'], wrong: ['circle', 'square', 'oval', 'star', 'hexagon', 'diamond', 'rhombus'] },
  ];
  const c = R[level - 1];
  return puzzle(c.rule, c.hint, c.correct, c.wrong);
}

export function generate(topicId, level) {
  switch (topicId) {
    case '1-add': return add(level);
    case '1-sub': return sub(level);
    case '1-place': return place(level);
    case '1-length': return length(level);
    case '1-shapes': return shapes(level);
    default: throw new Error('grade1: unknown topicId "' + topicId + '"');
  }
}
