// js/audio.js — Munch Quest WebAudio synth engine (zero assets).
//
// Cheerful chiptune sound built entirely from oscillators + noise buffers.
// Designed for iPad Safari + classroom Chromebooks:
//   - The AudioContext is created/resumed ONLY inside initAudio(), which the
//     app calls from a real user gesture (tap/click). iOS requires this.
//   - Uses webkitAudioContext as a fallback and NEVER throws if WebAudio is
//     missing (Node, locked-down browsers) — every export becomes a no-op.
//   - No harsh/piercing tones: master gain ~0.5, music tucked under sfx at
//     ~0.15, and sustained sine voices stay <= ~1.6kHz for young ears.
//
// Public API (see CONTRACTS.md → "CONTRACT: js/audio.js").

/* ------------------------------------------------------------------ *
 *  Module state
 * ------------------------------------------------------------------ */

let ctx = null;            // the AudioContext, or null when unavailable
let master = null;         // master gain -> destination (~0.5)
let musicOut = null;       // music bus  -> master (~0.15, ducks under sfx)
let sfxOut = null;         // sfx bus    -> master (~0.9)
let noiseBuffer = null;    // shared 1s white-noise buffer for percussion/bursts

let sfxMuted = false;
let musicMuted = false;

const MASTER_LEVEL = 0.5;
const MUSIC_LEVEL = 0.15;
const SFX_LEVEL = 0.9;

// Music scheduler (lookahead pattern — "A Tale of Two Clocks").
let musicTimer = null;     // setInterval id
let currentTrack = null;   // 'menu' | 'game' | 'boss' | null
let stepIndex = 0;         // 0..15
let nextStepTime = 0;      // ctx time of the next 16th-note step
const LOOKAHEAD = 0.1;     // schedule this many seconds ahead (100ms)
const TICK_MS = 25;        // how often the JS timer wakes up

/* ------------------------------------------------------------------ *
 *  Note frequency table (equal-tempered, A4 = 440)
 * ------------------------------------------------------------------ */

const NOTE = {
  C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.00, A3: 220.00, B3: 246.94,
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00, B5: 987.77,
  C6: 1046.50,
};

/* ------------------------------------------------------------------ *
 *  SFX recipe table
 *
 *  Each recipe is an array of "events". An event is either a tone
 *  (oscillator) or a noise burst, offset by `t` seconds from trigger:
 *    tone : { t, type, freq, endFreq?, dur, gain, attack? }
 *    noise: { t, noise:true, freq?, dur, gain }
 *  Keep everything < 700ms except level-win and fanfare.
 * ------------------------------------------------------------------ */

