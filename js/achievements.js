// js/achievements.js — Munch Quest achievements, skins, titles + evaluate engine.
//
// All player-facing text is grade-2 reading level, short, playful, no emoji.
// Every achievement `check` is a PURE function of the read-only stats snapshot
// maintained by game.js. Checks use optional chaining + `?? 0` everywhere so a
// missing / partial stats object never throws and never unlocks at zero.
//
// Stats snapshot shape (all fields optional at read time):
//   correctMunches, wrongMunches, totalMunches, trogglesDodged, trogglesMet,
//   levelsCompleted, perfectLevels, currentStreak, bestStreak,
//   starsTotal, threeStarLevels, topicsCompleted, gradesCompleted,
//   heartsLost, gamesOver, sessionsPlayed, fastestLevelMs,
//   byGrade: { K:{levelsCompleted,starsTotal,threeStarLevels,topicsCompleted}, 1:{…}, … },
//   byCategoryMunches: { addition, subtraction, multiplication, division,
//                        counting, place, fractions, geometry, measurement, comparison },
//   skinsUnlocked, titlesUnlocked, achievementsUnlocked

// ---------------------------------------------------------------------------
// Safe stat readers (never throw, default 0, guard NaN)
// ---------------------------------------------------------------------------
const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);
const S = (s, key) => num(s?.[key]);
const G = (s, grade, key) => num(s?.byGrade?.[grade]?.[key]);
const C = (s, cat) => num(s?.byCategoryMunches?.[cat]);
const GRADE_KEYS = ['K', '1', '2', '3', '4'];

// ---------------------------------------------------------------------------
// Achievements — built with small helpers, then exported as a flat array.
// ---------------------------------------------------------------------------
export const ACHIEVEMENTS = [];

function add(a) {
  const entry = { secret: false, ...a };
  // Every achievement exposes progress(stats) -> 0..1 for the trophy room's
  // "Almost There" grouping. Threshold ladders supply a real fraction; the rest
  // default to 0/1 from their own check.
  if (typeof entry.progress !== 'function') {
    const chk = entry.check;
    entry.progress = (s) => (chk(s) ? 1 : 0);
  }
  ACHIEVEMENTS.push(entry);
}

// A rising ladder over a single numeric stat. Every threshold is > 0, so a
// ladder rung can never be true for an all-zero stats snapshot.
function ladder(category, defaultIcon, get, rows) {
  for (const r of rows) {
    const need = r.n;
    add({
      id: r.id,
      title: r.title,
      desc: r.desc,
      icon: r.icon || defaultIcon,
      tier: r.tier,
      category,
      secret: !!r.secret,
      check: (s) => get(s) >= need,
      progress: (s) => (need > 0 ? Math.min(1, get(s) / need) : 0),
    });
  }
}

