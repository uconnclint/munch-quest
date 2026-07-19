// game.js — the Munch Quest arcade engine: grid, muncher, troggles, level loop.
import { generatePuzzle, GRADES } from './curriculum.js';
import { sprite, animFrames } from './art.js';
import { playSfx, startMusic } from './audio.js';
import { speakRule, speakUi, stopVoice, isVoiceMuted } from './audio-vo.js';
import * as save from './save.js';
import { burstAt, rain } from './particles.js';
import { stats, bump, setMinPositive, checkAchievements } from './progress.js';
import { el } from './ui.js';

const COLS = 6, ROWS = 5;

const NO_TROGGLES = { maxOnBoard: 0, stepMs: 999999, spawnEveryMs: 999999, firstSpawnMs: 999999, types: [], graceMs: 0 };

// Shorter rounds for the youngest players: cap how many correct tiles a beginner
// level asks for, so a first-time Kindergartner isn't hunting 10 targets. Surplus
// correct tiles become copies of an existing (already-valid) wrong tile, keeping
// the 30-tile grid and every tile provably correct/incorrect.
function trimBeginnerTargets(puzzle, gradeId, level) {
  const cap = (gradeId === 'K' && level <= 2) ? 4
            : (gradeId === 'K' || (gradeId === '1' && level === 1)) ? 6
            : Infinity;
  if (cap === Infinity) return puzzle;
  const correct = puzzle.tiles.filter(t => t.correct);
  if (correct.length <= cap) return puzzle;
  const wrong = puzzle.tiles.filter(t => !t.correct);
  if (!wrong.length) return puzzle;
  let surplus = correct.length - cap;
  for (let i = puzzle.tiles.length - 1; i >= 0 && surplus > 0; i--) {
    if (puzzle.tiles[i].correct) {
      const donor = wrong[(Math.random() * wrong.length) | 0];
      puzzle.tiles[i] = { text: donor.text, correct: false };
      surplus--;
    }
  }
  return puzzle;
}

// If a tile is a single arithmetic expression, return "expr = value" (e.g. "3+4 = 7")
// so a wrong munch can show WHY it's wrong. Returns null for non-expression tiles.
function explainExpr(text) {
  const m = String(text).match(/^(\d+)([+\-×÷])(\d+)$/);
  if (!m) return null;
  const a = +m[1], b = +m[3];
  let v;
  if (m[2] === '+') v = a + b;
  else if (m[2] === '-') v = a - b;
  else if (m[2] === '×') v = a * b;
  else if (m[2] === '÷') v = (b !== 0 && a % b === 0) ? a / b : null;
  return (v === null || v === undefined) ? null : `${text} = ${v}`;
}

// Troggle pressure curve per grade band and level. `relaxed` removes Troggles entirely.
function difficulty(gradeIndex, level, relaxed) {
  if (relaxed) return { ...NO_TROGGLES };
  if (gradeIndex === 0 && level === 1) return { ...NO_TROGGLES };
  const types = ['bashful', 'reggie'];
  if (gradeIndex >= 2) types.push('worker');
  if (gradeIndex >= 3 || (gradeIndex === 2 && level >= 4)) types.push('smartie');
  const maxOnBoard = Math.min(3, 1 + (level >= 3 ? 1 : 0) + (level >= 5 && gradeIndex >= 2 ? 1 : 0));
  let stepMs = Math.max(420, 980 - gradeIndex * 70 - level * 55);
  let spawnEveryMs = Math.max(4800, 9500 - level * 900 - gradeIndex * 300);
  let firstSpawnMs = Math.max(2600, 6200 - gradeIndex * 550 - level * 250);
  let graceMs = 0;   // start-of-level collision protection

  // Grade 3, Level 1 is the first big jump in difficulty — ease players in:
  // one slow Bashful, appearing late, after a generous grace window.
  if (gradeIndex === 3 && level === 1) {
    return { maxOnBoard: 1, stepMs: 900, spawnEveryMs: 9000, firstSpawnMs: 7000, graceMs: 2500, types: ['bashful'] };
  }
  return { maxOnBoard, stepMs, spawnEveryMs, firstSpawnMs, types, graceMs };
}

