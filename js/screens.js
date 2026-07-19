// screens.js — every non-gameplay screen: title, grade map, topics, trophy room, ceremonies.
import { GRADES } from './curriculum.js';
import { ACHIEVEMENTS, SKINS, TITLES } from './achievements.js';
import { sprite } from './art.js';
import { playSfx, startMusic, setSfxMuted, setMusicMuted } from './audio.js';
import { setVoiceMuted } from './audio-vo.js';
import * as save from './save.js';
import { startGame, levelBrief } from './game.js';
import { unlockedSkins, unlockedTitles, achievementById, stats } from './progress.js';
import { el, overlay, clearApp } from './ui.js';
import { rain } from './particles.js';
import { startTutorial } from './tutorial.js';

const GRADE_ACCENTS = { K: 'var(--lime)', 1: 'var(--cyan)', 2: 'var(--gold)', 3: 'var(--coral)', 4: 'var(--purple)' };

let activeGame = null;
function endActiveGame() { activeGame?.destroy(); activeGame = null; }

// ---------- Title ----------
export function showTutorial() {
  endActiveGame();
  startTutorial(() => {
    const s = save.loadSave();
    s.flags.tutorialSeen = true;
    save.persist();
    showTitle();
  });
}

export function showTitle() {
  endActiveGame();
  // First-ever launch: play the tutorial before anything else.
  if (!save.loadSave().flags.tutorialSeen) { showTutorial(); return; }
  startMusic('menu');
  const app = clearApp();
  const s = save.loadSave();
  const titleDef = TITLES.find(t => t.id === s.player.title) || TITLES[0];
  const screen = el(`
    <div class="screen screen-title">
      <div class="title-logo">${sprite('logo')}</div>
      <div class="hud-score" style="font-size:15px;">${sprite('icon-crown')}<span class="player-title"></span></div>
      <div class="title-buttons">
        <button class="btn btn-lime btn-big t-play">${sprite('icon-play')} Play!</button>
        <button class="btn btn-gold t-trophy">${sprite('icon-trophy')} Trophy Room</button>
        <button class="btn btn-cyan t-howto">${sprite('icon-book')} How to Play</button>
      </div>
      <div class="title-footer">
        <a class="grownups-link" href="./teacher-guide.html" target="_blank" rel="noopener"
           aria-label="Grown-Ups' Corner: teacher guide and standards (opens in a new tab)">
          ${sprite('icon-book')}<span>Grown-Ups' Corner</span>
        </a>
        <span class="footer-standards">Aligned to the Connecticut Core Standards for Mathematics · Grades K-4</span>
        <button class="btn btn-icon t-settings" aria-label="Settings" style="width:38px;height:38px;">${sprite('icon-settings')}</button>
      </div>
    </div>`);
  screen.querySelector('.player-title').textContent = titleDef ? titleDef.name : 'Number Nibbler';
  screen.querySelector('.t-play').addEventListener('click', () => { playSfx('ui-select'); showGrades(); });
  screen.querySelector('.t-trophy').addEventListener('click', () => { playSfx('ui-select'); showTrophy('badges'); });
  screen.querySelector('.t-howto').addEventListener('click', () => { playSfx('ui-select'); showTutorial(); });
  screen.querySelector('.t-settings').addEventListener('click', () => { playSfx('ui-click'); showSettings(); });
  app.appendChild(screen);
}