// ---- Getting Started -------------------------------------------------------
add({ id: 'first-munch', title: 'First Munch!', desc: 'Munch your very first right answer.', icon: 'badge-tooth', tier: 'bronze', category: 'Getting Started', check: (s) => S(s, 'correctMunches') >= 1 });
add({ id: 'warm-up', title: 'Warm Up', desc: 'Take your first 5 munches.', icon: 'badge-tooth', tier: 'bronze', category: 'Getting Started', check: (s) => S(s, 'totalMunches') >= 5 });
add({ id: 'munch-buddy', title: 'Munch Buddy', desc: 'Munch 25 tiles in all.', icon: 'badge-tooth', tier: 'bronze', category: 'Getting Started', check: (s) => S(s, 'totalMunches') >= 25 });
add({ id: 'first-level', title: 'Level One Done', desc: 'Finish your very first level.', icon: 'badge-flag', tier: 'bronze', category: 'Getting Started', check: (s) => S(s, 'levelsCompleted') >= 1 });
add({ id: 'first-star', title: 'First Star', desc: 'Earn your very first star.', icon: 'badge-star', tier: 'bronze', category: 'Getting Started', check: (s) => S(s, 'starsTotal') >= 1 });
add({ id: 'star-start', title: 'Star Start', desc: 'Earn 3 shiny stars.', icon: 'badge-star', tier: 'bronze', category: 'Getting Started', check: (s) => S(s, 'starsTotal') >= 3 });
add({ id: 'first-perfect', title: 'No Slips!', desc: 'Beat a level with no misses.', icon: 'badge-sun', tier: 'bronze', category: 'Getting Started', check: (s) => S(s, 'perfectLevels') >= 1 });
add({ id: 'first-three-star', title: 'Three Stars!', desc: 'Get 3 stars on one level.', icon: 'badge-star', tier: 'bronze', category: 'Getting Started', check: (s) => S(s, 'threeStarLevels') >= 1 });
add({ id: 'first-topic', title: 'Topic Tamer', desc: 'Finish every level of a topic.', icon: 'badge-book', tier: 'bronze', category: 'Getting Started', check: (s) => S(s, 'topicsCompleted') >= 1 });
add({ id: 'first-dodge', title: 'Quick Feet', desc: 'Dodge your first troggle.', icon: 'badge-shield', tier: 'bronze', category: 'Getting Started', check: (s) => S(s, 'trogglesDodged') >= 1 });
add({ id: 'first-session', title: 'Welcome!', desc: 'Play Munch Quest one time.', icon: 'badge-bell', tier: 'bronze', category: 'Getting Started', check: (s) => S(s, 'sessionsPlayed') >= 1 });

// ---- Munch Mastery (correct-munch ladder) ---------------------------------
ladder('Munch Mastery', 'badge-tooth', (s) => S(s, 'correctMunches'), [
  { id: 'munch-5', n: 5, tier: 'bronze', title: 'Nibbler', desc: 'Munch 5 right answers.' },
  { id: 'munch-10', n: 10, tier: 'bronze', title: 'Snack Attack', desc: 'Munch 10 right answers.' },
  { id: 'munch-25', n: 25, tier: 'bronze', title: 'Chomp Champ', desc: 'Munch 25 right answers.' },
  { id: 'munch-50', n: 50, tier: 'bronze', title: 'Big Muncher', desc: 'Munch 50 right answers.' },
  { id: 'munch-100', n: 100, tier: 'silver', title: 'Century Muncher', desc: 'Munch 100 right answers.', icon: 'badge-flame' },
  { id: 'munch-250', n: 250, tier: 'silver', title: 'Munch Machine', desc: 'Munch 250 right answers.', icon: 'badge-flame' },
  { id: 'munch-500', n: 500, tier: 'silver', title: 'Munch Master', desc: 'Munch 500 right answers.', icon: 'badge-flame' },
  { id: 'munch-1000', n: 1000, tier: 'gold', title: 'Munch King', desc: 'Munch 1,000 right answers.', icon: 'badge-crown' },
  { id: 'munch-2500', n: 2500, tier: 'gold', title: 'Munch Wizard', desc: 'Munch 2,500 right answers.', icon: 'badge-crown' },
  { id: 'munch-5000', n: 5000, tier: 'legend', title: 'Munch Hero', desc: 'Munch 5,000 right answers.', icon: 'badge-infinity' },
  { id: 'munch-10000', n: 10000, tier: 'legend', title: 'Mega Muncher', desc: 'Munch 10,000 right answers.', icon: 'badge-infinity' },
]);
ladder('Munch Mastery', 'badge-tooth', (s) => S(s, 'totalMunches'), [
  { id: 'total-100', n: 100, tier: 'bronze', title: 'Busy Muncher', desc: 'Take 100 munches in all.' },
  { id: 'total-1000', n: 1000, tier: 'silver', title: 'Munch-a-Lot', desc: 'Take 1,000 munches in all.' },
]);

