// grade4.js — Grade 4 generators.
// Domains covered: OA (factors/multiples/primes), NBT (compare big numbers, multiply),
// NF (equivalent fractions), MD (measurement unit sizes).
import { rint, pick, uniq, toStr, puzzle } from './_shared.js';

export const gradeMeta = { id: '4', label: 'Grade 4', tagline: 'Factors & Fractions' };

export const topics = [
  {
    id: '4-factors', title: 'Factor Feast', category: 'multiplication',
    skill: 'Find factors, multiples, and primes',
    standard: '4.OA.B.4',
    standardText: 'Find factor pairs for numbers 1-100, recognize multiples, and tell if a number is prime or composite.',
    levels: 5,
  },
  {
    id: '4-compare', title: 'Big Number Battle', category: 'comparison',
    skill: 'Compare big numbers',
    standard: '4.NBT.A.2',
    standardText: 'Read, write, and compare multi-digit whole numbers using >, =, and < based on the value of each digit.',
    levels: 5,
  },
  {
    id: '4-multiply', title: 'Mega Multiply', category: 'multiplication',
    skill: 'Multiply bigger numbers',
    standard: '4.NBT.B.5',
    standardText: 'Multiply a whole number of up to four digits by a one-digit number, and multiply two two-digit numbers.',
    levels: 5,
  },
  {
    id: '4-fractions', title: 'Equal Fractions', category: 'fractions',
    skill: 'Make equal fractions',
    standard: '4.NF.A.1',
    standardText: 'Recognize and generate equivalent fractions, explaining why a/b equals (n x a)/(n x b).',
    levels: 5,
  },
  {
    id: '4-measure', title: 'Measure Up', category: 'measurement',
    skill: 'Compare measurement unit sizes',
    standard: '4.MD.A.1',
    standardText: 'Know relative sizes of measurement units (km, m, cm; kg, g; hr, min, sec) within one system.',
    levels: 5,
  },
];

function isPrime(n) {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
  return true;
}

function factors(level) {
  if (level <= 2) {
    const m = pick(level === 1 ? [2, 3, 4, 5] : [3, 4, 6, 7]);
    const max = level === 1 ? 40 : 80;
    const correct = [], seen = new Set();
    for (let n = m; n <= max; n += m) { correct.push(n); seen.add(n); }
    const ws = new Set(); let g = 0;
    while (ws.size < 24 && g++ < 3000) { const n = rint(2, max); if (!seen.has(n)) ws.add(n); }
    return puzzle('Multiples of ' + m, 'Count by ' + m + '.', toStr(correct), toStr([...ws]));
  }
  if (level === 3) {
    const N = pick([24, 36, 48, 60]);
    const correct = [], wrong = [];
    for (let d = 1; d <= N; d++) (N % d === 0 ? correct : wrong).push(d);
    return puzzle('Factors of ' + N, 'Divides ' + N + ' evenly.', toStr(correct), toStr(wrong));
  }
  const max = level === 4 ? 40 : 60;
  const correct = [], wrong = [];
  for (let n = 2; n <= max; n++) (isPrime(n) ? correct : wrong).push(n);
  return puzzle('Prime numbers', 'A prime has just 2 factors.', toStr(correct), toStr(wrong));
}

function compare(level) {
  const maxes = [1000, 5000, 9999, 50000, 999999];
  const max = maxes[level - 1];
  const dir = pick(['more', 'less']);
  const T = rint(Math.floor(max * 0.3), Math.floor(max * 0.7));
  const correct = [], wrong = [];
  const seen = new Set(); let g = 0;
  while ((correct.length < 12 || wrong.length < 24) && g++ < 6000) {
    const n = rint(1, max); if (seen.has(n)) continue; seen.add(n);
    const ok = dir === 'more' ? n > T : n < T;
    if (ok) { if (correct.length < 12) correct.push(n); }
    else if (wrong.length < 24) wrong.push(n);
  }
  for (const off of [1, 2, 3]) {
    const w = dir === 'more' ? T - off : T + off;
    const c = dir === 'more' ? T + off : T - off;
    if (w >= 1 && w <= max) wrong.push(w);
    if (c >= 1 && c <= max) correct.push(c);
  }
  const rule = (dir === 'more' ? 'More than ' : 'Less than ') + T;
  return puzzle(rule, 'Compare place by place.', toStr(correct), toStr(wrong));
}

