// js/art.js — Munch Quest SVG sprite library
// Returns SVG strings (start with '<svg', include viewBox, NO width/height attrs,
// no external refs, no <script>, no emoji). Safe to inject via innerHTML.
// All colors follow CONTRACTS.md "Art direction" palette.

// ---------------------------------------------------------------------------
// Palette
// ---------------------------------------------------------------------------
const NAVY = '#141b3c';
const PANEL = '#1e2752';
const LINE = '#39437e';
const LIME = '#8ee000';
const DLIME = '#5aa000';
const GOLD = '#ffc933';
const AMBER = '#ff9d1f';
const CORAL = '#ff5470';
const PURPLE = '#b06bff';
const TORANGE = '#ff8b3d';
const CYAN = '#3fd4ff';
const GREENF = '#4be36e';
const CREAM = '#fff6e5';

// ---------------------------------------------------------------------------
// Unique id counter (so gradient/clip ids never collide across injections)
// ---------------------------------------------------------------------------
let __uid = 0;
function nextId(prefix) { return prefix + (++__uid).toString(36); }

// ---------------------------------------------------------------------------
// Low-level helpers
// ---------------------------------------------------------------------------
// NOTE: intentionally no xmlns attribute (keeps output free of the 'http' token;
// the HTML parser infers the SVG namespace on innerHTML injection). Root tag has
// no width/height attributes.
function svg(viewBox, inner) {
  return '<svg viewBox="' + viewBox + '">' + inner + '</svg>';
}

// Star path 'd' string, first point at top (rotated -90deg).
function star(cx, cy, outer, inner, points) {
  let d = '';
  for (let i = 0; i < points * 2; i++) {
    const r = (i % 2) ? inner : outer;
    const a = Math.PI * i / points - Math.PI / 2;
    d += (i ? 'L' : 'M') + (cx + Math.cos(a) * r).toFixed(2) + ' ' + (cy + Math.sin(a) * r).toFixed(2) + ' ';
  }
  return d + 'Z';
}

// Heart path 'd' string centered near (cx,cy), s = size unit.
function heart(cx, cy, s) {
  const f = (n) => n.toFixed(2);
  return 'M' + f(cx) + ' ' + f(cy + s * 0.95) +
    ' C' + f(cx - s * 1.5) + ' ' + f(cy - s * 0.2) + ' ' + f(cx - s * 0.7) + ' ' + f(cy - s * 1.25) + ' ' + f(cx) + ' ' + f(cy - s * 0.35) +
    ' C' + f(cx + s * 0.7) + ' ' + f(cy - s * 1.25) + ' ' + f(cx + s * 1.5) + ' ' + f(cy - s * 0.2) + ' ' + f(cx) + ' ' + f(cy + s * 0.95) + ' Z';
}

// 4-point sparkle element.
function spark(x, y, r, fill) {
  const k = r * 0.32;
  return '<path d="M ' + x + ' ' + (y - r) + ' L ' + (x + k) + ' ' + (y - k) + ' L ' + (x + r) + ' ' + y +
    ' L ' + (x + k) + ' ' + (y + k) + ' L ' + x + ' ' + (y + r) + ' L ' + (x - k) + ' ' + (y + k) +
    ' L ' + (x - r) + ' ' + y + ' L ' + (x - k) + ' ' + (y - k) + ' Z" fill="' + fill + '"/>';
}
function sparkList(list, fill) {
  return list.map((p) => spark(p[0], p[1], p[2], fill)).join('');
}

// ===========================================================================
// MUNCHER
// ===========================================================================
const SKIN_COLORS = {
  classic:   { light: LIME,      dark: DLIME,     belly: '#c6f26a' },
  astro:     { light: LIME,      dark: DLIME,     belly: '#c6f26a' },
  knight:    { light: LIME,      dark: DLIME,     belly: '#c6f26a' },
  wizard:    { light: LIME,      dark: DLIME,     belly: '#c6f26a' },
  pirate:    { light: LIME,      dark: DLIME,     belly: '#c6f26a' },
  robo:      { light: '#9fb4c9', dark: '#5b6b82', belly: '#d5e4f2' },
  dino:      { light: GREENF,    dark: '#2f9e4a', belly: '#a6f2b4' },
  royal:     { light: LIME,      dark: DLIME,     belly: '#c6f26a' },
  ninja:     { light: '#7bbf00', dark: '#4a7d00', belly: '#a9dd3a' },
  chef:      { light: LIME,      dark: DLIME,     belly: '#c6f26a' },
  superhero: { light: LIME,      dark: DLIME,     belly: '#c6f26a' },
  rainbow:   { light: LIME,      dark: '#c026d3', belly: '#ffd9f5' },
};
const SKIN_IDS = Object.keys(SKIN_COLORS);
const MUNCHER_POSES = ['idle', 'munch', 'hurt', 'celebrate'];

const MOUTH = {
  idle:      { cx: 110, cy: 138, rx: 44, ry: 24 },
  munch:     { cx: 110, cy: 144, rx: 46, ry: 40 },
  hurt:      { cx: 110, cy: 140, rx: 19, ry: 19 },
  celebrate: { cx: 110, cy: 138, rx: 46, ry: 30 },
};

const ARMS = {
  idle:      [['M54 120 L36 150', 36, 150], ['M166 120 L184 150', 184, 150]],
  munch:     [['M54 118 L30 130', 30, 130], ['M166 118 L190 130', 190, 130]],
  hurt:      [['M54 114 L26 100', 26, 100], ['M166 114 L194 100', 194, 100]],
  celebrate: [['M56 100 L34 54', 34, 54],   ['M164 100 L186 54', 186, 54]],
};

function muncherFeetBody(c) {
  return '<ellipse cx="84" cy="176" rx="17" ry="11" fill="' + c.dark + '"/>' +
    '<ellipse cx="136" cy="176" rx="17" ry="11" fill="' + c.dark + '"/>' +
    '<rect x="40" y="48" width="140" height="124" rx="48" fill="' + c.body + '" stroke="' + c.dark + '" stroke-width="6"/>' +
    '<ellipse cx="110" cy="134" rx="54" ry="50" fill="' + c.belly + '" opacity="0.45"/>' +
    '<ellipse cx="86" cy="74" rx="26" ry="18" fill="#ffffff" opacity="0.18"/>';
}

