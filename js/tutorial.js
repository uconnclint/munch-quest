// tutorial.js — a short, interactive "How to Play" that teaches moving, munching,
// wrong-tile/hearts, Troggles, and the 3-star goal on a small live grid.
import { sprite } from './art.js';
import { playSfx } from './audio.js';
import { el, clearApp } from './ui.js';
import { burstAt } from './particles.js';

const COLS = 5, ROWS = 3;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

export function startTutorial(onDone) {
  const app = clearApp();
  const muncher = { r: 1, c: 0 };
  let tiles = [];
  let troggle = null, troggleTimer = null;
  let hearts = 3;
  let interactive = false;     // are movement/munch enabled this step?
  let moved = false;
  let stepIdx = -1;
  let finished = false;

  const screen = el(`
    <div class="screen screen-tutorial">
      <div class="tut-coach">
        <div class="tut-face">${sprite('muncher', { pose: 'idle' })}</div>
        <div class="tut-bubble">
          <p class="tut-text"></p>
          <div class="tut-actions">
            <button class="btn tut-skip">Skip</button>
            <button class="btn btn-lime tut-next">${sprite('icon-play')} Next</button>
          </div>
        </div>
      </div>
      <div class="tut-mid">
        <div class="hearts tut-hearts" aria-label="Hearts"></div>
        <div class="grid-frame tut-frame">
          <div class="grid tut-grid"></div>
          <div class="entity-layer tut-entities"></div>
        </div>
        <div class="tut-controls">
          <div class="dpad">
            <button class="d-up" aria-label="Up">${sprite('icon-arrow-up')}</button>
            <button class="d-left" aria-label="Left">${sprite('icon-arrow-left')}</button>
            <button class="d-right" aria-label="Right">${sprite('icon-arrow-right')}</button>
            <button class="d-down" aria-label="Down">${sprite('icon-arrow-down')}</button>
          </div>
          <button class="munch-btn tut-munch" aria-label="Munch">${sprite('icon-munch-btn')}</button>
        </div>
      </div>
    </div>`);
  app.appendChild(screen);

  const gridEl = screen.querySelector('.tut-grid');
  const entLayer = screen.querySelector('.tut-entities');
  const heartsEl = screen.querySelector('.tut-hearts');
  const textEl = screen.querySelector('.tut-text');
  const nextBtn = screen.querySelector('.tut-next');
  const muncherEl = el(`<div class="entity muncher-el">${sprite('muncher', { pose: 'idle' })}</div>`);
  entLayer.appendChild(muncherEl);

  function position(elm, p) { elm.style.transform = `translate(${p.c * 100}%, ${p.r * 100}%)`; }
  position(muncherEl, muncher);

  function renderHearts() {
    heartsEl.innerHTML = '';
    for (let i = 0; i < 3; i++) heartsEl.appendChild(el(`<span>${sprite(i < hearts ? 'icon-heart' : 'icon-heart-empty')}</span>`));
  }
  renderHearts();

  // Build a fixed teaching board: three "3" tiles are the correct targets.
  function buildBoard() {
    gridEl.innerHTML = '';
    const layout = ['7', '3', '5', '2', '8', '3', '6', '1', '9', '4', '5', '3', '8', '2', '6'];
    tiles = layout.map((text, i) => {
      const r = (i / COLS) | 0, c = i % COLS;
      const correct = text === '3';
      const b = el(`<button class="tile" aria-label="Tile ${text}">${text}</button>`);
      b.addEventListener('click', () => tapTile(r, c));
      gridEl.appendChild(b);
      return { text, correct, eaten: false, r, c, el: b };
    });
  }

  const tileAt = (r, c) => tiles.find(t => t.r === r && t.c === c && !t.eaten);
  const remainingCorrect = () => tiles.filter(t => t.correct && !t.eaten).length;

  function highlightTargets(on) {
    tiles.forEach(t => t.el.classList.toggle('hint-glow', on && t.correct && !t.eaten));
  }

  function tapTile(r, c) {
    if (!interactive) return;
    // Walk straight (rows then cols) then munch — simple and forgiving.
    muncher.r = r; muncher.c = c;
    position(muncherEl, muncher);
    playSfx('move');
    if (!moved) { moved = true; onFirstMove(); }
    checkTroggle();
    munch();
  }

  function move(dr, dc) {
    if (!interactive) return;
    const nr = clamp(muncher.r + dr, 0, ROWS - 1), nc = clamp(muncher.c + dc, 0, COLS - 1);
    if (nr === muncher.r && nc === muncher.c) return;
    muncher.r = nr; muncher.c = nc;
    position(muncherEl, muncher);
    playSfx('move');
    if (!moved) { moved = true; onFirstMove(); }
    checkTroggle();
  }

  function chomp() {
    muncherEl.classList.remove('chomp-anim'); void muncherEl.offsetWidth;
    muncherEl.classList.add('chomp-anim');
  }

  function munch() {
    if (!interactive) return;
    const t = tileAt(muncher.r, muncher.c);
    chomp();
    if (!t) return;
    if (t.correct) {
      t.eaten = true;
      t.el.classList.add('flash-good');
      setTimeout(() => { t.el.classList.add('eaten'); t.el.textContent = ''; }, 220);
      playSfx('munch-good');
      burstAt(t.el, 'munch', 14, 1);
      onCorrect();
    } else {
      t.el.classList.add('flash-bad');
      setTimeout(() => t.el.classList.remove('flash-bad'), 500);
      playSfx('munch-bad');
      if (hearts > 0) hearts--;
      renderHearts();
      onWrong();
    }
  }

  // ---- Troggle (step 4): slow bounce along the muncher-free row ----
  function spawnTroggle() {
    troggle = { r: 0, c: 4, dir: -1, el: el(`<div class="entity troggle-el">${sprite('troggle-bashful', { pose: 'walk' })}</div>`) };
    entLayer.appendChild(troggle.el);
    position(troggle.el, troggle);
    playSfx('troggle-spawn');
    troggleTimer = setInterval(stepTroggle, 900);
  }
  function stepTroggle() {
    if (!troggle) return;
    let nc = troggle.c + troggle.dir;
    if (nc < 0 || nc > COLS - 1) { troggle.dir *= -1; nc = troggle.c + troggle.dir; }
    troggle.c = nc;
    position(troggle.el, troggle);
    checkTroggle();
  }
  function checkTroggle() {
    if (troggle && troggle.r === muncher.r && troggle.c === muncher.c) {
      if (hearts > 0) hearts--;
      renderHearts();
      playSfx('troggle-hit');
      burstAt(muncherEl, 'hurt', 12, 0.9);
      muncher.c = 0; position(muncherEl, muncher);   // bump back to safety
      say("Oof! A Troggle bumped me — that costs a heart. Keep munching the 3s!");
    }
  }
  function stopTroggle() {
    if (troggleTimer) clearInterval(troggleTimer);
    troggleTimer = null;
    if (troggle) { troggle.el.remove(); troggle = null; }
  }

  // ---- step machine ----
  const steps = [
    {
      text: "Hi! I'm the Muncher, and I eat numbers. Let me show you how to play!",
      enter() { interactive = false; nextBtn.style.display = ''; },
    },
    {
      text: "First, move me around! Use the arrow buttons below, or the arrow keys. Give it a try!",
      enter() { interactive = true; moved = false; nextBtn.style.display = 'none'; },
    },
    {
      text: "Now MUNCH! Walk onto a glowing 3 and press the big green Munch button (or the Space bar).",
      enter() { interactive = true; nextBtn.style.display = 'none'; highlightTargets(true); },
    },
    {
      text: "Yum! Careful though — munching a WRONG tile costs a heart. You have three hearts up top.",
      enter() { interactive = true; nextBtn.style.display = ''; highlightTargets(true); },
    },
    {
      text: "Uh oh — a Troggle! Don't let it bump you. Munch the last glowing 3s while it roams around.",
      enter() { interactive = true; nextBtn.style.display = 'none'; highlightTargets(true); spawnTroggle(); },
    },
    {
      text: "You cleared them all — that's a WIN! Finish a level with no mistakes to earn 3 gold stars.",
      enter() { interactive = false; stopTroggle(); nextBtn.style.display = ''; showStars(); },
    },
    {
      text: "You're ready, Muncher! Have fun learning math.",
      enter() { interactive = false; nextBtn.innerHTML = `${sprite('icon-check')} Let's Play!`; },
    },
  ];

  function say(t) { textEl.textContent = t; }

  function goTo(i) {
    stepIdx = i;
    const step = steps[i];
    say(step.text);
    step.enter();
  }

  function onFirstMove() {
    if (stepIdx === 1) { playSfx('star'); setTimeout(() => goTo(2), 500); }
  }
  function onCorrect() {
    if (stepIdx === 2) { buildBoardKeepEaten(); setTimeout(() => goTo(3), 350); }
    else if (stepIdx === 4 && remainingCorrect() === 0) { playSfx('level-win'); setTimeout(() => goTo(5), 500); }
  }
  function onWrong() {
    say("That one wasn't a 3 — so I lost a heart. Look for the glowing 3s!");
  }
  // keep eaten state but nothing else changes; placeholder for clarity
  function buildBoardKeepEaten() { /* board persists across steps 2→4 */ }

  function showStars() {
    const row = el(`<div class="tut-stars"></div>`);
    for (let i = 0; i < 3; i++) row.appendChild(el(`<span class="star-slot">${sprite('icon-star')}</span>`));
    screen.querySelector('.tut-frame').appendChild(row);
    for (let i = 0; i < 3; i++) setTimeout(() => playSfx('star'), 200 + i * 250);
    setTimeout(() => playSfx('fanfare'), 900);
  }

  // ---- input wiring ----
  screen.querySelector('.d-up').addEventListener('click', () => move(-1, 0));
  screen.querySelector('.d-down').addEventListener('click', () => move(1, 0));
  screen.querySelector('.d-left').addEventListener('click', () => move(0, -1));
  screen.querySelector('.d-right').addEventListener('click', () => move(0, 1));
  screen.querySelector('.tut-munch').addEventListener('click', munch);
  nextBtn.addEventListener('click', () => {
    playSfx('ui-select');
    if (stepIdx >= steps.length - 1) return finish();
    goTo(stepIdx + 1);
  });
  screen.querySelector('.tut-skip').addEventListener('click', () => { playSfx('ui-click'); finish(); });

  function keyHandler(e) {
    const k = e.key;
    if (['ArrowUp', 'w', 'W'].includes(k)) { e.preventDefault(); move(-1, 0); }
    else if (['ArrowDown', 's', 'S'].includes(k)) { e.preventDefault(); move(1, 0); }
    else if (['ArrowLeft', 'a', 'A'].includes(k)) { e.preventDefault(); move(0, -1); }
    else if (['ArrowRight', 'd', 'D'].includes(k)) { e.preventDefault(); move(0, 1); }
    else if (k === ' ' || k === 'Enter') { e.preventDefault(); munch(); }
    else if (k === 'Escape') { e.preventDefault(); finish(); }
  }
  window.addEventListener('keydown', keyHandler);

  function finish() {
    if (finished) return;
    finished = true;
    stopTroggle();
    window.removeEventListener('keydown', keyHandler);
    onDone();
  }

  buildBoard();
  goTo(0);
}