// ---- Star Collector -------------------------------------------------------
ladder('Star Collector', 'badge-star', (s) => S(s, 'starsTotal'), [
  { id: 'stars-5', n: 5, tier: 'bronze', title: 'Star Getter', desc: 'Collect 5 stars.' },
  { id: 'stars-10', n: 10, tier: 'bronze', title: 'Star Buddy', desc: 'Collect 10 stars.' },
  { id: 'stars-25', n: 25, tier: 'bronze', title: 'Star Fan', desc: 'Collect 25 stars.' },
  { id: 'stars-50', n: 50, tier: 'silver', title: 'Star Saver', desc: 'Collect 50 stars.' },
  { id: 'stars-100', n: 100, tier: 'silver', title: 'Star Hoarder', desc: 'Collect 100 stars.' },
  { id: 'stars-250', n: 250, tier: 'silver', title: 'Star Stasher', desc: 'Collect 250 stars.' },
  { id: 'stars-500', n: 500, tier: 'gold', title: 'Star Captain', desc: 'Collect 500 stars.', icon: 'badge-sun' },
  { id: 'stars-1000', n: 1000, tier: 'gold', title: 'Star Boss', desc: 'Collect 1,000 stars.', icon: 'badge-sun' },
]);
ladder('Star Collector', 'badge-sun', (s) => S(s, 'threeStarLevels'), [
  { id: 'three-star-5', n: 5, tier: 'silver', title: 'Triple Treat', desc: 'Get 3 stars on 5 levels.' },
  { id: 'three-star-25', n: 25, tier: 'gold', title: 'Star Perfecto', desc: 'Get 3 stars on 25 levels.' },
  { id: 'three-star-50', n: 50, tier: 'legend', title: 'Star Supreme', desc: 'Get 3 stars on 50 levels.', icon: 'badge-diamond' },
]);

// ---- Grade Heroes (per grade K/1/2/3/4 completion arc) --------------------
for (const g of GRADE_KEYS) {
  add({ id: `grade-${g}-starter`, title: `Grade ${g} Rookie`, desc: `Finish a level in Grade ${g}.`, icon: 'badge-flag', tier: 'bronze', category: 'Grade Heroes', check: (s) => G(s, g, 'levelsCompleted') >= 1 });
  add({ id: `grade-${g}-stars`, title: `Grade ${g} Shiner`, desc: `Earn 25 stars in Grade ${g}.`, icon: 'badge-star', tier: 'silver', category: 'Grade Heroes', check: (s) => G(s, g, 'starsTotal') >= 25 });
  add({ id: `grade-${g}-topics`, title: `Grade ${g} Explorer`, desc: `Beat 3 topics in Grade ${g}.`, icon: 'badge-book', tier: 'silver', category: 'Grade Heroes', check: (s) => G(s, g, 'topicsCompleted') >= 3 });
  add({ id: `grade-${g}-hero`, title: `Grade ${g} Hero`, desc: `Beat 4 topics in Grade ${g}.`, icon: 'badge-crown', tier: 'gold', category: 'Grade Heroes', check: (s) => G(s, g, 'topicsCompleted') >= 4 });
}