const SFX = {
  // Tiny footstep tick as the muncher hops a cell.
  'move': [
    { t: 0, type: 'square', freq: 240, dur: 0.045, gain: 0.14 },
  ],

  // Rising happy blip — "yum!".
  'munch-good': [
    { t: 0.00, type: 'square',   freq: 660, endFreq: 990,  dur: 0.09, gain: 0.30 },
    { t: 0.07, type: 'triangle', freq: 990, endFreq: 1320, dur: 0.11, gain: 0.26 },
  ],

  // Soft descending "womp" — a gentle nope, never punishing.
  'munch-bad': [
    { t: 0.00, type: 'triangle', freq: 330, endFreq: 150, dur: 0.22, gain: 0.26 },
    { t: 0.00, type: 'sine',     freq: 165, endFreq: 90,  dur: 0.24, gain: 0.14 },
  ],

  // Goofy boing when a troggle bonks the muncher (silly, not scary).
  'troggle-hit': [
    { t: 0.00, type: 'square', freq: 400, endFreq: 120, dur: 0.16, gain: 0.26 },
    { t: 0.12, type: 'square', freq: 130, endFreq: 220, dur: 0.10, gain: 0.20 },
    { t: 0.00, noise: true,    freq: 800, dur: 0.06, gain: 0.10 },
  ],

  // A troggle pops onto the grid — comical rising wobble.
  'troggle-spawn': [
    { t: 0.00, type: 'triangle', freq: 180, endFreq: 360, dur: 0.16, gain: 0.20 },
    { t: 0.14, type: 'square',   freq: 300, endFreq: 240, dur: 0.10, gain: 0.16 },
    { t: 0.00, noise: true,      freq: 1200, dur: 0.05, gain: 0.08 },
  ],

  // Short victory arpeggio: C-E-G-C (bright major).
  'level-win': [
    { t: 0.00, type: 'square',   freq: NOTE.C5, dur: 0.12, gain: 0.30 },
    { t: 0.11, type: 'square',   freq: NOTE.E5, dur: 0.12, gain: 0.30 },
    { t: 0.22, type: 'square',   freq: NOTE.G5, dur: 0.12, gain: 0.30 },
    { t: 0.33, type: 'triangle', freq: NOTE.C6, dur: 0.30, gain: 0.32 },
    { t: 0.33, noise: true,      freq: 5000,    dur: 0.20, gain: 0.05 },
  ],

  // Gentle "aww" descending run when a level is lost — soft, encouraging.
  'level-lose': [
    { t: 0.00, type: 'triangle', freq: NOTE.C5, dur: 0.14, gain: 0.24 },
    { t: 0.13, type: 'triangle', freq: NOTE.A4, dur: 0.14, gain: 0.24 },
    { t: 0.26, type: 'triangle', freq: NOTE.F4, dur: 0.14, gain: 0.24 },
    { t: 0.39, type: 'triangle', freq: NOTE.C4, dur: 0.28, gain: 0.26 },
  ],

  // Game over — a touch longer/lower than level-lose, still kind.
  'game-over': [
    { t: 0.00, type: 'triangle', freq: NOTE.G4, dur: 0.18, gain: 0.24 },
    { t: 0.16, type: 'triangle', freq: NOTE.E4, dur: 0.18, gain: 0.24 },
    { t: 0.32, type: 'triangle', freq: NOTE.C4, dur: 0.18, gain: 0.24 },
    { t: 0.48, type: 'sine',     freq: NOTE.G3, dur: 0.36, gain: 0.18 },
  ],

  // A single sparkly star ping.
  'star': [
    { t: 0.00, type: 'triangle', freq: NOTE.C6, endFreq: 1568, dur: 0.12, gain: 0.24 },
    { t: 0.05, type: 'sine',     freq: 1568, dur: 0.12, gain: 0.14 },
  ],

  // Achievement earned — sparkly ascending flourish.
  'achievement': [
    { t: 0.00, type: 'triangle', freq: NOTE.E5, dur: 0.09, gain: 0.24 },
    { t: 0.08, type: 'triangle', freq: NOTE.A5, dur: 0.09, gain: 0.24 },
    { t: 0.16, type: 'triangle', freq: NOTE.C6, dur: 0.10, gain: 0.24 },
    { t: 0.24, type: 'sine',     freq: 1319, dur: 0.20, gain: 0.20 },
    { t: 0.24, noise: true,      freq: 4500, dur: 0.16, gain: 0.05 },
  ],

  // Something unlocked — magical ascending glide + shimmer.
  'unlock': [
    { t: 0.00, type: 'triangle', freq: NOTE.C5, endFreq: NOTE.C6, dur: 0.24, gain: 0.24 },
    { t: 0.18, type: 'sine',     freq: 1319, dur: 0.20, gain: 0.18 },
    { t: 0.20, noise: true,      freq: 5000, dur: 0.18, gain: 0.05 },
  ],

  // Tiny UI tick.
  'ui-click': [
    { t: 0, type: 'square', freq: 880, dur: 0.03, gain: 0.13 },
  ],

  // Slightly brighter two-tick for a confirmed selection.
  'ui-select': [
    { t: 0.00, type: 'square', freq: 660, dur: 0.03, gain: 0.13 },
    { t: 0.03, type: 'square', freq: 990, dur: 0.04, gain: 0.13 },
  ],

  // Three short beeps + one higher "go!" beep.
  'countdown': [
    { t: 0.00, type: 'square', freq: 660, dur: 0.10, gain: 0.24 },
    { t: 0.15, type: 'square', freq: 660, dur: 0.10, gain: 0.24 },
    { t: 0.30, type: 'square', freq: 660, dur: 0.10, gain: 0.24 },
    { t: 0.45, type: 'square', freq: 990, dur: 0.18, gain: 0.28 },
  ],

  // ~2s triumphant fanfare: arpeggio build + held major chord + sparkle.
  'fanfare': [
    { t: 0.00, type: 'square',   freq: NOTE.C5, dur: 0.15, gain: 0.30 },
    { t: 0.15, type: 'square',   freq: NOTE.E5, dur: 0.15, gain: 0.30 },
    { t: 0.30, type: 'square',   freq: NOTE.G5, dur: 0.15, gain: 0.30 },
    { t: 0.45, type: 'square',   freq: NOTE.C6, dur: 0.25, gain: 0.32 },
    { t: 0.75, type: 'square',   freq: NOTE.G5, dur: 0.15, gain: 0.28 },
    { t: 0.90, type: 'square',   freq: NOTE.C6, dur: 0.15, gain: 0.30 },
    { t: 1.05, type: 'triangle', freq: 1319,    dur: 0.60, gain: 0.28 },
    // sustained major chord bed under the melody's final note
    { t: 1.05, type: 'triangle', freq: NOTE.C5, dur: 0.90, gain: 0.15 },
    { t: 1.05, type: 'triangle', freq: NOTE.G5, dur: 0.90, gain: 0.15 },
    { t: 1.05, type: 'sine',     freq: NOTE.C6, dur: 0.90, gain: 0.13 },
    { t: 1.10, noise: true,      freq: 5000,    dur: 0.40, gain: 0.05 },
  ],

  // A heart is lost — soft descending blip (distinct from munch-bad).
  'heart-lost': [
    { t: 0.00, type: 'triangle', freq: NOTE.B4, endFreq: NOTE.D4, dur: 0.18, gain: 0.24 },
    { t: 0.09, type: 'sine',     freq: NOTE.D4, endFreq: NOTE.G3, dur: 0.16, gain: 0.13 },
  ],
};

