# MUNCH QUEST — Art Prompt Specification

This document is a complete, self-contained brief for generating final production art for
**Munch Quest**, a Number-Munchers-style math arcade for grades K-4. Every asset here replaces a
placeholder inline SVG. Hand each numbered prompt to an image generator (Midjourney, DALL-E,
Ideogram, etc.) verbatim, appending the shared **Style Suffix** from the Style Bible.

Read the Style Bible and the Character Sheets first. The Character Sheets contain paragraphs that
must be pasted **verbatim** into every prompt featuring that character, so the generator keeps the
cast on-model across hundreds of images.

---

## 1. STYLE BIBLE

### 1.1 Visual identity (prose)

Munch Quest lives in a friendly deep-space arcade at Saturday-morning-cartoon energy. Think a
retro coin-op reimagined by a modern animation studio: chunky rounded shapes, fat confident
outlines, big expressive eyes, and warm saturated color on a cool navy void. Nothing is corporate,
thin, or minimalist. Every form has weight and bounce, like it could squash-and-stretch. Lighting
is flat cel shading (two-tone: base color plus one darker shadow band) with a single soft rim
light along the upper-left edge to lift characters off the background. No photorealism, no gritty
texture, no gradients used as a crutch — a subtle two-stop gradient for sky or glow is fine, but
color blocking and clean outlines carry the look. Everything must stay readable and charming when
shrunk to 48 pixels. Kid-safe, joyful, never scary: even the enemy Troggles are goofy and huggable
rather than threatening.

### 1.2 Locked palette (use these exact hex values)

- Deep space navy background: `#141b3c`
- Panel navy: `#1e2752`
- Line / structural stroke navy: `#39437e`
- Muncher lime (hero body): `#8ee000`
- Dark lime (Muncher shadow band): `#5aa000`
- Star gold: `#ffc933`
- Amber: `#ff9d1f`
- Danger coral: `#ff5470`
- Troggle purple: `#b06bff`
- Troggle orange: `#ff8b3d`
- Sky cyan: `#3fd4ff`
- Correct-green flash: `#4be36e`
- Paper cream (highlights / text-on-dark): `#fff6e5`

Outlines: use a very dark navy (`#0d1330`, a darkened cousin of `#141b3c`) rather than pure black —
keeps the world warm, never harsh.

### 1.3 Reusable Style Suffix (append to EVERY prompt)

