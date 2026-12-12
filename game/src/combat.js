// The turn engine. One fight: a draw pile, a hand, a discard pile, an
// exhaust pile, three energy a turn, and enemies whose intent badge is
// the move they will make when the courier ends the turn. Statuses bend
// the arithmetic: Burn smoulders at the end of the enemy turn, Vulnerable
// makes hits land half again as hard, Weak makes them land soft, and
// Kindling waits in the courier's hand for the next stamp.

import { cardView } from './cards.js';
import { FOES, fightFor } from './foes.js';
import { shuffle } from './run.js';

export function startFight(run, room) {
  const kinds = fightFor(room.kind, room.floor, run.rng);
  const foes = kinds.map((kind, i) => {
    const def = FOES[kind];
    const hp = def.hp[0] + Math.floor(run.rng() * (def.hp[1] - def.hp[0] + 1));
    return {
      uid: `${kind}-${i}`,
      kind,
      name: def.name,
      shape: def.shape,
      hp,
      maxHp: hp,
      block: 0,
      strength: 0,
      burn: 0,
      weak: 0,
      vulnerable: 0,
      intentIndex: Math.floor(run.rng() * def.pattern.length),
      pattern: def.pattern,
    };
  });
  const fight = {
    room,
    foes,
    drawPile: shuffle(run.deck.map((copy) => ({ ...copy })), run.rng),
    hand: [],
    discardPile: [],
    exhaustPile: [],
    energy: 0,
    maxEnergy: 3,
    block: run.relics.includes('brassKey') ? 6 : 0,
    kindling: 0,
    thorns: 0,
    powers: [],
    turn: 0,
    playedThisFight: 0,
    log: [],
    floaters: [],
    combo: '',
    over: null,
  };
  beginTurn(run, fight, true);
  return fight;
}

export function currentIntent(foe) {
  return foe.pattern[foe.intentIndex % foe.pattern.length];
}

export function beginTurn(run, fight, first = false) {
  fight.turn += 1;
  fight.block = first ? fight.block : 0;
  fight.kindling = 0;
  fight.thorns = 0;
  fight.combo = '';
  fight.maxEnergy = 3 + (fight.powers.includes('energy') ? 1 : 0);
  fight.energy = fight.maxEnergy;
  const stoke = fight.powers.find((power) => power.startsWith('stoke'));
  if (stoke && fight.foes.some((foe) => foe.hp > 0)) {
    const alive = fight.foes.filter((foe) => foe.hp > 0);
    const target = alive[Math.floor(run.rng() * alive.length)];
    target.burn += stoke === 'stoke3' ? 3 : 2;
    fight.log.push(`The furnace stokes: ${target.name} catches Burn.`);
  }
  const extra = first && run.relics.includes('redString') ? 1 : 0;
  drawCards(run, fight, 5 + extra);
}

export function drawCards(run, fight, count) {
  for (let i = 0; i < count; i += 1) {
    if (fight.drawPile.length === 0) {
      if (fight.discardPile.length === 0) return;
      fight.drawPile = shuffle(fight.discardPile, run.rng);
      fight.discardPile = [];
      fight.log.push('The discard pile is shuffled back into the deck.');
    }
    fight.hand.push(fight.drawPile.pop());
  }
}

export function playableCost(run, fight, copy) {
  const view = cardView(copy);
  if (fight.playedThisFight === 0 && run.relics.includes('sootBoots')) return 0;
  return view.cost;
}

export function playCard(run, fight, handIndex, targetUid) {
  const copy = fight.hand[handIndex];
  if (!copy || fight.over) return { ok: false, why: 'No card there.' };
  const view = cardView(copy);
  const cost = playableCost(run, fight, copy);
  if (cost > fight.energy) return { ok: false, why: 'Not enough energy.' };
  const targets = pickTargets(fight, view, targetUid);
  if (view.target === 'foe' && targets.length === 0) {
    return { ok: false, why: 'Choose an enemy.' };
  }
  fight.floaters = [];
  fight.energy -= cost;
  fight.playedThisFight += 1;
  fight.hand.splice(handIndex, 1);
  applyCard(run, fight, view, targets);
  if (view.fx.exhaust || view.kind === 'power') fight.exhaustPile.push(copy);
  else fight.discardPile.push(copy);
  checkFightEnd(run, fight);
  return { ok: true };
}

function pickTargets(fight, view, targetUid) {
  const alive = fight.foes.filter((foe) => foe.hp > 0);
  if (view.target === 'all') return alive;
  if (view.target === 'foe') {
    const chosen = alive.find((foe) => foe.uid === targetUid);
    return chosen ? [chosen] : alive.length === 1 ? alive : [];
  }
  return [];
}