// Every valid sfx name — derived from the recipe table itself so it can
// never drift out of sync with the sounds actually defined above.
export const SFX_NAMES = Object.keys(SFX);

/* ------------------------------------------------------------------ *
 *  Music pattern table — 16-step patterns, bright C major.
 *  Each track: bass + lead melody + soft noise percussion.
 * ------------------------------------------------------------------ */

const MUSIC = {
  // Relaxed, welcoming loop for menus (C - G - Am - F).
  menu: {
    bpm: 104,
    bassType: 'triangle',
    leadType: 'triangle',
    bass: ['C3', null, null, null, 'G3', null, null, null, 'A3', null, null, null, 'F3', null, null, null],
    lead: ['E5', null, 'G5', null, 'D5', null, 'B4', null, 'C5', null, 'E5', null, 'A4', null, 'C5', null],
    perc: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0],
  },

  // Bouncy, playful in-game loop — faster, walking bass, chirpy lead.
  game: {
    bpm: 140,
    bassType: 'square',
    leadType: 'square',
    bass: ['C3', null, 'C3', null, 'G3', null, 'G3', null, 'A3', null, 'A3', null, 'F3', null, 'G3', null],
    lead: ['C5', 'E5', 'G5', 'E5', 'C5', 'G5', 'E5', 'C5', 'A4', 'C5', 'E5', 'C5', 'F5', 'A5', 'G5', 'E5'],
    perc: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1],
  },

  // Driving boss loop — punchy low bass, busier hats, still major/friendly.
  boss: {
    bpm: 126,
    bassType: 'square',
    leadType: 'square',
    bass: ['C3', null, 'C3', 'C3', 'A3', null, 'A3', 'A3', 'F3', null, 'F3', 'F3', 'G3', null, 'G3', 'G3'],
    lead: ['G5', null, 'E5', null, 'C5', null, 'E5', null, 'F5', null, 'A5', null, 'G5', null, 'E5', 'G5'],
    perc: [1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1],
  },
};

