// Boot and input for Ashfall Post. Owns the app state, turns clicks and
// keys into calls on combat.js and run.js, and decides what a won fight
// pays: gold, a draft of three cards, and a relic stamp from an elite.

import { REWARD_POOL, RELICS, cardView } from './cards.js';
import { endTurn, playCard, startFight } from './combat.js';
import { newRun, roomById, shuffle } from './run.js';
import { render } from './view.js';
import { sfx } from './audio.js';
import { stageShot } from './shots.js';

const stage = document.getElementById('stage');
const app = {
  run: newRun(Date.now() % 2147483647),
  fight: null,
  selected: null,
  reward: null,
  shop: null,
  event: null,
  message: '',
  messageTimer: 0,
};

function draw() {
  stage.innerHTML = render(app);
}

function say(text) {
  app.message = text;
  clearTimeout(app.messageTimer);
  app.messageTimer = setTimeout(() => { app.message = ''; draw(); }, 2600);
}

function startRun(seed) {
  app.run = newRun(seed ?? (Date.now() % 2147483647));
  app.run.screen = 'map';
  app.fight = null;
  app.selected = null;
  draw();
}

function draftChoices(count = 3) {
  const pool = shuffle(REWARD_POOL, app.run.rng);
  const weighted = [];
  for (const id of pool) {
    const rarity = cardView({ id, up: false }).rarity;
    weighted.push(id);
    if (rarity === 'common') weighted.push(id, id);
  }
  const picked = [];
  for (const id of shuffle(weighted, app.run.rng)) {
    if (!picked.includes(id)) picked.push(id);
    if (picked.length === count) break;
  }
  return picked.map((id) => ({ id, up: false }));
}

function grantRelic() {
  const missing = Object.keys(RELICS).filter((id) => !app.run.relics.includes(id));
  if (missing.length === 0) return null;
  const id = missing[Math.floor(app.run.rng() * missing.length)];
  app.run.relics.push(id);
  if (id === 'spareSatchel') app.run.gold += 25;
  return RELICS[id];
}

function enterRoom(id) {
  const run = app.run;
  const room = roomById(run, id);
  run.at = id;
  run.visited.push(id);
  sfx.step();
  if (room.kind === 'fight' || room.kind === 'elite' || room.kind === 'boss') {
    app.fight = startFight(run, room);
    app.selected = null;
    run.screen = 'combat';
  } else if (room.kind === 'shop') {
    app.shop = {
      healed: false,
      removed: false,
      stock: draftChoices(3).map((copy) => ({
        copy,
        price: 45 + Math.floor(run.rng() * 40),
        sold: false,
      })),
    };
    run.screen = 'shop';
  } else if (room.kind === 'rest') {
    run.screen = 'rest';
  } else {
    app.event = makeEvent();
    run.screen = 'event';
  }
  draw();
}

function makeEvent() {
  const events = [
    {
      title: 'The Undelivered Cart',
      text: 'A mail cart sits axle-deep in ash, sacks still tied. Something in the largest sack is warm.',
      choices: [
        { label: 'Open the warm sack.', text: 'Gain a random card and 20 gold.', apply: () => {
          app.run.deck.push(draftChoices(1)[0]); app.run.gold += 20; return 'A card and a purse of toll coins.';
        } },
        { label: 'Leave it tied.', text: 'Heal 8 HP in the cart shade.', apply: () => {
          app.run.hp = Math.min(app.run.maxHp, app.run.hp + 8); return 'A quiet hour. The ash settles.';
        } },
      ],
    },
    {
      title: 'The Toll Bell',
      text: 'A bell on a post, green with age. The road rule, painted under it: ring once, pay in blood or gold.',
      choices: [
        { label: 'Ring it. Pay 8 HP.', text: 'Gain a relic stamp.', apply: () => {
          app.run.hp = Math.max(1, app.run.hp - 8);
          const relic = grantRelic();
          return relic ? `The bell tolls. ${relic.name} is yours.` : 'The bell tolls over an empty road.';
        } },
        { label: 'Ring it. Pay 60 gold.', text: 'Upgrade two random cards.', apply: () => {
          if (app.run.gold < 60) return 'Not enough gold. The bell stays silent.';
          app.run.gold -= 60;
          upgradeRandom(); upgradeRandom();
          return 'Two cards come back re-stamped and heavier.';
        } },
        { label: 'Walk on.', text: 'Nothing happens.', apply: () => 'The bell watches you pass.' },
      ],
    },
    {
      title: 'A Letter With Your Name',
      text: 'Pinned to a burnt signpost, addressed to the courier, in the courier\'s own hand. It is dated tomorrow.',
      choices: [
        { label: 'Read it.', text: 'Lose 5 HP. Draw strength: gain a rare card.', apply: () => {
          app.run.hp = Math.max(1, app.run.hp - 5);
          const rare = ['deadLetter', 'lastDelivery', 'coalHeart', 'secondWind'];
          app.run.deck.push({ id: rare[Math.floor(app.run.rng() * rare.length)], up: false });
          return 'You do not remember writing the warning. You keep it anyway.';
        } },
        { label: 'Burn it unread.', text: 'Gain 35 gold from the signpost cache.', apply: () => {
          app.run.gold += 35; return 'Some mail is better ash. The cache pays for the road.';
        } },
      ],
    },
  ];
  return events[Math.floor(app.run.rng() * events.length)];
}