// ---- Skill Badges (per byCategoryMunches category ladder) -----------------
const SKILLS = [
  { c: 'addition', word: 'Adding', label: 'adding', icon: 'badge-target' },
  { c: 'subtraction', word: 'Minus', label: 'minus', icon: 'badge-bolt' },
  { c: 'multiplication', word: 'Times', label: 'times', icon: 'badge-brain' },
  { c: 'division', word: 'Sharing', label: 'sharing', icon: 'badge-key' },
  { c: 'counting', word: 'Counting', label: 'counting', icon: 'badge-tooth' },
  { c: 'place', word: 'Place', label: 'place value', icon: 'badge-map' },
  { c: 'fractions', word: 'Fraction', label: 'fraction', icon: 'badge-cake' },
  { c: 'geometry', word: 'Shape', label: 'shape', icon: 'badge-diamond' },
  { c: 'measurement', word: 'Measure', label: 'measuring', icon: 'badge-wave' },
  { c: 'comparison', word: 'Compare', label: 'compare', icon: 'badge-target' },
];
for (const sk of SKILLS) {
  ladder('Skill Badges', sk.icon, (s) => C(s, sk.c), [
    { id: `skill-${sk.c}-10`, n: 10, tier: 'bronze', title: `${sk.word} Fan`, desc: `Munch 10 ${sk.label} tiles.` },
    { id: `skill-${sk.c}-100`, n: 100, tier: 'silver', title: `${sk.word} Ace`, desc: `Munch 100 ${sk.label} tiles.` },
    { id: `skill-${sk.c}-500`, n: 500, tier: 'gold', title: `${sk.word} Boss`, desc: `Munch 500 ${sk.label} tiles.` },
  ]);
}

// ---- Troggle Trouble ------------------------------------------------------
ladder('Troggle Trouble', 'badge-shield', (s) => S(s, 'trogglesDodged'), [
  { id: 'dodge-10', n: 10, tier: 'bronze', title: 'Dodger', desc: 'Dodge 10 troggles.' },
  { id: 'dodge-25', n: 25, tier: 'bronze', title: 'Slick Mover', desc: 'Dodge 25 troggles.' },
  { id: 'dodge-50', n: 50, tier: 'silver', title: 'Troggle Dodger', desc: 'Dodge 50 troggles.' },
  { id: 'dodge-100', n: 100, tier: 'silver', title: 'Troggle Tamer', desc: 'Dodge 100 troggles.' },
  { id: 'dodge-250', n: 250, tier: 'silver', title: 'Troggle Tricker', desc: 'Dodge 250 troggles.' },
  { id: 'dodge-500', n: 500, tier: 'gold', title: 'Troggle Boss', desc: 'Dodge 500 troggles.' },
  { id: 'dodge-1000', n: 1000, tier: 'legend', title: 'Troggle Terror', desc: 'Dodge 1,000 troggles.', icon: 'badge-ghost' },
  { id: 'troggle-legend', n: 2000, tier: 'legend', title: 'Untouchable', desc: 'Dodge 2,000 troggles.' },
]);
ladder('Troggle Trouble', 'badge-ghost', (s) => S(s, 'trogglesMet'), [
  { id: 'met-10', n: 10, tier: 'bronze', title: 'Bumped!', desc: 'Bump into 10 troggles.' },
  { id: 'met-100', n: 100, tier: 'silver', title: 'Troggle Pal', desc: 'Meet 100 troggles.' },
]);

// ---- Dedication (streaks / sessions / grind) ------------------------------
ladder('Dedication', 'badge-flame', (s) => S(s, 'bestStreak'), [
  { id: 'streak-5', n: 5, tier: 'bronze', title: 'On a Roll', desc: 'Munch 5 right in a row.' },
  { id: 'streak-10', n: 10, tier: 'bronze', title: 'Hot Streak', desc: 'Munch 10 right in a row.' },
  { id: 'streak-15', n: 15, tier: 'silver', title: 'Combo Kid', desc: 'Munch 15 right in a row.' },
  { id: 'streak-25', n: 25, tier: 'silver', title: 'Streak Star', desc: 'Munch 25 right in a row.' },
  { id: 'streak-40', n: 40, tier: 'gold', title: 'Streak Boss', desc: 'Munch 40 right in a row.' },
]);
ladder('Dedication', 'badge-bell', (s) => S(s, 'sessionsPlayed'), [
  { id: 'sessions-3', n: 3, tier: 'bronze', title: 'Coming Back', desc: 'Play 3 times.' },
  { id: 'sessions-10', n: 10, tier: 'silver', title: 'Regular', desc: 'Play 10 times.' },
  { id: 'sessions-25', n: 25, tier: 'silver', title: 'Super Fan', desc: 'Play 25 times.' },
  { id: 'sessions-50', n: 50, tier: 'gold', title: 'True Fan', desc: 'Play 50 times.' },
]);
ladder('Dedication', 'badge-flag', (s) => S(s, 'levelsCompleted'), [
  { id: 'levels-5', n: 5, tier: 'bronze', title: 'Level Fiver', desc: 'Finish 5 levels.' },
  { id: 'levels-10', n: 10, tier: 'bronze', title: 'Level Ten', desc: 'Finish 10 levels.' },
  { id: 'levels-25', n: 25, tier: 'silver', title: 'Level Grinder', desc: 'Finish 25 levels.' },
  { id: 'levels-100', n: 100, tier: 'gold', title: 'Level Legend', desc: 'Finish 100 levels.' },
]);

