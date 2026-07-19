// audio-vo.js — spoken narration for K-2 developing readers.
// Plays pre-recorded WAV goal lines + encouragement via HTMLAudioElement.
// Files live in assets/vo/. The slug here MUST match the build script's slug.
const BASE = 'assets/vo/';
const cache = new Map();
let muted = false;
let current = null;

const slugify = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function setVoiceMuted(m) { muted = !!m; if (muted) stopVoice(); }
export function isVoiceMuted() { return muted; }

function get(file) {
  let a = cache.get(file);
  if (!a) { a = new Audio(BASE + file); a.preload = 'auto'; cache.set(file, a); }
  return a;
}

export function stopVoice() {
  if (current) {
    try { current.pause(); current.currentTime = 0; } catch { /* ignore */ }
    current = null;
  }
}

function play(file) {
  if (muted) return;
  stopVoice();
  const a = get(file);
  try { a.currentTime = 0; } catch { /* ignore */ }
  const p = a.play();
  if (p && p.catch) p.catch(() => {});   // ignore missing-file / gesture rejections
  current = a;
}

// Speak the level goal ("Munch every tile that is…"). Safe to call for any rule;
// silently no-ops if that rule has no audio (e.g. grades 3-4).
export function speakRule(rule) { play(`rule-${slugify(rule)}.m4a`); }

// Fixed encouragement lines: 'win' | 'perfect' | 'gameover'.
export function speakUi(name) { play(`ui-${name}.m4a`); }