function muncherArms(pose, c) {
  const a = ARMS[pose] || ARMS.idle;
  return a.map((arm) => {
    const d = arm[0], hx = arm[1], hy = arm[2];
    return '<path d="' + d + '" fill="none" stroke="' + c.dark + '" stroke-width="22" stroke-linecap="round"/>' +
      '<path d="' + d + '" fill="none" stroke="' + c.body + '" stroke-width="14" stroke-linecap="round"/>' +
      '<circle cx="' + hx + '" cy="' + hy + '" r="11" fill="' + c.body + '" stroke="' + c.dark + '" stroke-width="4"/>';
  }).join('');
}

function muncherEyes(pose) {
  const whites = '<circle cx="88" cy="84" r="21" fill="' + CREAM + '"/><circle cx="132" cy="84" r="21" fill="' + CREAM + '"/>';
  if (pose === 'hurt') {
    const x = (cx) => '<g stroke="' + NAVY + '" stroke-width="6" stroke-linecap="round">' +
      '<line x1="' + (cx - 11) + '" y1="73" x2="' + (cx + 11) + '" y2="95"/>' +
      '<line x1="' + (cx + 11) + '" y1="73" x2="' + (cx - 11) + '" y2="95"/></g>';
    return whites + x(88) + x(132);
  }
  if (pose === 'celebrate') {
    return '<g fill="none" stroke="' + NAVY + '" stroke-width="7" stroke-linecap="round">' +
      '<path d="M74 90 Q88 74 102 90"/><path d="M118 90 Q132 74 146 90"/></g>';
  }
  const dx = pose === 'munch' ? 0 : 3;
  const dy = pose === 'munch' ? -1 : 3;
  const r = pose === 'munch' ? 8 : 9;
  const pup = (cx, cy) => '<circle cx="' + (cx + dx) + '" cy="' + (cy + dy) + '" r="' + r + '" fill="' + NAVY + '"/>' +
    '<circle cx="' + (cx + dx - 3) + '" cy="' + (cy + dy - 3) + '" r="3.2" fill="' + CREAM + '"/>';
  return whites + pup(88, 84) + pup(132, 84);
}

function muncherMouth(pose, c, uid) {
  const m = MOUTH[pose] || MOUTH.idle;
  const teethY = m.cy - m.ry;
  const teethH = Math.max(8, m.ry * 0.45);
  return '<clipPath id="mo' + uid + '"><ellipse cx="' + m.cx + '" cy="' + m.cy + '" rx="' + m.rx + '" ry="' + m.ry + '"/></clipPath>' +
    '<ellipse cx="' + m.cx + '" cy="' + m.cy + '" rx="' + m.rx + '" ry="' + m.ry + '" fill="#6b2a4a"/>' +
    '<g clip-path="url(#mo' + uid + ')">' +
      '<ellipse cx="' + m.cx + '" cy="' + (m.cy + m.ry * 0.55).toFixed(1) + '" rx="' + (m.rx * 0.7).toFixed(1) + '" ry="' + (m.ry * 0.7).toFixed(1) + '" fill="' + CORAL + '"/>' +
      '<rect x="' + (m.cx - m.rx) + '" y="' + teethY + '" width="' + (m.rx * 2) + '" height="' + teethH.toFixed(1) + '" fill="' + CREAM + '"/>' +
    '</g>' +
    '<ellipse cx="' + m.cx + '" cy="' + m.cy + '" rx="' + m.rx + '" ry="' + m.ry + '" fill="none" stroke="' + c.dark + '" stroke-width="5"/>';
}

function muncherBlush(pose) {
  if (pose === 'idle' || pose === 'celebrate') {
    return '<ellipse cx="60" cy="120" rx="10" ry="7" fill="' + CORAL + '" opacity="0.35"/>' +
      '<ellipse cx="160" cy="120" rx="10" ry="7" fill="' + CORAL + '" opacity="0.35"/>';
  }
  return '';
}

function muncherExtras(pose) {
  if (pose === 'munch') {
    return sparkList([[30, 58, 9], [192, 66, 9], [64, 30, 7], [158, 26, 7], [178, 150, 6]], GOLD);
  }
  if (pose === 'celebrate') {
    const conf = [[CORAL, 54, 40], [CYAN, 150, 34], [GOLD, 96, 22], [GREENF, 120, 44], [PURPLE, 40, 70], [AMBER, 180, 74]];
    const rects = conf.map((k) => '<rect x="' + k[1] + '" y="' + k[2] + '" width="9" height="9" rx="2" fill="' + k[0] + '" transform="rotate(20 ' + k[1] + ' ' + k[2] + ')"/>').join('');
    return rects + sparkList([[30, 46, 8], [190, 50, 8], [110, 18, 7]], GOLD);
  }
  if (pose === 'hurt') {
    return sparkList([[78, 30, 7], [110, 20, 8], [142, 30, 7]], GOLD) +
      '<path d="M150 108 Q160 120 150 132" fill="none" stroke="' + CYAN + '" stroke-width="4" stroke-linecap="round"/>';
  }
  return '';
}

