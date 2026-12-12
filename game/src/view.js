// Every screen of Ashfall Post as DOM. The view reads the run and the
// fight and prints them; it never changes them. Buttons carry data-action
// attributes and main.js owns what a click means, so the rules live in
// combat.js and run.js and the pictures live here.

import { cardView, RELICS } from './cards.js';
import { currentIntent, playableCost } from './combat.js';
import { intentLabel } from './foes.js';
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
};

const BODIES = {
  courier: {
    w: 150, h: 210, fill: '#2e4a4a',
    path: 'M52 52 Q75 38 98 52 L106 128 L92 128 L88 196 L72 196 L66 140 L58 196 L42 196 L46 126 L38 74 Q42 58 52 52 Z M98 60 L128 92 L120 102 L96 82 Z M40 62 L18 104 L28 110 L44 84 Z',
    extra: '<circle cx="75" cy="24" r="17" fill="#2e4a4a" stroke="#120d09" stroke-width="4"/><path d="M54 16 Q75 2 96 16 L96 22 L54 22 Z" fill="#c99327" stroke="#120d09" stroke-width="3"/><rect x="96" y="86" width="34" height="26" rx="4" fill="#c99327" stroke="#211a14" stroke-width="3"/><path d="M96 92 L113 104 L130 92" fill="none" stroke="#211a14" stroke-width="3"/><circle cx="20" cy="116" r="11" fill="#ffb03a" stroke="#5d2408" stroke-width="3"/>',
  },
  hound: {
    w: 190, h: 150, fill: '#4a2c1c',
    path: 'M28 78 Q24 44 62 38 L118 34 Q150 30 168 8 L182 16 Q176 44 152 54 L150 92 L138 92 L134 62 L78 66 L70 96 L56 96 L52 70 Q34 92 28 78 Z M40 40 Q22 22 10 30 Q20 52 36 54 Z',
    extra: '<circle cx="164" cy="24" r="5" fill="#ffb03a"/><path d="M150 48 L158 58 L166 48" fill="#f3e7cf"/>',
  },
  wraith: {
    w: 150, h: 205, fill: '#5d6b7a',
    path: 'M75 10 Q112 22 110 74 L116 178 L96 158 L82 186 L68 158 L52 184 L42 156 L34 176 L40 74 Q38 22 75 10 Z',
    extra: '<circle cx="60" cy="58" r="7" fill="#17120e"/><circle cx="90" cy="58" r="7" fill="#17120e"/><ellipse cx="75" cy="86" rx="9" ry="14" fill="#17120e"/>',
  },
  golem: {
    w: 200, h: 215, fill: '#33291f',
    path: 'M58 30 L142 30 L158 66 L186 84 L178 150 L152 146 L148 205 L112 205 L100 156 L88 205 L52 205 L48 146 L22 150 L14 84 L42 66 Z',
    extra: '<circle cx="82" cy="56" r="6" fill="#ffb03a"/><circle cx="118" cy="56" r="6" fill="#ffb03a"/><path d="M70 96 L96 118 L84 146 M126 90 L112 122 L130 150" stroke="#d9551e" stroke-width="5" fill="none"/>',
  },
  troll: {
    w: 190, h: 215, fill: '#4c5a36',
    path: 'M48 70 Q95 44 142 70 L156 150 L128 156 L124 205 L98 205 L92 160 L78 205 L52 205 L56 152 L30 142 Z',
    extra: '<circle cx="95" cy="36" r="26" fill="#4c5a36" stroke="#120d09" stroke-width="4"/><circle cx="84" cy="38" r="5" fill="#17120e"/><circle cx="106" cy="38" r="5" fill="#17120e"/><path d="M78 56 Q95 66 112 56 L106 68 L98 58 L90 68 L84 58 Z" fill="#f3e7cf"/><rect x="126" y="96" width="44" height="30" rx="4" fill="#c99327" stroke="#211a14" stroke-width="3"/>',
  },
  imp: {
    w: 130, h: 160, fill: '#a83c12',
    path: 'M34 18 L50 38 L26 44 Z M96 18 L80 38 L104 44 Z M44 74 Q65 60 86 74 L92 122 L78 122 L76 152 L62 152 L56 126 L48 152 L36 152 L40 120 L28 96 Z',
    extra: '<circle cx="65" cy="40" r="20" fill="#a83c12" stroke="#120d09" stroke-width="4"/><circle cx="56" cy="38" r="4.5" fill="#ffe9b8"/><circle cx="74" cy="38" r="4.5" fill="#ffe9b8"/><path d="M92 96 Q118 88 112 64" stroke="#a83c12" stroke-width="7" fill="none"/><path d="M112 52 Q122 64 112 74 Q102 64 112 52 Z" fill="#ffb03a"/>',
  },
  postmaster: {
    w: 196, h: 205, fill: '#3a1d12',
    path: 'M70 44 L160 44 L160 22 L70 22 Z M58 44 L172 44 L172 58 L58 58 Z M58 108 Q115 82 172 108 L186 196 L150 202 L146 232 L118 232 L110 176 L96 232 L68 232 L72 198 L40 190 Z',
    extra: '<circle cx="115" cy="82" r="24" fill="#e8c39a" stroke="#120d09" stroke-width="4"/><circle cx="102" cy="80" r="5" fill="#ffb03a"/><circle cx="128" cy="80" r="5" fill="#ffb03a"/><rect x="88" y="128" width="54" height="40" rx="5" fill="#17120e" stroke="#d9551e" stroke-width="3"/><path d="M100 156 Q115 134 130 156 Q115 166 100 156 Z" fill="#ffb03a"/>',
  },
};

