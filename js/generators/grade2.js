// grade2.js — Grade 2 generators.
// Domains covered: OA (add/subtract, even/odd), NBT (place value, skip count),
// MD (money), G (shape attributes).
import { rint, pick, uniq, toStr, puzzle } from './_shared.js';

export const gradeMeta = { id: '2', label: 'Grade 2', tagline: 'Hundreds & Coins' };

export const topics = [
  {
    id: '2-add', title: 'Number Blends', category: 'addition',
    skill: 'Add and subtract within 20',
    standard: '2.OA.B.2',
    standardText: 'Fluently add and subtract within 20 using mental strategies.',
    levels: 5,
  },
  {
    id: '2-evenodd', title: 'Even Odd Chomp', category: 'counting',
    skill: 'Tell even numbers from odd numbers',
    standard: '2.OA.C.3',
    standardText: 'Determine whether a group of objects (up to 20) has an odd or even number of members.',
    levels: 5,
  },
  {
    id: '2-place', title: 'Place Value Pro', category: 'place',
    skill: 'Find hundreds, tens, and ones',
    standard: '2.NBT.A.1',
    standardText: 'Understand that the three digits of a three-digit number represent hundreds, tens, and ones.',
    levels: 5,
  },
  {
    id: '2-skip', title: 'Skip Count Snack', category: 'counting',
    skill: 'Skip count by 5s, 10s, and 100s',
    standard: '2.NBT.A.2',
    standardText: 'Count within 1000; skip-count by 5s, 10s, and 100s.',
    levels: 5,
  },
  {
    id: '2-money', title: 'Coin Muncher', category: 'measurement',
    skill: 'Know coin values in cents',
    standard: '2.MD.C.8',
    standardText: 'Solve word problems involving dollar bills, quarters, dimes, nickels, and pennies.',
    levels: 5,
  },
  {
    id: '2-shapes', title: 'Shape Attributes', category: 'geometry',
    skill: 'Sort shapes by sides and faces',
    standard: '2.G.A.1',
    standardText: 'Recognize and draw shapes having specified attributes, such as a given number of angles or equal faces.',
    levels: 5,
  },
];

function addSub(level) {
  const ranges = [[6, 12], [8, 14], [10, 16], [12, 18], [13, 20]];
  const [lo, hi] = ranges[level - 1];
  const N = rint(lo, hi);
  const forms = (m) => {
    const out = [];
    for (let a = 1; a < m; a++) { const b = m - a; if (a <= 12 && b <= 12 && b >= 1) out.push(a + '+' + b); }
    for (let c = m + 1; c <= 20; c++) { const d = c - m; if (d >= 1) out.push(c + '-' + d); }
    return out;
  };
  const correct = forms(N); // forms() already mixes + and -
  if (level >= 3) correct.push(String(N)); // bare-value equivalent
  const offs = level <= 2 ? [1, 2, 3] : [1, 2];
  const wrong = [];
  for (const k of offs) for (const m of [N - k, N + k]) if (m >= 2) wrong.push(...forms(m));
  return puzzle('Equals ' + N, 'Add or subtract to ' + N + '.', correct, wrong);
}

function evenOdd(level) {
  const maxes = [20, 30, 50, 80, 100];
  const max = maxes[level - 1];
  const dir = pick(['even', 'odd']);
  const want = dir === 'even' ? 0 : 1;
  const correct = [], wrong = [];
  for (let n = 1; n <= max; n++) (n % 2 === want ? correct : wrong).push(n);
  const rule = dir === 'even' ? 'Even numbers' : 'Odd numbers';
  const hint = dir === 'even' ? 'Even ends 0,2,4,6,8.' : 'Odd ends 1,3,5,7,9.';
  return puzzle(rule, hint, toStr(correct), toStr(wrong));
}