function skinPieces(skin, c, uid) {
  const p = { back: '', front: '', defs: '' };
  switch (skin) {
    case 'astro':
      p.front =
        '<path d="M46 150 Q110 178 174 150" fill="none" stroke="#dff2ff" stroke-width="7" stroke-linecap="round"/>' +
        '<circle cx="110" cy="92" r="76" fill="#bfeaff" opacity="0.15"/>' +
        '<circle cx="110" cy="92" r="76" fill="none" stroke="#dff2ff" stroke-width="5"/>' +
        '<path d="M70 44 A76 76 0 0 1 150 40" fill="none" stroke="#ffffff" stroke-width="6" stroke-linecap="round" opacity="0.7"/>' +
        '<line x1="110" y1="18" x2="110" y2="6" stroke="#9fb4c9" stroke-width="5"/><circle cx="110" cy="5" r="6" fill="' + CORAL + '"/>';
      break;
    case 'knight':
      p.front =
        '<path d="M44 80 Q44 30 110 26 Q176 30 176 80 Q110 68 44 80 Z" fill="#c8d4e8" stroke="#8b97b5" stroke-width="5"/>' +
        '<rect x="103" y="60" width="14" height="46" rx="7" fill="#c8d4e8" stroke="#8b97b5" stroke-width="3"/>' +
        '<path d="M104 26 Q92 4 110 3 Q128 6 116 26 Z" fill="' + CORAL + '"/>' +
        '<circle cx="110" cy="4" r="5" fill="' + GOLD + '"/>';
      break;
    case 'wizard':
      p.front =
        '<ellipse cx="110" cy="60" rx="72" ry="16" fill="#5b2a9e" stroke="#3a1a68" stroke-width="4"/>' +
        '<path d="M52 60 Q110 58 168 60 L126 10 Q120 2 110 12 Z" fill="#6a34b8" stroke="#3a1a68" stroke-width="4"/>' +
        spark(120, 30, 6, GOLD) + spark(100, 44, 5, GOLD) + spark(132, 18, 4, GOLD) +
        '<circle cx="121" cy="9" r="5" fill="' + GOLD + '"/>';
      break;
    case 'pirate':
      p.front =
        '<path d="M40 74 Q110 38 180 74 Q150 82 110 80 Q66 82 40 74 Z" fill="' + CORAL + '" stroke="#c9364f" stroke-width="4"/>' +
        '<circle cx="60" cy="66" r="6" fill="' + CREAM + '" opacity="0.8"/><circle cx="150" cy="60" r="5" fill="' + CREAM + '" opacity="0.8"/><circle cx="105" cy="52" r="5" fill="' + CREAM + '" opacity="0.8"/>' +
        '<path d="M40 74 L14 64 L20 84 L40 82 Z" fill="' + CORAL + '" stroke="#c9364f" stroke-width="4"/>' +
        '<path d="M42 68 L176 96" stroke="' + NAVY + '" stroke-width="6" stroke-linecap="round"/>' +
        '<circle cx="132" cy="86" r="22" fill="' + NAVY + '"/>';
      break;
    case 'robo':
      p.front =
        '<line x1="110" y1="26" x2="110" y2="8" stroke="#5b6b82" stroke-width="6"/><circle cx="110" cy="6" r="6" fill="' + CORAL + '"/>' +
        '<circle cx="38" cy="112" r="13" fill="#cfe0f0" stroke="#5b6b82" stroke-width="4"/><circle cx="182" cy="112" r="13" fill="#cfe0f0" stroke="#5b6b82" stroke-width="4"/>' +
        '<rect x="58" y="54" width="104" height="12" rx="6" fill="#5b6b82"/>' +
        '<circle cx="54" cy="60" r="4" fill="#5b6b82"/><circle cx="166" cy="60" r="4" fill="#5b6b82"/>' +
        '<circle cx="54" cy="160" r="4" fill="#5b6b82"/><circle cx="166" cy="160" r="4" fill="#5b6b82"/>';
      break;
    case 'dino':
      p.front =
        '<path d="M74 54 L84 24 L96 54 Z" fill="#2f9e4a"/><path d="M100 50 L110 16 L122 50 Z" fill="#2f9e4a"/><path d="M126 54 L138 26 L148 54 Z" fill="#2f9e4a"/>' +
        '<path d="M150 150 L176 140 L168 162 Z" fill="#2f9e4a"/>';
      break;
    case 'royal':
      p.back =
        '<path d="M58 74 Q18 150 42 200 L110 172 L178 200 Q202 150 162 74 Q110 100 58 74 Z" fill="' + CORAL + '" stroke="#c9364f" stroke-width="5"/>';
      p.front =
        '<path d="M60 58 L74 26 L92 50 L110 20 L128 50 L146 26 L160 58 Q110 72 60 58 Z" fill="' + GOLD + '" stroke="#e0a020" stroke-width="4"/>' +
        '<circle cx="74" cy="30" r="5" fill="' + CORAL + '"/><circle cx="110" cy="24" r="5" fill="' + CYAN + '"/><circle cx="146" cy="30" r="5" fill="' + CORAL + '"/>' +
        '<rect x="58" y="58" width="104" height="9" rx="4" fill="#e0a020"/>';
      break;
    case 'ninja':
      p.front =
        '<rect x="40" y="52" width="140" height="18" rx="9" fill="#1b2340"/>' +
        '<path d="M176 54 L208 46 L204 68 L176 70 Z" fill="#1b2340"/><path d="M180 68 L206 76 L200 90 L178 76 Z" fill="#25305a"/>' +
        '<circle cx="110" cy="61" r="6" fill="' + CORAL + '"/>';
      break;
    case 'chef':
      p.front =
        '<circle cx="80" cy="44" r="19" fill="' + CREAM + '" stroke="#d9cdb2" stroke-width="3"/>' +
        '<circle cx="110" cy="34" r="23" fill="' + CREAM + '" stroke="#d9cdb2" stroke-width="3"/>' +
        '<circle cx="140" cy="44" r="19" fill="' + CREAM + '" stroke="#d9cdb2" stroke-width="3"/>' +
        '<rect x="66" y="54" width="88" height="18" rx="6" fill="' + CREAM + '" stroke="#d9cdb2" stroke-width="3"/>';
      break;
    case 'superhero':
      p.back =
        '<path d="M62 72 Q26 150 44 202 L110 176 L176 202 Q194 150 158 72 Q110 96 62 72 Z" fill="' + CORAL + '" stroke="#c9364f" stroke-width="5"/>';
      p.front =
        '<path fill-rule="evenodd" d="M54 72 H166 A12 12 0 0 1 178 84 V96 A12 12 0 0 1 166 108 H54 A12 12 0 0 1 42 96 V84 A12 12 0 0 1 54 72 Z M88 90 m-22 0 a22 22 0 1 0 44 0 a22 22 0 1 0 -44 0 M132 90 m-22 0 a22 22 0 1 0 44 0 a22 22 0 1 0 -44 0" fill="' + CYAN + '" stroke="#1f9fca" stroke-width="3"/>' +
        '<path d="' + star(74, 150, 10, 4.5, 5) + '" fill="' + GOLD + '" stroke="#e0a020" stroke-width="1.5"/>';
      break;
    case 'rainbow':
      p.defs =
        '<linearGradient id="rain' + uid + '" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0" stop-color="' + CORAL + '"/><stop offset="0.2" stop-color="' + AMBER + '"/>' +
        '<stop offset="0.4" stop-color="' + GOLD + '"/><stop offset="0.6" stop-color="' + GREENF + '"/>' +
        '<stop offset="0.8" stop-color="' + CYAN + '"/><stop offset="1" stop-color="' + PURPLE + '"/></linearGradient>';
      p.front =
        '<g fill="none" stroke-width="6">' +
        '<path d="M52 66 A58 58 0 0 1 168 66" stroke="' + CORAL + '"/>' +
        '<path d="M60 66 A50 50 0 0 1 160 66" stroke="' + AMBER + '"/>' +
        '<path d="M68 66 A42 42 0 0 1 152 66" stroke="' + GOLD + '"/>' +
        '<path d="M76 66 A34 34 0 0 1 144 66" stroke="' + GREENF + '"/>' +
        '<path d="M84 66 A26 26 0 0 1 136 66" stroke="' + CYAN + '"/></g>' +
        spark(40, 50, 7, GOLD) + spark(182, 54, 7, GOLD);
      break;
    default:
      break;
  }
  return p;
}