// ---------- Settings ----------
function showSettings() {
  const s = save.loadSave();
  const modal = el(`
    <div class="modal modal-cyan">
      <h2 class="modal-title" style="color:var(--cyan);text-shadow:0 3px 0 #0e5a7d;">Settings</h2>
      <div class="modal-buttons" style="flex-direction:column;align-items:stretch;">
        <button class="btn s-sfx"></button>
        <button class="btn s-music"></button>
        <button class="btn s-voice"></button>
        <button class="btn s-relaxed"></button>
        <div class="setting-note">Relaxed mode turns off Troggles — pure math practice, no chasing.</div>
        <button class="btn btn-coral s-reset">Erase All Progress</button>
        <button class="btn btn-lime s-close">${sprite('icon-check')} Done</button>
      </div>
    </div>`);
  const o = overlay(modal, { dismissible: true });
  const sfxBtn = modal.querySelector('.s-sfx');
  const musBtn = modal.querySelector('.s-music');
  const voiceBtn = modal.querySelector('.s-voice');
  const relaxedBtn = modal.querySelector('.s-relaxed');
  const label = () => {
    sfxBtn.innerHTML = `${sprite(s.settings.sfx ? 'icon-sound-on' : 'icon-sound-off')} Sounds: ${s.settings.sfx ? 'On' : 'Off'}`;
    musBtn.innerHTML = `${sprite(s.settings.music ? 'icon-sound-on' : 'icon-sound-off')} Music: ${s.settings.music ? 'On' : 'Off'}`;
    voiceBtn.innerHTML = `${sprite(s.settings.voice ? 'icon-sound-on' : 'icon-sound-off')} Read Goals Aloud (K-2): ${s.settings.voice ? 'On' : 'Off'}`;
    relaxedBtn.innerHTML = `${sprite(s.settings.relaxed ? 'icon-check' : 'icon-cross')} Relaxed Mode (no Troggles): ${s.settings.relaxed ? 'On' : 'Off'}`;
    relaxedBtn.classList.toggle('btn-lime', !!s.settings.relaxed);
  };
  label();
  sfxBtn.addEventListener('click', () => {
    s.settings.sfx = !s.settings.sfx; setSfxMuted(!s.settings.sfx); save.persist(); playSfx('ui-click'); label();
  });
  musBtn.addEventListener('click', () => {
    s.settings.music = !s.settings.music; setMusicMuted(!s.settings.music); save.persist(); playSfx('ui-click'); label();
  });
  voiceBtn.addEventListener('click', () => {
    s.settings.voice = !s.settings.voice; setVoiceMuted(!s.settings.voice); save.persist(); playSfx('ui-click'); label();
  });
  relaxedBtn.addEventListener('click', () => {
    s.settings.relaxed = !s.settings.relaxed; save.persist(); playSfx('ui-click'); label();
  });
  modal.querySelector('.s-reset').addEventListener('click', () => {
    const confirmModal = el(`
      <div class="modal modal-coral">
        <h2 class="modal-title">Are you sure?</h2>
        <div class="modal-sub">All stars, badges, and skins will be gone forever!</div>
        <div class="modal-buttons">
          <button class="btn c-no">Keep My Stuff</button>
          <button class="btn btn-coral c-yes">Erase Everything</button>
        </div>
      </div>`);
    const co = overlay(confirmModal, { dismissible: true });
    confirmModal.querySelector('.c-no').addEventListener('click', () => { playSfx('ui-click'); co.close(); });
    confirmModal.querySelector('.c-yes').addEventListener('click', () => {
      save.resetProgress(); playSfx('munch-bad'); co.close(); o.close(); showTitle();
    });
  });
  modal.querySelector('.s-close').addEventListener('click', () => { playSfx('ui-click'); o.close(); });
}

// ---------- Grade select ----------
export function showGrades() {
  endActiveGame();
  startMusic('menu');
  const app = clearApp();
  const screen = el(`
    <div class="screen screen-grades">
      <div class="topbar">
        <button class="btn btn-icon g-back" aria-label="Back">${sprite('icon-back')}</button>
        <div class="spacer"></div>
        <h1 class="topbar-title">Pick Your Grade</h1>
        <div class="spacer"></div>
        <button class="btn btn-icon g-trophy" aria-label="Trophy room">${sprite('icon-trophy')}</button>
      </div>
      <div class="grade-cards"></div>
    </div>`);
  const cards = screen.querySelector('.grade-cards');
  for (const g of GRADES) {
    const maxStars = g.topics.length * 15;
    const earned = g.topics.reduce((sum, t) => sum + save.topicStarTotal(t.id, t.levels), 0);
    const card = el(`
      <button class="grade-card" style="--accent:${GRADE_ACCENTS[g.id] || 'var(--gold)'}">
        <span class="grade-letter">${g.id}</span>
        <span class="grade-name"></span>
        <span class="grade-tagline"></span>
        <span class="grade-progress">${sprite('icon-star')}<span>${earned} / ${maxStars}</span></span>
      </button>`);
    card.querySelector('.grade-name').textContent = g.label;
    card.querySelector('.grade-tagline').textContent = g.tagline;
    card.addEventListener('click', () => { playSfx('ui-select'); showTopics(g); });
    cards.appendChild(card);
  }
  screen.querySelector('.g-back').addEventListener('click', () => { playSfx('ui-click'); showTitle(); });
  screen.querySelector('.g-trophy').addEventListener('click', () => { playSfx('ui-select'); showTrophy('badges'); });
  app.appendChild(screen);
}

