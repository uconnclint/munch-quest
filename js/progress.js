// progress.js — central place where stats change, achievements unlock, toasts pop.
import { ACHIEVEMENTS, SKINS, TITLES, evaluateAchievements } from './achievements.js';
import { sprite } from './art.js';
import { playSfx } from './audio.js';
import * as save from './save.js';

export function stats() {
  return save.loadSave().stats;
}

export function bump(field, n = 1) {
  const s = stats();
  s[field] = (s[field] ?? 0) + n;
  save.persist();
}

export function setMax(field, value) {
  const s = stats();
  if (value > (s[field] ?? 0)) { s[field] = value; save.persist(); }
}

export function setMinPositive(field, value) {
  const s = stats();
  if (value > 0 && ((s[field] ?? 0) === 0 || value < s[field])) { s[field] = value; save.persist(); }
}

function recomputeUnlockCounts() {
  const ids = save.unlockedIds();
  const s = stats();
  s.skinsUnlocked = SKINS.filter(k => !k.unlock || ids.has(k.unlock)).length;
  s.titlesUnlocked = TITLES.filter(t => !t.unlock || ids.has(t.unlock)).length;
  s.achievementsUnlocked = ids.size;
}

// Evaluate all achievement conditions against current stats; unlock + toast the new ones.
export function checkAchievements() {
  const newly = evaluateAchievements(stats(), save.unlockedIds());
  if (!newly.length) return [];
  for (const a of newly) save.unlockAchievement(a.id);
  recomputeUnlockCounts();
  // A new unlock might satisfy a meta-achievement ("unlock 10 badges") — one more pass.
  const chained = evaluateAchievements(stats(), save.unlockedIds());
  for (const a of chained) save.unlockAchievement(a.id);
  if (chained.length) recomputeUnlockCounts();
  save.persist();
  const all = [...newly, ...chained];
  queueToasts(all);
  return all;
}

export function unlockedSkins() {
  const ids = save.unlockedIds();
  return SKINS.filter(k => !k.unlock || ids.has(k.unlock)).map(k => k.id);
}

export function unlockedTitles() {
  const ids = save.unlockedIds();
  return TITLES.filter(t => !t.unlock || ids.has(t.unlock)).map(t => t.id);
}

export function achievementById(id) {
  return ACHIEVEMENTS.find(a => a.id === id);
}

// ---------- Toast queue (staggered so simultaneous unlocks don't stack chaos) ----------
const toastQueue = [];
let toastTimer = null;

function queueToasts(achievements) {
  toastQueue.push(...achievements);
  if (!toastTimer) drainToast();
}

function drainToast() {
  const a = toastQueue.shift();
  if (!a) { toastTimer = null; return; }
  showToast(a);
  toastTimer = setTimeout(drainToast, 1400);
}

function showToast(a) {
  const host = document.getElementById('toasts');
  if (!host) return;
  playSfx('achievement');
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `
    <div class="toast-ico">${sprite(a.icon, { tier: a.tier })}</div>
    <div>
      <div class="toast-kicker">Badge earned</div>
      <div class="toast-title"></div>
      <div class="toast-desc"></div>
    </div>`;
  el.querySelector('.toast-title').textContent = a.title;
  el.querySelector('.toast-desc').textContent = a.desc;
  host.appendChild(el);
  setTimeout(() => el.remove(), 4300);
}
