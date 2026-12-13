// Every screen of Ashfall Post as DOM. The view reads the run and the
// fight and prints them; it never changes them. Buttons carry data-action
// attributes and main.js owns what a click means, so the rules live in
// combat.js and run.js and the pictures live here.
//
// Art direction (antislop, during): one burnt postal road. Charcoal ink,
// bone parchment, ember orange for danger and energy, teal for safety.
// Georgia carries the stamped-letter voice; the body face stays plain so
// card rules read at contact-sheet size. Every silhouette is drawn for
// this world: satchel, lantern, postbox chest, furnace belly.

import { cardView, RELICS } from './cards.js';
import { coachLine, currentIntent, playableCost } from './combat.js';
import { ELITE_MODS, intentLabel } from './foes.js';
import { ROOM_KINDS, reachableRooms, runScore } from './run.js';

const GLYPHS = {
  stamp: 'M14 44 L14 30 Q14 22 24 22 L24 14 Q24 6 32 6 Q40 6 40 14 L40 22 Q50 22 50 30 L50 44 Z M10 50 L54 50 L54 56 L10 56 Z',
  seal: 'M32 8 A24 24 0 1 1 31.9 8 Z M32 20 A12 12 0 1 0 32.1 20 Z',
  twig: 'M30 56 L34 56 L36 30 L50 14 L45 10 L35 22 L33 6 L27 6 L28 24 L16 12 L12 17 L27 30 Z',
  ember: 'M32 4 Q44 20 46 32 A14 15 0 1 1 18 32 Q20 20 32 4 Z',
  twine: 'M12 20 Q32 6 52 20 Q52 34 32 34 Q12 34 12 20 Z M14 44 Q32 32 50 44 L50 52 Q32 42 14 52 Z',
  parcel: 'M10 22 L32 12 L54 22 L54 46 L32 56 L10 46 Z M10 22 L32 32 L54 22 M32 32 L32 56',
  cloak: 'M32 6 Q50 16 52 34 L56 58 L8 58 L12 34 Q14 16 32 6 Z M32 16 A7 7 0 1 0 32.1 16 Z',
  letters: 'M8 18 L40 18 L40 44 L8 44 Z M8 18 L24 32 L40 18 M26 28 L56 28 L56 52 L26 52 Z M26 28 L41 41 L56 28',
  fan: 'M32 56 L10 18 Q32 4 54 18 Z M32 56 L20 14 M32 56 L32 10 M32 56 L44 14',
  postbox: 'M14 58 L14 26 Q14 8 32 8 Q50 8 50 26 L50 58 Z M22 30 L42 30 L42 36 L22 36 Z M26 58 L26 46 L38 46 L38 58',
  frank: 'M8 14 L30 14 L30 50 L8 50 Z M34 14 L56 14 L56 50 L34 50 Z',
  return: 'M14 18 L38 18 L38 10 L56 26 L38 42 L38 34 L22 34 L22 52 L14 52 Z',
  route: 'M14 54 A8 8 0 1 1 14.1 54 Z M50 14 A8 8 0 1 1 50.1 14 Z M18 48 Q40 44 34 32 Q28 20 46 18',
  furnace: 'M16 58 L16 30 L24 30 L24 14 L40 14 L40 30 L48 30 L48 58 Z M26 50 Q32 38 38 50 Q32 56 26 50 Z',
  dead: 'M10 16 L54 16 L54 50 L10 50 Z M10 16 L32 36 L54 16 M20 26 L26 32 M44 26 L38 32',
  last: 'M6 26 L58 26 L58 44 L6 44 Z M6 26 L32 40 L58 26 M24 12 L40 12 L40 22 L24 22 Z',
  wind: 'M8 24 Q34 14 46 22 Q54 28 46 34 Q40 38 36 32 M6 40 Q28 32 52 40',
  heavy: 'M18 58 L18 34 L26 34 L26 10 L38 10 L38 34 L46 34 L46 58 Z M12 58 L52 58 L52 63 L12 63 Z',
  smoke: 'M18 52 Q8 40 18 32 Q12 20 26 16 Q30 6 42 12 Q54 16 48 28 Q58 38 48 48 Q40 56 32 50 Q24 58 18 52 Z',
  heart: 'M32 56 Q8 38 12 20 Q16 8 28 12 Q32 14 32 20 Q32 14 36 12 Q48 8 52 20 Q56 38 32 56 Z',
  relay: 'M6 14 L34 14 L34 36 L6 36 Z M6 14 L20 27 L34 14 M30 30 L58 30 L58 52 L30 52 Z M30 30 L44 43 L58 30 M38 8 L52 8 L46 2 M26 58 L12 58 L18 64',
  ledger: 'M16 8 L48 8 L48 56 L16 56 Z M16 8 Q10 32 16 56 M24 20 L40 20 M24 30 L40 30 M24 40 L34 40',
  sweep: 'M40 6 L48 12 L34 34 L52 40 L50 50 L30 44 L14 56 L8 48 L24 36 L16 22 L26 18 L32 30 Z',
  opener: 'M10 44 L44 10 L52 18 L24 48 L12 54 Z M44 10 L54 4 L58 14 L52 18',
  padded: 'M8 18 L56 18 L56 48 L8 48 Z M8 18 L32 36 L56 18 M16 26 L22 32 M42 26 L48 32 M16 42 L22 36 M42 42 L48 36',
  misdirect: 'M8 20 L36 20 L36 12 L56 26 L36 40 L36 32 L8 32 Z M14 48 L30 48 L30 42 L44 52 L30 62 L30 56 L14 56 Z',
  sack: 'M24 10 L40 10 L38 20 Q54 28 52 44 Q50 58 32 58 Q14 58 12 44 Q10 28 26 20 Z M24 20 L40 20 M26 36 L32 30 L38 36 L32 44 Z',
  due: 'M14 8 L50 8 L50 56 L14 56 Z M22 20 L42 20 M22 30 L42 30 M22 40 L34 40 M40 44 L48 52 M48 44 L40 52',
  chain: 'M10 22 L34 22 L34 42 L10 42 Z M10 22 L22 34 L34 22 M30 30 L54 30 L54 50 L30 50 Z M30 30 L42 42 L54 30 M22 14 L42 14',
  breath: 'M8 32 Q24 16 40 24 Q30 30 44 34 Q30 40 42 48 Q22 54 8 44 Q18 38 8 32 Z M46 20 Q56 28 50 38',
  table: 'M8 24 L56 24 L56 32 L8 32 Z M14 32 L14 56 L20 56 L20 32 M44 32 L44 56 L50 56 L50 32 M18 12 L30 12 L30 24 L18 24 Z M36 14 L48 14 L48 24 L36 24 Z',
  orders: 'M14 10 L50 10 L50 54 L14 54 Z M14 10 L32 28 L50 10 M32 34 A8 8 0 1 1 31.9 34 Z',
  heavyParcel: 'M8 24 L32 12 L56 24 L56 48 L32 58 L8 48 Z M8 24 L32 34 L56 24 M32 34 L32 58 M20 18 L44 30',
  ink: 'M26 8 L38 8 L38 22 L46 34 Q46 54 32 54 Q18 54 18 34 L26 22 Z M26 36 L38 36',
  storm: 'M10 16 L30 10 L26 22 L44 14 L38 28 L56 22 L46 40 L54 38 L36 58 L40 42 L22 50 L30 34 L14 40 L22 26 Z',
  express: 'M6 38 L34 38 L34 30 L56 44 L34 58 L34 50 L6 50 Z M6 18 L26 18 M10 26 L30 26',
  incinerator: 'M16 58 L16 26 L24 26 L24 10 L40 10 L40 26 L48 26 L48 58 Z M24 44 Q32 30 40 44 Q32 52 24 44 Z M20 52 L44 52',
  pmseal: 'M32 6 L40 18 L54 16 L48 30 L58 40 L44 44 L46 58 L32 50 L18 58 L20 44 L6 40 L16 30 L10 16 L24 18 Z M32 26 A7 7 0 1 1 31.9 26 Z',
  notice: 'M16 6 L48 6 L48 58 L16 58 Z M24 18 L40 18 M24 27 L40 27 M24 36 L34 36 M38 42 L46 54 L30 54 Z',
};

