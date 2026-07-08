// gradeK.js — Kindergarten generators.
// Domains covered: CC (counting/comparison), OA (add/subtract), NBT (teen numbers), G (shapes).
import { rint, pick, range, toStr, puzzle } from './_shared.js';

export const gradeMeta = { id: 'K', label: 'Kindergarten', tagline: 'Count & Compare' };

export const topics = [
  {
    id: 'k-counting', title: 'Munchy Counting', category: 'counting',
    skill: 'Count dots and match the number',
    standard: 'K.CC.B.4',
    standardText: 'Understand the relationship between numbers and quantities; connect counting to cardinality.',
    levels: 5,
  },
  {
    id: 'k-compare', title: 'More or Less', category: 'comparison',
    skill: 'Find bigger and smaller numbers',
    standard: 'K.CC.C.6',
    standardText: 'Identify whether the number of objects in one group is greater than, less than, or equal to another group.',
    levels: 5,
  },
  {
    id: 'k-addsub', title: 'Add & Take Away', category: 'addition',
    skill: 'Add and subtract up to 5',
    standard: 'K.OA.A.5',
    standardText: 'Fluently add and subtract within 5.',
    levels: 5,
  },
  {
    id: 'k-teen', title: 'Teen Number Snacks', category: 'place',
    skill: 'Build teen numbers from ten and ones',
    standard: 'K.NBT.A.1',
    standardText: 'Compose and decompose numbers from 11 to 19 into ten ones and some further ones (e.g., 18 = 10 + 8).',
    levels: 5,
  },
  {
    id: 'k-shapes', title: 'Shape Sorter', category: 'geometry',
    skill: 'Name flat and solid shapes',
    standard: 'K.G.A.2',
    standardText: 'Correctly name shapes regardless of their orientations or overall size.',
    levels: 5,
  },
];

function counting(level) {
  const ranges = [[1, 3], [2, 4], [3, 5], [4, 6], [5, 7]];
  const [lo, hi] = ranges[level - 1];
  const N = rint(lo, hi);
  const correct = [String(N), '●'.repeat(N)];
  const maxDiff = level <= 2 ? 6 : level === 3 ? 3 : 2;
  const wrong = [];
  for (let c = 1; c <= 7; c++) {
    if (c === N || Math.abs(c - N) > maxDiff) continue;
    wrong.push(String(c), '●'.repeat(c));
  }
  return puzzle('Count is ' + N, 'Count the dots.', correct, wrong);
}

function compare(level) {
  const maxes = [5, 6, 8, 9, 10];
  const max = maxes[level - 1];
  const dir = pick(['more', 'less']);
  let T, correct, wrong;
  if (dir === 'more') { T = rint(2, max - 2); correct = range(T + 1, max); wrong = range(1, T); }
  else { T = rint(3, max - 1); correct = range(1, T - 1); wrong = range(T, max); }
  const rule = (dir === 'more' ? 'More than ' : 'Less than ') + T;
  const hint = dir === 'more' ? 'Bigger numbers are more.' : 'Smaller numbers are less.';
  return puzzle(rule, hint, toStr(correct), toStr(wrong));
}

function addsub(level) {
  const ranges = [[2, 4], [2, 5], [1, 5], [1, 5], [1, 5]];
  const [lo, hi] = ranges[level - 1];
  const N = rint(lo, hi);
  const useSub = level >= 3;
  const forms = (m) => {
    const out = [];
    for (let a = 0; a <= m; a++) { const b = m - a; if (b >= 0 && b <= 5) out.push(a + '+' + b); }
    if (useSub) for (let c = m; c <= 5; c++) { const d = c - m; if (d >= 0) out.push(c + '-' + d); }
    return out;
  };
  const correct = forms(N);
  const wrong = [];
  for (const m of [N - 2, N - 1, N + 1, N + 2]) { if (m >= 0 && m <= 5) wrong.push(...forms(m)); }
  return puzzle('Makes ' + N, 'Add or subtract to ' + N + '.', correct, wrong);
}

function teen(level) {
  const ranges = [[11, 13], [11, 14], [12, 16], [13, 18], [11, 19]];
  const [lo, hi] = ranges[level - 1];
  const T = rint(lo, hi);
  const ones = T - 10;
  const correct = ['10+' + ones, ones + '+10', String(T)];
  const wrong = [];
  for (const t of [T - 2, T - 1, T + 1, T + 2]) {
    if (t < 10 || t > 19) continue;
    wrong.push(String(t), '10+' + (t - 10));
  }
  if (ones !== 1) wrong.push(String(ones * 10 + 1)); // digit-reversal trap (14 -> 41)
  wrong.push(String(ones)); // lone-digit trap
  return puzzle('Ten and ' + ones, 'Ten and more make teens.', correct, wrong);
}

function shapes(level) {
  const R = [
    { rule: 'Round shape', hint: 'Round shapes have no corners.', correct: ['circle', 'oval', 'sphere'], wrong: ['square', 'star', 'cube', 'hexagon'] },
    { rule: 'Has corners', hint: 'Corners are pointy edges.', correct: ['square', 'star', 'cube', 'hexagon', 'diamond', 'rhombus'], wrong: ['circle', 'oval', 'sphere'] },
    { rule: 'Has 4 sides', hint: 'Count the sides: four.', correct: ['square', 'rhombus', 'diamond'], wrong: ['circle', 'star', 'hexagon', 'oval'] },
    { rule: 'Flat shape', hint: 'Flat shapes are 2D.', correct: ['circle', 'square', 'star', 'oval', 'hexagon', 'diamond', 'rhombus'], wrong: ['cube', 'cone', 'sphere', 'pyramid', 'prism'] },
    { rule: 'Solid shape', hint: 'Solid shapes are 3D.', correct: ['cube', 'cone', 'sphere', 'pyramid', 'prism'], wrong: ['circle', 'square', 'star', 'oval', 'hexagon', 'diamond'] },
  ];
  const c = R[level - 1];
  return puzzle(c.rule, c.hint, c.correct, c.wrong);
}

export function generate(topicId, level) {
  switch (topicId) {
    case 'k-counting': return counting(level);
    case 'k-compare': return compare(level);
    case 'k-addsub': return addsub(level);
    case 'k-teen': return teen(level);
    case 'k-shapes': return shapes(level);
    default: throw new Error('gradeK: unknown topicId "' + topicId + '"');
  }
}