// ---------- Topic select ----------
export function showTopics(grade) {
  endActiveGame();
  startMusic('menu');
  const app = clearApp();
  const screen = el(`
    <div class="screen screen-topics">
      <div class="topbar">
        <button class="btn btn-icon tp-back" aria-label="Back to grades">${sprite('icon-back')}</button>
        <div class="spacer"></div>
        <h1 class="topbar-title"></h1>
        <div class="spacer"></div>
        <button class="btn btn-icon tp-trophy" aria-label="Trophy room">${sprite('icon-trophy')}</button>
      </div>
      <div class="topic-scroll"></div>
    </div>`);
  screen.querySelector('.topbar-title').textContent = `${grade.label} · ${grade.tagline}`;
  const scroll = screen.querySelector('.topic-scroll');

  for (const topic of grade.topics) {
    const card = el(`
      <div class="topic-card">
        <div class="topic-info">
          <div class="topic-title"></div>
          <div class="topic-skill"></div>
          <span class="standard-chip">${sprite('icon-book')}<span class="std-code"></span></span>
        </div>
        <div class="topic-levels"></div>
      </div>`);
    card.querySelector('.topic-title').textContent = topic.title;
    card.querySelector('.topic-skill').textContent = topic.skill;
    card.querySelector('.std-code').textContent = topic.standard;
    card.querySelector('.standard-chip').title = topic.standardText;

    const levelsEl = card.querySelector('.topic-levels');
    for (let lv = 1; lv <= topic.levels; lv++) {
      const starsGot = save.getStars(topic.id, lv);
      const locked = lv > 1 && save.getStars(topic.id, lv - 1) < 1;
      const btn = el(`<button class="level-btn" aria-label="Level ${lv}"></button>`);
      if (locked) {
        btn.disabled = true;
        btn.innerHTML = `<span class="level-num">${lv}</span><span class="lock-ico">${sprite('icon-lock')}</span>`;
      } else {
        let starsHtml = '';
        for (let i = 1; i <= 3; i++) starsHtml += sprite(i <= starsGot ? 'icon-star' : 'icon-star-empty');
        btn.innerHTML = `<span class="level-num">${lv}</span><span class="level-stars">${starsHtml}</span>`;
        btn.addEventListener('click', () => { playSfx('ui-select'); playLevel(grade, topic, lv); });
      }
      levelsEl.appendChild(btn);
    }
    scroll.appendChild(card);
  }
  screen.querySelector('.tp-back').addEventListener('click', () => { playSfx('ui-click'); showGrades(); });
  screen.querySelector('.tp-trophy').addEventListener('click', () => { playSfx('ui-select'); showTrophy('badges'); });
  app.appendChild(screen);
}

// ---------- Play a level ----------
// Show a quick "get ready" preview first (objective, Troggles, controls), then launch.
export function playLevel(grade, topic, level) {
  endActiveGame();
  const brief = levelBrief(grade.id, level);
  const coarse = matchMedia('(pointer: coarse)').matches;
  const controls = coarse
    ? 'Tap a tile and your Muncher walks there and munches it.'
    : 'Arrow keys or WASD to move, Space to munch.';
  const modal = el(`
    <div class="modal modal-cyan level-preview">
      <div class="preview-kicker">Level ${level} · Get Ready!</div>
      <h2 class="modal-title" style="color:var(--cyan);text-shadow:0 3px 0 #0e5a7d;">${escape(topic.title)}</h2>
      <div class="preview-rows">
        <div class="preview-row"><span class="pv-ico">${sprite('icon-book')}</span><span><b>Goal:</b> ${escape(topic.skill)}</span></div>
        <div class="preview-row"><span class="pv-ico">${sprite(brief.hasTroggles ? 'troggle-reggie' : 'icon-check', { pose: 'walk' })}</span><span><b>Troggles:</b> ${escape(brief.enemy)}</span></div>
        <div class="preview-row"><span class="pv-ico">${sprite('icon-munch-btn')}</span><span><b>How:</b> ${escape(controls)}</span></div>
      </div>
      <div class="standard-chip preview-std">${sprite('icon-book')}<span>${escape(topic.standard)}</span></div>
      <div class="modal-buttons">
        <button class="btn pv-back">${sprite('icon-back')} Back</button>
        <button class="btn btn-lime btn-big pv-start">${sprite('icon-play')} Start!</button>
      </div>
    </div>`);
  const o = overlay(modal);
  modal.querySelector('.preview-std').title = topic.standardText;
  modal.querySelector('.pv-back').addEventListener('click', () => { playSfx('ui-click'); o.close(); });
  modal.querySelector('.pv-start').addEventListener('click', () => { playSfx('ui-select'); o.close(); launchLevel(grade, topic, level); });
}