function upgradeRandom() {
  const candidates = app.run.deck.filter((copy) => !copy.up);
  if (candidates.length === 0) return null;
  const copy = candidates[Math.floor(app.run.rng() * candidates.length)];
  copy.up = true;
  return cardView(copy).name;
}

function afterFight() {
  const { run, fight } = app;
  if (fight.over === 'lost') {
    run.screen = 'lost';
    sfx.lose();
    draw();
    return;
  }
  sfx.win();
  if (fight.room.kind === 'boss') {
    run.screen = 'won';
    draw();
    return;
  }
  const gold = 18 + Math.floor(run.rng() * 18)
    + (run.relics.includes('spareSatchel') ? 5 : 0);
  run.gold += gold;
  let relicText = '';
  if (fight.room.kind === 'elite') {
    const relic = grantRelic();
    if (relic) relicText = ` The elite drops a relic stamp: ${relic.name} — ${relic.text}`;
  }
  app.reward = {
    title: 'The road pays out',
    text: `+${gold} gold.${relicText} Draft one card into your deck, or leave the mail unopened.`,
    choices: draftChoices(3),
  };
  run.screen = 'reward';
  draw();
}

function tryPlay(index, targetUid = null) {
  const { run, fight } = app;
  const copy = fight.hand[index];
  if (!copy) return;
  const view = cardView(copy);
  const alive = fight.foes.filter((foe) => foe.hp > 0);
  if (view.target === 'foe' && alive.length > 1 && !targetUid) {
    app.selected = app.selected === index ? null : index;
    sfx.card();
    draw();
    return;
  }
  const result = playCard(run, fight, index, targetUid);
  if (!result.ok) {
    say(result.why);
    draw();
    return;
  }
  app.selected = null;
  if (view.kind === 'attack') sfx.stamp();
  else if (view.fx.block) sfx.block();
  else sfx.card();
  if (fight.over) afterFight();
  else draw();
}

const actions = {
  'start-run': () => startRun(),
  'enter-room': (el) => enterRoom(el.dataset.id),
  'play-card': (el) => tryPlay(Number(el.dataset.index)),
  'target-foe': (el) => {
    if (app.selected !== null) tryPlay(app.selected, el.dataset.uid);
  },
  'end-turn': () => {
    const before = app.run.hp;
    endTurn(app.run, app.fight);
    app.selected = null;
    if (app.run.hp < before) sfx.hurt();
    if (app.fight.over) afterFight();
    else draw();
  },
  'take-reward': (el) => {
    const copy = app.reward.choices[Number(el.dataset.index)];
    app.run.deck.push(copy);
    say(`${cardView(copy).name} joins the deck (${app.run.deck.length} cards).`);
    app.run.screen = 'map';
    draw();
  },
  'skip-reward': () => { app.run.screen = 'map'; draw(); },
  'buy-card': (el) => {
    const item = app.shop.stock[Number(el.dataset.index)];
    if (item.sold || app.run.gold < item.price) return;
    app.run.gold -= item.price;
    item.sold = true;
    app.run.deck.push(item.copy);
    sfx.coin();
    say(`${cardView(item.copy).name} bought.`);
    draw();
  },
  'buy-heal': () => {
    if (app.run.gold < 40 || app.shop.healed) return;
    app.run.gold -= 40;
    app.shop.healed = true;
    app.run.hp = Math.min(app.run.maxHp, app.run.hp + 18);
    sfx.coin();
    draw();
  },
  'buy-remove': () => {
    if (app.run.gold < 50 || app.shop.removed) return;
    const index = app.run.deck.findIndex(
      (copy) => cardView(copy).rarity === 'starter',
    );
    if (index < 0) { say('No starter card left to burn.'); draw(); return; }
    app.run.gold -= 50;
    app.shop.removed = true;
    const [gone] = app.run.deck.splice(index, 1);
    say(`${cardView(gone).name} burns. The deck runs leaner.`);
    draw();
  },
  'leave-room': () => { app.run.screen = 'map'; draw(); },
  'rest-heal': () => {
    const heal = Math.round(app.run.maxHp * 0.3);
    app.run.hp = Math.min(app.run.maxHp, app.run.hp + heal);
    say(`You sleep. +${heal} HP.`);
    app.run.screen = 'map';
    draw();
  },
  'rest-upgrade': () => {
    const name = upgradeRandom();
    say(name ? `${name} is re-stamped, permanently stronger.` : 'Every card already carries its best stamp.');
    app.run.screen = 'map';
    draw();
  },
  'event-choice': (el) => {
    const choice = app.event.choices[Number(el.dataset.index)];
    const result = choice.apply();
    say(result);
    app.run.screen = 'map';
    draw();
  },
};

stage.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const action = actions[el.dataset.action];
  if (action) action(el);
});

document.addEventListener('keydown', (event) => {
  const { run } = app;
  if (run.screen === 'title' && event.key === 'Enter') startRun();
  if (run.screen !== 'combat') return;
  if (event.key === 'e' || event.key === 'E') actions['end-turn']();
  const index = Number(event.key) - 1;
  if (index >= 0 && index < app.fight.hand.length) tryPlay(index);
  if (event.key === 'Escape') { app.selected = null; draw(); }
});

// Screenshot staging (?shot=cover|map|reward|boss) builds a real mid-run
// state through the same rules, then hands it to the normal renderer.
const shot = new URLSearchParams(location.search).get('shot');
if (shot) {
  stageShot(app, shot, { startRun, enterRoom, draftChoices, draw });
} else {
  draw();
}