function applyCard(run, fight, view, targets) {
  const fx = view.fx;
  if (fx.block) fight.block += fx.block;
  if (fx.blockPerBurn) {
    const totalBurn = fight.foes.reduce((sum, foe) => sum + Math.max(0, foe.burn), 0);
    fight.block += fx.blockPerBurn * totalBurn;
    if (totalBurn > 0) fight.combo = `ASH LEDGER: Burn becomes +${totalBurn} Block`;
  }
  if (fx.kindle) {
    fight.kindling += fx.kindle;
    fight.combo = `KINDLING +${fight.kindling} waiting for the next stamp`;
  }
  if (fx.thorns) fight.thorns += fx.thorns;
  if (fx.energy) fight.energy += fx.energy;
  if (fx.heal) run.hp = Math.min(run.maxHp, run.hp + fx.heal);
  if (fx.power) {
    fight.powers.push(fx.power === 'stoke' && fx.powerValue === 3 ? 'stoke3' : fx.power);
  }
  for (const foe of targets) {
    if (fx.weak) foe.weak += fx.weak;
    if (fx.vulnerable) foe.vulnerable += fx.vulnerable;
    if (fx.burn) foe.burn += fx.burn;
    if (fx.damage) {
      if (fight.kindling > 0) fight.combo = `KINDLING +${fight.kindling} rides ${view.name}`;
      if (fx.perBurn && foe.burn > 0) {
        fight.combo = `${view.name.toUpperCase()} feeds on Burn +${fx.perBurn * foe.burn}`;
      }
      const hits = fx.hits ?? 1;
      for (let hit = 0; hit < hits; hit += 1) {
        let amount = fx.damage + (hit === 0 ? fight.kindling : 0);
        if (fx.perBurn) amount += fx.perBurn * foe.burn;
        if (run.weakTurns > 0) amount = Math.floor(amount * 0.75);
        dealToFoe(fight, foe, amount);
      }
      fight.kindling = 0;
    }
  }
  if (fx.relay && targets.some((foe) => foe.burn > 0)) {
    fight.energy += 1;
    drawCards(run, fight, 1);
    fight.combo = 'RELAY: Burning target refunds 1 Energy, draw 1';
    fight.floaters.push({ uid: targets[0].uid, text: 'RELAY +1', tone: 'relay' });
    fight.log.push('The Relay Stamp catches fire and pays for itself.');
  }
  if (fx.draw) drawCards(run, fight, fx.draw);
  if (fx.discardRandom && fight.hand.length > 0) {
    const index = Math.floor(run.rng() * fight.hand.length);
    const [gone] = fight.hand.splice(index, 1);
    fight.discardPile.push(gone);
    fight.log.push(`${cardView(gone).name} is filed away unread.`);
  }
  fight.log.push(`Played ${view.name}.`);
}

function dealToFoe(fight, foe, amount) {
  let dealt = amount;
  if (foe.vulnerable > 0) dealt = Math.floor(dealt * 1.5);
  const through = Math.max(0, dealt - foe.block);
  foe.block = Math.max(0, foe.block - dealt);
  foe.hp = Math.max(0, foe.hp - through);
  fight.floaters.push({
    uid: foe.uid,
    text: through > 0 ? `-${through}` : 'BLOCKED',
    tone: foe.vulnerable > 0 && through > 0 ? 'crit' : 'hurt',
  });
}

export function endTurn(run, fight) {
  if (fight.over) return;
  fight.floaters = [];
  fight.discardPile.push(...fight.hand);
  fight.hand = [];
  for (const foe of fight.foes) {
    if (foe.hp <= 0) continue;
    foe.block = 0;
    actIntent(run, fight, foe);
    foe.intentIndex += 1;
    if (run.hp <= 0) break;
  }
  for (const foe of fight.foes) {
    if (foe.hp > 0 && foe.burn > 0) {
      const burnDamage = foe.burn + (run.relics.includes('furnaceCharm') ? 1 : 0);
      foe.hp = Math.max(0, foe.hp - burnDamage);
      fight.floaters.push({ uid: foe.uid, text: `BURN -${burnDamage}`, tone: 'burn' });
      foe.burn = Math.max(0, foe.burn - 1);
    }
    if (foe.weak > 0) foe.weak -= 1;
    if (foe.vulnerable > 0) foe.vulnerable -= 1;
  }
  if (run.weakTurns > 0) run.weakTurns -= 1;
  if (run.vulnerableTurns > 0) run.vulnerableTurns -= 1;
  checkFightEnd(run, fight);
  if (!fight.over) beginTurn(run, fight);
}

function actIntent(run, fight, foe) {
  const intent = currentIntent(foe);
  if (intent.kind === 'strike') {
    const hits = intent.hits ?? 1;
    for (let hit = 0; hit < hits; hit += 1) {
      let amount = intent.value + foe.strength;
      if (foe.weak > 0) amount = Math.floor(amount * 0.75);
      if (run.vulnerableTurns > 0) amount = Math.floor(amount * 1.5);
      const through = Math.max(0, amount - fight.block);
      fight.block = Math.max(0, fight.block - amount);
      run.hp = Math.max(0, run.hp - through);
      fight.floaters.push({ uid: 'courier', text: through > 0 ? `-${through}` : 'BLOCKED', tone: 'hurt' });
      if (fight.thorns > 0 && through >= 0) {
        foe.hp = Math.max(0, foe.hp - fight.thorns);
        fight.floaters.push({ uid: foe.uid, text: `RETURN -${fight.thorns}`, tone: 'burn' });
        fight.thorns = 0;
      }
      if (run.hp <= 0) return;
    }
    fight.log.push(`${foe.name} strikes.`);
  } else if (intent.kind === 'guard') {
    foe.block += intent.value;
    fight.log.push(`${foe.name} guards for ${intent.value}.`);
  } else if (intent.kind === 'stoke') {
    foe.strength += intent.value;
    fight.log.push(`${foe.name} stokes itself stronger.`);
  } else if (intent.status === 'weak') {
    run.weakTurns = (run.weakTurns ?? 0) + intent.value;
    fight.log.push(`${foe.name} hexes the courier: Weak.`);
  } else {
    run.vulnerableTurns = (run.vulnerableTurns ?? 0) + intent.value;
    fight.log.push(`${foe.name} hexes the courier: Vulnerable.`);
  }
}

function checkFightEnd(run, fight) {
  if (run.hp <= 0) {
    fight.over = 'lost';
  } else if (fight.foes.every((foe) => foe.hp <= 0)) {
    fight.over = 'won';
    run.fightsWon += 1;
    if (run.relics.includes('tinCup')) {
      run.hp = Math.min(run.maxHp, run.hp + 3);
    }
  }
}