function launchLevel(grade, topic, level) {
  endActiveGame();
  activeGame = startGame({
    grade, topic, level,
    onExit: () => { activeGame = null; showTopics(grade); },
    onWin: (result) => { activeGame = null; showLevelEnd(grade, topic, level, result); },
    onLose: () => { activeGame = null; showGameOver(grade, topic, level); },
  });
}

function showLevelEnd(grade, topic, level, result) {
  const skin = save.loadSave().player.skin;
  let starsHtml = '';
  for (let i = 1; i <= 3; i++) {
    starsHtml += `<span class="star-slot">${sprite(i <= result.stars ? 'icon-star' : 'icon-star-empty')}</span>`;
  }
  const cheer = result.stars === 3 ? 'PERFECT MUNCH!' : result.stars === 2 ? 'Great Munching!' : 'Level Munched!';
  const seconds = (result.timeMs / 1000).toFixed(1);
  const hasNext = level < topic.levels;
  // Explain the star thresholds, marking which one the player earned.
  const tiers = [
    { n: 3, label: 'No mistakes' },
    { n: 2, label: 'One little slip' },
    { n: 1, label: 'Finished the level' },
  ];
  const starKey = tiers.map(t => {
    const on = result.stars >= t.n;
    let stars = '';
    for (let i = 1; i <= 3; i++) stars += sprite(i <= t.n ? 'icon-star' : 'icon-star-empty');
    return `<div class="star-tier ${result.stars === t.n ? 'earned' : ''} ${on ? '' : 'dim'}">
      <span class="st-stars">${stars}</span><span class="st-label">${t.label}</span>
      ${result.stars === t.n ? '<span class="st-you">You!</span>' : ''}</div>`;
  }).join('');
  const modal = el(`
    <div class="modal">
      <h2 class="modal-title">${cheer}</h2>
      <div class="modal-sub">${escape(topic.title)} · Level ${level}</div>
      <div class="big-char">${sprite('muncher', { pose: 'celebrate', skin })}</div>
      <div class="stars-row">${starsHtml}</div>
      <div class="star-key">${starKey}</div>
      <div class="level-report">
        <div class="report-stat"><div class="rs-num">${result.score}</div><div class="rs-label">POINTS</div></div>
        <div class="report-stat"><div class="rs-num">${seconds}s</div><div class="rs-label">TIME</div></div>
        <div class="report-stat"><div class="rs-num">${result.wrong === 0 ? 'ALL!' : result.wrong}</div><div class="rs-label">${result.wrong === 0 ? 'CORRECT' : 'OOPSIES'}</div></div>
      </div>
      <div class="modal-buttons">
        <button class="btn le-map">${sprite('icon-home')} Map</button>
        <button class="btn btn-cyan le-replay">Replay</button>
        ${hasNext ? `<button class="btn btn-lime btn-big le-next">${sprite('icon-play')} Next Level</button>` : `<button class="btn btn-gold btn-big le-trophy">${sprite('icon-trophy')} Trophies</button>`}
      </div>
    </div>`);
  const o = overlay(modal);
  // Star landing sounds, timed with the CSS star-land animation.
  for (let i = 0; i < result.stars; i++) setTimeout(() => playSfx('star'), 350 + i * 300);
  if (result.stars === 3) setTimeout(() => playSfx('fanfare'), 1200);
  modal.querySelector('.le-map').addEventListener('click', () => { playSfx('ui-click'); o.close(); showTopics(grade); });
  modal.querySelector('.le-replay').addEventListener('click', () => { playSfx('ui-select'); o.close(); playLevel(grade, topic, level); });
  modal.querySelector('.le-next')?.addEventListener('click', () => { playSfx('ui-select'); o.close(); playLevel(grade, topic, level + 1); });
  modal.querySelector('.le-trophy')?.addEventListener('click', () => { playSfx('ui-select'); o.close(); showTrophy('badges'); });
}

