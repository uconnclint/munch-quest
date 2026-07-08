// art.js — final-art layer: serves generated PNG art where it exists,
// falls back to the hand-built SVG library (art-svg.js) for everything else
// (badge glyphs and most small UI icons stay SVG — the PNG set stubbed those).
// PNGs are wrapped in an <svg><image> shell so all CSS that sizes/filters
// `svg` elements keeps working unchanged.
import { sprite as svgSprite, SPRITE_NAMES } from './art-svg.js';

export { SPRITE_NAMES };

const BASE = 'assets/';

function wrap(file, w, h) {
  return `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" role="img">` +
    `<image href="${BASE}${file}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet"/></svg>`;
}

// Small UI icons where the generated PNG is a real glyph. Only the FILLED
// star/heart: the generated "empty" variants are dark outlines that vanish
// on the navy UI, so those stay SVG.
const PNG_ICONS = new Set(['icon-star', 'icon-heart']);

const MUNCHER_POSES = new Set(['idle', 'munch', 'hurt', 'celebrate']);
const TROGGLE_POSES = new Set(['walk', 'menace']);
const TROGGLES = new Set(['troggle-reggie', 'troggle-bashful', 'troggle-smartie', 'troggle-worker']);

// ---------- Frame animation (sprite sequences) ----------
// assets/anim/manifest.json maps animation keys to frame counts, e.g.
//   { "muncher-classic-idle": 4, "troggle-reggie-walk": 4 }
// Frames live at assets/anim/<key>-f1.png … -fN.png. Coverage may be partial:
// anything not in the manifest simply stays a static sprite.
let ANIMS = null;

export async function loadAnimManifest() {
  try {
    const res = await fetch(`${BASE}anim/manifest.json`, { cache: 'no-cache' });
    ANIMS = res.ok ? await res.json() : {};
  } catch { ANIMS = {}; }
}

export function animFrames(key) {
  const n = ANIMS?.[key];
  if (!Number.isInteger(n) || n < 2) return null;
  return Array.from({ length: n }, (_, i) => `${BASE}anim/${key}-f${i + 1}.png`);
}

export function sprite(name, opts = {}) {
  if (name === 'muncher') {
    const pose = MUNCHER_POSES.has(opts.pose) ? opts.pose : 'idle';
    const skin = opts.skin || 'classic';
    return wrap(`muncher-${skin}-${pose}.png`, 512, 512);
  }
  if (TROGGLES.has(name)) {
    const pose = TROGGLE_POSES.has(opts.pose) ? opts.pose : 'walk';
    return wrap(`${name}-${pose}.png`, 512, 512);
  }
  if (PNG_ICONS.has(name)) return wrap(`${name}.png`, 48, 48);
  if (name === 'logo') return wrap('logo-wordmark.png', 1200, 440);
  if (name === 'tile-crumbs') return wrap('tile-crumbs.png', 256, 256);
  if (name === 'bg-hills') return wrap('bg-hills.png', 2400, 600);
  return svgSprite(name, opts);
}
