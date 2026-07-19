// main.js — boot Munch Quest.
import { initAudio, setSfxMuted, setMusicMuted, startMusic } from './audio.js';
import { loadAnimManifest } from './art.js';
import * as save from './save.js';
import { showTitle } from './screens.js';
import { bump, checkAchievements } from './progress.js';
import { setVoiceMuted } from './audio-vo.js';

loadAnimManifest();

const s = save.loadSave();
setSfxMuted(!s.settings.sfx);
setMusicMuted(!s.settings.music);
setVoiceMuted(!s.settings.voice);

bump('sessionsPlayed');
checkAchievements();

// iPad/Chromebook: audio can only start from a user gesture.
let audioReady = false;
function armAudio() {
  if (audioReady) return;
  audioReady = true;
  initAudio();
  startMusic('menu');
  window.removeEventListener('pointerdown', armAudio);
  window.removeEventListener('keydown', armAudio);
}
window.addEventListener('pointerdown', armAudio);
window.addEventListener('keydown', armAudio);

// Keep the play field sane if a tablet rotates mid-game: CSS handles layout,
// but re-render entity transforms by forcing a reflow event hook if needed later.

showTitle();
