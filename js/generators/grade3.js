// grade3.js — Grade 3 generators.
// Domains covered: OA (multiply, divide), NBT (rounding), NF (equivalent fractions),
// MD (area = length x width).
import { rint, pick, uniq, toStr, puzzle } from './_shared.js';

export const gradeMeta = { id: '3', label: 'Grade 3', tagline: 'Times & Thirds' };

export const topics = [
  {
    id: '3-multiply', title: 'Times Table Feast', category: 'multiplication',
    skill: 'Multiply facts within 100',
    standard: '3.OA.C.7',
    standardText: 'Fluently multiply and divide within 100; know from memory all products of two one-digit numbers.',
    levels: 5,
  },
  {
    id: '3-division', title: 'Divide & Devour', category: 'division',
    skill: 'Divide facts within 100',
    standard: '3.OA.A.3',
    standardText: 'Use multiplication and division within 100 to solve problems with equal groups and arrays.',
    levels: 5,
  },
  {
    id: '3-round', title: 'Rounding Rush', category: 'place',
    skill: 'Round to the nearest 10 or 100',
    standard: '3.NBT.A.1',
    standardText: 'Use place value understanding to round whole numbers to the nearest 10 or 100.',
    levels: 5,
  },
  {
    id: '3-fractions', title: 'Fraction Frenzy', category: 'fractions',
    skill: 'Find equal fractions',
    standard: '3.NF.A.3',
    standardText: 'Explain equivalence of fractions in special cases, and compare fractions by reasoning about their size.',
    levels: 5,
  },
  {
    id: '3-area', title: 'Area Attack', category: 'measurement',
    skill: 'Find area with length times width',
    standard: '3.MD.C.7',
    standardText: 'Relate area to the operations of multiplication and addition.',
    levels: 5,
  },
];

function productMap(maxF, cap) {
  const map = new Map();
  for (let a = 2; a <= maxF; a++) for (let b = a; b <= maxF; b++) {
    const p = a * b; if (p > cap) continue;
    if (!map.has(p)) map.set(p, []);
    map.get(p).push(a + '×' + b);
  }
  return map;
}

function multiply(level) {
  const caps = [25, 36, 50, 81, 100];
  const maxFs = [6, 8, 9, 12, 12];
  const map = productMap(maxFs[level - 1], caps[level - 1]);
  const cands = [...map.entries()].filter(([, arr]) => arr.length >= 2).map(([p]) => p);
  const N = pick(cands);
  const correct = map.get(N).slice();
  if (level >= 4) correct.push(String(N)); // bare-value equivalent
  for (let d = 2; d <= 12; d++) { const n = N * d; const s = n + '÷' + d; if (n <= 100 && s.length <= 7) correct.push(s); } // division equivalents
  const wrong = [];
  const near = Math.max(2, Math.round(N * 0.15));
  for (const [p, arr] of map) if (p !== N && Math.abs(p - N) <= near) {
    wrong.push(...arr);
    for (let d = 2; d <= 12; d++) { const n = p * d; const s = n + '÷' + d; if (n <= 100 && s.length <= 7) wrong.push(s); } // near-miss quotients
  }
  for (const s of map.get(N)) { const [a, b] = s.split('×').map(Number); wrong.push(a + '+' + b); } // added-instead trap
  return puzzle('Equals ' + N, 'Multiply the two numbers.', correct, wrong);
}

function division(level) {
  const dmaxs = [6, 8, 10, 12, 12];
  const qmaxs = [6, 8, 9, 10, 12];
  const dmax = dmaxs[level - 1];
  const N = rint(2, qmaxs[level - 1]);
  const quo = (q) => {
    const out = [];
    for (let d = 2; d <= dmax; d++) { const n = q * d; if (n <= 100) out.push(n + '÷' + d); }
    return out;
  };
  const times = (v) => {
    const out = [];
    for (let a = 1; a <= v; a++) { if (v % a === 0) { const b = v / a; if (a <= b) out.push(a + '×' + b); } }
    return out;
  };
  const correct = quo(N).concat(times(N)); // mix ÷ and × equivalents
  if (level >= 3) correct.push(String(N)); // bare-value equivalent
  const wrong = [];
  for (const off of [-2, -1, 1, 2]) { const q = N + off; if (q >= 1) { wrong.push(...quo(q)); wrong.push(...times(q)); } }
  return puzzle('Equals ' + N, 'Divide to make ' + N + '.', correct, wrong);
}

function round(level) {
  const nearest = level <= 3 ? 10 : 100;
  const maxMult = nearest === 10 ? (level <= 2 ? 9 : 90) : 9;
  const T = rint(2, maxMult) * nearest;
  const correct = [], wrong = [];
  const lo = Math.max(1, T - nearest), hi = T + nearest;
  for (let n = lo; n <= hi; n++) (Math.round(n / nearest) * nearest === T ? correct : wrong).push(n);
  return puzzle('Rounds to ' + T, 'Round to nearest ' + nearest + '.', toStr(correct), toStr(wrong));
}

function fractions(level) {
  const pool = level <= 1 ? [[1, 2]]
    : level === 2 ? [[1, 2], [1, 3]]
      : level === 3 ? [[1, 3], [1, 4]]
        : level === 4 ? [[2, 3], [3, 4]]
          : [[2, 3], [3, 4], [2, 5]];
  const [p, q] = pick(pool);
  const correct = [];
  for (let k = 1; k * q <= 12; k++) correct.push((k * p) + '/' + (k * q));
  const wrong = [];
  for (let den = 2; den <= 12; den++) for (let num = 1; num < den; num++) {
    if (num * q !== p * den) wrong.push(num + '/' + den); // value != base
  }
  return puzzle('Equal to ' + p + '/' + q, 'Same size fractions.', correct, wrong);
}

function area(level) {
  const caps = [12, 20, 36, 48, 72];
  const maxFs = [6, 8, 9, 12, 12];
  const map = productMap(maxFs[level - 1], caps[level - 1]);
  const cands = [...map.entries()].filter(([, arr]) => arr.length >= 2).map(([p]) => p);
  const A = pick(cands);
  const correct = map.get(A).slice();
  for (let d = 2; d <= 12; d++) { const n = A * d; const s = n + '÷' + d; if (n <= 99 && s.length <= 7) correct.push(s); } // division equivalents
  const wrong = [];
  for (const s of map.get(A)) { const [a, b] = s.split('×').map(Number); wrong.push(a + '+' + b); } // perimeter/sum confusion
  const near = Math.max(2, Math.round(A * 0.12));
  for (const [p, arr] of map) if (p !== A && Math.abs(p - A) <= near) {
    wrong.push(...arr);
    for (let d = 2; d <= 12; d++) { const n = p * d; const s = n + '÷' + d; if (n <= 99 && s.length <= 7) wrong.push(s); } // near-miss quotients
  }
  return puzzle('Area is ' + A, 'Area = length × width.', uniq(correct), uniq(wrong));
}

export function generate(topicId, level) {
  switch (topicId) {
    case '3-multiply': return multiply(level);
    case '3-division': return division(level);
    case '3-round': return round(level);
    case '3-fractions': return fractions(level);
    case '3-area': return area(level);
    default: throw new Error('grade3: unknown topicId "' + topicId + '"');
  }
}
