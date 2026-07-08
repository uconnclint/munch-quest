# MUNCH QUEST — Build Contracts (single source of truth)

A polished, Number-Munchers-inspired math arcade game for grades K-4, aligned to the
Connecticut Core Standards for Mathematics (CT adopted CCSS-M codes verbatim, e.g. `3.OA.C.7`).
Targets iPads and Chromebooks: touch + keyboard, landscape-first responsive, static files only.

## Tech rules (ALL modules)
- Plain ES modules (`export` / `import`), **no build step, no npm, no external libraries, no network requests** (Google Fonts are loaded from index.html only — never from JS).
- **No emoji anywhere** — all imagery is inline SVG from `js/art.js`.
- Every module must be syntactically valid standalone: `node --check <file>` must pass.
- No `Date.now()` misuse for logic correctness is fine; localStorage access ONLY in `js/save.js`.
- Kid-safe content. Reading level: grade 2 max for all player-facing text. Short words, playful tone.

## File layout
```
index.html            (core team)
css/styles.css        (core team)
js/main.js            (core team — bootstrap, screen router)
js/game.js            (core team — grid engine, muncher, troggles, level loop)
js/screens.js         (core team — title, grade/topic select, trophy room, HUD, level-end)
js/save.js            (core team — persistence)
js/particles.js       (core team)
js/curriculum.js      (CURRICULUM AGENT — aggregates generators, exports GRADES + generatePuzzle)
js/generators/gradeK.js, grade1.js, grade2.js, grade3.js, grade4.js  (CURRICULUM AGENT)
js/achievements.js    (ACHIEVEMENTS AGENT — definitions + evaluate engine + rewards)
js/art.js             (ART AGENT — SVG sprite library)
js/audio.js           (AUDIO AGENT — WebAudio synth, zero assets)
ART_PROMPTS.md        (ART-PROMPTS AGENT — image-generator prompt spec)
```

## Game rules (context for all agents)
- 6 columns × 5 rows = **30 tiles** per puzzle. Muncher walks the grid; player munches tiles
  matching the level rule ("Multiples of 3"). Munching a wrong tile costs a heart (3 hearts).
  Troggles (enemies) roam; touching one costs a heart. Munch all correct tiles → level complete.
- Each topic has **5 levels** of rising difficulty. 3-star rating per level:
  3★ = no mistakes & no hearts lost, 2★ = one slip, 1★ = completed.
- Rewards: stars per level, 100+ achievements (badges in a Trophy Room), unlockable muncher
  skins, player titles. Everything persisted in localStorage.

## Art direction (shared aesthetic — everyone follows this)
- Mood: "Saturday-morning arcade" — chunky, rounded, friendly, saturated. NOT corporate flat.
- Palette (CSS vars already fixed — use these exact values in SVG art):
  - Deep space navy bg: `#141b3c`, panel navy `#1e2752`, line `#39437e`
  - Muncher lime: `#8ee000`, dark lime `#5aa000`
  - Star gold: `#ffc933`, amber `#ff9d1f`
  - Danger coral: `#ff5470`, troggle purple `#b06bff`, troggle orange `#ff8b3d`
  - Sky cyan: `#3fd4ff`, correct green flash `#4be36e`
  - Paper cream (text on dark): `#fff6e5`
- Shapes: fat rounded strokes, big eyes, no gradients-as-crutch (subtle 2-stop gradients OK),
  every character readable at 48px.
- Fonts (index.html loads them): display `"Lilita One"`, body `"Nunito"` — do not load fonts in JS.

---

## CONTRACT: js/curriculum.js  (+ js/generators/*.js)

