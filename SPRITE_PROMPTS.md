# Munch Quest — Animation Sprite Prompts

Copy-paste prompts for ChatGPT (or any image generator) to produce **animation frames**
for the game's characters. The game already has a frame-animation engine: drop finished
frames into `assets/anim/`, list them in `assets/anim/manifest.json`, reload — they
animate. Anything not listed stays a static sprite, so you can do this one animation at
a time.

---

## 1. How the game consumes frames

- **Files**: `assets/anim/<key>-f1.png`, `-f2.png`, … `-fN.png`
  where `<key>` is `muncher-<skin>-<pose>` or `troggle-<type>-<pose>`.
  Examples: `muncher-classic-idle-f1.png`, `troggle-reggie-walk-f3.png`
- **Manifest**: add the key and frame count to `assets/anim/manifest.json`:
  ```json
  {
    "muncher-classic-idle": 4,
    "muncher-classic-munch": 4,
    "troggle-reggie-walk": 4
  }
  ```
- **Playback**: Muncher poses loop at ~7 fps. Troggles advance one frame per grid step,
  so their walk cycle syncs to their movement.
- **Specs per frame**: 512×512 PNG, transparent background, character centered with the
  **feet on the same baseline in every frame** (about 90% down the canvas), character
  filling ~80% of the canvas height. No baked-in drop shadow, no text, no watermark.

**The single most important rule:** all frames of one animation must be drawn as the
SAME character at the SAME size in the SAME spot — only the pose changes. In ChatGPT,
attach the character's existing PNG from `assets/` (e.g. `muncher-classic-idle.png`) as
a reference image with every request, and attach frame 1 when asking for frames 2-4.

---

## 2. Style suffix — append to every prompt

