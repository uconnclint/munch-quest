// save.js — the only module allowed to touch localStorage.
const KEY = 'munchquest-save-v1';

const DEFAULT_STATS = () => ({
  correctMunches: 0, wrongMunches: 0, totalMunches: 0,
  trogglesDodged: 0, trogglesMet: 0,
  levelsCompleted: 0, perfectLevels: 0,
  currentStreak: 0, bestStreak: 0,
  starsTotal: 0, threeStarLevels: 0, topicsCompleted: 0, gradesCompleted: 0,
  heartsLost: 0, gamesOver: 0, sessionsPlayed: 0, fastestLevelMs: 0,
  byGrade: {},
  byCategoryMunches: {},
  skinsUnlocked: 1, titlesUnlocked: 1, achievementsUnlocked: 0,
});

const DEFAULT_SAVE = () => ({
  version: 1,
  player: { skin: 'classic', title: 'rookie' },
  stars: {},                 // { [topicId]: { [level]: 0-3 } }
  unlocked: {},              // { [achievementId]: timestampMs }
  seenAchievements: {},      // ids the player has viewed in trophy room
  stats: DEFAULT_STATS(),
  settings: { sfx: true, music: true, voice: true, relaxed: false },
  flags: { tutorialSeen: false },
});

let cache = null;

function storageGet() {
  try { return localStorage.getItem(KEY); } catch { return null; }
}
function storageSet(v) {
  try { localStorage.setItem(KEY, v); } catch { /* private mode / quota — play on in memory */ }
}

export function loadSave() {
  if (cache) return cache;
  const raw = storageGet();
  const base = DEFAULT_SAVE();
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      cache = {
        ...base, ...parsed,
        player: { ...base.player, ...parsed.player },
        stats: { ...base.stats, ...parsed.stats,
          byGrade: { ...(parsed.stats?.byGrade || {}) },
          byCategoryMunches: { ...(parsed.stats?.byCategoryMunches || {}) } },
        settings: { ...base.settings, ...parsed.settings },
        flags: { ...base.flags, ...parsed.flags },
        stars: parsed.stars || {},
        unlocked: parsed.unlocked || {},
        seenAchievements: parsed.seenAchievements || {},
      };
    } catch { cache = base; }
  } else {
    cache = base;
  }
  return cache;
}

let saveTimer = null;
export function persist() {
  if (!cache) return;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => storageSet(JSON.stringify(cache)), 120);
}

export function getStars(topicId, level) {
  const s = loadSave();
  return s.stars[topicId]?.[level] ?? 0;
}

export function setStars(topicId, level, stars) {
  const s = loadSave();
  s.stars[topicId] = s.stars[topicId] || {};
  if (stars > (s.stars[topicId][level] ?? 0)) s.stars[topicId][level] = stars;
  persist();
}

export function topicStarTotal(topicId, levels = 5) {
  let t = 0;
  for (let l = 1; l <= levels; l++) t += getStars(topicId, l);
  return t;
}

export function isTopicComplete(topicId, levels = 5) {
  for (let l = 1; l <= levels; l++) if (getStars(topicId, l) < 1) return false;
  return true;
}

export function unlockAchievement(id) {
  const s = loadSave();
  if (!s.unlocked[id]) {
    s.unlocked[id] = Date.now();
    s.stats.achievementsUnlocked = Object.keys(s.unlocked).length;
    persist();
    return true;
  }
  return false;
}

export function unlockedIds() {
  return new Set(Object.keys(loadSave().unlocked));
}

export function bumpGradeStat(gradeId, field, amount = 1) {
  const s = loadSave();
  const g = s.stats.byGrade[gradeId] = s.stats.byGrade[gradeId] ||
    { levelsCompleted: 0, starsTotal: 0, threeStarLevels: 0, topicsCompleted: 0 };
  g[field] = (g[field] ?? 0) + amount;
  persist();
}

export function bumpCategory(category, amount = 1) {
  const s = loadSave();
  s.stats.byCategoryMunches[category] = (s.stats.byCategoryMunches[category] ?? 0) + amount;
  persist();
}

export function resetProgress() {
  cache = DEFAULT_SAVE();
  cache.stats.sessionsPlayed = 1;
  storageSet(JSON.stringify(cache));
}