/* ------------------------------------------------------------------ *
 *  Low-level synth helpers
 * ------------------------------------------------------------------ */

// Grab the AudioContext constructor across environments, or null.
function getACConstructor() {
  if (typeof window !== 'undefined') {
    return window.AudioContext || window.webkitAudioContext || null;
  }
  if (typeof globalThis !== 'undefined' && globalThis.AudioContext) {
    return globalThis.AudioContext;
  }
  return null;
}

// iOS can leave / return the context to 'suspended'; nudge it back to life.
function ensureRunning() {
  if (ctx && ctx.state === 'suspended' && typeof ctx.resume === 'function') {
    try { ctx.resume(); } catch (e) { /* ignore */ }
  }
}

function makeNoiseBuffer() {
  const len = Math.max(1, Math.floor(ctx.sampleRate * 1));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  return buf;
}

// A single oscillator voice with a click-free exponential envelope.
// exponentialRampToValueAtTime cannot target 0, so we floor everything
// at 0.0001 and start from there.
function tone(when, opts) {
  if (!ctx) return;
  const type = opts.type || 'square';
  const freq = opts.freq;
  const dur = opts.dur != null ? opts.dur : 0.15;
  const gain = opts.gain != null ? opts.gain : 0.3;
  const attack = opts.attack != null ? opts.attack : 0.006;
  const out = opts.out || sfxOut;

  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(Math.max(freq, 0.0001), when);
  if (opts.endFreq) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(opts.endFreq, 0.0001), when + dur);
  }

  const peak = Math.max(gain, 0.0001);
  g.gain.setValueAtTime(0.0001, when);
  g.gain.exponentialRampToValueAtTime(peak, when + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, when + dur);

  osc.connect(g);
  g.connect(out);
  osc.start(when);
  osc.stop(when + dur + 0.03);
}

// A filtered white-noise burst (percussion, sparkle, comedic texture).
function noise(when, opts) {
  if (!ctx || !noiseBuffer) return;
  const dur = opts.dur != null ? opts.dur : 0.12;
  const gain = opts.gain != null ? opts.gain : 0.15;
  const out = opts.out || sfxOut;

  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;
  const g = ctx.createGain();
  g.gain.setValueAtTime(Math.max(gain, 0.0001), when);
  g.gain.exponentialRampToValueAtTime(0.0001, when + dur);

  if (opts.freq) {
    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.value = opts.freq;
    filt.Q.value = 0.8;
    src.connect(filt);
    filt.connect(g);
  } else {
    src.connect(g);
  }
  g.connect(out);
  src.start(when);
  src.stop(when + dur + 0.03);
}

// Play one SFX recipe (array of events) starting at absolute time `when`.
function playRecipe(recipe, when) {
  for (let i = 0; i < recipe.length; i++) {
    const ev = recipe[i];
    if (ev.noise) noise(when + ev.t, ev);
    else tone(when + ev.t, ev);
  }
}

/* ------------------------------------------------------------------ *
 *  Music step sequencer
 * ------------------------------------------------------------------ */

function stepDuration() {
  const bpm = MUSIC[currentTrack].bpm;
  return (60 / bpm) / 4; // one 16th note
}

// Schedule every voice for one step of the current pattern.
function scheduleStep(step, when) {
  const p = MUSIC[currentTrack];
  const sd = stepDuration();

  const b = p.bass[step];
  if (b) tone(when, { type: p.bassType, freq: NOTE[b], dur: sd * 1.8, gain: 0.22, out: musicOut });

  const l = p.lead[step];
  if (l) tone(when, { type: p.leadType, freq: NOTE[l], dur: sd * 1.4, gain: 0.15, out: musicOut });

  if (p.perc[step]) noise(when, { freq: 5000, dur: 0.05, gain: 0.10, out: musicOut });
}