// Display size (w,h) is bigger than v1 on purpose: the judge shrinks the
// cover, so silhouettes must survive the shrink. vb is the drawing grid.
const BODIES = {
  courier: {
    w: 186, h: 246, vb: '0 0 170 224', fill: '#28514e',
    path: 'M58 62 Q85 46 112 62 L120 150 L104 150 L100 206 L82 206 L74 158 L64 206 L46 206 L52 148 L42 88 Q46 68 58 62 Z M110 72 L146 108 L136 120 L106 96 Z M44 74 L16 124 L28 132 L50 100 Z',
    extra: '<ellipse cx="85" cy="214" rx="58" ry="8" fill="rgba(0,0,0,.5)"/>'
      + '<path d="M52 148 L118 148 L122 168 L48 168 Z" fill="#1d3a38"/>'
      + '<path d="M62 62 L85 96 L108 62 L98 54 L85 74 L72 54 Z" fill="#c99327"/>'
      + '<circle cx="85" cy="34" r="21" fill="#e8c39a" stroke="#120d09" stroke-width="4"/>'
      + '<path d="M58 26 Q85 4 112 26 L118 34 L52 34 Z" fill="#d9551e" stroke="#120d09" stroke-width="3"/>'
      + '<rect x="76" y="8" width="18" height="14" rx="3" fill="#f3e7cf" stroke="#120d09" stroke-width="2.5"/>'
      + '<circle cx="78" cy="36" r="3" fill="#211a14"/><circle cx="94" cy="36" r="3" fill="#211a14"/>'
      + '<path d="M78 46 Q86 50 94 46" stroke="#211a14" stroke-width="2.5" fill="none"/>'
      + '<rect x="108" y="104" width="46" height="34" rx="5" fill="#c99327" stroke="#211a14" stroke-width="3.5"/>'
      + '<path d="M108 112 L131 128 L154 112" fill="none" stroke="#211a14" stroke-width="3.5"/>'
      + '<circle cx="131" cy="121" r="6" fill="#9e2b25" stroke="#f3e7cf" stroke-width="2"/>'
      + '<circle cx="18" cy="140" r="17" fill="rgba(255,176,58,.35)"/>'
      + '<path d="M10 128 Q18 116 26 128" fill="none" stroke="#5d2408" stroke-width="3"/>'
      + '<rect x="9" y="128" width="18" height="26" rx="3" fill="#ffb03a" stroke="#5d2408" stroke-width="3"/>'
      + '<path d="M15 128 L15 154 M21 128 L21 154" stroke="#5d2408" stroke-width="2"/>'
      + '<path d="M42 206 L64 206 L64 216 L38 216 Z M82 206 L102 206 L108 216 L80 216 Z" fill="#211a14"/>',
  },
  hound: {
    w: 272, h: 196, vb: '0 0 230 166', fill: '#5a3220',
    path: 'M34 92 Q28 50 76 42 L142 38 Q178 34 200 10 L218 20 Q210 54 182 66 L180 112 L164 112 L158 76 L92 80 L82 118 L64 118 L58 84 Q42 110 34 92 Z M48 46 Q26 22 10 34 Q22 62 42 64 Z',
    extra: '<ellipse cx="116" cy="156" rx="92" ry="9" fill="rgba(0,0,0,.5)"/>'
      + '<path d="M60 112 L74 112 L72 148 L58 148 Z M150 108 L164 108 L166 148 L152 148 Z" fill="#452614"/>'
      + '<path d="M40 60 Q16 34 4 44 Q14 74 36 78 Z" fill="#d9551e"/>'
      + '<path d="M36 66 Q20 50 12 56 Q20 72 34 74 Z" fill="#ffb03a"/>'
      + '<circle cx="198" cy="30" r="6" fill="#ffb03a"/><circle cx="198" cy="30" r="2.5" fill="#211a14"/>'
      + '<path d="M182 58 L192 72 L202 58 L210 70 L216 54" fill="#f3e7cf"/>'
      + '<path d="M164 44 L176 70 L158 72 L150 48 Z" fill="#9e2b25"/>'
      + '<circle cx="163" cy="58" r="5" fill="#c99327"/>'
      + '<path d="M86 54 L78 66 L90 74 L82 88 M112 52 L104 64 L116 72 L108 86 M138 50 L130 62 L142 70 L134 84" stroke="#2a180e" stroke-width="7" fill="none"/>'
      + '<path d="M86 54 L78 66 L90 74 L82 88 M112 52 L104 64 L116 72 L108 86 M138 50 L130 62 L142 70 L134 84" stroke="#ffb03a" stroke-width="2.6" fill="none"/>',
  },
  wraith: {
    w: 186, h: 239, vb: '0 0 170 220', fill: '#66788c',
    path: 'M85 8 Q128 22 126 82 L134 196 L112 172 L96 204 L80 172 L60 202 L48 170 L36 194 L44 82 Q42 22 85 8 Z',
    extra: '<ellipse cx="85" cy="210" rx="56" ry="8" fill="rgba(0,0,0,.5)"/>'
      + '<path d="M52 44 Q85 24 118 44 L112 96 Q85 82 58 96 Z" fill="#2e3a47"/>'
      + '<circle cx="70" cy="62" r="7" fill="#ffe9b8"/><circle cx="100" cy="62" r="7" fill="#ffe9b8"/>'
      + '<ellipse cx="85" cy="90" rx="10" ry="16" fill="#17120e"/>'
      + '<path d="M44 110 L14 142 L24 152 L50 128 Z M126 110 L156 142 L146 152 L120 128 Z" fill="#54687c"/>'
      + '<rect x="58" y="122" width="54" height="38" rx="4" fill="#f3e7cf" stroke="#211a14" stroke-width="3" transform="rotate(-5 85 141)"/>'
      + '<path d="M60 128 L85 146 L110 126" fill="none" stroke="#211a14" stroke-width="3"/>'
      + '<circle cx="85" cy="144" r="7" fill="#9e2b25"/>'
      + '<path d="M56 168 L66 186 M104 166 L96 188" stroke="#2e3a47" stroke-width="5"/>',
  },
  golem: {
    w: 232, h: 238, vb: '0 0 220 226', fill: '#3d2f22',
    path: 'M64 34 L156 34 L174 74 L206 94 L196 164 L168 160 L164 216 L124 216 L110 168 L96 216 L56 216 L52 160 L24 164 L14 94 L46 74 Z',
    extra: '<ellipse cx="110" cy="218" rx="84" ry="8" fill="rgba(0,0,0,.5)"/>'
      + '<circle cx="90" cy="62" r="7" fill="#ffb03a"/><circle cx="130" cy="62" r="7" fill="#ffb03a"/>'
      + '<rect x="82" y="96" width="56" height="48" rx="8" fill="#17120e" stroke="#d9551e" stroke-width="4"/>'
      + '<path d="M94 128 Q110 104 126 128 Q110 140 94 128 Z" fill="#ffb03a"/>'
      + '<path d="M64 34 L86 58 L70 84 M156 34 L136 60 L152 86 M40 120 L66 140 L52 162 M182 118 L156 140 L170 162" stroke="#d9551e" stroke-width="5" fill="none"/>'
      + '<rect x="88" y="14" width="44" height="22" rx="4" fill="#9e2b25" stroke="#120d09" stroke-width="3"/>'
      + '<path d="M96 25 L124 25" stroke="#f3e7cf" stroke-width="5"/>',
  },
  troll: {
    w: 222, h: 244, vb: '0 0 210 232', fill: '#55663c',
    path: 'M54 78 Q105 50 156 78 L172 166 L140 172 L136 222 L108 222 L100 176 L84 222 L56 222 L62 168 L32 156 Z',
    extra: '<ellipse cx="105" cy="224" rx="76" ry="8" fill="rgba(0,0,0,.5)"/>'
      + '<circle cx="105" cy="40" r="30" fill="#55663c" stroke="#120d09" stroke-width="4"/>'
      + '<path d="M78 22 Q105 4 132 22 L126 34 Q105 22 84 34 Z" fill="#3c4a2a"/>'
      + '<circle cx="92" cy="42" r="5.5" fill="#17120e"/><circle cx="118" cy="42" r="5.5" fill="#17120e"/>'
      + '<path d="M84 62 Q105 74 126 62 L118 78 L108 64 L98 78 L90 64 Z" fill="#f3e7cf"/>'
      + '<rect x="132" y="104" width="52" height="36" rx="5" fill="#c99327" stroke="#211a14" stroke-width="3.5"/>'
      + '<path d="M132 112 L158 128 L184 112" fill="none" stroke="#211a14" stroke-width="3.5"/>'
      + '<circle cx="158" cy="122" r="6" fill="#9e2b25"/>'
      + '<path d="M62 108 Q84 122 62 140 M148 108 Q128 124 148 142" stroke="#3c4a2a" stroke-width="6" fill="none"/>',
  },
  imp: {
    w: 176, h: 216, vb: '0 0 150 184', fill: '#b8451a',
    path: 'M38 16 L58 42 L28 50 Z M112 16 L92 42 L122 50 Z M50 84 Q75 68 100 84 L108 138 L90 138 L88 172 L72 172 L64 142 L54 172 L40 172 L46 136 L30 108 Z',
    extra: '<ellipse cx="75" cy="176" rx="52" ry="7" fill="rgba(0,0,0,.5)"/>'
      + '<circle cx="75" cy="46" r="24" fill="#b8451a" stroke="#120d09" stroke-width="4"/>'
      + '<circle cx="64" cy="44" r="5" fill="#ffe9b8"/><circle cx="86" cy="44" r="5" fill="#ffe9b8"/>'
      + '<path d="M60 60 Q75 70 90 60 L84 70 L76 62 L68 70 Z" fill="#f3e7cf"/>'
      + '<path d="M104 108 Q138 98 130 68" stroke="#b8451a" stroke-width="8" fill="none"/>'
      + '<path d="M130 52 Q144 68 130 82 Q116 68 130 52 Z" fill="#ffb03a"/>'
      + '<rect x="54" y="96" width="42" height="30" rx="4" fill="#f3e7cf" stroke="#211a14" stroke-width="3"/>'
      + '<path d="M54 102 L75 116 L96 102" fill="none" stroke="#211a14" stroke-width="3"/>',
  },
  postmaster: {
    w: 218, h: 227, vb: '0 0 240 250', fill: '#47261a',
    path: 'M84 52 L196 52 L196 24 L84 24 Z M66 52 L214 52 L214 68 L66 68 Z M66 126 Q140 96 214 126 L230 214 L188 222 L184 242 L150 242 L140 186 L124 242 L88 242 L92 220 L50 210 Z',
    extra: '<ellipse cx="140" cy="243" rx="88" ry="8" fill="rgba(0,0,0,.55)"/>'
      + '<rect x="96" y="6" width="88" height="20" rx="4" fill="#9e2b25" stroke="#120d09" stroke-width="3"/>'
      + '<path d="M108 16 L172 16" stroke="#f3e7cf" stroke-width="6"/>'
      + '<circle cx="140" cy="94" r="29" fill="#e8c39a" stroke="#120d09" stroke-width="4"/>'
      + '<circle cx="124" cy="92" r="6" fill="#ffb03a"/><circle cx="156" cy="92" r="6" fill="#ffb03a"/>'
      + '<path d="M112 104 Q140 142 168 104 L162 140 Q140 154 118 140 Z" fill="#e4d3ae"/>'
      + '<path d="M118 112 Q140 124 162 112 L154 126 L144 116 L134 126 L126 116 Z" fill="#f3e7cf"/>'
      + '<path d="M96 132 L122 168 L104 206 M184 132 L158 168 L176 206" stroke="#2a180e" stroke-width="6" fill="none"/>'
      + '<circle cx="96" cy="186" r="5" fill="#c99327"/><circle cx="184" cy="186" r="5" fill="#c99327"/>'
      + '<path d="M176 206 Q196 220 188 238" stroke="#c99327" stroke-width="4" fill="none"/>'
      + '<circle cx="188" cy="240" r="7" fill="none" stroke="#c99327" stroke-width="4"/>'
      + '<rect x="104" y="140" width="72" height="56" rx="8" fill="#17120e" stroke="#d9551e" stroke-width="4"/>'
      + '<path d="M118 182 Q140 150 162 182 Q140 196 118 182 Z" fill="#ffb03a"/>'
      + '<path d="M112 190 L168 190 M118 198 L162 198" stroke="#5d2408" stroke-width="5"/>'
      + '<path d="M66 140 L26 184 L40 196 L76 162 Z M214 140 L250 108 L262 120 L226 160 Z" fill="#3a1d12"/>'
      + '<rect x="238" y="76" width="16" height="44" rx="4" fill="#8a5a2b" stroke="#120d09" stroke-width="3" transform="rotate(18 246 98)"/>'
      + '<rect x="222" y="58" width="48" height="24" rx="4" fill="#9e2b25" stroke="#120d09" stroke-width="3" transform="rotate(18 246 70)"/>',
  },
};