// ---- Legends (hard + secret) ----------------------------------------------
add({ id: 'speed-demon', title: 'Speed Star', desc: 'Beat a level in 30 seconds.', icon: 'badge-clock', tier: 'gold', category: 'Legends', check: (s) => { const t = S(s, 'fastestLevelMs'); return t > 0 && t <= 30000; } });
add({ id: 'stars-mega', title: 'Star Titan', desc: 'Collect 2,500 stars.', icon: 'badge-sun', tier: 'gold', category: 'Legends', check: (s) => S(s, 'starsTotal') >= 2500 });
add({ id: 'troggle-master', title: 'Troggle Titan', desc: 'Dodge 5,000 troggles.', icon: 'badge-ghost', tier: 'gold', category: 'Legends', check: (s) => S(s, 'trogglesDodged') >= 5000 });
add({ id: 'marathon', title: 'Math Marathoner', desc: 'Play 100 times.', icon: 'badge-tree', tier: 'gold', category: 'Legends', check: (s) => S(s, 'sessionsPlayed') >= 100 });
add({ id: 'all-grades', title: 'Grand Champion', desc: 'Finish all 5 grades. Wow!', icon: 'badge-crown', tier: 'legend', category: 'Legends', secret: true, check: (s) => S(s, 'gradesCompleted') >= 5 });
add({ id: 'perfect-run', title: 'Perfect Pro', desc: 'Get 100 no-miss levels.', icon: 'badge-diamond', tier: 'legend', category: 'Legends', secret: true, check: (s) => S(s, 'perfectLevels') >= 100 });
add({ id: 'streak-50', title: 'Streak Wizard', desc: 'Munch 50 right in a row.', icon: 'badge-infinity', tier: 'legend', category: 'Legends', secret: true, check: (s) => S(s, 'bestStreak') >= 50 });
add({ id: 'speed-flash', title: 'Lightning Munch', desc: 'Beat a level in 15 seconds.', icon: 'badge-bolt', tier: 'legend', category: 'Legends', secret: true, check: (s) => { const t = S(s, 'fastestLevelMs'); return t > 0 && t <= 15000; } });
add({ id: 'munch-master-legend', title: 'Munch Legend', desc: 'Munch 25,000 right answers.', icon: 'badge-infinity', tier: 'legend', category: 'Legends', secret: true, check: (s) => S(s, 'correctMunches') >= 25000 });
add({ id: 'perfect-grade', title: 'Star Perfect', desc: '3-star 25 levels in one grade.', icon: 'badge-sun', tier: 'legend', category: 'Legends', secret: true, check: (s) => GRADE_KEYS.some((g) => G(s, g, 'threeStarLevels') >= 25) });
add({ id: 'collector', title: 'Badge Hoarder', desc: 'Unlock 100 badges. Amazing!', icon: 'badge-crown', tier: 'legend', category: 'Legends', secret: true, check: (s) => S(s, 'achievementsUnlocked') >= 100 });
add({ id: 'rainbow-legend', title: 'Rainbow Ruler', desc: 'Finish all grades and 100 3-star levels.', icon: 'badge-rainbow', tier: 'legend', category: 'Legends', secret: true, check: (s) => S(s, 'gradesCompleted') >= 5 && S(s, 'threeStarLevels') >= 100 });