function glyphSvg(name, size = 58) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">
    <path d="${GLYPHS[name] ?? GLYPHS.stamp}" fill="rgba(243,231,207,.92)" stroke="#211a14" stroke-width="2.4" stroke-linejoin="round"/></svg>`;
}

function bodySvg(shape) {
  const body = BODIES[shape] ?? BODIES.hound;
  return `<svg class="body" width="${body.w}" height="${body.h}" viewBox="0 0 ${body.w} ${body.h}" aria-hidden="true">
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
    <span class="art">${glyphSvg(view.glyph, options.big ? 84 : 58)}</span>
    <span class="kind-line">${view.kind.toUpperCase()}${view.rarity === 'rare' ? ' · RARE' : ''}</span>
    <span class="rules">${view.text}</span>
    ${options.keyHint ? `<span class="key-hint">${options.keyHint}</span>` : ''}
  </button>`;
}

function backdrop() {
  return `<svg class="hills" viewBox="0 0 1280 330" preserveAspectRatio="none" aria-hidden="true">
    <path d="M0 210 L180 120 L330 190 L520 70 L700 170 L880 60 L1040 160 L1280 90 L1280 330 L0 330 Z" fill="#241a10"/>
    <path d="M0 270 L240 200 L470 258 L720 180 L980 252 L1280 200 L1280 330 L0 330 Z" fill="#171008"/>
    <path d="M880 60 L912 118 L848 118 Z" fill="#0f0a06"/>
    <circle cx="880" cy="52" r="10" fill="#d9551e" opacity="0.85"/>
  </svg>`;
}

function topBar(run) {
  const relics = run.relics
    .map((id) => `<span class="relic-chip" title="${RELICS[id].text}">${RELICS[id].name}</span>`)
    .join('');
  return `<header class="topbar">
    <span class="brand">ASHFALL POST</span>
    <span class="stat hp">HP <b>${run.hp}/${run.maxHp}</b></span>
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
    ${floors}
    <p class="rail-caption">F fight · E elite<br>S shop · R rest · ? event<br>B the boss door</p>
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
  const foeHtml = fight.foes.map((foe, i) => {
    const left = 470 + i * 235 - (fight.foes.length - 1) * 60;
    if (foe.hp <= 0) {
      return `<div class="fighter" style="left:${left}px; opacity:.35">
        ${bodySvg(foe.shape)}<div class="name">${foe.name} — ash</div></div>`;
    }
    const intent = currentIntent(foe);
    const floaters = fight.floaters.filter((f) => f.uid === foe.uid)
      .map((f) => `<span class="floater ${f.tone}">${f.text}</span>`).join('');
    return `<div class="fighter" style="left:${left}px">
      ${floaters}
      <div><span class="intent ${intent.kind}">${intentLabel(intent, foe.strength)}</span></div>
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
    .map((f) => `<span class="floater">${f.text}</span>`).join('');
  const hand = fight.hand.map((copy, i) => {
    const cost = playableCost(run, fight, copy);
    const mid = (fight.hand.length - 1) / 2;
    return cardHtml(copy, {
      action: 'play-card',
      index: i,
      cost,
      rotate: Math.round((i - mid) * 3),
      keyHint: String(i + 1),
      extraClass: `${cost > fight.energy ? 'unplayable' : ''} ${app.selected === i ? 'selected' : ''}`,
    });
  }).join('');
  const log = fight.log.slice(-3).map((line) => `<div>${line}</div>`).join('');
  const incoming = alive.reduce((sum, foe) => {
    const intent = currentIntent(foe);
    if (intent.kind !== 'strike') return sum;
    let each = intent.value + foe.strength;
    if (foe.weak > 0) each = Math.floor(each * 0.75);
    return sum + each * (intent.hits ?? 1);
  }, 0);
  return `
  <div class="turn-banner">Turn ${fight.turn} — ${fight.room.kind === 'boss'
    ? 'the furnace door' : `floor ${fight.room.floor + 1} of the road`}</div>
  <section class="scene">
    <div class="fighter" style="left:150px">
      ${courierFloaters}
      ${bodySvg('courier')}
      <div class="name">The Courier</div>
      ${hpBar(run.hp, run.maxHp, true)}
      ${fight.block > 0 ? `<span class="block-chip">BLOCK ${fight.block}</span>` : ''}
      <div class="status-row">
        ${fight.kindling > 0 ? `<span class="status-chip burn">KINDLING +${fight.kindling}</span>` : ''}
        ${run.weakTurns > 0 ? `<span class="status-chip weak">WEAK ${run.weakTurns}</span>` : ''}
        ${run.vulnerableTurns > 0 ? `<span class="status-chip vuln">VULN ${run.vulnerableTurns}</span>` : ''}
      </div>
    </div>
    ${foeHtml}
    <div class="combat-log">${log}</div>
  </section>
  ${roadRail(run)}
  ${targeting ? '<div class="pick-hint">Choose an enemy for this card</div>' : ''}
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
      const x = rooms.length === 1 ? 490 : 180 + (i * 620) / (rooms.length - 1);
      const y = 512 - floor * 62;
      pos.set(room.id, { x, y });
    });
  });
  const edges = run.road.flat().flatMap((room) => room.next.map((nextId) => {
    const a = pos.get(room.id);
    const b = pos.get(nextId);
    const walked = run.visited.includes(room.id) && run.visited.includes(nextId);
    return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"
      stroke="${walked ? '#1f6f6a' : '#8a7a63'}" stroke-width="${walked ? 5 : 3}"
      stroke-dasharray="${walked ? '0' : '7 6'}"/>`;
  })).join('');
  const nodes = run.road.flat().map((room) => {
    const { x, y } = pos.get(room.id);
    const state = room.id === run.at ? 'here'
      : run.visited.includes(room.id) ? 'done'
        : reachable.has(room.id) ? 'reachable' : 'locked';
    const label = room.kind === 'boss' ? 'The Furnace Postmaster' : ROOM_KINDS[room.kind].label;
    const sub = room.kind === 'boss' ? 'the run ends here'
      : room.kind === 'elite' ? 'relic stamp inside'
        : `floor ${room.floor + 1}`;
    const action = state === 'reachable' ? `data-action="enter-room" data-id="${room.id}"` : 'disabled';
    return `<button type="button" class="map-node ${state} ${room.kind}"
      style="left:${x}px; top:${y}px" ${action}>${label}<small>${sub}</small></button>`;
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
  return `<section class="screen"><div class="panel center-panel">
    <h2>${app.reward.title}</h2>
    <p>${app.reward.text}</p>
    <div class="choice-row">${cards}</div>
    <p style="margin-top:20px"><button type="button" class="ghost-button" data-action="skip-reward">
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
      <div><b>Build the deck</b>Draft a card after each fight. Elites drop relic stamps with new rules.</div>
      <div><b>Choose the road</b>Shops, hearths and strange events branch upward to the boss door.</div>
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
  return `${backdrop()}${run.screen === 'title' ? '' : topBar(run)}${message}${body}`;
}
