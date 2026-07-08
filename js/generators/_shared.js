// _shared.js — pure helpers shared by every grade generator.
// No imports, no side effects, no randomness at module scope.
// All functions are safe to call any number of times.

export function rint(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }

export function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

export function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}

export function range(lo, hi) {
  const o = [];
  for (let i = lo; i <= hi; i++) o.push(i);
  return o;
}

export function uniq(a) { return Array.from(new Set(a)); }

export function toStr(a) { return a.map((x) => String(x)); }

// Draw `n` items from `pool`, maximizing distinctness: it empties a shuffled
// copy of the pool before repeating, so the first min(n, pool.size) picks are
// all distinct. With a pool of >= 2 items this guarantees >= 2 distinct picks.
export function fill(pool, n) {
  const out = [];
  let bag = [];
  while (out.length < n) {
    if (bag.length === 0) bag = shuffle(pool.slice());
    out.push(bag.pop());
  }
  return out;
}

// Assemble a contract-valid puzzle from a correct pool and a wrong pool.
// Guarantees: exactly 30 tiles, 6..10 correct, >= 2 distinct correct texts,
// every text is a string of 1..7 chars, correct+incorrect both present,
// and no text is simultaneously in the correct and wrong sets.
export function puzzle(rule, hint, correctPool, wrongPool) {
  const clean = (arr) => uniq(arr.map(String)).filter((t) => t.length >= 1 && t.length <= 7);
  const cp = clean(correctPool);
  const cset = new Set(cp);
  const wp = clean(wrongPool).filter((t) => !cset.has(t));
  if (cp.length < 2) throw new Error(`puzzle "${rule}": needs >=2 distinct correct texts, got ${cp.length}`);
  if (wp.length < 1) throw new Error(`puzzle "${rule}": needs >=1 wrong text, got 0`);
  const nCorrect = rint(6, 10);
  const tiles = fill(cp, nCorrect).map((t) => ({ text: t, correct: true }))
    .concat(fill(wp, 30 - nCorrect).map((t) => ({ text: t, correct: false })));
  return { rule, hint, tiles: shuffle(tiles) };
}