function multiply(level) {
  const conf = [
    { aLo: 2, aHi: 9, bLo: 2, bHi: 9 },
    { aLo: 10, aHi: 20, bLo: 2, bHi: 6 },
    { aLo: 10, aHi: 30, bLo: 2, bHi: 8 },
    { aLo: 11, aHi: 30, bLo: 3, bHi: 12 },
    { aLo: 12, aHi: 40, bLo: 5, bHi: 20 },
  ][level - 1];
  const map = new Map();
  for (let a = conf.aLo; a <= conf.aHi; a++) for (let b = conf.bLo; b <= conf.bHi; b++) {
    const s = a + '×' + b; if (s.length > 7) continue;
    const p = a * b; if (!map.has(p)) map.set(p, new Set());
    map.get(p).add(s);
  }
  const cands = [...map.entries()].filter(([, set]) => set.size >= 2).map(([p]) => p);
  const N = pick(cands);
  const correct = [...map.get(N)];
  correct.push(String(N)); // bare-value equivalent
  for (let d = 2; d <= 9; d++) { const n = N * d; const s = n + '÷' + d; if (n <= 9999 && s.length <= 7) correct.push(s); } // division equivalents
  const wrong = [];
  for (const s of [...map.get(N)]) {
    const [a, b] = s.split('×').map(Number);
    if (a % 10 === 0) wrong.push((a / 10) + '×' + b); // dropped-zero place-value trap
    if (b % 10 === 0) wrong.push(a + '×' + (b / 10));
    wrong.push(a + '+' + b); // added-instead trap
  }
  const near = Math.max(3, Math.round(N * 0.08));
  for (const [p, set] of map) if (p !== N && Math.abs(p - N) <= near) {
    wrong.push(...set);
    for (let d = 2; d <= 9; d++) { const n = p * d; const s = n + '÷' + d; if (n <= 9999 && s.length <= 7) wrong.push(s); } // near-miss quotients
  }
  return puzzle('Equals ' + N, 'Multiply the numbers.', uniq(correct), uniq(wrong));
}

function fractions(level) {
  const pool = level <= 1 ? [[1, 2], [1, 3]]
    : level === 2 ? [[1, 3], [1, 4], [2, 3]]
      : level === 3 ? [[2, 3], [3, 4], [1, 6]]
        : level === 4 ? [[3, 4], [2, 5], [3, 5]]
          : [[2, 5], [3, 5], [5, 6]];
  const [p, q] = pick(pool);
  const correct = [];
  for (let k = 1; k * q <= 12; k++) correct.push((k * p) + '/' + (k * q));
  const wrong = [];
  for (let den = 2; den <= 12; den++) for (let num = 1; num < den; num++) {
    if (num * q !== p * den) wrong.push(num + '/' + den);
  }
  return puzzle('Equal to ' + p + '/' + q, 'Equal fractions match.', correct, wrong);
}

function measure(level) {
  const conf = [
    { unit: 'in', thr: 12, max: 36, dir: 'more', eq: '1ft', step: 1 },
    { unit: 'cm', thr: 100, max: 300, dir: 'more', eq: '1m', step: 10 },
    { unit: 'min', thr: 60, max: 180, dir: 'more', eq: '1hr', step: 5 },
    { unit: 'g', thr: 1000, max: 2500, dir: 'less', eq: '1kg', step: 100 },
    { unit: 'in', thr: 24, max: 60, dir: 'more', eq: '2ft', step: 1 },
  ][level - 1];
  const { unit, thr, max, dir, eq, step } = conf;
  const correct = [], wrong = [];
  for (let v = step; v <= max; v += step) {
    const ok = dir === 'more' ? v > thr : v < thr;
    (ok ? correct : wrong).push(v + unit);
  }
  const rule = (dir === 'more' ? 'More than ' : 'Under ') + eq;
  return puzzle(rule, eq + ' = ' + thr + ' ' + unit + '.', correct, wrong);
}

export function generate(topicId, level) {
  switch (topicId) {
    case '4-factors': return factors(level);
    case '4-compare': return compare(level);
    case '4-multiply': return multiply(level);
    case '4-fractions': return fractions(level);
    case '4-measure': return measure(level);
    default: throw new Error('grade4: unknown topicId "' + topicId + '"');
  }
}