> Chunky rounded cartoon style, thick dark-navy (#0d1330) outlines, flat two-tone cel
> shading with a soft cream rim light from the upper-left, Saturday-morning-arcade
> mascot energy. Palette: lime #8ee000, dark lime #5aa000, gold #ffc933, coral #ff5470,
> purple #b06bff, orange #ff8b3d, cyan #3fd4ff, cream #fff6e5. Isolated character on a
> fully transparent background, centered, feet on a consistent baseline, no shadow on
> the ground, no text, no watermark. 512×512.

## 3. Character sheets — paste the matching one into every prompt

> **[MUNCHER]** The Muncher is a round, bouncy lime-green blob creature (#8ee000 body
> with a #5aa000 lower shadow band), shaped like a fat friendly Pac-Man cousin: a big
> rounded body that is basically one giant mouth. It has two large white cartoon eyes
> with round black pupils and a tiny cream highlight, set high and close together, plus
> two little rounded feet and two short stubby arms. Its defining feature is an enormous
> grinning mouth full of big blocky square white teeth — cheerful and hungry, never
> menacing. It reads as a plucky little hero who eats numbers.

> **[REGGIE]** Reggie is a purple Troggle (#b06bff body, darker purple shadow band), the
> straight-line stomper: a stocky boxy-bodied little monster with two blunt rounded
> horns, big flat marching feet, and a determined bucktoothed underbite grin. Chunky
> eyebrows angled with single-minded focus, arms swinging like a wind-up toy soldier.
> Goofy and cute, not scary.

> **[BASHFUL]** Bashful is an orange Troggle (#ff8b3d body, darker orange shadow band),
> the shy wanderer: a soft pear-shaped little monster with one droopy floppy antenna,
> huge nervous half-lidded eyes, rosy cream cheek blush, and tiny timid arms held close
> to its body. A sweet worried half-smile, feet pointed slightly inward. Adorably timid,
> not scary.

> **[SMARTIE]** Smartie is a cyan Troggle (#3fd4ff body, darker cyan shadow band), the
> clever chaser: a sleek egg-shaped little monster with a single curled question-mark
> antenna, big bright clever eyes, a smug knowing smirk, and springy ready-to-pounce
> legs. Quick and alert, leaning forward eagerly. Mischievously smart, not scary.

> **[WORKER]** Worker is a coral Troggle (#ff5470 body, darker coral shadow band), the
> tile-changer: a sturdy rounded little monster wearing a tiny cream hard-hat, holding a
> small chunky cartoon wrench, with a big earnest can-do grin and two little horn nubs
> poking through the hat. Industrious and cute, not scary.

---

## 4. The starter pack (40 frames — animates everything on screen)

Do these first; the other 11 Muncher skins can come later (each skin reuses the same
frame descriptions plus that skin's accessories, and falls back to static art until you
add it).

### Muncher · idle — `muncher-classic-idle` (4 frames)
Ask, one image per request, attaching `assets/muncher-classic-idle.png` each time:

- **f1** — "[MUNCHER] Frame 1 of a 4-frame idle bounce loop: standing relaxed, big
  toothy grin, arms at sides, weight neutral. [style suffix]"
- **f2** — "Frame 2 of the same idle loop, exactly the same character, size, and
  position as the attached frame 1: body squashed down about 5% (a gentle bounce dip),
  eyes starting a blink (half-closed lids)."
- **f3** — "Frame 3: body stretched up about 5% taller, eyes fully open and bright,
  grin a touch wider — the top of the bounce."
- **f4** — "Frame 4: settling back to neutral like frame 1, but pupils glancing
  slightly to the right, one stubby arm raised a little."

### Muncher · munch — `muncher-classic-munch` (4 frames)
- **f1** — mouth open impossibly WIDE (the whole front of the body is open mouth),
  teeth ringing the opening, eyes squeezed with joyful effort, tiny gold sparkles.
- **f2** — mouth chomped halfway shut mid-bite, cheeks puffing, crumbs flying out of
  the corners of the mouth.
- **f3** — mouth fully closed, cheeks comically stuffed and bulging, eyes wide and
  happy, one or two crumbs mid-air.
- **f4** — swallowing gulp: cheeks back to normal, satisfied closed-eye smile with a
  tiny tongue lick at the corner of the mouth, small gold star sparkle above the head.

### Muncher · hurt — `muncher-classic-hurt` (4 frames)
Keep it comic, never distressing: dizzy wobble left → dizzy wobble right → wide-eyed
"whoops" with swirl stars over the head → shaking it off with a small determined frown.

### Muncher · celebrate — `muncher-classic-celebrate` (4 frames)
Crouch wind-up with a grin → mid-air jump with both stubby arms up and confetti →
peak of the jump with closed-eye laughing smile → landed with one arm up in a
hero pose, gold stars around.

### Troggles · walk — `troggle-<type>-walk` (4 frames each)
For each of [REGGIE], [BASHFUL], [SMARTIE], [WORKER], a classic 4-frame march loop,
one image per request, attaching that Troggle's existing walk PNG
(`assets/troggle-<type>-walk.png`) each time:

- **f1** — left foot forward mid-stride, arms opposite-swinging.
- **f2** — feet together passing pose, body bobbed up slightly.
- **f3** — right foot forward mid-stride (mirror of f1).
- **f4** — feet together passing pose, body bobbed down slightly.

Personality touches: Reggie stomps with knees high and eyebrows locked; Bashful
tiptoes, antenna drooping and bouncing a beat behind; Smartie glides in an eager lean,
question-mark antenna springing; Worker marches proudly, wrench swinging.

### Troggles · menace — `troggle-<type>-menace` (2 frames each)
The "I spot the Muncher!" pose, alternating between two frames: leaning toward the
viewer with the character's signature look (Reggie's bucktooth grin widening / Bashful
peeking through nervous fingers / Smartie's smirk with narrowed eyes / Worker raising
the wrench like a tiny flag), then the same pose with a small hop and the face 10%
more excited. Goofy, never frightening.

---

## 5. Other Muncher skins (optional, +176 frames)

Repeat the four Muncher animations for any skin the kids love, adding the accessory
line to every prompt and attaching that skin's existing PNGs
(`assets/muncher-<skin>-<pose>.png`) as reference. Keys: `muncher-astro-idle`, etc.
Accessories per skin: astro (transparent glass space helmet + tiny antenna), knight
(steel helm with gold plume), wizard (purple star-spangled cone hat + tiny wand),
pirate (bandana + eyepatch), robo (steel panel body + antenna), dino (green head
spikes down the back), royal (gold crown + red cape), ninja (navy headband with
trailing tails), chef (tall white toque), superhero (domino mask + cape), rainbow
(rainbow-arc striped body, keep lime face).

## 6. If the generator returns a grid sheet instead of single frames

Single frames per request give the best alignment. If you get a 2×2 sheet anyway,
slice it (checks alignment are on you — feet must sit on the same line):

```bash
python3 - <<'EOF'
from PIL import Image
im = Image.open("sheet.png"); w,h = im.size
for i,(x,y) in enumerate([(0,0),(w//2,0),(0,h//2),(w//2,h//2)],1):
    im.crop((x,y,x+w//2,y+h//2)).resize((512,512)).save(f"muncher-classic-idle-f{i}.png")
EOF
```

## 7. Quality checklist before dropping frames in

- [ ] 512×512, transparent background, no ground shadow
- [ ] Character same size and horizontal position in every frame (overlay frames at
      50% opacity in Preview to onion-skin check — feet baseline must not drift)
- [ ] Same outline thickness and colors across frames (palette hexes above)
- [ ] Frame files named `<key>-f1.png` … in `assets/anim/`, key added to
      `manifest.json` with the frame count
- [ ] Reload the game — the animation plays wherever that character appears in play