// Lookahead loop: fill the schedule up to LOOKAHEAD seconds into the future.
function scheduler() {
  if (!ctx || !currentTrack) return;
  while (nextStepTime < ctx.currentTime + LOOKAHEAD) {
    scheduleStep(stepIndex, nextStepTime);
    nextStepTime += stepDuration();
    stepIndex = (stepIndex + 1) % 16;
  }
}

/* ------------------------------------------------------------------ *
 *  Public API
 * ------------------------------------------------------------------ */

// Create/resume the audio graph. Call from a user gesture. Safe to call twice.
export function initAudio() {
  if (ctx) { ensureRunning(); return; }
  const AC = getACConstructor();
  if (!AC) return; // WebAudio unavailable — stay a silent no-op engine.

  try {
    ctx = new AC();
  } catch (e) {
    ctx = null;
    return;
  }

  master = ctx.createGain();
  master.gain.value = MASTER_LEVEL;
  master.connect(ctx.destination);

  musicOut = ctx.createGain();
  musicOut.gain.value = musicMuted ? 0.0001 : MUSIC_LEVEL;
  musicOut.connect(master);

  sfxOut = ctx.createGain();
  sfxOut.gain.value = SFX_LEVEL;
  sfxOut.connect(master);

  noiseBuffer = makeNoiseBuffer();
  ensureRunning();
}

export function playSfx(name) {
  if (!ctx || sfxMuted) return;
  const recipe = SFX[name];
  if (!recipe) return;
  ensureRunning();
  playRecipe(recipe, ctx.currentTime + 0.001);
}

export function startMusic(track) {
  if (!ctx || !MUSIC[track]) return;
  ensureRunning();

  // Already looping this exact track — nothing to do.
  if (currentTrack === track && musicTimer) return;

  const switching = !!musicTimer;
  currentTrack = track;
  stepIndex = 0;
  nextStepTime = ctx.currentTime + 0.05;

  // Clean (click-free) switch: briefly dip the bus, then bring it back.
  if (musicOut) {
    const now = ctx.currentTime;
    const target = musicMuted ? 0.0001 : MUSIC_LEVEL;
    musicOut.gain.cancelScheduledValues(now);
    musicOut.gain.setValueAtTime(Math.max(musicOut.gain.value, 0.0001), now);
    if (switching) {
      musicOut.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);
      musicOut.gain.exponentialRampToValueAtTime(target, now + 0.09);
    } else {
      musicOut.gain.exponentialRampToValueAtTime(target, now + 0.06);
    }
  }

  if (!musicTimer) musicTimer = setInterval(scheduler, TICK_MS);
  scheduler();
}

export function stopMusic() {
  if (musicTimer) {
    clearInterval(musicTimer);
    musicTimer = null;
  }
  currentTrack = null;

  // Ramp the bus down so no note is cut off mid-cycle (no click), then
  // restore the level (in silence) so the next startMusic is instant.
  if (ctx && musicOut) {
    const now = ctx.currentTime;
    const target = musicMuted ? 0.0001 : MUSIC_LEVEL;
    musicOut.gain.cancelScheduledValues(now);
    musicOut.gain.setValueAtTime(Math.max(musicOut.gain.value, 0.0001), now);
    musicOut.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
    musicOut.gain.setValueAtTime(target, now + 0.12);
  }
}

export function setSfxMuted(m) {
  sfxMuted = !!m;
}

export function setMusicMuted(m) {
  musicMuted = !!m;
  if (ctx && musicOut) {
    const now = ctx.currentTime;
    const target = musicMuted ? 0.0001 : MUSIC_LEVEL;
    musicOut.gain.cancelScheduledValues(now);
    musicOut.gain.setValueAtTime(Math.max(musicOut.gain.value, 0.0001), now);
    musicOut.gain.exponentialRampToValueAtTime(target, now + 0.05);
  }
}

export function isSfxMuted() {
  return sfxMuted;
}

export function isMusicMuted() {
  return musicMuted;
}