function muncher(opts) {
  const pose = MUNCHER_POSES.indexOf(opts.pose) >= 0 ? opts.pose : 'idle';
  const skin = SKIN_COLORS[opts.skin] ? opts.skin : 'classic';
  const uid = nextId('m');
  const base = SKIN_COLORS[skin];
  const c = {
    dark: base.dark,
    belly: base.belly,
    body: skin === 'rainbow' ? 'url(#rain' + uid + ')' : base.light,
  };
  const sk = skinPieces(skin, c, uid);
  const inner =
    (sk.defs ? '<defs>' + sk.defs + '</defs>' : '') +
    sk.back +
    muncherArms(pose, c) +
    muncherFeetBody(c) +
    muncherBlush(pose) +
    muncherMouth(pose, c, uid) +
    muncherEyes(pose) +
    sk.front +
    muncherExtras(pose);
  return svg('0 0 220 220', inner);
}

// ===========================================================================
// TROGGLES
// ===========================================================================
const TROGGLE_POSES = ['walk', 'menace'];

function troggleLegs(dark, pose) {
  const s = pose === 'menace' ? 12 : 0;
  return '<rect x="' + (64 - s) + '" y="150" width="22" height="34" rx="8" fill="' + dark + '"/>' +
    '<rect x="' + (114 + s) + '" y="150" width="22" height="34" rx="8" fill="' + dark + '"/>' +
    '<ellipse cx="' + (75 - s) + '" cy="186" rx="18" ry="9" fill="' + dark + '"/>' +
    '<ellipse cx="' + (125 + s) + '" cy="186" rx="18" ry="9" fill="' + dark + '"/>';
}

function troggleEyes(lx, rx, cy, pupOff, dark) {
  return '<circle cx="' + lx + '" cy="' + cy + '" r="15" fill="' + CREAM + '"/>' +
    '<circle cx="' + rx + '" cy="' + cy + '" r="15" fill="' + CREAM + '"/>' +
    '<circle cx="' + (lx + pupOff) + '" cy="' + (cy + 2) + '" r="7" fill="' + NAVY + '"/>' +
    '<circle cx="' + (rx + pupOff) + '" cy="' + (cy + 2) + '" r="7" fill="' + NAVY + '"/>' +
    '<circle cx="' + (lx + pupOff - 2) + '" cy="' + cy + '" r="2.4" fill="' + CREAM + '"/>' +
    '<circle cx="' + (rx + pupOff - 2) + '" cy="' + cy + '" r="2.4" fill="' + CREAM + '"/>';
}

function troggleReggie(pose) {
  const col = PURPLE, dark = '#7a3fd0';
  const brows = pose === 'menace'
    ? '<path d="M62 74 L88 84" stroke="' + dark + '" stroke-width="7" stroke-linecap="round"/><path d="M138 74 L112 84" stroke="' + dark + '" stroke-width="7" stroke-linecap="round"/>'
    : '<path d="M64 72 L88 72" stroke="' + dark + '" stroke-width="7" stroke-linecap="round"/><path d="M112 72 L136 72" stroke="' + dark + '" stroke-width="7" stroke-linecap="round"/>';
  const mouth = pose === 'menace'
    ? '<path d="M60 116 Q100 110 140 116 L140 138 Q100 152 60 138 Z" fill="#33143a"/>' +
      '<path d="M62 117 L74 132 L86 117 L98 132 L110 117 L122 132 L134 117 L138 117 L138 122 L62 122 Z" fill="' + CREAM + '"/>' +
      '<path d="M64 140 L76 130 L88 140 L100 130 L112 140 L124 130 L136 140 L136 137 L64 137 Z" fill="' + CREAM + '"/>'
    : '<path d="M66 124 Q100 140 134 124" fill="none" stroke="' + dark + '" stroke-width="7" stroke-linecap="round"/>' +
      '<rect x="82" y="124" width="10" height="12" rx="2" fill="' + CREAM + '"/><rect x="108" y="124" width="10" height="12" rx="2" fill="' + CREAM + '"/>';
  const lean = pose === 'menace' ? ' transform="rotate(-6 100 120)"' : '';
  const body = '<g' + lean + '>' +
    troggleLegs(dark, pose) +
    '<rect x="44" y="52" width="112" height="100" rx="16" fill="' + col + '" stroke="' + dark + '" stroke-width="6"/>' +
    '<rect x="30" y="96" width="18" height="40" rx="9" fill="' + col + '" stroke="' + dark + '" stroke-width="5"/>' +
    '<rect x="152" y="96" width="18" height="40" rx="9" fill="' + col + '" stroke="' + dark + '" stroke-width="5"/>' +
    brows +
    troggleEyes(78, 122, 90, pose === 'menace' ? 4 : 0, dark) +
    mouth +
    '</g>';
  return svg('0 0 200 200', body);
}

function troggleBashful(pose) {
  const col = TORANGE, dark = '#d9661f';
  const eyeLid = (cx) => '<circle cx="' + cx + '" cy="92" r="14" fill="' + CREAM + '"/>' +
    '<circle cx="' + (cx - 4) + '" cy="97" r="6" fill="' + NAVY + '"/>' +
    '<path d="M' + (cx - 15) + ' 90 A15 15 0 0 1 ' + (cx + 15) + ' 90 Z" fill="' + col + '"/>';
  const mouth = pose === 'menace'
    ? '<ellipse cx="96" cy="128" rx="12" ry="10" fill="#7a2a08"/>'
    : '<path d="M86 126 Q96 132 106 126" fill="none" stroke="' + dark + '" stroke-width="5" stroke-linecap="round"/>';
  const body = '<g>' +
    troggleLegs(dark, pose) +
    '<ellipse cx="100" cy="106" rx="56" ry="54" fill="' + col + '" stroke="' + dark + '" stroke-width="6"/>' +
    '<ellipse cx="66" cy="118" rx="11" ry="8" fill="' + CORAL + '" opacity="0.45"/>' +
    '<ellipse cx="134" cy="118" rx="11" ry="8" fill="' + CORAL + '" opacity="0.45"/>' +
    '<path d="M48 96 Q40 108 46 120" fill="none" stroke="' + dark + '" stroke-width="12" stroke-linecap="round"/>' +
    '<path d="M152 96 Q160 108 154 120" fill="none" stroke="' + dark + '" stroke-width="12" stroke-linecap="round"/>' +
    eyeLid(84) + eyeLid(116) + mouth +
    '</g>';
  return svg('0 0 200 200', body);
}

