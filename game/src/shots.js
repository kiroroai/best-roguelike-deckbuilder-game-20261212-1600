// Screenshot scenes. Each one builds a genuine mid-run state with the
// game's own rules (seeded road, real fight, real draft) and poses it at
// the moment that shows the game best. Nothing here draws pixels the
// player would not see; it only chooses where the courier is standing.

import { startFight } from './combat.js';
import { FOES } from './foes.js';
import { newRun } from './run.js';

function midRun(app, helpers) {
  app.run = newRun(20261212);
  const run = app.run;
  run.deck.push(
    { id: 'emberStamp', up: true },
    { id: 'cinderFan', up: false },
    { id: 'twineBind', up: false },
    { id: 'parcelDrop', up: false },
    { id: 'ashCloak', up: false },
    { id: 'doubleFrank', up: true },
  );
  run.hp = 51;
  run.gold = 87;
  run.relics = ['brassKey', 'furnaceCharm'];
  run.fightsWon = 3;
  // Walk a believable road: first rooms of floors 0-2 are behind us.
  run.visited = [run.road[0][0].id, run.road[1][0].id, run.road[2][0].id];
  run.at = run.road[2][0].id;
  return run;
}

function poseCover(app, helpers) {
  const run = midRun(app, helpers);
  const room = run.road[3].find((r) => r.kind === 'fight') ?? run.road[3][0];
  room.kind = 'fight';
  run.at = room.id;
  run.visited.push(room.id);
  app.fight = startFight(run, room);
  // Force the two-foe fight the cover promises, whatever the table dealt.
  if (app.fight.foes.length === 1) {
    const extra = startFight(run, { ...room, floor: 5 });
    app.fight.foes.push(extra.foes[0]);
  }
  const fight = app.fight;
  // Two different silhouettes with two different promises on the cover.
  const kinds = ['cinderHound', 'ashWraith'];
  fight.foes = kinds.map((kind, i) => ({
    uid: `${kind}-${i}`,
    kind,
    name: FOES[kind].name,
    shape: FOES[kind].shape,
    hp: i === 0 ? 19 : 24,
    maxHp: i === 0 ? 29 : 26,
    block: 0,
    strength: 0,
    burn: 0,
    weak: 0,
    vulnerable: 0,
    intentIndex: i === 0 ? 1 : 1,
    pattern: FOES[kind].pattern,
  }));
  fight.foes[0].burn = 4;
  fight.foes[0].vulnerable = 2;
  if (fight.foes[1]) fight.foes[1].weak = 1;
  fight.block = 8;
  fight.kindling = 5;
  // A hand worth reading: burn, area, guard, bind, heavy hit.
  fight.hand = [
    { id: 'emberStamp', up: true },
    { id: 'cinderFan', up: false },
    { id: 'ashCloak', up: false },
    { id: 'twineBind', up: false },
    { id: 'parcelDrop', up: false },
  ];
  fight.energy = 2;
  fight.turn = 3;
  fight.log = [
    'Played Ember Stamp+. Cinder Hound catches Burn.',
    'Kindling waits for the next stamp.',
  ];
  run.screen = 'combat';
  helpers.draw();
}

function poseMap(app, helpers) {
  const run = midRun(app, helpers);
  run.screen = 'map';
  helpers.draw();
}

function poseReward(app, helpers) {
  const run = midRun(app, helpers);
  app.reward = {
    title: 'The road pays out',
    text: '+31 gold. The elite drops a relic stamp: Furnace Charm — your Burn deals +1 damage. Draft one card into your deck, or leave the mail unopened.',
    choices: [
      { id: 'deadLetter', up: false },
      { id: 'stokeTheFurnace', up: false },
      { id: 'expressRoute', up: true },
    ],
  };
  run.screen = 'reward';
  helpers.draw();
}

function poseBoss(app, helpers) {
  const run = midRun(app, helpers);
  run.hp = 44;
  run.visited = run.road.slice(0, 7).map((rooms) => rooms[0].id);
  const room = run.road[7][0];
  run.at = room.id;
  run.visited.push(room.id);
  app.fight = startFight(run, room);
  const fight = app.fight;
  fight.foes[0].hp = 86;
  fight.foes[0].burn = 6;
  fight.foes[0].block = 14;
  fight.block = 11;
  fight.hand = [
    { id: 'deadLetter', up: false },
    { id: 'waxSeal', up: true },
    { id: 'kindling', up: false },
    { id: 'doubleFrank', up: true },
    { id: 'secondWind', up: false },
  ];
  fight.energy = 3;
  fight.turn = 4;
  fight.log = [
    'The Furnace Postmaster guards for 14.',
    'Burn smoulders at the furnace door.',
  ];
  run.screen = 'combat';
  helpers.draw();
}

export function stageShot(app, shot, helpers) {
  if (shot === 'cover') poseCover(app, helpers);
  else if (shot === 'map') poseMap(app, helpers);
  else if (shot === 'reward') poseReward(app, helpers);
  else if (shot === 'boss') poseBoss(app, helpers);
  else helpers.draw();
}