function showGameOver(grade, topic, level) {
  const skin = save.loadSave().player.skin;
  const modal = el(`
    <div class="modal modal-coral">
      <h2 class="modal-title">Ouch! Out of Hearts</h2>
      <div class="modal-sub">The Troggles got lucky. You can beat this level!</div>
      <div class="big-char">${sprite('muncher', { pose: 'hurt', skin })}</div>
      <div class="modal-buttons">
        <button class="btn go-map">${sprite('icon-home')} Map</button>
        <button class="btn btn-lime btn-big go-retry">${sprite('icon-play')} Try Again</button>
      </div>
    </div>`);
  const o = overlay(modal);
  modal.querySelector('.go-map').addEventListener('click', () => { playSfx('ui-click'); o.close(); showTopics(grade); });
  modal.querySelector('.go-retry').addEventListener('click', () => { playSfx('ui-select'); o.close(); playLevel(grade, topic, level); });
}

// ---------- Trophy room ----------
export function showTrophy(tab) {
  endActiveGame();
  startMusic('menu');
  const app = clearApp();
  const screen = el(`
    <div class="screen screen-trophy">
      <div class="topbar">
        <button class="btn btn-icon tr-back" aria-label="Back">${sprite('icon-back')}</button>
        <div class="spacer"></div>
        <h1 class="topbar-title">Trophy Room</h1>
        <div class="spacer"></div>
        <span style="width:46px;"></span>
      </div>
      <div class="tabs">
        <button class="tab" data-tab="badges">Badges</button>
        <button class="tab" data-tab="skins">Munchers</button>
        <button class="tab" data-tab="titles">Titles</button>
        <button class="tab" data-tab="stats">My Stats</button>
      </div>
      <div class="trophy-scroll"></div>
    </div>`);
  screen.querySelector('.tr-back').addEventListener('click', () => { playSfx('ui-click'); showTitle(); });
  const body = screen.querySelector('.trophy-scroll');
  const tabs = [...screen.querySelectorAll('.tab')];
  function activate(name) {
    tabs.forEach(t => t.classList.toggle('active', t.dataset.tab === name));
    body.innerHTML = '';
    if (name === 'badges') renderBadges(body);
    else if (name === 'skins') renderSkins(body);
    else if (name === 'titles') renderTitles(body);
    else renderStats(body);
  }
  tabs.forEach(t => t.addEventListener('click', () => { playSfx('ui-click'); activate(t.dataset.tab); }));
  app.appendChild(screen);
  activate(tab || 'badges');
}

function renderBadges(body) {
  const s = save.loadSave();
  const st = stats();
  const unlocked = save.unlockedIds();

  // Bucket every badge by state: earned, almost there (close & not secret), locked.
  const earned = [], almost = [], locked = [];
  for (const a of ACHIEVEMENTS) {
    if (unlocked.has(a.id)) { earned.push(a); continue; }
    let p = 0;
    try { p = Math.max(0, Math.min(1, a.progress(st))); } catch { p = 0; }
    if (!a.secret && p >= 0.5 && p < 1) almost.push({ a, p });
    else locked.push(a);
  }
  almost.sort((x, y) => y.p - x.p);

  body.appendChild(el(`<div class="trophy-count">You've earned <b>${unlocked.size}</b> of <b>${ACHIEVEMENTS.length}</b> badges!</div>`));

  const card = (a, { hidden = false, prog = null } = {}) => {
    const isNew = unlocked.has(a.id) && !s.seenAchievements[a.id];
    const c = el(`
      <div class="badge-card ${unlocked.has(a.id) ? '' : 'locked'} ${isNew ? 'is-new' : ''}">
        <div class="badge-ico">${sprite(hidden ? 'icon-lock' : a.icon, { tier: a.tier })}</div>
        <div class="badge-name"></div>
        <div class="badge-desc"></div>
        ${prog !== null ? `<div class="prog-bar"><span style="width:${Math.round(prog * 100)}%"></span></div>` : ''}
        <div class="tier-strip tier-${a.tier}"></div>
      </div>`);
    c.querySelector('.badge-name').textContent = hidden ? '???' : a.title;
    c.querySelector('.badge-desc').textContent = hidden ? 'Keep playing to find out!' : a.desc;
    if (isNew) s.seenAchievements[a.id] = true;
    return c;
  };

  const section = (title, accent, nodes) => {
    if (!nodes.length) return;
    body.appendChild(el(`<div class="badge-cat-title" style="color:${accent}">${title} <span class="cat-count">${nodes.length}</span></div>`));
    const grid = el('<div class="badge-grid"></div>');
    nodes.forEach(n => grid.appendChild(n));
    body.appendChild(grid);
  };

  section('Almost There!', 'var(--gold)', almost.map(({ a, p }) => card(a, { prog: p })));
  section('Earned', 'var(--lime)', earned.map(a => card(a)));
  section('Still Locked', 'var(--cream-dim)', locked.map(a => card(a, { hidden: a.secret })));
  save.persist();
}

