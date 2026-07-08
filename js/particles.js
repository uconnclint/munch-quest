// particles.js — full-screen canvas confetti / crumb / sparkle effects.
const canvas = document.getElementById('fx');
const ctx = canvas.getContext('2d');
let parts = [];
let running = false;
let dpr = 1;

function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(innerWidth * dpr);
  canvas.height = Math.floor(innerHeight * dpr);
}
addEventListener('resize', resize);
resize();

const PALETTES = {
  munch:   ['#8ee000', '#4be36e', '#fff6e5', '#ffc933'],
  star:    ['#ffc933', '#ff9d1f', '#fff6e5', '#ffe9a3'],
  hurt:    ['#ff5470', '#ff8b3d', '#fff6e5'],
  win:     ['#8ee000', '#ffc933', '#3fd4ff', '#ff5470', '#b06bff', '#fff6e5'],
  unlock:  ['#b06bff', '#ffc933', '#3fd4ff', '#fff6e5'],
};

export function burst(x, y, kind = 'munch', count = 18, power = 1) {
  const colors = PALETTES[kind] || PALETTES.munch;
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = (2 + Math.random() * 5) * power;
    parts.push({
      x, y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 2.5 * power,
      g: 0.16 + Math.random() * 0.1,
      life: 1,
      decay: 0.014 + Math.random() * 0.02,
      size: 3 + Math.random() * 6,
      color: colors[(Math.random() * colors.length) | 0],
      spin: (Math.random() - 0.5) * 0.3,
      rot: Math.random() * Math.PI,
      shape: Math.random() < 0.35 ? 'rect' : 'dot',
    });
  }
  if (!running) { running = true; requestAnimationFrame(tick); }
}

export function rain(kind = 'win', count = 90) {
  const colors = PALETTES[kind] || PALETTES.win;
  for (let i = 0; i < count; i++) {
    parts.push({
      x: Math.random() * innerWidth,
      y: -20 - Math.random() * innerHeight * 0.5,
      vx: (Math.random() - 0.5) * 1.6,
      vy: 1.5 + Math.random() * 3,
      g: 0.02,
      life: 1,
      decay: 0.003 + Math.random() * 0.004,
      size: 5 + Math.random() * 7,
      color: colors[(Math.random() * colors.length) | 0],
      spin: (Math.random() - 0.5) * 0.25,
      rot: Math.random() * Math.PI,
      shape: Math.random() < 0.6 ? 'rect' : 'dot',
    });
  }
  if (!running) { running = true; requestAnimationFrame(tick); }
}

function tick() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.scale(dpr, dpr);
  parts = parts.filter(p => p.life > 0 && p.y < innerHeight + 30);
  for (const p of parts) {
    p.vy += p.g;
    p.x += p.vx;
    p.y += p.vy;
    p.rot += p.spin;
    p.life -= p.decay;
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.4));
    ctx.fillStyle = p.color;
    if (p.shape === 'rect') {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
      ctx.restore();
    } else {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size / 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
  if (parts.length) requestAnimationFrame(tick);
  else { running = false; ctx.clearRect(0, 0, canvas.width, canvas.height); }
}

// Burst centered on a DOM element.
export function burstAt(el, kind, count, power) {
  const r = el.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height / 2, kind, count, power);
}