// ---------------------------------------------------------------------------
// SKINS — exactly the contract ids. classic is default (unlock:null); the rest
// spread across escalating difficulty so kids earn a skin quickly.
// ---------------------------------------------------------------------------
export const SKINS = [
  { id: 'classic', name: 'Classic Muncher', unlock: null },
  { id: 'astro', name: 'Astro Muncher', unlock: 'first-level' },
  { id: 'knight', name: 'Knight Muncher', unlock: 'stars-25' },
  { id: 'pirate', name: 'Pirate Muncher', unlock: 'munch-100' },
  { id: 'robo', name: 'Robo Muncher', unlock: 'dodge-50' },
  { id: 'dino', name: 'Dino Muncher', unlock: 'skill-addition-100' },
  { id: 'wizard', name: 'Wizard Muncher', unlock: 'streak-15' },
  { id: 'chef', name: 'Chef Muncher', unlock: 'levels-25' },
  { id: 'ninja', name: 'Ninja Muncher', unlock: 'stars-500' },
  { id: 'royal', name: 'Royal Muncher', unlock: 'grade-2-hero' },
  { id: 'superhero', name: 'Super Muncher', unlock: 'all-grades' },
  { id: 'rainbow', name: 'Rainbow Muncher', unlock: 'rainbow-legend' },
];

// ---------------------------------------------------------------------------
// TITLES — rookie is default (unlock:null); the rest gated on achievements.
// ---------------------------------------------------------------------------
export const TITLES = [
  { id: 'rookie', name: 'Number Nibbler', unlock: null },
  { id: 'snacker', name: 'Snack Sergeant', unlock: 'munch-100' },
  { id: 'hoarder', name: 'Star Hoarder', unlock: 'stars-100' },
  { id: 'tamer', name: 'Troggle Tamer', unlock: 'dodge-100' },
  { id: 'combo', name: 'Combo Star', unlock: 'streak-25' },
  { id: 'k-grad', name: 'Grade K Grad', unlock: 'grade-K-hero' },
  { id: 'knight-title', name: 'Number Knight', unlock: 'munch-1000' },
  { id: 'captain', name: 'Star Captain', unlock: 'stars-500' },
  { id: 'terror', name: 'Troggle Terror', unlock: 'dodge-500' },
  { id: 'marathoner', name: 'Math Marathoner', unlock: 'sessions-50' },
  { id: 'perfecto', name: 'Perfect Pro', unlock: 'perfect-run' },
  { id: 'speedy', name: 'Speed Star', unlock: 'speed-demon' },
  { id: 'champ', name: 'Grand Champ', unlock: 'all-grades' },
  { id: 'ruler', name: 'Rainbow Ruler', unlock: 'rainbow-legend' },
];

// ---------------------------------------------------------------------------
// Engine — returns newly unlocked achievement objects (not already unlocked).
// Safe against a missing/partial stats object and any throwing check.
// ---------------------------------------------------------------------------
export function evaluateAchievements(stats, unlockedIds) {
  const owned =
    unlockedIds instanceof Set
      ? unlockedIds
      : new Set(Array.isArray(unlockedIds) ? unlockedIds : []);
  const s = stats || {};
  const newly = [];
  for (const a of ACHIEVEMENTS) {
    if (owned.has(a.id)) continue;
    let ok = false;
    try {
      ok = !!a.check(s);
    } catch (_e) {
      ok = false;
    }
    if (ok) newly.push(a);
  }
  return newly;
}

// Convenience lookups (handy for the trophy room / reward screens).
export function getAchievement(id) {
  return ACHIEVEMENTS.find((a) => a.id === id) || null;
}