```js
// curriculum.js
export const GRADES = [
  {
    id: 'K', label: 'Kindergarten', tagline: 'Count & Compare',
    topics: [
      {
        id: 'k-counting',              // kebab, unique across ALL grades
        title: 'Munchy Counting',      // fun, kid-facing, <= 22 chars
        skill: 'Count dots and match numbers',   // kid-facing, grade-2 reading level
        standard: 'K.CC.B.4',          // CT Core code
        standardText: 'Understand the relationship between numbers and quantities…', // official wording (may trim to <= 160 chars)
        category: 'counting',          // EXACTLY one of: counting, comparison, addition, subtraction,
                                       // place, multiplication, division, fractions, geometry, measurement
                                       // (must match achievements.js byCategoryMunches keys)
        levels: 5,
      },
      // 4–6 topics per grade
    ],
  },
  // grades K, 1, 2, 3, 4 — in that order
];

// Returns a fresh random puzzle every call. level is 1..5.
export function generatePuzzle(topicId, level) {
  return {
    rule: 'Multiples of 3',            // headline, <= 26 chars, kid-facing
    hint: 'Count by threes: 3, 6, 9…', // one short helper sentence
    tiles: [ { text: '12', correct: true }, /* … exactly 30 … */ ],
  };
}
```

Hard requirements:
- Exactly 30 tiles; **shuffled**; correct count between 6 and 10 inclusive.
- `text` is a string, **max 7 characters** (e.g. `'13-6'`, `'3×4'`, `'1/2'`, `'47'`). Use `×` and `÷`
  characters, not `*` `/`. Fractions as `'3/4'` are the one `/` exception.
- Distractors must be plausible (near-misses, off-by-one, common misconceptions), never
  ambiguous — each tile must be provably correct or incorrect under the rule.
- Level 1→5 scales difficulty within the standard (bigger numbers, more distractors that are
  near-misses, mixed formats). K tiles may use repeated-symbol counting like `'●●●'` (max 7 chars,
  use `●` U+25CF only) — that is the ONLY non-alphanumeric tile style allowed.
- Every generator must be pure-random-safe: calling it 1000× never throws and always satisfies
  the invariants above. Include a self-check helper `validatePuzzle(p)` in curriculum.js
  (exported) that throws with a clear message on violation — core team runs it in dev.
- Topics per grade must cover ≥ 4 distinct CT Core domains where the grade has them
  (e.g. Grade 3: OA, NBT, NF, MD/G). Verify each code + wording via the standards MCP
  (jurisdiction "Connecticut") — do not invent codes.

## CONTRACT: js/achievements.js

```js
export const SKINS = [
  { id: 'classic', name: 'Classic Muncher', unlock: null },            // default
  { id: 'astro',   name: 'Astro Muncher',  unlock: 'ach-id-here' },    // unlocked by that achievement
  // 10–14 skins total; art.js will render by skin id
];

export const TITLES = [
  { id: 'rookie', name: 'Number Nibbler', unlock: null },
  // 12+ titles gated on achievements
];

export const ACHIEVEMENTS = [
  {
    id: 'first-munch',              // kebab, unique
    title: 'First Munch!',          // <= 24 chars, fun
    desc: 'Munch your very first correct answer.',  // <= 70 chars, kid-facing
    icon: 'badge-tooth',            // an icon name that art.js exposes (see icon list below)
    tier: 'bronze',                 // bronze | silver | gold | legend
    category: 'Getting Started',    // groups the trophy room
    secret: false,                  // secret ones show ??? until unlocked
    check: (s) => s.correctMunches >= 1,   // pure function of stats snapshot
  },
  // 110+ total
];

// Returns array of newly unlocked achievement objects (not previously in unlockedIds Set).
export function evaluateAchievements(stats, unlockedIds) { /* … */ }
```

Stats snapshot shape (read-only; game.js maintains it):
```js
{
  correctMunches, wrongMunches, totalMunches, trogglesDodged, trogglesMet,
  levelsCompleted, perfectLevels, currentStreak, bestStreak,        // streak = correct munches in a row
  starsTotal, threeStarLevels, topicsCompleted, gradesCompleted,    // topicCompleted = all 5 levels ≥1★
  heartsLost, gamesOver, sessionsPlayed, fastestLevelMs,
  byGrade: { K: { levelsCompleted, starsTotal, threeStarLevels, topicsCompleted }, … },
  byCategoryMunches: { addition, subtraction, multiplication, division, counting, place, fractions, geometry, measurement, comparison },
  skinsUnlocked, titlesUnlocked, achievementsUnlocked,
}
```
- Spread across categories: Getting Started, Munch Mastery, Star Collector, Grade Heroes (per
  grade), Skill Badges (per math category), Troggle Trouble, Dedication, Legends (hard/secret).