// A short, kid-facing summary of a level's Troggle pressure — used by the
// pre-level preview card. Reflects the current relaxed-mode setting.
export function levelBrief(gradeId, level) {
  const gi = GRADES.findIndex(g => g.id === gradeId);
  const relaxed = !!save.loadSave().settings.relaxed;
  const d = difficulty(gi, level, relaxed);
  let enemy;
  if (d.maxOnBoard === 0) enemy = relaxed ? 'Relaxed mode — no Troggles!' : 'No Troggles here — just munch!';
  else if (d.maxOnBoard === 1) enemy = 'One Troggle roams — keep moving.';
  else if (d.maxOnBoard === 2) enemy = 'Two Troggles about — plan your path.';
  else enemy = 'Lots of Troggles — stay sharp!';
  return { enemy, hasTroggles: d.maxOnBoard > 0 };
}

export function startGame({ grade, topic, level, onExit, onWin, onLose }) {
  const app = document.getElementById('app');
  app.innerHTML = '';

  const gradeIndex = GRADES.findIndex(g => g.id === grade.id);
  const puzzle = trimBeginnerTargets(generatePuzzle(topic.id, level), grade.id, level);
  const relaxed = !!save.loadSave().settings.relaxed;
  const diff = difficulty(gradeIndex, level, relaxed);
  const skin = save.loadSave().player.skin;
  const narrate = ['K', '1', '2'].includes(grade.id);   // read the goal aloud for developing readers
  const showSpeaker = narrate && !isVoiceMuted();        // hide the replay button when a grown-up muted narration

  // ---------- state ----------
  let state = 'countdown';            // countdown | play | paused | done
  let hearts = 3;
  let score = 0;
  let wrongThisLevel = 0;
  let heartsLostThisLevel = 0;
  let invulnUntil = 0;
  let startedAt = 0;
  let pausedAt = 0;
  const muncher = { r: 2, c: 2 };
  let troggles = [];                  // { type, r, c, dir, el, stepAcc, steps, lifeSteps }
  let walkQueue = [];                 // queued cells for tap-to-move
  let walkTimer = null;
  let pendingTarget = null;           // tile awaiting a confirm tap (risky route preview)
  let previewCells = [];              // cells currently highlighted as a route preview
  let logicTimer = null;
  let lastTs = 0;
  let spawnAcc = 0;
  let firstSpawnDone = false;

  const tiles = puzzle.tiles.map((t, i) => ({ ...t, r: (i / COLS) | 0, c: i % COLS, eaten: false }));
  const remainingCorrect = () => tiles.filter(t => t.correct && !t.eaten).length;

  // ---------- DOM ----------
  const screen = el(`
    <div class="screen screen-game">
      <div class="game-hud">
        <button class="btn btn-icon hud-back" aria-label="Back to levels">${sprite('icon-back')}</button>
        <div class="rule-banner">
          ${showSpeaker ? `<button class="rule-speak" aria-label="Hear the goal again">${sprite('icon-sound-on')}</button>` : ''}
          <div class="rule-label">Munch every tile that is…</div>
          <div class="rule-text"></div>
        </div>
        <div class="hud-cluster">
          <div class="hud-score left-chip" aria-label="Tiles left">${sprite('icon-munch-btn')}<span class="left-num"></span></div>
          <div class="hud-score" aria-label="Score">${sprite('icon-star')}<span class="score-num">0</span>
            <span class="streak-flame">${sprite('badge-flame', { tier: 'gold' })}<span class="streak-num"></span></span>
          </div>
          <div class="hearts" aria-label="Hearts"></div>
          <button class="btn btn-icon hud-pause" aria-label="Pause">${sprite('icon-pause')}</button>
        </div>
      </div>
      <div class="game-arena">
        <div class="grid-frame">
          <div class="grid"></div>
          <div class="entity-layer"></div>
        </div>
      </div>
      <div class="game-footer">
        <div class="hint-text"></div>
      </div>
      <div class="dpad-wrap" aria-hidden="false">
        <div class="dpad">
          <button class="d-up" aria-label="Move up">${sprite('icon-arrow-up')}</button>
          <button class="d-left" aria-label="Move left">${sprite('icon-arrow-left')}</button>
          <button class="d-right" aria-label="Move right">${sprite('icon-arrow-right')}</button>
          <button class="d-down" aria-label="Move down">${sprite('icon-arrow-down')}</button>
        </div>
        <button class="munch-btn" aria-label="Munch">${sprite('icon-munch-btn')}</button>
      </div>
    </div>`);
  app.appendChild(screen);

  screen.querySelector('.rule-text').textContent = puzzle.rule;
  const gridEl = screen.querySelector('.grid');
  const entityLayer = screen.querySelector('.entity-layer');
  const heartsEl = screen.querySelector('.hearts');
  const scoreEl = screen.querySelector('.score-num');
  const leftEl = screen.querySelector('.left-num');
  const hintEl = screen.querySelector('.hint-text');
  const streakWrap = screen.querySelector('.streak-flame');
  const streakEl = screen.querySelector('.streak-num');

  const tileEls = tiles.map((t) => {
    const b = el(`<button class="tile" aria-label="Tile ${t.text}"></button>`);
    b.textContent = t.text;
    b.addEventListener('click', () => onTileTap(t));
    gridEl.appendChild(b);
    return b;
  });

  const muncherEl = el(`<div class="entity muncher-el spawn-anim"></div>`);
  entityLayer.appendChild(muncherEl);

  let poseTimer = null;
  function setPose(pose) {
    clearInterval(poseTimer);
    poseTimer = null;
    muncherEl.innerHTML = sprite('muncher', { pose, skin });
    // If animation frames exist for this skin+pose, cycle them (~7 fps).
    const frames = animFrames(`muncher-${skin}-${pose}`);
    const img = frames && muncherEl.querySelector('image');
    if (img) {
      let i = 0;
      img.setAttribute('href', frames[0]);
      poseTimer = setInterval(() => {
        i = (i + 1) % frames.length;
        img.setAttribute('href', frames[i]);
      }, 140);
    }
  }
  setPose('idle');
  positionEntity(muncherEl, muncher);

  function positionEntity(elm, pos) {
    elm.style.transform = `translate(${pos.c * 100}%, ${pos.r * 100}%)`;
  }

  function renderHearts() {
    heartsEl.innerHTML = '';
    for (let i = 0; i < 3; i++) {
      const h = el(`<span>${sprite(i < hearts ? 'icon-heart' : 'icon-heart-empty')}</span>`);
      heartsEl.appendChild(h);
    }
  }
  renderHearts();

  function renderCounts() {
    leftEl.textContent = remainingCorrect();
    scoreEl.textContent = score;
    const st = stats().currentStreak ?? 0;
    streakWrap.classList.toggle('on', st >= 3);
    streakEl.textContent = st >= 3 ? `×${st}` : '';
  }
  renderCounts();
  hintEl.innerHTML = `<b>${escapeHtml(puzzle.rule)}</b> — ${escapeHtml(puzzle.hint)}`;

  function escapeHtml(s) {
    return String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  }

  // Floating coral cue above a cell, e.g. "3+4 = 7", on a wrong munch.
  function showExplain(r, c, text) {
    const cue = el(`<div class="entity explain-cue"><span></span></div>`);
    cue.querySelector('span').textContent = text;
    cue.style.transform = `translate(${c * 100}%, ${r * 100}%)`;
    entityLayer.appendChild(cue);
    setTimeout(() => cue.remove(), 1500);
  }

  // ---------- countdown ----------
  const countOverlay = el(`<div class="overlay" style="position:absolute;inset:0;background:rgba(8,11,30,0.45);border-radius:18px;"><div class="countdown-num">3</div></div>`);
  screen.querySelector('.game-arena').appendChild(countOverlay);
  const countNum = countOverlay.querySelector('.countdown-num');
  let count = 3;
  playSfx('countdown');
  const countTimer = setInterval(() => {
    count--;
    if (count > 0) {
      countNum.textContent = count;
      countNum.style.animation = 'none';
      void countNum.offsetWidth;
      countNum.style.animation = '';
      playSfx('countdown');
    } else {
      clearInterval(countTimer);
      countNum.textContent = 'MUNCH!';
      countNum.style.fontSize = 'clamp(50px, 10vw, 110px)';
      playSfx('ui-select');
      setTimeout(() => {
        countOverlay.remove();
        state = 'play';
        startedAt = performance.now();
        lastTs = performance.now();
        if (diff.graceMs) invulnUntil = performance.now() + diff.graceMs;   // brief start-of-level protection
        startMusic(level === 5 ? 'boss' : 'game');
        logicTimer = setInterval(tick, 100);
        if (narrate) speakRule(puzzle.rule);   // read the goal aloud once play starts
      }, 650);
    }
  }, 750);

  // ---------- input ----------
  function tryMove(dr, dc, fromTap = false) {
    if (state !== 'play') return;
    if (!fromTap) { clearWalk(); clearPreview(); }
    const nr = muncher.r + dr, nc = muncher.c + dc;
    if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) return;
    muncher.r = nr; muncher.c = nc;
    positionEntity(muncherEl, muncher);
    playSfx('move');
    checkCollision();
  }

  function munch() {
    if (state !== 'play') return;
    clearWalk();
    clearPreview();
    doMunch();
  }

  function doMunch() {
    const t = tiles.find(x => x.r === muncher.r && x.c === muncher.c);
    if (!t || t.eaten) {
      muncherEl.classList.remove('chomp-anim'); void muncherEl.offsetWidth;
      muncherEl.classList.add('chomp-anim');
      return;
    }
    const tileEl = tileEls[tiles.indexOf(t)];
    muncherEl.classList.remove('chomp-anim'); void muncherEl.offsetWidth;
    muncherEl.classList.add('chomp-anim');
    setPose('munch');
    setTimeout(() => { if (state === 'play') setPose('idle'); }, 350);

    bump('totalMunches');
    if (t.correct) {
      t.eaten = true;
      tileEl.classList.add('flash-good');
      setTimeout(() => { tileEl.classList.add('eaten'); tileEl.innerHTML = `<span class="crumbs">${sprite('tile-crumbs')}</span>`; }, 240);
      playSfx('munch-good');
      burstAt(tileEl, 'munch', 16, 1);
      const s = stats();
      s.currentStreak = (s.currentStreak ?? 0) + 1;
      if (s.currentStreak > (s.bestStreak ?? 0)) s.bestStreak = s.currentStreak;
      bump('correctMunches');
      save.bumpCategory(topic.category);
      score += 100 + Math.min(10, s.currentStreak) * 10;
      renderCounts();
      checkAchievements();
      if (remainingCorrect() === 0) win();
    } else {
      tileEl.classList.add('flash-bad');
      setTimeout(() => tileEl.classList.remove('flash-bad'), 550);
      playSfx('munch-bad');
      wrongThisLevel++;
      bump('wrongMunches');
      stats().currentStreak = 0;
      const expl = explainExpr(t.text);
      showExplain(t.r, t.c, expl || 'Not this one!');
      hintEl.innerHTML = `Oops! We need <b>${escapeHtml(puzzle.rule)}</b>. ${expl ? escapeHtml(expl) + '.' : escapeHtml(puzzle.hint)}`;
      hintEl.classList.remove('hint-oops'); void hintEl.offsetWidth; hintEl.classList.add('hint-oops');
      loseHeart('wrong');
    }
  }

  const tileElAt = (r, c) => tileEls[r * COLS + c];
  const nearTroggle = (cell) => troggles.some(tr => Math.abs(tr.r - cell.r) + Math.abs(tr.c - cell.c) <= 1);

  function buildPath(t) {
    const path = [];
    let r = muncher.r, c = muncher.c;
    while (r !== t.r) { r += Math.sign(t.r - r); path.push({ r, c }); }
    while (c !== t.c) { c += Math.sign(t.c - c); path.push({ r, c }); }
    return path;
  }

  // Tap once to walk a safe route straight away. If the route runs onto or beside
  // a Troggle, the first tap instead PREVIEWS it (route dots + red danger cells)
  // and waits; a second tap on the same tile confirms the risky move.
  function onTileTap(t) {
    if (state !== 'play') return;
    const confirming = pendingTarget === t;
    clearPreview();
    clearWalk();
    const path = buildPath(t);
    if (!path.length) { playSfx('ui-click'); doMunch(); return; }
    const risky = path.some(nearTroggle);
    if (confirming || !risky) {
      playSfx('ui-click');
      walkPath(path);
      return;
    }
    playSfx('ui-select');
    showPreview(path);
    pendingTarget = t;
  }

  function walkPath(path) {
    walkQueue = path;
    if (!walkQueue.length) { doMunch(); return; }
    walkTimer = setInterval(() => {
      if (state !== 'play') { clearWalk(); return; }
      const step = walkQueue.shift();
      if (!step) { clearWalk(); doMunch(); return; }
      muncher.r = step.r; muncher.c = step.c;
      positionEntity(muncherEl, muncher);
      playSfx('move');
      checkCollision();
      if (!walkQueue.length) { clearWalk(); doMunch(); }
    }, 150);
  }

  function showPreview(path) {
    previewCells = path.slice();
    path.forEach((cell, i) => {
      const te = tileElAt(cell.r, cell.c);
      if (!te) return;
      te.classList.add('route-step');
      if (nearTroggle(cell)) te.classList.add('route-danger');
      if (i === path.length - 1) te.classList.add('route-dest');
    });
  }

  function clearPreview() {
    for (const cell of previewCells) {
      const te = tileElAt(cell.r, cell.c);
      if (te) te.classList.remove('route-step', 'route-danger', 'route-dest');
    }
    previewCells = [];
    pendingTarget = null;
  }

  function clearWalk() {
    walkQueue = [];
    if (walkTimer) { clearInterval(walkTimer); walkTimer = null; }
  }

  function keyHandler(e) {
    if (state === 'done') return;
    const k = e.key;
    if (k === 'ArrowUp' || k === 'w' || k === 'W') { e.preventDefault(); tryMove(-1, 0); }
    else if (k === 'ArrowDown' || k === 's' || k === 'S') { e.preventDefault(); tryMove(1, 0); }
    else if (k === 'ArrowLeft' || k === 'a' || k === 'A') { e.preventDefault(); tryMove(0, -1); }
    else if (k === 'ArrowRight' || k === 'd' || k === 'D') { e.preventDefault(); tryMove(0, 1); }
    else if (k === ' ' || k === 'Enter') { e.preventDefault(); munch(); }
    else if (k === 'Escape' || k === 'p' || k === 'P') { e.preventDefault(); togglePause(); }
  }
  window.addEventListener('keydown', keyHandler);

  screen.querySelector('.d-up').addEventListener('click', () => tryMove(-1, 0));
  screen.querySelector('.d-down').addEventListener('click', () => tryMove(1, 0));
  screen.querySelector('.d-left').addEventListener('click', () => tryMove(0, -1));
  screen.querySelector('.d-right').addEventListener('click', () => tryMove(0, 1));
  screen.querySelector('.munch-btn').addEventListener('click', munch);
  screen.querySelector('.hud-back').addEventListener('click', () => { playSfx('ui-click'); quit(); });
  screen.querySelector('.hud-pause').addEventListener('click', () => { playSfx('ui-click'); togglePause(); });
  screen.querySelector('.rule-speak')?.addEventListener('click', () => { if (state !== 'done') speakRule(puzzle.rule); });

  function visHandler() { if (document.hidden && state === 'play') togglePause(); }
  document.addEventListener('visibilitychange', visHandler);

  // ---------- troggles ----------
  const sparePuzzle = generatePuzzle(topic.id, level);
  let spareIdx = 0;

  function spawnTroggle() {
    const type = diff.types[(Math.random() * diff.types.length) | 0];
    const side = (Math.random() * 4) | 0;                    // 0 top,1 right,2 bottom,3 left
    let r, c, dir;
    if (side === 0) { r = 0; c = (Math.random() * COLS) | 0; dir = { dr: 1, dc: 0 }; }
    else if (side === 2) { r = ROWS - 1; c = (Math.random() * COLS) | 0; dir = { dr: -1, dc: 0 }; }
    else if (side === 1) { r = (Math.random() * ROWS) | 0; c = COLS - 1; dir = { dr: 0, dc: -1 }; }
    else { r = (Math.random() * ROWS) | 0; c = 0; dir = { dr: 0, dc: 1 }; }
    if (r === muncher.r && c === muncher.c) return;          // never spawn on the kid
    const elm = el(`<div class="entity troggle-el spawn-anim">${sprite('troggle-' + type, { pose: 'walk' })}</div>`);
    entityLayer.appendChild(elm);
    const tr = { type, r, c, dir, el: elm, stepAcc: 0, steps: 0, lifeSteps: 10 + ((Math.random() * 8) | 0) };
    troggleFrame(tr, 'walk');
    positionEntity(elm, tr);
    troggles.push(tr);
    playSfx('troggle-spawn');
    checkCollision();
  }

  function stepTroggle(tr) {
    tr.steps++;
    if (tr.type === 'reggie') {
      tr.r += tr.dir.dr; tr.c += tr.dir.dc;
      if (tr.r < 0 || tr.r >= ROWS || tr.c < 0 || tr.c >= COLS) { despawn(tr, true); return; }
    } else if (tr.type === 'smartie') {
      const chase = Math.random() < 0.65;
      let dr = 0, dc = 0;
      if (chase) {
        if (Math.abs(muncher.r - tr.r) >= Math.abs(muncher.c - tr.c)) dr = Math.sign(muncher.r - tr.r);
        else dc = Math.sign(muncher.c - tr.c);
        if (dr === 0 && dc === 0) dr = 1;
      } else {
        [dr, dc] = randDir();
      }
      tr.r = clamp(tr.r + dr, 0, ROWS - 1); tr.c = clamp(tr.c + dc, 0, COLS - 1);
    } else {
      // bashful & worker wander
      const keep = Math.random() < 0.55 && tr.lastRand;
      const [dr, dc] = keep ? tr.lastRand : randDir();
      tr.lastRand = [dr, dc];
      tr.r = clamp(tr.r + dr, 0, ROWS - 1); tr.c = clamp(tr.c + dc, 0, COLS - 1);
      if (tr.type === 'worker' && Math.random() < 0.35) workerSwap(tr);
    }
    if (tr.steps >= tr.lifeSteps && tr.type !== 'reggie') { despawn(tr, true); return; }
    positionEntity(tr.el, tr);
    const menace = Math.abs(muncher.r - tr.r) + Math.abs(muncher.c - tr.c) <= 1;
    const pose = menace ? 'menace' : 'walk';
    tr.el.innerHTML = sprite('troggle-' + tr.type, { pose });
    troggleFrame(tr, pose);
    checkCollision();
  }

  // Step-synced sprite animation: each troggle step advances one frame.
  function troggleFrame(tr, pose) {
    const frames = animFrames(`troggle-${tr.type}-${pose}`);
    const img = frames && tr.el.querySelector('image');
    if (img) img.setAttribute('href', frames[tr.steps % frames.length]);
  }

  function workerSwap(tr) {
    const t = tiles.find(x => x.r === tr.r && x.c === tr.c && !x.eaten);
    if (!t) return;
    if (t.correct && remainingCorrect() <= 2) return;        // never let the level break
    const spare = sparePuzzle.tiles[spareIdx++ % sparePuzzle.tiles.length];
    t.text = spare.text; t.correct = spare.correct;
    const tileEl = tileEls[tiles.indexOf(t)];
    tileEl.textContent = t.text;
    tileEl.setAttribute('aria-label', `Tile ${t.text}`);
    tileEl.classList.remove('flash-good'); void tileEl.offsetWidth;
    tileEl.classList.add('flash-good');
    renderCounts();
    if (remainingCorrect() === 0) win();
  }

  function despawn(tr, survived) {
    tr.el.remove();
    troggles = troggles.filter(x => x !== tr);
    if (survived && state === 'play') { bump('trogglesDodged'); checkAchievements(); }
  }

  function randDir() {
    const d = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    return d[(Math.random() * 4) | 0];
  }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  function checkCollision() {
    if (state !== 'play') return;
    if (performance.now() < invulnUntil) return;
    const hit = troggles.find(t => t.r === muncher.r && t.c === muncher.c);
    if (!hit) return;
    bump('trogglesMet');
    playSfx('troggle-hit');
    despawn(hit, false);
    loseHeart('troggle');
  }

  function loseHeart(cause) {
    hearts--;
    heartsLostThisLevel++;
    bump('heartsLost');
    playSfx('heart-lost');
    renderHearts();
    const lastHeart = heartsEl.children[hearts];
    if (lastHeart) lastHeart.classList.add('heart-pop');
    setPose('hurt');
    muncherEl.classList.remove('hurt-anim'); void muncherEl.offsetWidth;
    muncherEl.classList.add('hurt-anim');
    burstAt(muncherEl, 'hurt', 14, 0.9);
    invulnUntil = performance.now() + 1600;
    if (cause === 'troggle') respawnMuncher();
    setTimeout(() => { if (state === 'play') setPose('idle'); }, 700);
    if (hearts <= 0) lose();
    else checkAchievements();
  }

  function respawnMuncher() {
    // Pick the free cell farthest from all troggles.
    let best = { r: 2, c: 2 }, bestD = -1;
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const d = troggles.length
        ? Math.min(...troggles.map(t => Math.abs(t.r - r) + Math.abs(t.c - c)))
        : 99;
      if (d > bestD) { bestD = d; best = { r, c }; }
    }
    muncher.r = best.r; muncher.c = best.c;
    positionEntity(muncherEl, muncher);
  }

  // ---------- main loop (timer-driven; troggle steps are slow and CSS handles motion) ----------
  function tick() {
    const now = performance.now();
    const dt = Math.min(220, now - lastTs);
    lastTs = now;
    if (state !== 'play') return;
    spawnAcc += dt;
    const due = firstSpawnDone ? diff.spawnEveryMs : diff.firstSpawnMs;
    if (spawnAcc >= due && troggles.length < diff.maxOnBoard) {
      spawnAcc = 0; firstSpawnDone = true;
      spawnTroggle();
    }
    for (const tr of [...troggles]) {
      tr.stepAcc += dt;
      if (tr.stepAcc >= diff.stepMs) { tr.stepAcc = 0; stepTroggle(tr); }
    }
  }

  // ---------- pause ----------
  let pauseOverlay = null;
  function togglePause() {
    if (state === 'play') {
      state = 'paused';
      pausedAt = performance.now();
      clearWalk();
      pauseOverlay = el(`
        <div class="overlay">
          <div class="modal modal-cyan">
            <h2 class="modal-title" style="color:var(--cyan);text-shadow:0 3px 0 #0e5a7d;">Paused</h2>
            <div class="modal-sub">Take a breather, Muncher!</div>
            <div class="modal-buttons">
              <button class="btn btn-lime btn-big p-resume">${sprite('icon-play')} Keep Munching</button>
              <button class="btn p-quit">${sprite('icon-home')} Quit Level</button>
            </div>
          </div>
        </div>`);
      pauseOverlay.querySelector('.p-resume').addEventListener('click', () => { playSfx('ui-select'); resume(); });
      pauseOverlay.querySelector('.p-quit').addEventListener('click', () => { playSfx('ui-click'); quit(); });
      document.body.appendChild(pauseOverlay);
    } else if (state === 'paused') {
      resume();
    }
  }
  function resume() {
    pauseOverlay?.remove(); pauseOverlay = null;
    startedAt += performance.now() - pausedAt;               // don't count paused time
    state = 'play';
  }

  // ---------- level end ----------
  function starRating() {
    const mistakes = wrongThisLevel + heartsLostThisLevel;
    if (mistakes === 0) return 3;
    if (mistakes <= 1) return 2;
    return 1;
  }

  function win() {
    if (state === 'done') return;
    state = 'done';
    const timeMs = Math.round(performance.now() - startedAt);
    teardown();
    setPose('celebrate');
    playSfx('level-win');
    rain('win', 110);

    const starsEarned = starRating();
    if (narrate) setTimeout(() => speakUi(starsEarned === 3 ? 'perfect' : 'win'), 700);
    const prev = save.getStars(topic.id, level);
    const s = stats();
    bump('levelsCompleted');
    save.bumpGradeStat(grade.id, 'levelsCompleted');
    if (starsEarned === 3) bump('perfectLevels');
    const delta = Math.max(0, starsEarned - prev);
    if (delta > 0) {
      bump('starsTotal', delta);
      save.bumpGradeStat(grade.id, 'starsTotal', delta);
    }
    if (starsEarned === 3 && prev < 3) {
      bump('threeStarLevels');
      save.bumpGradeStat(grade.id, 'threeStarLevels');
    }
    const wasComplete = save.isTopicComplete(topic.id, topic.levels);
    save.setStars(topic.id, level, starsEarned);
    if (!wasComplete && save.isTopicComplete(topic.id, topic.levels)) {
      bump('topicsCompleted');
      save.bumpGradeStat(grade.id, 'topicsCompleted');
      const gradeDone = grade.topics.every(t => save.isTopicComplete(t.id, t.levels));
      if (gradeDone) {
        const done = GRADES.filter(g => g.topics.every(t => save.isTopicComplete(t.id, t.levels))).length;
        if (done > (s.gradesCompleted ?? 0)) s.gradesCompleted = done;
      }
    }
    setMinPositive('fastestLevelMs', timeMs);
    save.persist();
    checkAchievements();

    setTimeout(() => onWin({ stars: starsEarned, timeMs, score, wrong: wrongThisLevel, heartsLost: heartsLostThisLevel }), 900);
  }

  function lose() {
    if (state === 'done') return;
    state = 'done';
    teardown();
    bump('gamesOver');
    stats().currentStreak = 0;
    save.persist();
    playSfx('game-over');
    if (narrate) setTimeout(() => speakUi('gameover'), 500);
    checkAchievements();
    setTimeout(() => onLose(), 700);
  }

  function quit() {
    stopVoice();
    destroy();
    onExit();
  }

  function teardown() {
    clearWalk();
    window.removeEventListener('keydown', keyHandler);
    clearInterval(countTimer);
    clearInterval(poseTimer);
    if (logicTimer) clearInterval(logicTimer);
    document.removeEventListener('visibilitychange', visHandler);
  }

  function destroy() {
    state = 'done';
    teardown();
    pauseOverlay?.remove();
  }

  return { destroy };
}
