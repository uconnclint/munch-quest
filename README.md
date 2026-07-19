# Munch Quest

A polished, Number-Munchers-inspired math arcade game for grades K-4, aligned to the
**Connecticut Core Standards for Mathematics**. Built for iPads and Chromebooks:
touch + keyboard controls, no install, no build step, no accounts.

## Play it

Any static file server works:

```bash
cd numbermunchers
python3 -m http.server 8347
# open http://localhost:8347
```

(ES modules require http:// — opening index.html directly from the file system won't work.)

## How to play

- **Goal**: munch every tile that matches the rule at the top ("Multiples of 3") before
  the Troggles get you. Wrong munches and Troggle bumps cost hearts — you have 3.
- **Chromebook**: arrow keys / WASD to move, Space or Enter to munch, P or Esc to pause.
- **iPad**: tap any tile and the Muncher walks there and munches it; a D-pad + munch
  button also appears for classic control.
- 5 levels per topic, 3-star ratings (3★ = flawless run). Levels unlock in order.

## What's inside

| Layer | Files |
|---|---|
| Game engine (grid, Troggles, input, level loop) | `js/game.js`, `js/particles.js` |
| Screens (title, grade map, topics, trophy room) | `js/screens.js`, `js/ui.js`, `js/main.js` |
| Curriculum: K-4 topics + puzzle generators, CT Core aligned | `js/curriculum.js`, `js/generators/` |
| 120 achievements, 12 unlockable Muncher skins, 14 titles | `js/achievements.js`, `js/progress.js` |
| Art layer: generated PNG art + SVG fallback library | `js/art.js`, `js/art-svg.js`, `assets/` |
| Chiptune sound + music, synthesized live (no audio files) | `js/audio.js` |
| Spoken goal narration for K-2 (pre-recorded, local TTS) | `js/audio-vo.js`, `assets/vo/` |
| Printable teacher guide + standards + lesson plans | `teacher-guide.html` |
| Progress persistence (localStorage, per device) | `js/save.js` |

## Classroom & learning aids

- **Interactive tutorial** — a guided "How to Play" (move, munch, wrong-tile/hearts,
  Troggles, 3-star goal) plays automatically on the first launch and any time from the
  title screen's *How to Play* button. Source: `js/tutorial.js`.
- **Pre-level preview** — each level opens with a "Get Ready" card showing the learning
  goal, the standard, the Troggle difficulty, and a control reminder.
- **Relaxed Mode** (Settings) — turns Troggles off game-wide so teachers can separate
  math practice from arcade pressure.
- **Route preview** — on touch, tapping a tile whose path runs next to a Troggle previews
  the route with red danger cells and waits for a confirm tap; safe routes still go in one tap.
- **Clear feedback** — a wrong munch shows why (e.g. `3+4 = 7`) right on the tile, and the
  results screen spells out the star thresholds (3 = no mistakes, 2 = one slip, 1 = finished).
- **Gentle ramp** — shorter beginner rounds for the youngest levels, a softened Grade 3
  Level 1, and a Trophy Room that groups badges into Almost There / Earned / Locked with
  progress bars.

## Read-aloud narration (K-2)

Because Kindergarten–Grade 2 readers are still developing, the level goal is spoken
aloud when a K/1/2 level starts, and a green speaker button on the rule banner replays
it any time. Grades 3-4 read the goal themselves — no narration there. Toggle it in
Settings ("Read Goals Aloud"). Audio is pre-recorded with a local text-to-speech voice
(Kokoro), one clip per distinct K-2 rule plus win/try-again lines, stored as compressed
`.m4a` in `assets/vo/`. At runtime the game slugifies the current rule and plays the
matching clip; a missing clip silently falls back to on-screen text only.

## Teacher guide

`teacher-guide.html` is a self-contained, print-ready "Grown-Ups' Corner" — game
overview, a full Connecticut Core (CCSS-M) standards-alignment table for all 26 topics,
the Standards for Mathematical Practice it exercises, three ready-to-run lesson plans,
conversation starters, and an assessment rubric. It's linked from the title screen.

## Standards alignment

Every topic carries its CT Core Standards code (e.g. `3.OA.C.7`) and official wording —
hover the blue standards chip on any topic card. Connecticut adopted the CCSS-M codes
verbatim, and each code was verified against the Connecticut jurisdiction in a
standards knowledge graph during development.

## Final art

Characters (all 12 Muncher skins × 4 poses, 4 Troggles × 2 poses), the logo, title key
art, trophy-room backdrop, celebration burst, filled star/heart icons, and tile crumbs
are generated PNG art (source: `~/AI/MunchersArt`, spec: `ART_PROMPTS.md`), served from
`assets/` through the sprite API in `js/art.js`. Badge glyphs and small UI icons stay
hand-built SVG (`js/art-svg.js`) — the generated set stubbed those, and the SVG versions
keep the 30 badge designs distinct. Regenerate any asset and drop it in `assets/` with
the same filename to swap it live.

## Animating the characters

The engine supports frame animation: put frames in `assets/anim/` (e.g.
`muncher-classic-idle-f1.png` … `-f4.png`), list the key and frame count in
`assets/anim/manifest.json`, reload. Muncher poses loop at ~7 fps; Troggle frames
advance in sync with their steps. Coverage can be partial — anything without frames
stays a static sprite. `SPRITE_PROMPTS.md` has ready-to-paste image-generator prompts
for every animation, starting with a 40-frame starter pack.

## For teachers

- Progress, badges, and skins are saved per device/browser (localStorage). "Erase All
  Progress" lives in Settings on the title screen.
- Troggle pressure scales with grade and level; Kindergarten Level 1 has no Troggles.
- Music and sounds are classroom-friendly and can be muted independently in Settings.