function troggleSmartie(pose) {
  const col = CYAN, dark = '#1f9fca';
  const mouth = pose === 'menace'
    ? '<path d="M78 128 Q100 122 126 130 Q112 142 78 128 Z" fill="#0d3a4a"/><path d="M84 127 L120 129 L118 133 L86 132 Z" fill="' + CREAM + '"/>'
    : '<path d="M80 128 Q104 138 124 126" fill="none" stroke="' + dark + '" stroke-width="6" stroke-linecap="round"/>';
  const lean = pose === 'menace' ? ' transform="rotate(4 100 110)"' : '';
  const body = '<g' + lean + '>' +
    troggleLegs(dark, pose) +
    '<path d="M46 152 L46 84 Q46 52 78 46 L100 16 L122 46 Q154 52 154 84 L154 152 Z" fill="' + col + '" stroke="' + dark + '" stroke-width="6"/>' +
    '<circle cx="82" cy="90" r="15" fill="' + CREAM + '"/><circle cx="120" cy="90" r="15" fill="' + CREAM + '"/>' +
    '<circle cx="' + (pose === 'menace' ? 86 : 82) + '" cy="92" r="6.5" fill="' + NAVY + '"/><circle cx="' + (pose === 'menace' ? 124 : 120) + '" cy="92" r="6.5" fill="' + NAVY + '"/>' +
    '<circle cx="82" cy="90" r="18" fill="none" stroke="' + dark + '" stroke-width="4"/><circle cx="120" cy="90" r="18" fill="none" stroke="' + dark + '" stroke-width="4"/>' +
    '<line x1="100" y1="90" x2="102" y2="90" stroke="' + dark + '" stroke-width="4"/>' +
    '<line x1="64" y1="88" x2="46" y2="82" stroke="' + dark + '" stroke-width="4"/>' +
    mouth +
    '</g>';
  return svg('0 0 200 200', body);
}

function troggleWorker(pose) {
  const col = CORAL, dark = '#c9364f';
  const mouth = pose === 'menace'
    ? '<path d="M74 124 Q100 118 128 126 L128 140 Q100 150 74 140 Z" fill="#4a0f1c"/><rect x="86" y="124" width="9" height="11" rx="2" fill="' + CREAM + '"/><rect x="108" y="124" width="9" height="11" rx="2" fill="' + CREAM + '"/>'
    : '<path d="M78 128 Q100 138 122 128" fill="none" stroke="' + dark + '" stroke-width="6" stroke-linecap="round"/>';
  const wrenchY = pose === 'menace' ? 44 : 92;
  const wrenchX = pose === 'menace' ? 158 : 168;
  const wrench = '<g transform="rotate(' + (pose === 'menace' ? -35 : 20) + ' ' + wrenchX + ' ' + wrenchY + ')">' +
    '<rect x="' + (wrenchX - 4) + '" y="' + wrenchY + '" width="8" height="34" rx="3" fill="#9fb4c9"/>' +
    '<path d="M' + (wrenchX - 10) + ' ' + (wrenchY - 12) + ' a10 10 0 1 0 20 0 l-5 5 -5 -3 -5 3 Z" fill="#9fb4c9"/></g>';
  const body = '<g>' +
    troggleLegs(dark, pose) +
    '<rect x="48" y="56" width="104" height="96" rx="22" fill="' + col + '" stroke="' + dark + '" stroke-width="6"/>' +
    '<path d="M58 60 Q58 34 100 34 Q142 34 142 60 Z" fill="' + GOLD + '" stroke="#e0a020" stroke-width="4"/>' +
    '<rect x="46" y="58" width="108" height="12" rx="6" fill="' + GOLD + '" stroke="#e0a020" stroke-width="3"/>' +
    '<rect x="94" y="36" width="12" height="24" rx="4" fill="#e0a020"/>' +
    troggleEyes(82, 118, 92, pose === 'menace' ? 3 : 0, dark) +
    mouth + wrench +
    '</g>';
  return svg('0 0 200 200', body);
}

const TROGGLES = {
  'troggle-reggie': troggleReggie,
  'troggle-bashful': troggleBashful,
  'troggle-smartie': troggleSmartie,
  'troggle-worker': troggleWorker,
};