> chunky rounded cartoon mascot style, thick dark-navy outlines (#0d1330), flat cel shading with
> exactly one darker shadow band per color plus a soft cream rim light along the upper-left edge,
> Saturday-morning arcade energy, bold saturated palette locked to #141b3c #1e2752 #39437e #8ee000
> #5aa000 #ffc933 #ff9d1f #ff5470 #b06bff #ff8b3d #3fd4ff #4be36e #fff6e5, big friendly expressive
> eyes, squash-and-stretch appeal, playful and kid-safe, clean vector-like edges, high contrast,
> centered, generous even margins, readable at 48px, no gradients-as-crutch, no photorealism, no
> texture noise, no text, no letters, no numbers, no words, no watermark, no signature, no UI
> frame, no drop-shadow on the canvas

### 1.4 Background rules

- **Sprites** (Muncher, Troggles, icons, badges, logo, crumbs): fully **transparent background**
  (PNG alpha). Add the flag `isolated on transparent background, no ground plane, no scenery` to
  the prompt.
- **Scene art** (title key art, grade-select worlds, trophy room, parallax hills, celebration
  burst): **opaque** on the deep navy `#141b3c`, unless a specific prompt says otherwise.

### 1.5 Global do-not list

No text, numerals, letters, logos-within-logos, or watermarks anywhere (the one exception is the
wordmark asset in Section 3, whose letters are the subject). No blood, weapons pointed at the
viewer, or genuinely frightening imagery. No thin hairline strokes. No muddy desaturated color. No
realistic human faces.

---

## 2. CHARACTER SHEETS (paste these paragraphs verbatim into prompts)

### 2.1 THE MUNCHER — canonical description

> **[MUNCHER-CANON]** The Muncher is a round, bouncy lime-green blob creature (#8ee000 body with a
> #5aa000 lower shadow band), shaped like a fat friendly Pac-Man cousin: a big rounded body that is
> basically one giant mouth. It has two large white cartoon eyes with round black pupils and a tiny
> cream highlight, set high and close together, plus two little rounded feet and two short stubby
> arms. Its defining feature is an enormous grinning mouth full of big blocky square white teeth —
> cheerful and hungry, never menacing. Thick dark-navy outline (#0d1330), flat two-tone cel
> shading, soft cream rim light on the upper-left. It reads as a plucky little hero who eats
> numbers. Proportions: head-body is one unit, roughly as wide as tall, tiny limbs.

**Skins** recolor and accessorize this exact same base body and face — the silhouette, eyes, and
blocky teeth never change; only added props, hats, and color accents differ. Always keep the lime
body visible unless a skin explicitly overrides the body color.

### 2.2 THE TROGGLES — canonical descriptions

All four Troggles share a family look: squat, goofy, harmless-cute monster gremlins with big feet,
stubby arms, wide friendly eyes, and one or two rounded horns or antenna nubs. They are the
lovable "enemies" — mischievous, never frightening. Each has a distinct color and personality prop.

> **[TROGGLE-REGGIE-CANON]** Reggie is a purple Troggle (#b06bff body, darker purple shadow band),
> the straight-line stomper: a stocky boxy-bodied little monster with two blunt rounded horns, big
> flat marching feet, and a determined bucktoothed underbite grin. Chunky eyebrows angled with
> single-minded focus, arms swinging like a wind-up toy soldier. Thick dark-navy outline,
> flat two-tone cel shading, cream rim light. Goofy and cute, not scary.

> **[TROGGLE-BASHFUL-CANON]** Bashful is an orange Troggle (#ff8b3d body, darker orange shadow
> band), the shy wanderer: a soft pear-shaped little monster with one droopy floppy antenna, huge
> nervous half-lidded eyes, rosy cream cheek blush, and tiny timid arms held close to its body. A
> sweet worried half-smile, feet pointed slightly inward. Thick dark-navy outline, flat two-tone
> cel shading, cream rim light. Adorably timid, not scary.

> **[TROGGLE-SMARTIE-CANON]** Smartie is a cyan Troggle (#3fd4ff body, darker cyan shadow band),
> the clever chaser: a sleek egg-shaped little monster with a single curled question-mark antenna,
> big bright clever eyes, a smug knowing smirk, and springy ready-to-pounce legs. Quick and alert,
> leaning forward eagerly. Thick dark-navy outline, flat two-tone cel shading, cream rim light.
> Mischievously smart, not scary.

> **[TROGGLE-WORKER-CANON]** Worker is a coral Troggle (#ff5470 body, darker coral shadow band),
> the tile-changer: a sturdy rounded little monster wearing a tiny cream hard-hat, holding a small
> chunky cartoon wrench, with a big earnest can-do grin and two little horn nubs poking through the
> hat. Busy, helpful, always fiddling with things. Thick dark-navy outline, flat two-tone cel
> shading, cream rim light. Industrious and cute, not scary.

---

## 3. LOGO / WORDMARK

**File:** `logo-wordmark.png`
**Dimensions:** 1200×440 (viewBox target ~600×220, 2:1-ish landscape)
**Background:** transparent

**Prompt:**
A bold arcade video-game logo wordmark reading "MUNCH QUEST" in two stacked lines, chunky rounded
3D balloon letters like a candy-coated coin-op title, letters in muncher lime (#8ee000) with a
#5aa000 shadow band and a thick dark-navy outline (#0d1330), with gold (#ffc933) star accents and a
cream (#fff6e5) inner highlight on each letter. Perched on or biting the corner of the wordmark is
the Muncher character: **[MUNCHER-CANON]** — shown small in an idle grin, taking a happy bite out
of one letter. Playful, energetic, perfectly legible, centered. This is the ONE asset where letters
are intentional and correct — spell "MUNCH QUEST" cleanly. isolated on transparent background, no
ground plane, no scenery. *(Append Style Suffix, but ignore its "no text/letters/words" clause for
this asset only — the wordmark text is the subject.)*

---

## 4. TITLE-SCREEN KEY ART

**File:** `title-keyart.png`
**Dimensions:** 1920×1080 (16:9)
**Background:** opaque, deep navy `#141b3c`

**Prompt:**
Wide 16:9 hero splash illustration for a kids' math arcade game. A deep-space-navy (#141b3c) arcade
world with a panel-navy (#1e2752) starfield, glowing cyan (#3fd4ff) grid-lines fanning toward a
vanishing point like a retro arcade floor, and rolling rounded hills of the same navy family along
the bottom. Center stage, heroic and grinning, is the Muncher: **[MUNCHER-CANON]** — posed
mid-cheer with arms up, mouth wide. Around the edges, peeking playfully, are the four Troggles:
**[TROGGLE-REGGIE-CANON]** **[TROGGLE-BASHFUL-CANON]** **[TROGGLE-SMARTIE-CANON]**
**[TROGGLE-WORKER-CANON]** — each poking in from a corner. Floating gold (#ffc933) stars and cream
sparkles drift through the scene. Leave clear negative space in the upper-center for a title to be
overlaid later. Joyful, inviting, adventurous. no text, no letters, no numbers. *(Append Style
Suffix.)*

---

## 5. MUNCHER — 12 SKINS × 4 POSES

Each skin is one section. Within it, generate **four poses** as sub-prompts sharing the same skin
description. Always paste **[MUNCHER-CANON]** first, then the skin's accessory line, then the pose
line. Keep the four poses on a shared character-reference seed so the skin is identical across poses
(see Production Notes).

**Pose definitions (reused for every skin):**
- `idle` — standing calmly, mouth closed in a soft grin, eyes forward, slight friendly lean.
- `munch` — caught mid-bite, mouth wide open showing blocky teeth, chomping, eyes squinting happily.
- `hurt` — flinching, eyes squeezed shut or crossed, small sweat drop, body squashed and recoiling,
  little dazed spark above head (never bloody, just comically bonked).
- `celebrate` — arms thrown up, eyes sparkling, huge open grin, mid-jump with a couple of gold
  sparkles, pure joy.

**Shared per-pose specs:** 512×512, 1:1, transparent background, `isolated on transparent
background, no ground plane, no scenery`. Append Style Suffix to every sub-prompt.

---

### 5.1 Skin: Classic

**Files:** `muncher-classic-idle.png`, `muncher-classic-munch.png`, `muncher-classic-hurt.png`, `muncher-classic-celebrate.png`

**Skin line:** The default Muncher with no accessories — pure lime body, the baseline hero look.

- **idle:** **[MUNCHER-CANON]** The default Muncher with no accessories. Pose: standing calmly, mouth closed in a soft grin, slight friendly lean.
- **munch:** **[MUNCHER-CANON]** The default Muncher with no accessories. Pose: caught mid-bite, mouth wide open showing big blocky white teeth, eyes squinting happily.
- **hurt:** **[MUNCHER-CANON]** The default Muncher with no accessories. Pose: flinching, eyes squeezed shut, tiny sweat drop, body squashed and recoiling, small dazed spark above head, comic not bloody.
- **celebrate:** **[MUNCHER-CANON]** The default Muncher with no accessories. Pose: arms thrown up, eyes sparkling, huge open grin, mid-jump with a couple of gold (#ffc933) sparkles.

### 5.2 Skin: Astro

**Files:** `muncher-astro-idle.png`, `muncher-astro-munch.png`, `muncher-astro-hurt.png`, `muncher-astro-celebrate.png`

**Skin line:** Astro Muncher wears a clear rounded astronaut fishbowl space helmet with a cream and cyan (#3fd4ff) trim ring, a small chest control-panel with gold buttons, and a tiny antenna with a glowing cyan bead. Lime body still visible through the helmet.

- **idle:** **[MUNCHER-CANON]** Astro Muncher wears a clear rounded astronaut helmet with cyan (#3fd4ff) trim, a chest control-panel with gold buttons, and an antenna with a glowing cyan bead; lime body visible through the helmet. Pose: standing calmly, soft grin, slight lean.
- **munch:** **[MUNCHER-CANON]** Astro Muncher wears a clear rounded astronaut helmet with cyan (#3fd4ff) trim, a chest control-panel with gold buttons, and an antenna with a glowing cyan bead; lime body visible through the helmet. Pose: mid-bite, mouth wide open showing blocky teeth, eyes squinting happily.
- **hurt:** **[MUNCHER-CANON]** Astro Muncher wears a clear rounded astronaut helmet with cyan (#3fd4ff) trim, a chest control-panel with gold buttons, and an antenna with a glowing cyan bead; lime body visible through the helmet. Pose: flinching, eyes shut, sweat drop, body squashed, dazed spark, comic not bloody.
- **celebrate:** **[MUNCHER-CANON]** Astro Muncher wears a clear rounded astronaut helmet with cyan (#3fd4ff) trim, a chest control-panel with gold buttons, and an antenna with a glowing cyan bead; lime body visible through the helmet. Pose: arms up, sparkling eyes, huge grin, mid-jump with gold sparkles.

### 5.3 Skin: Knight

**Files:** `muncher-knight-idle.png`, `muncher-knight-munch.png`, `muncher-knight-hurt.png`, `muncher-knight-celebrate.png`

**Skin line:** Knight Muncher wears a shiny cream-silver (#c8d4e8-toned) rounded helmet with an amber (#ff9d1f) plume, a small chest breastplate, and holds a tiny round shield with a gold star crest.

- **idle:** **[MUNCHER-CANON]** Knight Muncher wears a rounded silver helmet with an amber (#ff9d1f) plume, a small breastplate, and a tiny round shield with a gold star crest. Pose: standing calmly, soft grin, slight lean.
- **munch:** **[MUNCHER-CANON]** Knight Muncher wears a rounded silver helmet with an amber (#ff9d1f) plume, a small breastplate, and a tiny round shield with a gold star crest. Pose: mid-bite, mouth wide open showing blocky teeth, eyes squinting happily.
- **hurt:** **[MUNCHER-CANON]** Knight Muncher wears a rounded silver helmet with an amber (#ff9d1f) plume, a small breastplate, and a tiny round shield with a gold star crest. Pose: flinching, eyes shut, sweat drop, body squashed, dazed spark, comic not bloody.
- **celebrate:** **[MUNCHER-CANON]** Knight Muncher wears a rounded silver helmet with an amber (#ff9d1f) plume, a small breastplate, and a tiny round shield with a gold star crest. Pose: arms up, sparkling eyes, huge grin, mid-jump with gold sparkles.

### 5.4 Skin: Wizard

**Files:** `muncher-wizard-idle.png`, `muncher-wizard-munch.png`, `muncher-wizard-hurt.png`, `muncher-wizard-celebrate.png`

**Skin line:** Wizard Muncher wears a tall floppy pointed purple (#b06bff) wizard hat dotted with gold (#ffc933) stars and holds a stubby wooden wand tipped with a glowing cream star.

- **idle:** **[MUNCHER-CANON]** Wizard Muncher wears a tall floppy pointed purple (#b06bff) hat with gold (#ffc933) stars and holds a stubby wand tipped with a glowing cream star. Pose: standing calmly, soft grin, slight lean.
- **munch:** **[MUNCHER-CANON]** Wizard Muncher wears a tall floppy pointed purple (#b06bff) hat with gold (#ffc933) stars and holds a stubby wand tipped with a glowing cream star. Pose: mid-bite, mouth wide open showing blocky teeth, eyes squinting happily.
- **hurt:** **[MUNCHER-CANON]** Wizard Muncher wears a tall floppy pointed purple (#b06bff) hat with gold (#ffc933) stars and holds a stubby wand tipped with a glowing cream star. Pose: flinching, eyes shut, sweat drop, body squashed, dazed spark, comic not bloody.
- **celebrate:** **[MUNCHER-CANON]** Wizard Muncher wears a tall floppy pointed purple (#b06bff) hat with gold (#ffc933) stars and holds a stubby wand tipped with a glowing cream star. Pose: arms up, sparkling eyes, huge grin, mid-jump with gold sparkles.

### 5.5 Skin: Pirate

**Files:** `muncher-pirate-idle.png`, `muncher-pirate-munch.png`, `muncher-pirate-hurt.png`, `muncher-pirate-celebrate.png`

**Skin line:** Pirate Muncher wears a rounded navy tricorn hat with a gold trim and a cream skull-free star emblem, plus a coral (#ff5470) bandana and a friendly eye-patch over one eye (the other eye stays big and expressive).

- **idle:** **[MUNCHER-CANON]** Pirate Muncher wears a navy tricorn hat with gold trim and a cream star emblem, a coral (#ff5470) bandana, and a friendly eye-patch over one eye. Pose: standing calmly, soft grin, slight lean.
- **munch:** **[MUNCHER-CANON]** Pirate Muncher wears a navy tricorn hat with gold trim and a cream star emblem, a coral (#ff5470) bandana, and a friendly eye-patch over one eye. Pose: mid-bite, mouth wide open showing blocky teeth, one eye squinting happily.
- **hurt:** **[MUNCHER-CANON]** Pirate Muncher wears a navy tricorn hat with gold trim and a cream star emblem, a coral (#ff5470) bandana, and a friendly eye-patch over one eye. Pose: flinching, eye shut, sweat drop, body squashed, dazed spark, comic not bloody.
- **celebrate:** **[MUNCHER-CANON]** Pirate Muncher wears a navy tricorn hat with gold trim and a cream star emblem, a coral (#ff5470) bandana, and a friendly eye-patch over one eye. Pose: arms up, sparkling eye, huge grin, mid-jump with gold sparkles.

### 5.6 Skin: Robo

**Files:** `muncher-robo-idle.png`, `muncher-robo-munch.png`, `muncher-robo-hurt.png`, `muncher-robo-celebrate.png`

**Skin line:** Robo Muncher is chromed up: the lime body wears riveted cream-silver metal panel plating with cyan (#3fd4ff) glowing seams, two little antenna dishes, and square LED-style eyes (still big and friendly). Bolt accents in gold.

- **idle:** **[MUNCHER-CANON]** Robo Muncher wears riveted cream-silver metal plating with glowing cyan (#3fd4ff) seams, two antenna dishes, gold bolt accents, and square friendly LED eyes. Pose: standing calmly, soft grin, slight lean.
- **munch:** **[MUNCHER-CANON]** Robo Muncher wears riveted cream-silver metal plating with glowing cyan (#3fd4ff) seams, two antenna dishes, gold bolt accents, and square friendly LED eyes. Pose: mid-bite, mouth wide open showing blocky teeth, eyes squinting happily.
- **hurt:** **[MUNCHER-CANON]** Robo Muncher wears riveted cream-silver metal plating with glowing cyan (#3fd4ff) seams, two antenna dishes, gold bolt accents, and square friendly LED eyes. Pose: flinching, eyes crossed, tiny spark, body squashed, dazed spark, comic not bloody.
- **celebrate:** **[MUNCHER-CANON]** Robo Muncher wears riveted cream-silver metal plating with glowing cyan (#3fd4ff) seams, two antenna dishes, gold bolt accents, and square friendly LED eyes. Pose: arms up, LED eyes sparkling, huge grin, mid-jump with gold sparkles.

### 5.7 Skin: Dino

**Files:** `muncher-dino-idle.png`, `muncher-dino-munch.png`, `muncher-dino-hurt.png`, `muncher-dino-celebrate.png`

**Skin line:** Dino Muncher wears a cozy dinosaur onesie hood: a row of rounded amber (#ff9d1f) back spikes over the crown and a little dino-snout brim framing the face, with a tiny curled tail nub. Lime body still visible.

- **idle:** **[MUNCHER-CANON]** Dino Muncher wears a dinosaur onesie hood with rounded amber (#ff9d1f) back spikes, a dino-snout brim, and a little tail nub; lime body visible. Pose: standing calmly, soft grin, slight lean.
- **munch:** **[MUNCHER-CANON]** Dino Muncher wears a dinosaur onesie hood with rounded amber (#ff9d1f) back spikes, a dino-snout brim, and a little tail nub; lime body visible. Pose: mid-bite, mouth wide open showing blocky teeth, eyes squinting happily.
- **hurt:** **[MUNCHER-CANON]** Dino Muncher wears a dinosaur onesie hood with rounded amber (#ff9d1f) back spikes, a dino-snout brim, and a little tail nub; lime body visible. Pose: flinching, eyes shut, sweat drop, body squashed, dazed spark, comic not bloody.
- **celebrate:** **[MUNCHER-CANON]** Dino Muncher wears a dinosaur onesie hood with rounded amber (#ff9d1f) back spikes, a dino-snout brim, and a little tail nub; lime body visible. Pose: arms up, sparkling eyes, huge grin, mid-jump with gold sparkles.

### 5.8 Skin: Royal

**Files:** `muncher-royal-idle.png`, `muncher-royal-munch.png`, `muncher-royal-hurt.png`, `muncher-royal-celebrate.png`

**Skin line:** Royal Muncher wears a tall gold (#ffc933) five-point crown with cream jewel dots, a small purple (#b06bff) cape with a gold clasp draped over the shoulders, and a regal proud posture.

- **idle:** **[MUNCHER-CANON]** Royal Muncher wears a tall gold (#ffc933) crown with cream jewels and a small purple (#b06bff) cape with a gold clasp. Pose: standing calmly, proud regal soft grin, slight lean.
- **munch:** **[MUNCHER-CANON]** Royal Muncher wears a tall gold (#ffc933) crown with cream jewels and a small purple (#b06bff) cape with a gold clasp. Pose: mid-bite, mouth wide open showing blocky teeth, eyes squinting happily.
- **hurt:** **[MUNCHER-CANON]** Royal Muncher wears a tall gold (#ffc933) crown with cream jewels and a small purple (#b06bff) cape with a gold clasp. Pose: flinching, eyes shut, crown tilting, sweat drop, body squashed, dazed spark, comic not bloody.
- **celebrate:** **[MUNCHER-CANON]** Royal Muncher wears a tall gold (#ffc933) crown with cream jewels and a small purple (#b06bff) cape with a gold clasp. Pose: arms up, sparkling eyes, huge grin, mid-jump with gold sparkles.

### 5.9 Skin: Ninja

**Files:** `muncher-ninja-idle.png`, `muncher-ninja-munch.png`, `muncher-ninja-hurt.png`, `muncher-ninja-celebrate.png`

**Skin line:** Ninja Muncher wears a snug navy (#1e2752) ninja head-wrap and mask that frames the big eyes (mask pulls down when the mouth opens to munch), with a coral (#ff5470) headband knot and a tiny cream shuriken tucked at the side.

- **idle:** **[MUNCHER-CANON]** Ninja Muncher wears a snug navy (#1e2752) head-wrap and mask framing the big eyes, a coral (#ff5470) headband knot, and a tiny cream shuriken. Pose: standing calmly, alert stealthy soft grin under mask, slight lean.
- **munch:** **[MUNCHER-CANON]** Ninja Muncher wears a snug navy (#1e2752) head-wrap and mask, a coral (#ff5470) headband knot, and a tiny cream shuriken; mask pulled down to bite. Pose: mid-bite, mouth wide open showing blocky teeth, eyes squinting happily.
- **hurt:** **[MUNCHER-CANON]** Ninja Muncher wears a snug navy (#1e2752) head-wrap and mask framing the big eyes, a coral (#ff5470) headband knot, and a tiny cream shuriken. Pose: flinching, eyes shut, sweat drop, body squashed, dazed spark, comic not bloody.
- **celebrate:** **[MUNCHER-CANON]** Ninja Muncher wears a snug navy (#1e2752) head-wrap and mask, a coral (#ff5470) headband knot, and a tiny cream shuriken. Pose: arms up, sparkling eyes, huge grin, mid-jump with gold sparkles.

### 5.10 Skin: Chef

**Files:** `muncher-chef-idle.png`, `muncher-chef-munch.png`, `muncher-chef-hurt.png`, `muncher-chef-celebrate.png`

**Skin line:** Chef Muncher wears a tall puffy cream chef's toque, a little cream apron with an amber (#ff9d1f) tie, and holds a small wooden spoon. Rosy cheeks, extra-hungry look.

- **idle:** **[MUNCHER-CANON]** Chef Muncher wears a tall puffy cream toque, a cream apron with an amber (#ff9d1f) tie, and holds a small wooden spoon; rosy cheeks. Pose: standing calmly, soft grin, slight lean.
- **munch:** **[MUNCHER-CANON]** Chef Muncher wears a tall puffy cream toque, a cream apron with an amber (#ff9d1f) tie, and holds a small wooden spoon; rosy cheeks. Pose: mid-bite, mouth wide open showing blocky teeth, eyes squinting happily.
- **hurt:** **[MUNCHER-CANON]** Chef Muncher wears a tall puffy cream toque, a cream apron with an amber (#ff9d1f) tie, and holds a small wooden spoon; rosy cheeks. Pose: flinching, eyes shut, toque flopping, sweat drop, body squashed, dazed spark, comic not bloody.
- **celebrate:** **[MUNCHER-CANON]** Chef Muncher wears a tall puffy cream toque, a cream apron with an amber (#ff9d1f) tie, and holds a small wooden spoon; rosy cheeks. Pose: arms up, sparkling eyes, huge grin, mid-jump with gold sparkles.

### 5.11 Skin: Superhero

**Files:** `muncher-superhero-idle.png`, `muncher-superhero-munch.png`, `muncher-superhero-hurt.png`, `muncher-superhero-celebrate.png`

**Skin line:** Superhero Muncher wears a coral (#ff5470) domino eye-mask, a flowing cyan (#3fd4ff) cape, and a chest emblem: a gold (#ffc933) star inside a cream circle. Confident, heroic stance.

- **idle:** **[MUNCHER-CANON]** Superhero Muncher wears a coral (#ff5470) domino mask, a flowing cyan (#3fd4ff) cape, and a chest emblem of a gold (#ffc933) star in a cream circle. Pose: standing calmly, confident soft grin, hands on hips.
- **munch:** **[MUNCHER-CANON]** Superhero Muncher wears a coral (#ff5470) domino mask, a flowing cyan (#3fd4ff) cape, and a chest emblem of a gold (#ffc933) star in a cream circle. Pose: mid-bite, mouth wide open showing blocky teeth, eyes squinting happily.
- **hurt:** **[MUNCHER-CANON]** Superhero Muncher wears a coral (#ff5470) domino mask, a flowing cyan (#3fd4ff) cape, and a chest emblem of a gold (#ffc933) star in a cream circle. Pose: flinching, eyes shut, sweat drop, body squashed, dazed spark, comic not bloody.
- **celebrate:** **[MUNCHER-CANON]** Superhero Muncher wears a coral (#ff5470) domino mask, a flowing cyan (#3fd4ff) cape, and a chest emblem of a gold (#ffc933) star in a cream circle. Pose: flying arms-up, sparkling eyes, huge grin, cape streaming, gold sparkles.

### 5.12 Skin: Rainbow

**Files:** `muncher-rainbow-idle.png`, `muncher-rainbow-munch.png`, `muncher-rainbow-hurt.png`, `muncher-rainbow-celebrate.png`

**Skin line:** Rainbow Muncher is the dazzling prestige skin: its lime body shimmers with a soft candy rainbow sheen (lime base washed with cyan, gold, coral, and purple highlights), trails tiny rainbow sparkles, and wears a small gold star hovering above its head like a halo. Keep the lime silhouette and blocky teeth intact.

- **idle:** **[MUNCHER-CANON]** Rainbow Muncher: the lime body shimmers with a soft candy rainbow sheen (cyan, gold, coral, purple highlights over lime), trailing tiny rainbow sparkles, with a small gold (#ffc933) star hovering above like a halo. Pose: standing calmly, soft grin, slight lean.
- **munch:** **[MUNCHER-CANON]** Rainbow Muncher: the lime body shimmers with a soft candy rainbow sheen, trailing rainbow sparkles, with a small gold star halo above. Pose: mid-bite, mouth wide open showing blocky teeth, eyes squinting happily.
- **hurt:** **[MUNCHER-CANON]** Rainbow Muncher: the lime body shimmers with a soft candy rainbow sheen, trailing rainbow sparkles, with a small gold star halo above. Pose: flinching, eyes shut, sweat drop, body squashed, dazed spark, comic not bloody.
- **celebrate:** **[MUNCHER-CANON]** Rainbow Muncher: the lime body shimmers with a soft candy rainbow sheen, trailing rainbow sparkles, with a small gold star halo above. Pose: arms up, sparkling eyes, huge grin, mid-jump inside a burst of rainbow sparkles.

---

## 6. TROGGLES — 4 CHARACTERS × 2 POSES

Two poses each: `walk` (roaming the grid, relaxed mid-stride, friendly) and `menace` (playful
"boo!" pose — arms up, mouth open, mock-scary but obviously goofy and cute, never actually
frightening). Paste the character canon paragraph verbatim, then the pose line.

**Shared specs:** 512×512, 1:1, transparent background, `isolated on transparent background, no
ground plane, no scenery`. Append Style Suffix to every sub-prompt.

### 6.1 Reggie (purple stomper)

**Files:** `troggle-reggie-walk.png`, `troggle-reggie-menace.png`

- **walk:** **[TROGGLE-REGGIE-CANON]** Pose: marching mid-stride in a straight determined line, arms swinging like a wind-up toy, relaxed and friendly.
- **menace:** **[TROGGLE-REGGIE-CANON]** Pose: playful mock-scary "boo", stomping forward with arms raised and underbite grin wide, obviously goofy and cute.

### 6.2 Bashful (orange shy wanderer)

**Files:** `troggle-bashful-walk.png`, `troggle-bashful-menace.png`

- **walk:** **[TROGGLE-BASHFUL-CANON]** Pose: wandering shyly, tiptoeing with arms held close, glancing around timidly.
- **menace:** **[TROGGLE-BASHFUL-CANON]** Pose: trying to look scary but too shy, tiny arms half-raised, peeking with one eye, adorably unconvincing "boo".

### 6.3 Smartie (cyan chaser)

**Files:** `troggle-smartie-walk.png`, `troggle-smartie-menace.png`

- **walk:** **[TROGGLE-SMARTIE-CANON]** Pose: alert and springy, leaning forward mid-stride ready to chase, smug smirk.
- **menace:** **[TROGGLE-SMARTIE-CANON]** Pose: playful pounce, arms out and eyes bright, clever grinning "gotcha", goofy and cute.

### 6.4 Worker (coral tile-changer)

**Files:** `troggle-worker-walk.png`, `troggle-worker-menace.png`

- **walk:** **[TROGGLE-WORKER-CANON]** Pose: busily strolling with the little wrench, hard-hat on, earnest can-do grin.
- **menace:** **[TROGGLE-WORKER-CANON]** Pose: cheerfully brandishing the cartoon wrench overhead in a mock-scary "boo", grinning big, clearly harmless and cute.

---

## 7. ACHIEVEMENT BADGES (30)

All 30 badges share a **badge template**: a chunky rounded medallion/coin, the subject icon
centered and embossed, a thick dark-navy outline, flat cel shading, cream rim light, and a subtle
starburst or scalloped rim. Each badge must be rendered in **four tier color treatments** (same
shape and subject, only the metal/accent color changes):

- **bronze** — warm bronze metal `#c9803a` with amber (#ff9d1f) accents.
- **silver** — cool silver metal `#c8d4e8` with cream (#fff6e5) accents.
- **gold** — bright gold metal `#ffc933` with amber (#ff9d1f) accents.
- **legend** — purple-chrome `#b06bff` metal with gold (#ffc933) sparkle accents and a faint magic glow.

**File naming:** `badge-<subject>-<tier>.png` — e.g. `badge-tooth-bronze.png`,
`badge-tooth-silver.png`, `badge-tooth-gold.png`, `badge-tooth-legend.png`.
**Dimensions:** 256×256, 1:1, transparent background (`isolated on transparent background, no
scenery`).
**Batch tip:** generate the gold version first as the master, then recolor the metal/accents for
the other three tiers using the same seed so the emboss and shape stay identical.

Append Style Suffix to every badge prompt. Each prompt below is the **subject**; wrap it with the
badge-template lead-in: *"A chunky rounded arcade achievement medallion, embossed subject centered,
starburst rim, [TIER] metal treatment, [SUBJECT]. no text, no letters, no numbers."*

| # | Sprite name | Subject prompt (centered embossed icon) |
|---|---|---|
| 7.1 | `badge-tooth` | a single big blocky cartoon tooth, clean and friendly |
| 7.2 | `badge-star` | a fat rounded five-point star |
| 7.3 | `badge-shield` | a rounded heraldic shield |
| 7.4 | `badge-rocket` | a stubby cartoon rocket ship with fins and a porthole |
| 7.5 | `badge-flame` | a rounded cartoon flame |
| 7.6 | `badge-brain` | a friendly rounded cartoon brain |
| 7.7 | `badge-clock` | a round alarm clock with two bells and simple hands |
| 7.8 | `badge-target` | a concentric bullseye target with a dart |
| 7.9 | `badge-bolt` | a chunky lightning bolt |
| 7.10 | `badge-heart` | a plump rounded heart |
| 7.11 | `badge-diamond` | a faceted gem diamond |
| 7.12 | `badge-crown` | a five-point royal crown with jewel dots |
| 7.13 | `badge-book` | a closed storybook with a ribbon bookmark |
| 7.14 | `badge-planet` | a round ringed planet with a couple of tiny stars |
| 7.15 | `badge-cake` | a two-tier birthday cake with a single candle |
| 7.16 | `badge-ghost` | a cute rounded cartoon ghost with a friendly face |
| 7.17 | `badge-key` | an ornate rounded old-fashioned key |
| 7.18 | `badge-map` | a rolled treasure map with an X and a dotted path |
| 7.19 | `badge-mountain` | a rounded twin-peak mountain with a snow cap |
| 7.20 | `badge-rainbow` | a chunky arcing rainbow with a small cloud |
| 7.21 | `badge-sun` | a smiling rounded sun with fat rays |
| 7.22 | `badge-moon` | a friendly crescent moon with a tiny star |
| 7.23 | `badge-wave` | a curling rounded ocean wave |
| 7.24 | `badge-tree` | a round leafy cartoon tree with a stubby trunk |
| 7.25 | `badge-cup` | a two-handled champion trophy cup |
| 7.26 | `badge-bell` | a round hand bell with a clapper |
| 7.27 | `badge-flag` | a triangular pennant flag on a short pole |
| 7.28 | `badge-gift` | a wrapped gift box with a big bow |
| 7.29 | `badge-hat` | a graduation mortarboard cap with a tassel |
| 7.30 | `badge-infinity` | a smooth rounded infinity loop symbol |

*(30 subjects × 4 tiers = 120 badge PNGs; see the checklist for full enumeration guidance.)*

---

## 8. UI ICON SET (25)

Generate as one coherent icon set so weight, corner radius, and stroke feel match. Each icon is a
single simple pictogram in a chunky rounded style, filled shapes with a thick dark-navy outline,
designed to also work as a single flat silhouette (the game tints many via `currentColor`, so keep
each shape clean and legible as one solid color).

**Shared specs per icon:** 48×48 (viewBox 24×24 target), 1:1, transparent background, generous even
padding, centered. `isolated on transparent background`. Append Style Suffix.

**Set lead-in for each prompt:** *"A single chunky rounded UI pictogram, flat and bold, thick
dark-navy outline, centered with even padding, clean silhouette, [SUBJECT]. no text, no letters, no
numbers."*

| # | Sprite name | Subject |
|---|---|---|
| 8.1 | `icon-star` | a filled five-point star (gold #ffc933) |
| 8.2 | `icon-star-empty` | a hollow outline-only five-point star |
| 8.3 | `icon-heart` | a filled plump heart (coral #ff5470) |
| 8.4 | `icon-heart-empty` | a hollow outline-only heart |
| 8.5 | `icon-trophy` | a two-handled champion trophy on a base |
| 8.6 | `icon-lock` | a closed rounded padlock |
| 8.7 | `icon-play` | a rounded right-pointing play triangle |
| 8.8 | `icon-pause` | two rounded vertical pause bars |
| 8.9 | `icon-home` | a simple rounded house with a roof |
| 8.10 | `icon-sound-on` | a speaker with two curved sound waves |
| 8.11 | `icon-sound-off` | a speaker with a small X where the waves would be |
| 8.12 | `icon-back` | a rounded curved back-arrow (return) |
| 8.13 | `icon-gem` | a faceted gemstone |
| 8.14 | `icon-crown` | a small five-point crown |
| 8.15 | `icon-medal` | a circular medal on a short ribbon |
| 8.16 | `icon-book` | an open book |
| 8.17 | `icon-arrow-up` | a fat rounded arrow pointing up |
| 8.18 | `icon-arrow-down` | a fat rounded arrow pointing down |
| 8.19 | `icon-arrow-left` | a fat rounded arrow pointing left |
| 8.20 | `icon-arrow-right` | a fat rounded arrow pointing right |
| 8.21 | `icon-munch-btn` | a round open mouth full of blocky teeth (the munch action button) |
| 8.22 | `icon-settings` | a rounded gear/cog |
| 8.23 | `icon-check` | a bold rounded checkmark (correct-green #4be36e) |
| 8.24 | `icon-cross` | a bold rounded X (coral #ff5470) |
| 8.25 | `icon-sparkle` | a four-point sparkle/twinkle |

---

## 9. GAME BACKGROUND / PARALLAX HILLS

**File:** `bg-hills.png`
**Sprite name:** `bg-hills`
**Dimensions:** 2400×600 (wide 4:1 footer strip, tileable horizontally)
**Background:** transparent above the hills; hills opaque

**Prompt:**
A wide seamless horizontal parallax strip of gently rolling rounded hills for a space-arcade game
footer. Two or three overlapping layers of smooth navy-family hills — front layer panel navy
(#1e2752), back layer line navy (#39437e) — with soft rounded silhouettes, a scatter of tiny gold
(#ffc933) star dots and cream twinkles in the sky gap above, and a faint cyan (#3fd4ff) horizon
glow. Designed to tile seamlessly left-to-right (left and right edges must match). Calm, cozy,
low-detail so gameplay reads on top. Transparent above the hill line. no text, no letters, no
numbers. *(Append Style Suffix.)*

---

## 10. TROPHY-ROOM BACKDROP

**File:** `trophy-room-bg.png`
**Dimensions:** 1920×1080 (16:9)
**Background:** opaque

**Prompt:**
A warm, cozy 16:9 trophy-hall interior for a kids' arcade game, seen straight-on. Deep navy
(#141b3c) walls with panel-navy (#1e2752) wainscoting, rows of empty rounded display shelves and
pedestals waiting to hold badges and trophies, a soft gold (#ffc933) spotlight glow washing down
from the top, a plush cream (#fff6e5) rug, and a couple of tall cyan (#3fd4ff) banner pennants on
the walls. Sparse and tidy with clear flat shelf areas so achievement badges can be overlaid later.
Proud, celebratory, inviting museum-of-me feeling. Leave central shelf space uncluttered. no text,
no letters, no numbers. *(Append Style Suffix.)*

---

## 11. GRADE-SELECT WORLD ART (5 scenes, K-4)

Small scene thumbnails for the grade picker, each an escalating adventure theme as kids "level up"
through grades. Consistent framing: a rounded landscape vignette with the Muncher exploring, room
in the composition for a grade label overlay later.

**Shared specs:** 800×600 (4:3), opaque on deep navy `#141b3c` base, Muncher small in scene using
**[MUNCHER-CANON]**. Append Style Suffix. `no text, no letters, no numbers`.

### 11.1 Kindergarten — "Count & Compare" meadow

**File:** `world-k.png`
A sunny gentle starter meadow at the edge of the navy space-world: soft rounded lime and cyan hills,
oversized friendly gold number-shaped balloons and dot-clusters floating low, a few grazing cartoon
critters. The Muncher — **[MUNCHER-CANON]** — toddles happily through, counting floating dots.
Bright, safe, welcoming, easiest-level calm.

### 11.2 Grade 1 — playful forest trail

**File:** `world-1.png`
A cheerful rounded forest trail with chunky lime treetops, amber (#ff9d1f) mushrooms, and a winding
cream path deeper into the woods. The Muncher — **[MUNCHER-CANON]** — sets off on the trail with a
tiny explorer's satchel. A notch more adventurous than the meadow, still cozy and bright.

### 11.3 Grade 2 — river-and-bridge canyon

**File:** `world-2.png`
A rounded canyon with a sparkling cyan (#3fd4ff) river, a rope-and-plank bridge, and layered navy
mesa hills. The Muncher — **[MUNCHER-CANON]** — crosses the bridge mid-journey, a little braver. Sun
and gold sparkles overhead. Growing sense of quest.

### 11.4 Grade 3 — mountain climb

**File:** `world-3.png`
A tall rounded twin-peak mountain with snow caps, switchback cream trails, hanging star lanterns,
and a cyan aurora ribbon in the navy sky. The Muncher — **[MUNCHER-CANON]** — climbs upward, rope in
hand, determined. Epic but friendly, clearly a harder grade.

### 11.5 Grade 4 — cosmic castle in space

**File:** `world-4.png`
The grand finale world: a floating rounded castle-fortress among the navy stars, purple (#b06bff)
nebula clouds, gold (#ffc933) ringed planets, and glowing cyan grid-bridges leading to the gates.
The Muncher — **[MUNCHER-CANON]** — arrives heroically, cape-of-adventure billowing, at the peak of
the quest. Most epic and adventurous of the five, still warm and kid-safe.

---

## 12. CELEBRATION / LEVEL-COMPLETE BURST

**File:** `celebration-burst.png`
**Dimensions:** 1024×1024 (1:1)
**Background:** transparent

**Prompt:**
A joyful level-complete celebration burst effect: a big radial explosion of gold (#ffc933) and
amber (#ff9d1f) stars, cream (#fff6e5) sparkles, cyan (#3fd4ff) and coral (#ff5470) confetti ribbons,
and a bright starburst glow radiating from center. Chunky rounded confetti shapes, layered depth,
lots of motion and delight, empty in the very center so a celebrating Muncher or a score can be
placed inside later. Pure particle-and-confetti effect, no character. isolated on transparent
background. no text, no letters, no numbers. *(Append Style Suffix.)*

---

## 13. TILE CRUMBS (decorative)

**File:** `tile-crumbs.png`
**Sprite name:** `tile-crumbs`
**Dimensions:** 256×256 (1:1)
**Background:** transparent

**Prompt:**
A small scatter of chunky rounded cartoon crumbs and bite-fragments left behind after the Muncher
eats a grid tile: a few lime (#8ee000) and cream (#fff6e5) blocky nibble-bits, tiny gold (#ffc933)
sparkle flecks, and a couple of curved bite-mark shards, loosely clustered in the center with
airy spacing. Light, playful, low-detail leftover-food effect. isolated on transparent background,
no plate, no scenery. no text, no letters, no numbers. *(Append Style Suffix.)*

---

## 14. PRODUCTION NOTES

### 14.1 Character consistency

- **Lock a character reference.** Generate the **Classic Muncher idle** first and treat it as the
  master. In Midjourney, feed it back via `--cref <url>` (character reference) with `--cw 80-100`
  for every other Muncher pose/skin so the body, eyes, and blocky teeth stay identical. In DALL-E /
  other tools, reference the same seed and paste **[MUNCHER-CANON]** verbatim.
- **Do the same per Troggle** — lock each Troggle's `walk` as its reference, then generate `menace`
  from it.
- **Skins:** lock the master body, then only vary the accessory line. If a skin drifts (silhouette
  changes, teeth vanish), regenerate with higher character-weight.
- **Badges:** lock the **gold** master per subject, recolor the other three tiers from it with a
  fixed seed so emboss geometry matches across bronze/silver/gold/legend.
- **Icons:** generate the full set in one session with one style seed so stroke weight and corner
  radius stay uniform.

### 14.2 Seeds

- Record the seed for every accepted master (Muncher, each Troggle, each badge subject, the icon
  set, each scene) in the checklist below so variants and future re-rolls stay on-model.
- Use one shared seed family for all Muncher skins, another for all Troggles, another for the badge
  set, another for the icon set.

### 14.3 Export settings

- **Format:** PNG-24 with alpha for all transparent sprites; PNG or high-quality for opaque scenes.
- **Padding:** keep 6-10% transparent margin around sprites so nothing clips when scaled in-engine.
- **Sizes:** export each sprite at the listed dimension **and** a 2x version for retina iPads /
  Chromebooks (suffix `@2x`, e.g. `muncher-classic-idle@2x.png`). Icons: also keep a clean 1x at
  48px.
- **Trim + center:** auto-trim to content bounds, then re-center on a square (or listed aspect)
  canvas so in-engine anchors stay consistent.
- **Color check:** after generation, verify key fills land on the locked hex values; nudge in an
  editor if the generator drifts (especially the lime `#8ee000` body and gold `#ffc933`).
- **No baked text:** confirm no accidental letters/numbers snuck in (common generator artifact),
  except the intentional "MUNCH QUEST" wordmark.

### 14.4 Asset checklist

Legend: [ ] to-do. Tier badges expand to four files each (bronze/silver/gold/legend).

**Branding & scenes**

- [ ] `logo-wordmark.png` (Section 3)
- [ ] `title-keyart.png` (Section 4)
- [ ] `bg-hills.png` (Section 9)
- [ ] `trophy-room-bg.png` (Section 10)
- [ ] `world-k.png` (Section 11.1)
- [ ] `world-1.png` (Section 11.2)
- [ ] `world-2.png` (Section 11.3)
- [ ] `world-3.png` (Section 11.4)
- [ ] `world-4.png` (Section 11.5)
- [ ] `celebration-burst.png` (Section 12)
- [ ] `tile-crumbs.png` (Section 13)

**Muncher — 12 skins × 4 poses (48 files)**

- [ ] classic: idle / munch / hurt / celebrate
- [ ] astro: idle / munch / hurt / celebrate
- [ ] knight: idle / munch / hurt / celebrate
- [ ] wizard: idle / munch / hurt / celebrate
- [ ] pirate: idle / munch / hurt / celebrate
- [ ] robo: idle / munch / hurt / celebrate
- [ ] dino: idle / munch / hurt / celebrate
- [ ] royal: idle / munch / hurt / celebrate
- [ ] ninja: idle / munch / hurt / celebrate
- [ ] chef: idle / munch / hurt / celebrate
- [ ] superhero: idle / munch / hurt / celebrate
- [ ] rainbow: idle / munch / hurt / celebrate

**Troggles — 4 × 2 poses (8 files)**

- [ ] reggie: walk / menace
- [ ] bashful: walk / menace
- [ ] smartie: walk / menace
- [ ] worker: walk / menace

**UI icons (25 files)**

- [ ] icon-star, icon-star-empty, icon-heart, icon-heart-empty, icon-trophy
- [ ] icon-lock, icon-play, icon-pause, icon-home, icon-sound-on
- [ ] icon-sound-off, icon-back, icon-gem, icon-crown, icon-medal
- [ ] icon-book, icon-arrow-up, icon-arrow-down, icon-arrow-left, icon-arrow-right
- [ ] icon-munch-btn, icon-settings, icon-check, icon-cross, icon-sparkle

**Achievement badges — 30 subjects × 4 tiers (120 files)**

- [ ] badge-tooth ×4 (bronze/silver/gold/legend)
- [ ] badge-star ×4
- [ ] badge-shield ×4
- [ ] badge-rocket ×4
- [ ] badge-flame ×4
- [ ] badge-brain ×4
- [ ] badge-clock ×4
- [ ] badge-target ×4
- [ ] badge-bolt ×4
- [ ] badge-heart ×4
- [ ] badge-diamond ×4
- [ ] badge-crown ×4
- [ ] badge-book ×4
- [ ] badge-planet ×4
- [ ] badge-cake ×4
- [ ] badge-ghost ×4
- [ ] badge-key ×4
- [ ] badge-map ×4
- [ ] badge-mountain ×4
- [ ] badge-rainbow ×4
- [ ] badge-sun ×4
- [ ] badge-moon ×4
- [ ] badge-wave ×4
- [ ] badge-tree ×4
- [ ] badge-cup ×4
- [ ] badge-bell ×4
- [ ] badge-flag ×4
- [ ] badge-gift ×4
- [ ] badge-hat ×4
- [ ] badge-infinity ×4

### 14.5 Asset count summary

| Group | Unique prompts | Rendered files |
|---|---|---|
| Logo / wordmark | 1 | 1 |
| Title key art | 1 | 1 |
| Muncher (12 skins × 4 poses) | 48 | 48 |
| Troggles (4 × 2 poses) | 8 | 8 |
| Achievement badges (30 subjects) | 30 | 120 (×4 tiers) |
| UI icons | 25 | 25 |
| Parallax hills (bg-hills) | 1 | 1 |
| Trophy-room backdrop | 1 | 1 |
| Grade-select worlds (K-4) | 5 | 5 |
| Celebration burst | 1 | 1 |
| Tile crumbs | 1 | 1 |
| **Total** | **122 prompts** | **213 files** (before @2x variants) |