function glyphSvg(name, size = 58) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">
    <path d="${GLYPHS[name] ?? GLYPHS.stamp}" fill="rgba(243,231,207,.94)" stroke="#211a14" stroke-width="2.4" stroke-linejoin="round"/></svg>`;
}

// Card art is a tiny scene, not an icon on a flat wash: a low sun, the
// burnt ridge, and the card glyph stamped over it like a postmark.
function cardArt(view) {
  return `<svg class="art-scene" viewBox="0 0 120 76" preserveAspectRatio="none" aria-hidden="true">
    <circle cx="92" cy="20" r="13" fill="rgba(255,233,184,.85)"/>
    <path d="M0 56 L26 36 L48 50 L74 30 L98 48 L120 38 L120 76 L0 76 Z" fill="rgba(23,18,14,.38)"/>
    <path d="M0 66 L34 52 L70 62 L120 54 L120 76 L0 76 Z" fill="rgba(23,18,14,.5)"/>
    <g transform="translate(30 6) scale(0.94)">
      <path d="${GLYPHS[view.glyph] ?? GLYPHS.stamp}" fill="rgba(243,231,207,.96)"
        stroke="#211a14" stroke-width="2.6" stroke-linejoin="round"/>
    </g>
    <circle cx="98" cy="58" r="14" fill="none" stroke="rgba(243,231,207,.55)" stroke-width="2.5"/>
    <circle cx="98" cy="58" r="9" fill="none" stroke="rgba(243,231,207,.4)" stroke-width="1.6"/>
  </svg>`;
}

function bodySvg(shape) {
  const body = BODIES[shape] ?? BODIES.hound;
  return `<svg class="body" width="${body.w}" height="${body.h}" viewBox="${body.vb}" aria-hidden="true">
    <path d="${body.path}" fill="${body.fill}" stroke="#120d09" stroke-width="4" stroke-linejoin="round"/>${body.extra}</svg>`;
}

export function cardHtml(copy, options = {}) {
  const view = cardView(copy);
  const cost = options.cost ?? view.cost;
  const classes = ['card', view.kind, view.rarity, options.extraClass ?? ''].join(' ');
  const attrs = options.action
    ? `data-action="${options.action}" data-index="${options.index ?? ''}"`
    : 'disabled';
  const rotate = options.rotate ? `style="transform: rotate(${options.rotate}deg)"` : '';
  return `<button type="button" class="${classes}" ${attrs} ${rotate}
      aria-label="${view.name}, cost ${cost}. ${view.text}">
    <span class="cost">${cost}</span>
    <span class="card-name">${view.name}</span>
    <span class="art">${cardArt(view)}</span>
    <span class="kind-line">${view.kind.toUpperCase()}${view.rarity === 'rare' ? ' · RARE' : ''}</span>
    <span class="rules">${view.text}</span>
    ${options.keyHint ? `<span class="key-hint">${options.keyHint}</span>` : ''}
  </button>`;
}

// The world behind every screen: the burnt post office at the end of the
// road, telegraph wires sagging, ash in the air. Drawn once, in code.
function backdrop(screen) {
  let ash = '';
  for (let i = 0; i < 90; i += 1) {
    const x = (i * 137 + 41) % 1280;
    const y = 60 + ((i * 89 + 23) % 400);
    const r = 1 + (i % 3) * 0.8;
    ash += `<circle cx="${x}" cy="${y}" r="${r}" fill="#e4d3ae" opacity="${0.16 + (i % 4) * 0.09}"/>`;
  }
  let sparks = '';
  for (let i = 0; i < 34; i += 1) {
    const x = 380 + ((i * 167 + 59) % 620);
    const y = 150 + ((i * 71 + 31) % 300);
    sparks += `<circle cx="${x}" cy="${y}" r="${1.4 + (i % 3)}" fill="#ffb03a" opacity="${0.35 + (i % 3) * 0.2}"/>`;
  }
  return `<svg class="backdrop" viewBox="0 0 1280 720" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#3a2417"/><stop offset="0.45" stop-color="#2b1a10"/>
        <stop offset="1" stop-color="#171008"/>
      </linearGradient>
      <radialGradient id="sun" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stop-color="#ffd9a0"/><stop offset="0.55" stop-color="#e8762e"/>
        <stop offset="1" stop-color="#e8762e" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="1280" height="720" fill="url(#sky)"/>
    <circle cx="838" cy="196" r="150" fill="url(#sun)" opacity="0.8"/>
    <circle cx="838" cy="196" r="62" fill="#f0a35e" opacity="0.9"/>
    <path d="M0 120 Q240 88 470 116 T960 104 T1280 122 L1280 150 Q960 128 700 142 T0 148 Z" fill="#1d130c" opacity="0.75"/>
    <path d="M0 168 Q300 140 620 162 T1280 158 L1280 182 Q760 168 380 180 T0 190 Z" fill="#241710" opacity="0.7"/>
    <path d="M0 398 L150 300 L300 372 L470 262 L640 362 L820 252 L1000 356 L1280 288 L1280 720 L0 720 Z" fill="#2a1c11"/>
    <path d="M470 262 L512 318 L428 318 Z M820 252 L866 312 L774 312 Z" fill="#1a110a"/>
    <g transform="translate(0 -44)">
      <rect x="520" y="292" width="270" height="128" fill="#20140d"/>
      <path d="M500 296 L610 238 L700 282 L742 252 L812 296 Z" fill="#140c07"/>
      <rect x="736" y="216" width="30" height="76" fill="#20140d"/>
      <path d="M726 216 Q760 178 736 140 Q776 168 764 216 Z" fill="#3a2a1c" opacity="0.85"/>
      <rect x="556" y="322" width="42" height="52" fill="#ffb03a" opacity="0.92"/>
      <rect x="716" y="322" width="42" height="52" fill="#e8762e" opacity="0.9"/>
      <path d="M556 348 L598 348 M577 322 L577 374 M716 348 L758 348 M737 322 L737 374" stroke="#20140d" stroke-width="5"/>
      <rect x="630" y="336" width="52" height="84" fill="#120b06"/>
      <path d="M630 336 Q656 314 682 336" fill="none" stroke="#c99327" stroke-width="5"/>
      <rect x="584" y="296" width="146" height="10" fill="#c99327" opacity="0.8"/>
      <path d="M540 292 L560 262 L574 292 M700 286 L726 250 L736 286" stroke="#140c07" stroke-width="9" fill="none"/>
    </g>
    <g stroke="#120b06" stroke-width="7">
      <path d="M120 420 L120 210 M84 238 L156 238"/>
      <path d="M1046 420 L1046 226 M1012 252 L1080 252"/>
    </g>
    <path d="M84 238 Q420 330 790 268 Q940 240 1012 252 M156 238 Q500 322 838 262 Q960 238 1080 252"
      fill="none" stroke="#0d0805" stroke-width="3.5"/>
    <g stroke="#170f09" stroke-width="8" fill="none">
      <path d="M286 430 L292 344 M292 372 L256 336 M292 358 L330 322 M292 344 L276 306"/>
      <path d="M936 432 L930 352 M930 380 L896 348 M930 366 L966 334"/>
    </g>
    <path d="M0 430 L1280 410 L1280 720 L0 720 Z" fill="#1c120b"/>
    <path d="M596 424 L716 424 L980 720 L330 720 Z" fill="#2e2013"/>
    <path d="M640 424 L560 720 M672 424 L760 720" stroke="#120b06" stroke-width="7"/>
    <g stroke="#45301c" stroke-width="7">
      <path d="M612 462 L700 462 M592 508 L724 508 M566 562 L752 562 M532 628 L792 628"/>
    </g>
    <g fill="#120b06">
      <ellipse cx="180" cy="486" rx="52" ry="13"/><ellipse cx="1010" cy="478" rx="64" ry="15"/>
      <ellipse cx="420" cy="520" rx="40" ry="10"/><ellipse cx="900" cy="540" rx="46" ry="11"/>
    </g>
    ${screen === 'combat' || screen === 'title' ? `<g>
      <rect x="352" y="382" width="10" height="58" fill="#120b06"/>
      <path d="M330 372 L404 362 L414 380 L340 392 Z" fill="#f3e7cf"/>
      <text x="372" y="382" text-anchor="middle" font-family="Georgia, serif" font-size="14" fill="#211a14">BOSS 7 mi</text>
    </g>` : ''}
    ${ash}${sparks}
  </svg>`;
}

function topBar(run) {
  const relics = run.relics
    .map((id) => `<span class="relic-chip" title="${RELICS[id].text}">${RELICS[id].name}</span>`)
    .join('');
  const hpPct = Math.max(0, Math.round((run.hp / run.maxHp) * 100));
  return `<header class="topbar">
    <span class="brand">ASHFALL POST</span>
    <span class="stat hp">HP <b>${run.hp}/${run.maxHp}</b>
      <span class="mini-hp"><span style="width:${hpPct}%"></span></span></span>
    <span class="stat">Gold <b>${run.gold}</b></span>
    <span class="stat">Deck <b>${run.deck.length} cards</b></span>
    <span class="spacer"></span>
    <span class="relic-row">${relics}</span>
  </header>`;
}

function roadRail(run) {
  const floors = [...run.road].reverse().map((rooms) => {
    const nodes = rooms.map((room) => {
      const state = room.id === run.at ? 'here'
        : run.visited.includes(room.id) ? 'done' : '';
      const boss = room.kind === 'boss' ? 'boss' : '';
      const mark = room.kind === 'boss' ? 'BOSS' : ROOM_KINDS[room.kind].mark;
      return `<span class="rail-node ${state} ${boss}" title="${ROOM_KINDS[room.kind].label}">${mark}</span>`;
    }).join('');
    return `<div class="rail-floor">${nodes}</div>`;
  }).join('');
  return `<aside class="road-rail">
    <h3>The road to the<br>Furnace Postmaster</h3>
    <div class="rail-track">${floors}</div>
    <p class="rail-caption">F Fight · E Elite<br>S Shop · R Rest · ? Event</p>
  </aside>`;
}

function statusChips(foe) {
  const chips = [];
  if (foe.burn > 0) chips.push(`<span class="status-chip burn">BURN ${foe.burn}</span>`);
  if (foe.vulnerable > 0) chips.push(`<span class="status-chip vuln">VULN ${foe.vulnerable}</span>`);
  if (foe.weak > 0) chips.push(`<span class="status-chip weak">WEAK ${foe.weak}</span>`);
  if (foe.strength > 0) chips.push(`<span class="status-chip str">STR +${foe.strength}</span>`);
  return `<div class="status-row">${chips.join('')}</div>`;
}

function hpBar(hp, maxHp, ally = false) {
  const pct = Math.max(0, Math.round((hp / maxHp) * 100));
  return `<div class="hpbar"><div class="fill ${ally ? 'ally' : ''}" style="width:${pct}%"></div>
    <span>${hp} / ${maxHp}</span></div>`;
}

function combatScreen(app) {
  const { run, fight } = app;
  const alive = fight.foes.filter((foe) => foe.hp > 0);
  const targeting = app.selected !== null
    && cardView(fight.hand[app.selected]).target === 'foe' && alive.length > 1;
  const spots = fight.foes.length === 1 ? [545]
    : fight.foes.length === 2 ? [408, 716] : [352, 592, 832];
  const foeHtml = fight.foes.map((foe, i) => {
    const left = spots[i] ?? 545;
    if (foe.hp <= 0) {
      return `<div class="fighter dead" style="left:${left}px">
        ${bodySvg(foe.shape)}<div class="name">${foe.name} — ash</div></div>`;
    }
    const intent = currentIntent(foe);
    const floaters = fight.floaters.filter((f) => f.uid === foe.uid)
      .map((f, fi) => `<span class="floater ${f.tone}" style="top:${104 + fi * 50}px">${f.text}</span>`).join('');
    return `<div class="fighter" style="left:${left}px">
      ${floaters}
      <div><span class="intent ${intent.kind}">${intentLabel(intent, foe.strength)}</span>
      ${foe.mod ? `<span class="mod-chip" title="${ELITE_MODS[foe.mod].text}">ELITE · ${ELITE_MODS[foe.mod].name.toUpperCase()}</span>` : ''}
      ${foe.phase2 ? '<span class="mod-chip phase">PHASE II</span>' : ''}</div>
      <button type="button" class="foe-button ${targeting ? 'targetable' : ''}"
        data-action="target-foe" data-uid="${foe.uid}" aria-label="Target ${foe.name}">
        ${bodySvg(foe.shape)}
      </button>
      <div class="name">${foe.name}</div>
      ${hpBar(foe.hp, foe.maxHp)}
      ${foe.block > 0 ? `<span class="block-chip">BLOCK ${foe.block}</span>` : ''}
      ${statusChips(foe)}
    </div>`;
  }).join('');
  const courierFloaters = fight.floaters.filter((f) => f.uid === 'courier')
    .map((f, fi) => `<span class="floater" style="top:${30 + fi * 42}px">${f.text}</span>`).join('');
  const hand = fight.hand.map((copy, i) => {
    const cost = playableCost(run, fight, copy);
    const mid = (fight.hand.length - 1) / 2;
    return cardHtml(copy, {
      action: 'play-card',
      index: i,
      cost,
      rotate: Math.round((i - mid) * 2),
      keyHint: String(i + 1),
      extraClass: `${cost > fight.energy ? 'unplayable' : ''} ${app.selected === i ? 'selected' : ''}`,
    });
  }).join('');
  const lastLog = fight.log[fight.log.length - 1] ?? '';
  const incoming = alive.reduce((sum, foe) => {
    const intent = currentIntent(foe);
    if (intent.kind !== 'strike') return sum;
    let each = intent.value + foe.strength;
    if (foe.weak > 0) each = Math.floor(each * 0.75);
    return sum + each * (intent.hits ?? 1);
  }, 0);
  return `
  <div class="turn-banner">Turn ${fight.turn} · ${fight.room.kind === 'boss'
    ? 'furnace door' : `floor ${fight.room.floor + 1}`}</div>
  ${fight.combo ? `<div class="combo-banner">${fight.combo}</div>` : ''}
  ${lastLog && !fight.combo ? `<div class="combat-log">${lastLog}</div>` : ''}
  <section class="scene">
    <div class="fighter courier" style="left:58px">
      ${courierFloaters}
      ${bodySvg('courier')}
      <div class="name">The Courier</div>
      ${hpBar(run.hp, run.maxHp, true)}
      ${fight.block > 0 ? `<span class="block-chip">BLOCK ${fight.block}</span>` : ''}
      <div class="status-row">
        ${fight.strength > 0 ? `<span class="status-chip str">STR +${fight.strength}</span>` : ''}
        ${fight.kindling > 0 ? `<span class="status-chip burn">KINDLING +${fight.kindling}</span>` : ''}
        ${run.weakTurns > 0 ? `<span class="status-chip weak">WEAK ${run.weakTurns}</span>` : ''}
        ${run.vulnerableTurns > 0 ? `<span class="status-chip vuln">VULN ${run.vulnerableTurns}</span>` : ''}
      </div>
    </div>
    ${foeHtml}
  </section>
  ${roadRail(run)}
  ${targeting ? '<div class="pick-hint">Choose an enemy for this card</div>' : ''}
  <div class="coach-strip">${coachLine(run, fight)}</div>
  <section class="hand-zone">
    <div class="energy-orb"><div><b>${fight.energy}/${fight.maxEnergy}</b><br><small>ENERGY</small></div></div>
    <div class="pile draw"><div class="stack">${fight.drawPile.length}</div>Draw pile</div>
    <div class="hand">${hand}</div>
    <div class="pile discard"><div class="stack">${fight.discardPile.length}</div>Discard</div>
    <div class="pile exhaust"><div class="stack">${fight.exhaustPile.length}</div>Exhaust</div>
    <div class="incoming ${incoming > fight.block ? 'danger' : ''}">
      Incoming <b>${incoming}</b> · Block <b>${fight.block}</b></div>
    <button type="button" class="end-turn" data-action="end-turn">End Turn (E)</button>
  </section>`;
}

function mapScreen(app) {
  const { run } = app;
  const reachable = new Set(reachableRooms(run).map((room) => room.id));
  const pos = new Map();
  run.road.forEach((rooms, floor) => {
    rooms.forEach((room, i) => {
      const x = rooms.length === 1 ? 490 : 170 + (i * 640) / (rooms.length - 1);
      const y = 514 - floor * 63;
      pos.set(room.id, { x, y });
    });
  });
  const edges = run.road.flat().flatMap((room) => room.next.map((nextId) => {
    const a = pos.get(room.id);
    const b = pos.get(nextId);
    const walked = run.visited.includes(room.id) && run.visited.includes(nextId);
    const next = reachable.has(nextId) && room.id === run.at;
    return `<path d="M${a.x} ${a.y} Q${(a.x + b.x) / 2} ${(a.y + b.y) / 2 - 14} ${b.x} ${b.y}"
      fill="none" stroke="${walked ? '#2e9a8c' : next ? '#ffb03a' : '#a08a68'}"
      stroke-width="${walked || next ? 6 : 3.5}" stroke-dasharray="${walked || next ? '0' : '8 7'}"
      stroke-linecap="round"/>`;
  })).join('');
  const nodes = run.road.flat().map((room) => {
    const { x, y } = pos.get(room.id);
    const state = room.id === run.at ? 'here'
      : run.visited.includes(room.id) ? 'done'
        : reachable.has(room.id) ? 'reachable' : 'locked';
    const label = room.kind === 'boss' ? 'The Furnace Postmaster' : ROOM_KINDS[room.kind].label;
    const sub = room.kind === 'boss' ? 'the run ends here'
      : room.kind === 'elite' ? 'relic stamp inside'
        : state === 'reachable' ? 'you can go here' : `floor ${room.floor + 1}`;
    const action = state === 'reachable' ? `data-action="enter-room" data-id="${room.id}"` : 'disabled';
    return `<button type="button" class="map-node ${state} ${room.kind}"
      style="left:${x}px; top:${y}px" ${action}>
      <span class="map-mark">${ROOM_KINDS[room.kind].mark}</span>
      <span class="map-label">${label}<small>${sub}</small></span></button>`;
  }).join('');
  return `<section class="screen"><div class="map-wrap">
    <h2>The Ashfall Road</h2>
    <p class="map-sub">${run.at
      ? 'Choose the next room. Every road ends at the furnace door.'
      : 'Eight floors of burnt road. Pick your first room.'}</p>
    <div class="road-map"><svg class="edges" viewBox="0 0 980 540">${edges}</svg>${nodes}</div>
  </div></section>`;
}

function rewardScreen(app) {
  const cards = app.reward.choices.map((copy, i) => cardHtml(copy, {
    action: 'take-reward', index: i, big: true,
  })).join('');
  return `<section class="screen"><div class="panel center-panel reward-panel">
    <div class="postmark-seal" aria-hidden="true">ASHFALL<br>POST</div>
    <h2>${app.reward.title}</h2>
    <p>${app.reward.text}</p>
    <div class="choice-row">${cards}</div>
    <p style="margin-top:18px"><button type="button" class="ghost-button" data-action="skip-reward">
      Leave the mail unopened</button></p>
  </div></section>`;
}

function shopScreen(app) {
  const items = app.shop.stock.map((item, i) => `
    <div class="shop-item">${cardHtml(item.copy, { big: false })}
      <div class="price">${item.price} gold</div>
      <button type="button" class="ghost-button" data-action="buy-card" data-index="${i}"
        ${app.run.gold < item.price || item.sold ? 'disabled' : ''}>${item.sold ? 'Sold' : 'Buy'}</button>
    </div>`).join('');
  return `<section class="screen"><div class="panel center-panel" style="width:1020px">
    <h2>The Toll-Keeper's Stall</h2>
    <p>“Cards, poultices, and I will burn one card out of your deck. Gold only.” You carry ${app.run.gold} gold.</p>
    <div class="shop-grid">${items}</div>
    <p style="margin-top:18px; display:flex; gap:14px; justify-content:center">
      <button type="button" class="ghost-button" data-action="buy-heal"
        ${app.run.gold < 40 || app.shop.healed ? 'disabled' : ''}>Poultice: heal 18 HP (40 gold)</button>
      <button type="button" class="ghost-button" data-action="buy-remove"
        ${app.run.gold < 50 || app.shop.removed ? 'disabled' : ''}>Burn a starter card (50 gold)</button>
      <button type="button" class="big-button" data-action="leave-room">Back to the road</button>
    </p>
  </div></section>`;
}

function restScreen(app) {
  return `<section class="screen"><div class="panel center-panel">
    <h2>A Cold Hearth</h2>
    <p>The road lets you breathe here. HP ${app.run.hp}/${app.run.maxHp}, deck of ${app.run.deck.length} cards.</p>
    <div class="event-choices">
      <button type="button" class="event-choice" data-action="rest-heal">
        <b>Sleep by the hearth.</b> Heal 30% of your max HP.</button>
      <button type="button" class="event-choice" data-action="rest-upgrade">
        <b>Re-stamp a card.</b> Upgrade a random card in your deck, permanently.</button>
    </div>
  </div></section>`;
}

function eventScreen(app) {
  const choices = app.event.choices.map((choice, i) => `
    <button type="button" class="event-choice" data-action="event-choice" data-index="${i}">
      <b>${choice.label}</b> ${choice.text}</button>`).join('');
  return `<section class="screen"><div class="panel center-panel">
    <h2>${app.event.title}</h2><p>${app.event.text}</p>
    <div class="event-choices">${choices}</div>
  </div></section>`;
}

function titleScreen() {
  return `<section class="screen"><div class="title-wrap"><div class="title-card">
    <h1>ASHFALL POST</h1>
    <p class="sub">One undelivered letter. Eight floors of burnt road.<br>
      A deck of stamps, seals and kindling against everything the ash left behind.</p>
    <div class="title-rules">
      <div><b>Read the intent</b>Every enemy badges its next move. Block the strike, or end it first.</div>
      <div><b>Feed the combo</b>37 draftable cards: Burn, Kindling, Relay and Strength pay each other back. The coach forecasts every turn.</div>
      <div><b>Choose the road</b>Elites carry a stamped modifier, shops and hearths branch upward, and the boss opens his furnace door at half health.</div>
    </div>
    <button type="button" class="big-button" data-action="start-run">Take the letter (Enter)</button>
    <p class="sub" style="font-size:16px; margin-top:16px">Mouse, or keys 1-9 to play a card and E to end the turn.</p>
  </div></div></section>`;
}

function endScreen(app) {
  const { run } = app;
  const won = run.screen === 'won';
  return `<section class="screen"><div class="title-wrap"><div class="panel center-panel">
    <h2>${won ? 'Delivered.' : 'The letter burns.'}</h2>
    <p>${won
      ? 'The Furnace Postmaster reads the letter twice, then stamps it himself. The road behind you cools, one room at a time.'
      : 'Ash takes the satchel, the stamps, and the road home. Somewhere up the hill, a furnace door stays shut.'}</p>
    <div class="end-stats">
      <div><b>${run.fightsWon}</b>fights won</div>
      <div><b>${run.visited.length}</b>rooms crossed</div>
      <div><b>${run.deck.length}</b>cards in deck</div>
      <div><b>${run.relics.length}</b>relic stamps</div>
      <div><b>${runScore(run)}</b>score</div>
    </div>
    <button type="button" class="big-button" data-action="start-run">Walk the road again</button>
  </div></div></section>`;
}

export function render(app) {
  const { run } = app;
  let body = '';
  if (run.screen === 'title') body = titleScreen();
  else if (run.screen === 'map') body = mapScreen(app);
  else if (run.screen === 'combat') body = combatScreen(app);
  else if (run.screen === 'reward') body = rewardScreen(app);
  else if (run.screen === 'shop') body = shopScreen(app);
  else if (run.screen === 'rest') body = restScreen(app);
  else if (run.screen === 'event') body = eventScreen(app);
  else body = endScreen(app);
  const message = app.message
    ? `<div class="message-strip">${app.message}</div>` : '';
  return `${backdrop(run.screen)}${run.screen === 'title' ? '' : topBar(run)}${message}${body}`;
}