- Icon names must come from the shared icon list (below). Balance tiers: ~40% bronze, 30%
  silver, 20% gold, 10% legend.

## CONTRACT: js/art.js  (SVG sprite library)

```js
// Returns an SVG string (starts with '<svg', includes viewBox, no width/height attrs,
// no external refs, no <script>). Safe to inject with innerHTML.
export function sprite(name, opts = {}) { /* … */ }
export const SPRITE_NAMES = [ /* every valid name */ ];
```

Required names:
- `logo` — full "MUNCH QUEST" wordmark with character, viewBox ~ 600×220.
- Muncher: `muncher` with `opts.pose` ∈ `idle | munch | hurt | celebrate` and
  `opts.skin` ∈ skin ids from achievements.js (`classic, astro, …` — coordinate: use skins
  `classic, astro, knight, wizard, pirate, robo, dino, royal, ninja, chef, superhero, rainbow`).
  Skins recolor/accessorize the same base body so all poses work for all skins.
- Troggles: `troggle-reggie` (purple, straight-line stomper), `troggle-bashful` (orange, shy
  wanderer), `troggle-smartie` (cyan, chaser), `troggle-worker` (coral, tile-changer) —
  `opts.pose` ∈ `walk | menace`.
- UI icons (24×24 viewBox, single-color friendly via `currentColor` where sensible):
  `icon-star, icon-star-empty, icon-heart, icon-heart-empty, icon-trophy, icon-lock,
  icon-play, icon-pause, icon-home, icon-sound-on, icon-sound-off, icon-back, icon-gem,
  icon-crown, icon-medal, icon-book, icon-arrow-up, icon-arrow-down, icon-arrow-left,
  icon-arrow-right, icon-munch-btn, icon-settings, icon-check, icon-cross, icon-sparkle`
- Badge icons for achievements (48×48 viewBox, chunky, tier-tintable via
  `opts.tier` → bronze `#c9803a` / silver `#c8d4e8` / gold `#ffc933` / legend `#b06bff` accents):
  `badge-tooth, badge-star, badge-shield, badge-rocket, badge-flame, badge-brain, badge-clock,
  badge-target, badge-bolt, badge-heart, badge-diamond, badge-crown, badge-book, badge-planet,
  badge-cake, badge-ghost, badge-key, badge-map, badge-mountain, badge-rainbow, badge-sun,
  badge-moon, badge-wave, badge-tree, badge-cup, badge-bell, badge-flag, badge-gift,
  badge-hat, badge-infinity`
- Decorative: `bg-hills` (wide parallax footer strip), `tile-crumbs` (munched-tile crumbs).

## CONTRACT: js/audio.js  (WebAudio, zero assets)

```js
export function initAudio() {}        // call on first user gesture; safe to call twice
export function playSfx(name) {}      // silently no-op before init or when muted
export function startMusic(track) {}  // track: 'menu' | 'game' | 'boss'  (looping, layered synth)
export function stopMusic() {}
export function setSfxMuted(m) {}  export function setMusicMuted(m) {}
export function isSfxMuted() {}    export function isMusicMuted() {}
```
Sfx names: `move, munch-good, munch-bad, troggle-hit, troggle-spawn, level-win, level-lose,
game-over, star, achievement, ui-click, ui-select, countdown, fanfare, heart-lost, unlock`.
- Cheerful chip-tune character; short (< 700ms except fanfare/level-win); no harsh frequencies
  (kids + classroom!). Master gain ~0.5. Music must be pleasant on loop and duck under sfx.

## CONTRACT: ART_PROMPTS.md
A standalone markdown spec the user feeds to an image generator to produce final art.
For EVERY visual asset in the game (logo, muncher poses × 12 skins, 4 troggles, 30 badges,
UI icon set, backgrounds, title screen key art, trophy-room backdrop):
- One numbered section per asset: filename to save as, dimensions/aspect, transparent-bg or not,
  and a rich, self-contained prompt paragraph (style, palette hexes from Art Direction above,
  pose, mood, "no text" flags, consistent-character description repeated verbatim so a
  generator keeps the muncher on-model across prompts).
- Include a global "Style Bible" section at top (repeatable style suffix string) and a
  consistent character sheet description for the Muncher and each Troggle.