function place(level) {
  const places = level <= 2 ? ['h'] : level === 3 ? ['t'] : ['h', 't', 'o'];
  const place = pick(places);
  const D = place === 'h' ? rint(1, 9) : rint(0, 9);
  const withDigit = () => {
    const h = place === 'h' ? D : rint(1, 9);
    const t = place === 't' ? D : rint(0, 9);
    const o = place === 'o' ? D : rint(0, 9);
    return h * 100 + t * 10 + o;
  };
  const digitAt = (n) => (place === 'h' ? Math.floor(n / 100) : place === 't' ? Math.floor(n / 10) % 10 : n % 10);
  const cs = new Set(); let g = 0;
  while (cs.size < 12 && g++ < 400) cs.add(withDigit());
  const ws = new Set(); g = 0;
  while (ws.size < 24 && g++ < 800) { const n = rint(100, 999); if (digitAt(n) !== D) ws.add(n); }
  const label = place === 'h' ? 'hundreds' : place === 't' ? 'tens' : 'ones';
  return puzzle(D + ' ' + label, 'Check the ' + label + ' digit.', toStr([...cs]), toStr([...ws]));
}

function skip(level) {
  const conf = [[10, 100], [5, 100], [10, 300], [25, 300], [100, 1000]];
  const [step, max] = conf[level - 1];
  const correct = [];
  for (let n = step; n <= max; n += step) correct.push(n);
  const ws = new Set(); let g = 0;
  while (ws.size < 24 && g++ < 4000) { const n = rint(1, max); if (n % step !== 0) ws.add(n); }
  return puzzle('Count by ' + step + 's', 'Skip count by ' + step + '.', toStr(correct), toStr([...ws]));
}

function money(level) {
  const coinSets = [[1, 5, 10], [1, 5, 10, 25], [1, 5, 10, 25, 50], [1, 5, 10, 25, 50, 100], [1, 5, 10, 25, 50, 100]];
  const coins = coinSets[level - 1];
  const seen = new Set(coins);
  const cap = level >= 4 ? 120 : 60;
  const wrong = [];
  for (let n = 1; n <= cap; n++) if (!seen.has(n)) wrong.push(n);
  return puzzle('Coin values', 'Pick real coin amounts in cents.', toStr(coins), toStr(wrong));
}

function shapes(level) {
  const R = [
    { rule: 'Round shape', hint: 'Round shapes have no corners.', correct: ['circle', 'oval', 'sphere'], wrong: ['square', 'star', 'cube', 'hexagon', 'pyramid'] },
    { rule: 'Has 4 sides', hint: 'Four straight sides.', correct: ['square', 'rhombus', 'diamond'], wrong: ['circle', 'oval', 'star', 'hexagon', 'sphere'] },
    { rule: 'Solid shape', hint: 'Solid shapes are 3D.', correct: ['cube', 'cone', 'sphere', 'pyramid', 'prism'], wrong: ['circle', 'square', 'oval', 'star', 'hexagon', 'diamond', 'rhombus'] },
    { rule: 'Flat shape', hint: 'Flat shapes are 2D.', correct: ['circle', 'square', 'oval', 'star', 'hexagon', 'diamond', 'rhombus'], wrong: ['cube', 'cone', 'sphere', 'pyramid', 'prism'] },
    { rule: 'Has corners', hint: 'Corners are pointy edges.', correct: ['square', 'star', 'cube', 'hexagon', 'diamond', 'rhombus', 'pyramid'], wrong: ['circle', 'oval', 'sphere'] },
  ];
  const c = R[level - 1];
  return puzzle(c.rule, c.hint, uniq(c.correct), uniq(c.wrong));
}

export function generate(topicId, level) {
  switch (topicId) {
    case '2-add': return addSub(level);
    case '2-evenodd': return evenOdd(level);
    case '2-place': return place(level);
    case '2-skip': return skip(level);
    case '2-money': return money(level);
    case '2-shapes': return shapes(level);
    default: throw new Error('grade2: unknown topicId "' + topicId + '"');
  }
}