// ===========================================================================
// UI ICONS (24x24)
// ===========================================================================
const ICONS = {
  'icon-star': '<path d="' + star(12, 12.5, 10, 4.6, 5) + '" fill="' + GOLD + '"/>',
  'icon-star-empty': '<path d="' + star(12, 12.5, 10, 4.6, 5) + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  'icon-heart': '<path d="' + heart(12, 13, 7) + '" fill="' + CORAL + '"/>',
  'icon-heart-empty': '<path d="' + heart(12, 13, 7) + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  'icon-trophy': '<path d="M7 4 H17 V9 Q17 15 12 16 Q7 15 7 9 Z" fill="' + GOLD + '"/>' +
    '<path d="M7 6 H4 V8 Q4 11 8 11" fill="none" stroke="' + GOLD + '" stroke-width="2"/>' +
    '<path d="M17 6 H20 V8 Q20 11 16 11" fill="none" stroke="' + GOLD + '" stroke-width="2"/>' +
    '<rect x="10.5" y="15.5" width="3" height="3.5" fill="' + GOLD + '"/><rect x="8" y="19" width="8" height="2.6" rx="1" fill="' + GOLD + '"/>',
  'icon-lock': '<rect x="5" y="10" width="14" height="10" rx="2.5" fill="currentColor"/>' +
    '<path d="M8 10 V8 A4 4 0 0 1 16 8 V10" fill="none" stroke="currentColor" stroke-width="2.4"/>' +
    '<circle cx="12" cy="14.5" r="1.7" fill="' + NAVY + '"/>',
  'icon-play': '<path d="M8 5 L18 12 L8 19 Z" fill="currentColor"/>',
  'icon-pause': '<rect x="7" y="5" width="4" height="14" rx="1.5" fill="currentColor"/><rect x="13" y="5" width="4" height="14" rx="1.5" fill="currentColor"/>',
  'icon-home': '<path d="M12 3 L21 11 L18.5 11 L18.5 20 L13.5 20 L13.5 14 L10.5 14 L10.5 20 L5.5 20 L5.5 11 L3 11 Z" fill="currentColor"/>',
  'icon-sound-on': '<path d="M4 9 H8 L13 5 V19 L8 15 H4 Z" fill="currentColor"/>' +
    '<path d="M16 8 Q19 12 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
    '<path d="M18.5 6 Q23 12 18.5 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  'icon-sound-off': '<path d="M4 9 H8 L13 5 V19 L8 15 H4 Z" fill="currentColor"/>' +
    '<path d="M16 9 L22 15 M22 9 L16 15" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  'icon-back': '<path d="M14 5 L7 12 L14 19" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>',
  'icon-gem': '<path d="M6 5 H18 L22 10 L12 21 L2 10 Z" fill="' + CYAN + '" stroke="#1f9fca" stroke-width="1.4" stroke-linejoin="round"/>' +
    '<path d="M6 5 L9 10 L12 21 M18 5 L15 10 M2 10 H22 M9 10 H15" fill="none" stroke="#1f9fca" stroke-width="1"/>',
  'icon-crown': '<path d="M3 19 L4 7 L9 12 L12 4 L15 12 L20 7 L21 19 Z" fill="' + GOLD + '"/><rect x="3" y="19" width="18" height="2.6" fill="' + GOLD + '"/>',
  'icon-medal': '<path d="M8 3 L12 10 L16 3" stroke="currentColor" stroke-width="2.4" fill="none"/>' +
    '<circle cx="12" cy="15" r="6" fill="' + GOLD + '" stroke="currentColor" stroke-width="1.4"/>' +
    '<path d="' + star(12, 15, 3.6, 1.7, 5) + '" fill="' + NAVY + '"/>',
  'icon-book': '<path d="M12 6 Q8 3 4 5 V18 Q8 16 12 19 Q16 16 20 18 V5 Q16 3 12 6 Z" fill="currentColor"/>' +
    '<path d="M12 6 V19" stroke="' + NAVY + '" stroke-width="1.3"/>',
  'icon-arrow-up': '<path d="M12 5 L19 13 H14.5 V19 H9.5 V13 H5 Z" fill="currentColor"/>',
  'icon-arrow-down': '<path d="M12 19 L5 11 H9.5 V5 H14.5 V11 H19 Z" fill="currentColor"/>',
  'icon-arrow-left': '<path d="M5 12 L13 5 V9.5 H19 V14.5 H13 V19 Z" fill="currentColor"/>',
  'icon-arrow-right': '<path d="M19 12 L11 5 V9.5 H5 V14.5 H11 V19 Z" fill="currentColor"/>',
  'icon-munch-btn': '<circle cx="12" cy="12" r="9" fill="' + LIME + '" stroke="' + DLIME + '" stroke-width="2"/>' +
    '<path d="M12 12 L21 8 A10 10 0 0 0 21 16 Z" fill="' + NAVY + '"/>' +
    '<circle cx="9" cy="9" r="1.6" fill="' + NAVY + '"/>',
  'icon-settings': '<path d="' + star(12, 12, 10.5, 7.4, 8) + '" fill="currentColor"/><circle cx="12" cy="12" r="3.3" fill="' + NAVY + '"/>',
  'icon-check': '<path d="M5 12.5 L10 17.5 L19 6.5" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>',
  'icon-cross': '<path d="M6 6 L18 18 M18 6 L6 18" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>',
  'icon-sparkle': '<path d="M12 2 L14 10 L22 12 L14 14 L12 22 L10 14 L2 12 L10 10 Z" fill="currentColor"/>',
};
const ICON_NAMES = Object.keys(ICONS);

// ===========================================================================
// BADGES (48x48, tier-tintable via opts.tier)
// ===========================================================================
const TIER = { bronze: '#c9803a', silver: '#c8d4e8', gold: GOLD, legend: PURPLE };
const TIER_D = { bronze: '#8f5620', silver: '#8f9bbb', gold: '#d99a12', legend: '#7a3fd0' };
const BADGE_TIERS = Object.keys(TIER);

function badgeBase(tier) {
  return '<circle cx="24" cy="24" r="22" fill="' + TIER_D[tier] + '"/>' +
    '<circle cx="24" cy="24" r="20" fill="' + TIER[tier] + '"/>' +
    '<path d="M9 15 A20 20 0 0 1 39 11" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="0.35"/>';
}