function renderSkins(body) {
  const s = save.loadSave();
  const open = new Set(unlockedSkins());
  body.appendChild(el(`<div class="trophy-count">You've unlocked <b>${open.size}</b> of <b>${SKINS.length}</b> Munchers! Tap one to wear it.</div>`));
  const grid = el('<div class="skin-grid"></div>');
  for (const k of SKINS) {
    const has = open.has(k.id);
    const ach = k.unlock ? achievementById(k.unlock) : null;
    const card = el(`
      <button class="skin-card ${s.player.skin === k.id ? 'selected' : ''}" ${has ? '' : 'disabled'}>
        <div class="skin-preview">${sprite('muncher', { pose: has ? 'celebrate' : 'idle', skin: k.id })}</div>
        <div class="skin-name"></div>
        <div class="skin-unlock-hint"></div>
        ${s.player.skin === k.id ? '<div class="selected-chip">WEARING</div>' : ''}
      </button>`);
    card.querySelector('.skin-name').textContent = k.name;
    card.querySelector('.skin-unlock-hint').textContent =
      has ? (k.unlock ? 'Unlocked!' : 'Starter Muncher') : (ach ? `Earn: ${ach.title}` : 'Locked');
    if (has) card.addEventListener('click', () => {
      s.player.skin = k.id; save.persist(); playSfx('unlock'); renderSwap(body, renderSkins);
    });
    grid.appendChild(card);
  }
  body.appendChild(grid);
}

function renderTitles(body) {
  const s = save.loadSave();
  const open = new Set(unlockedTitles());
  body.appendChild(el(`<div class="trophy-count">You've earned <b>${open.size}</b> of <b>${TITLES.length}</b> titles! Tap one to use it.</div>`));
  const grid = el('<div class="skin-grid"></div>');
  for (const t of TITLES) {
    const has = open.has(t.id);
    const ach = t.unlock ? achievementById(t.unlock) : null;
    const card = el(`
      <button class="skin-card ${s.player.title === t.id ? 'selected' : ''}" ${has ? '' : 'disabled'}>
        <div class="skin-preview">${sprite(has ? 'icon-crown' : 'icon-lock')}</div>
        <div class="skin-name"></div>
        <div class="skin-unlock-hint"></div>
        ${s.player.title === t.id ? '<div class="selected-chip">USING</div>' : ''}
      </button>`);
    card.querySelector('.skin-name').textContent = has ? t.name : '???';
    card.querySelector('.skin-unlock-hint').textContent = has ? 'Tap to use' : (ach ? `Earn: ${ach.title}` : 'Locked');
    if (has) card.addEventListener('click', () => {
      s.player.title = t.id; save.persist(); playSfx('unlock'); renderSwap(body, renderTitles);
    });
    grid.appendChild(card);
  }
  body.appendChild(grid);
}

function renderSwap(body, renderer) {
  body.innerHTML = '';
  renderer(body);
}

function renderStats(body) {
  const s = stats();
  const secs = s.fastestLevelMs ? `${(s.fastestLevelMs / 1000).toFixed(1)}s` : '—';
  const rows = [
    ['icon-munch-btn', s.correctMunches ?? 0, 'Correct munches'],
    ['icon-star', s.starsTotal ?? 0, 'Stars collected'],
    ['icon-trophy', s.achievementsUnlocked ?? 0, 'Badges earned'],
    ['badge-flame', s.bestStreak ?? 0, 'Best streak'],
    ['icon-check', s.levelsCompleted ?? 0, 'Levels beaten'],
    ['icon-sparkle', s.perfectLevels ?? 0, 'Perfect levels'],
    ['badge-shield', s.trogglesDodged ?? 0, 'Troggles dodged'],
    ['badge-clock', secs, 'Fastest level'],
    ['icon-gem', s.topicsCompleted ?? 0, 'Topics finished'],
    ['icon-crown', s.gradesCompleted ?? 0, 'Grades finished'],
  ];
  const grid = el('<div class="stats-list"></div>');
  for (const [icon, num, label] of rows) {
    const row = el(`
      <div class="stat-row">${sprite(icon, { tier: 'gold' })}
        <div><div class="stat-num">${num}</div><div class="stat-label">${label}</div></div>
      </div>`);
    grid.appendChild(row);
  }
  body.appendChild(grid);
}

function escape(str) {
  return String(str).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
}