// Each symbol drawn in navy (N) on the tier disc; some use the disc color (D) for cutouts.
const BADGE_SYM = {
  'badge-tooth': (N) => '<path d="M17 14 Q24 10 31 14 Q34 22 30 34 Q28 39 26 31 Q24 24 22 31 Q20 39 18 34 Q14 22 17 14 Z" fill="' + N + '"/>',
  'badge-star': (N) => '<path d="' + star(24, 23, 13, 6, 5) + '" fill="' + N + '"/>',
  'badge-shield': (N, D) => '<path d="M24 11 L35 15 V25 Q35 34 24 39 Q13 34 13 25 V15 Z" fill="' + N + '"/>' +
    '<path d="M19 24 L23 28 L30 19" fill="none" stroke="' + D + '" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>',
  'badge-rocket': (N, D) => '<path d="M24 10 Q31 17 31 27 L17 27 Q17 17 24 10 Z" fill="' + N + '"/>' +
    '<path d="M17 26 L12 32 L18 31 Z" fill="' + N + '"/><path d="M31 26 L36 32 L30 31 Z" fill="' + N + '"/>' +
    '<circle cx="24" cy="20" r="3.4" fill="' + D + '"/><path d="M21 31 Q24 38 27 31 Z" fill="' + D + '"/>',
  'badge-flame': (N, D) => '<path d="M24 11 Q32 20 28 31 A9 9 0 1 1 20 31 Q17 24 24 11 Z" fill="' + N + '"/>' +
    '<path d="M24 22 Q28 27 25 32 A5 5 0 1 1 22 30 Q22 26 24 22 Z" fill="' + D + '"/>',
  'badge-brain': (N, D) => '<path d="M19 15 Q12 16 14 23 Q10 29 18 32 Q24 37 30 32 Q38 29 34 23 Q36 16 29 15 Q24 11 19 15 Z" fill="' + N + '"/>' +
    '<path d="M24 15 V33 M19 20 Q23 22 19 26 M29 20 Q25 22 29 26" fill="none" stroke="' + D + '" stroke-width="1.8" stroke-linecap="round"/>',
  'badge-clock': (N, D) => '<circle cx="24" cy="24" r="13" fill="' + N + '"/><circle cx="24" cy="24" r="9.5" fill="' + D + '"/>' +
    '<path d="M24 24 V17 M24 24 L29 27" fill="none" stroke="' + N + '" stroke-width="2.4" stroke-linecap="round"/>',
  'badge-target': (N, D) => '<circle cx="24" cy="24" r="13" fill="' + N + '"/><circle cx="24" cy="24" r="9" fill="' + D + '"/>' +
    '<circle cx="24" cy="24" r="5" fill="' + N + '"/><circle cx="24" cy="24" r="2" fill="' + D + '"/>',
  'badge-bolt': (N) => '<path d="M26 10 L15 27 L23 27 L20 39 L34 21 L26 21 Z" fill="' + N + '"/>',
  'badge-heart': (N) => '<path d="' + heart(24, 21, 10) + '" fill="' + N + '"/>',
  'badge-diamond': (N, D) => '<path d="M24 11 L34 20 L24 39 L14 20 Z" fill="' + N + '"/>' +
    '<path d="M14 20 H34 M24 11 L19 20 L24 39 M24 11 L29 20" fill="none" stroke="' + D + '" stroke-width="1.6"/>',
  'badge-crown': (N, D) => '<path d="M12 33 L12 17 L19 24 L24 14 L29 24 L36 17 L36 33 Z" fill="' + N + '"/>' +
    '<circle cx="24" cy="20" r="1.8" fill="' + D + '"/>',
  'badge-book': (N, D) => '<path d="M24 16 Q18 12 11 14 V33 Q18 31 24 34 Q30 31 37 33 V14 Q30 12 24 16 Z" fill="' + N + '"/>' +
    '<path d="M24 16 V34" stroke="' + D + '" stroke-width="1.8"/>',
  'badge-planet': (N, D) => '<circle cx="24" cy="22" r="11" fill="' + N + '"/>' +
    '<ellipse cx="24" cy="26" rx="18" ry="5.5" fill="none" stroke="' + N + '" stroke-width="2.6" transform="rotate(-18 24 24)"/>' +
    '<circle cx="20" cy="19" r="2.4" fill="' + D + '"/>',
  'badge-cake': (N, D) => '<rect x="14" y="24" width="20" height="12" rx="2" fill="' + N + '"/>' +
    '<path d="M14 28 Q19 32 24 28 Q29 32 34 28" fill="none" stroke="' + D + '" stroke-width="2"/>' +
    '<rect x="23" y="15" width="2" height="7" fill="' + N + '"/><circle cx="24" cy="13" r="2.4" fill="' + N + '"/>',
  'badge-ghost': (N, D) => '<path d="M14 35 V23 A10 10 0 0 1 34 23 V35 L30 32 L26 35 L22 32 L18 35 Z" fill="' + N + '"/>' +
    '<circle cx="20" cy="23" r="2.2" fill="' + D + '"/><circle cx="28" cy="23" r="2.2" fill="' + D + '"/>',
  'badge-key': (N, D) => '<circle cx="19" cy="19" r="7" fill="' + N + '"/><circle cx="19" cy="19" r="2.8" fill="' + D + '"/>' +
    '<path d="M23 23 L34 34 M30 30 L34 26 M33 33 L36 30" stroke="' + N + '" stroke-width="3.2" stroke-linecap="round"/>',
  'badge-map': (N, D) => '<path d="M12 16 L20 14 L28 16 L36 14 V32 L28 34 L20 32 L12 34 Z" fill="' + N + '"/>' +
    '<path d="M20 14 V32 M28 16 V34" stroke="' + D + '" stroke-width="1.6"/>',
  'badge-mountain': (N, D) => '<path d="M9 34 L20 15 L27 26 L31 20 L39 34 Z" fill="' + N + '"/>' +
    '<path d="M16 22 L20 15 L24 22 L21 24 L18 21 Z" fill="' + D + '"/>',
  'badge-rainbow': (N) => '<g fill="none" stroke-width="3">' +
    '<path d="M11 33 A13 13 0 0 1 37 33" stroke="' + CORAL + '"/>' +
    '<path d="M15 33 A9 9 0 0 1 33 33" stroke="' + GOLD + '"/>' +
    '<path d="M19 33 A5 5 0 0 1 29 33" stroke="' + CYAN + '"/></g>' +
    '<path d="M8 33 H40" stroke="' + N + '" stroke-width="2"/>',
  'badge-sun': (N) => '<circle cx="24" cy="24" r="8" fill="' + N + '"/>' +
    '<g stroke="' + N + '" stroke-width="2.6" stroke-linecap="round">' +
    '<line x1="24" y1="8" x2="24" y2="13"/><line x1="24" y1="35" x2="24" y2="40"/>' +
    '<line x1="8" y1="24" x2="13" y2="24"/><line x1="35" y1="24" x2="40" y2="24"/>' +
    '<line x1="12" y1="12" x2="16" y2="16"/><line x1="32" y1="32" x2="36" y2="36"/>' +
    '<line x1="36" y1="12" x2="32" y2="16"/><line x1="16" y1="32" x2="12" y2="36"/></g>',
  'badge-moon': (N) => '<path d="M31 12 A13 13 0 1 0 31 36 A10 10 0 1 1 31 12 Z" fill="' + N + '"/>',
  'badge-wave': (N) => '<g fill="none" stroke="' + N + '" stroke-width="3.2" stroke-linecap="round">' +
    '<path d="M10 22 Q15 16 20 22 T30 22 T40 22"/><path d="M10 30 Q15 24 20 30 T30 30 T40 30"/></g>',
  'badge-tree': (N, D) => '<path d="M24 11 L33 25 L27 25 L34 35 L14 35 L21 25 L15 25 Z" fill="' + N + '"/>' +
    '<rect x="22" y="34" width="4" height="6" fill="' + N + '"/>',
  'badge-cup': (N, D) => '<path d="M16 13 H32 V20 Q32 28 24 29 Q16 28 16 20 Z" fill="' + N + '"/>' +
    '<path d="M16 15 H12 V18 Q12 22 16 22 M32 15 H36 V18 Q36 22 32 22" fill="none" stroke="' + N + '" stroke-width="2.4"/>' +
    '<rect x="22" y="29" width="4" height="5" fill="' + N + '"/><rect x="17" y="34" width="14" height="3.4" rx="1.4" fill="' + N + '"/>',
  'badge-bell': (N, D) => '<path d="M24 11 Q33 13 33 25 L36 31 H12 L15 25 Q15 13 24 11 Z" fill="' + N + '"/>' +
    '<circle cx="24" cy="35" r="2.6" fill="' + N + '"/><circle cx="24" cy="10" r="2" fill="' + N + '"/>',
  'badge-flag': (N, D) => '<path d="M16 11 V37" stroke="' + N + '" stroke-width="3" stroke-linecap="round"/>' +
    '<path d="M18 12 L35 16 L18 24 Z" fill="' + N + '"/>',
  'badge-gift': (N, D) => '<rect x="13" y="21" width="22" height="15" rx="2" fill="' + N + '"/>' +
    '<rect x="13" y="18" width="22" height="6" rx="2" fill="' + N + '"/>' +
    '<path d="M24 18 V36" stroke="' + D + '" stroke-width="2.4"/>' +
    '<path d="M24 18 Q19 11 16 15 Q19 18 24 18 Q29 18 32 15 Q29 11 24 18 Z" fill="' + N + '"/>',
  'badge-hat': (N, D) => '<path d="M24 14 L40 20 L24 26 L8 20 Z" fill="' + N + '"/>' +
    '<path d="M14 22 V29 Q24 34 34 29 V22" fill="none" stroke="' + N + '" stroke-width="2.6"/>' +
    '<path d="M40 20 V29" stroke="' + N + '" stroke-width="2" stroke-linecap="round"/><circle cx="40" cy="30" r="2" fill="' + N + '"/>',
  'badge-infinity': (N) => '<path d="M17 24 A6 6 0 1 1 24 24 A6 6 0 1 0 31 24 A6 6 0 1 1 24 24 A6 6 0 1 0 17 24 Z" fill="none" stroke="' + N + '" stroke-width="4" stroke-linejoin="round"/>',
};
const BADGE_NAMES = Object.keys(BADGE_SYM);

function badge(name, opts) {
  const tier = TIER[opts.tier] ? opts.tier : 'bronze';
  return svg('0 0 48 48', badgeBase(tier) + BADGE_SYM[name](NAVY, TIER[tier]));
}

// ===========================================================================
// DECORATIVES
// ===========================================================================
function bgHills() {
  const stars = sparkList([[70, 30, 3], [180, 24, 4], [320, 40, 3], [470, 22, 4], [610, 34, 3], [730, 26, 4], [400, 60, 2.5], [240, 70, 2.5]], CREAM);
  const inner =
    stars +
    '<path d="M0 220 V138 Q100 100 200 138 Q300 176 400 138 Q500 100 600 138 Q700 176 800 138 V220 Z" fill="' + PANEL + '"/>' +
    '<path d="M0 220 V166 Q140 132 280 166 Q420 200 560 166 Q680 138 800 168 V220 Z" fill="#242e63"/>' +
    '<path d="M0 220 V190 Q120 162 240 190 Q380 218 520 190 Q660 166 800 192 V220 Z" fill="#2c3775"/>' +
    '<ellipse cx="150" cy="206" rx="26" ry="16" fill="' + DLIME + '"/>' +
    '<ellipse cx="470" cy="210" rx="30" ry="18" fill="' + DLIME + '"/>' +
    '<ellipse cx="690" cy="208" rx="24" ry="15" fill="' + DLIME + '"/>';
  return svg('0 0 800 220', inner);
}

function tileCrumbs() {
  const inner =
    '<path d="M18 24 L30 20 L36 30 L24 36 Z" fill="' + DLIME + '"/>' +
    '<path d="M46 18 L60 22 L55 34 L44 30 Z" fill="' + LIME + '"/>' +
    '<circle cx="30" cy="52" r="6" fill="' + DLIME + '"/>' +
    '<path d="M50 46 L61 44 L64 55 L52 58 Z" fill="' + LIME + '"/>' +
    '<rect x="20" y="40" width="9" height="9" rx="2" transform="rotate(22 24 44)" fill="#6fb500"/>' +
    '<circle cx="60" cy="30" r="3.5" fill="#6fb500"/>' +
    spark(42, 50, 4, CREAM) + spark(14, 60, 3, GOLD);
  return svg('0 0 80 80', inner);
}

// ===========================================================================
// LOGO
// ===========================================================================
function logo() {
  const uid = nextId('lg');
  const head =
    '<ellipse cx="96" cy="112" rx="80" ry="80" fill="' + LIME + '" stroke="' + DLIME + '" stroke-width="7"/>' +
    '<path d="M96 112 L168 78 A80 80 0 0 1 168 146 Z" fill="#6b2a4a"/>' +
    '<path d="M120 92 L134 98 L120 104 Z" fill="' + CREAM + '"/><path d="M120 120 L134 126 L120 132 Z" fill="' + CREAM + '"/>' +
    '<circle cx="70" cy="86" r="16" fill="' + CREAM + '"/><circle cx="112" cy="82" r="16" fill="' + CREAM + '"/>' +
    '<circle cx="74" cy="88" r="7" fill="' + NAVY + '"/><circle cx="116" cy="84" r="7" fill="' + NAVY + '"/>' +
    '<circle cx="72" cy="85" r="2.6" fill="' + CREAM + '"/><circle cx="114" cy="81" r="2.6" fill="' + CREAM + '"/>' +
    '<ellipse cx="52" cy="126" rx="9" ry="6" fill="' + CORAL + '" opacity="0.4"/>' +
    spark(28, 44, 8, GOLD) + spark(160, 40, 7, GOLD) + spark(24, 150, 6, GOLD);
  const words =
    '<g font-family="Lilita One, Nunito, sans-serif" font-weight="700" text-anchor="start">' +
    '<text x="198" y="106" font-size="92" fill="' + LIME + '" stroke="#3a5e00" stroke-width="7" paint-order="stroke" letter-spacing="1">MUNCH</text>' +
    '<text x="198" y="194" font-size="86" fill="' + GOLD + '" stroke="#a65f10" stroke-width="7" paint-order="stroke" letter-spacing="4">QUEST</text>' +
    '</g>';
  void uid;
  return svg('0 0 600 220', head + words);
}

// ===========================================================================
// PUBLIC API
// ===========================================================================
export const SPRITE_NAMES = [
  'logo',
  'muncher',
  'troggle-reggie', 'troggle-bashful', 'troggle-smartie', 'troggle-worker',
].concat(ICON_NAMES, BADGE_NAMES, ['bg-hills', 'tile-crumbs']);

export const MUNCHER_SKINS = SKIN_IDS;
export { MUNCHER_POSES, TROGGLE_POSES, BADGE_TIERS };

export function sprite(name, opts = {}) {
  if (name === 'logo') return logo();
  if (name === 'muncher') return muncher(opts);
  if (TROGGLES[name]) {
    const pose = TROGGLE_POSES.indexOf(opts.pose) >= 0 ? opts.pose : 'walk';
    return TROGGLES[name](pose);
  }
  if (ICONS[name]) return svg('0 0 24 24', ICONS[name]);
  if (BADGE_SYM[name]) return badge(name, opts);
  if (name === 'bg-hills') return bgHills();
  if (name === 'tile-crumbs') return tileCrumbs();
  throw new Error('Unknown sprite: ' + name);
}
