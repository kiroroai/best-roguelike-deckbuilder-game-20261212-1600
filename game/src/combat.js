// The turn engine. One fight: a draw pile, a hand, a discard pile, an
// exhaust pile, three energy a turn, and enemies whose intent badge is
// the move they will make when the courier ends the turn. Statuses bend
// the arithmetic: Burn smoulders at the end of the enemy turn, Vulnerable
// makes hits land half again as hard, Weak makes them land soft, and
// Kindling waits in the courier's hand for the next stamp.

import { cardView } from './cards.js';
import { ELITE_MODS, FOES, fightFor } from './foes.js';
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
      phase2Pattern: def.phase2 ?? null,
      phase2: false,
      mod: null,
    };
  });
  // One modifier is stamped on every elite. It changes the arithmetic
  // before the first card is drawn, and the chip over its head says so.
  if (room.kind === 'elite' && foes.length > 0) {
    const foe = foes[0];
    const mods = Object.keys(ELITE_MODS);
    foe.mod = mods[Math.floor(run.rng() * mods.length)];
    if (foe.mod === 'armored') foe.block = 14;
    if (foe.mod === 'frenzied') {
      foe.strength = 3;
      foe.hp = foe.maxHp = Math.round(foe.maxHp * 0.8);
    }
    if (foe.mod === 'thickSkinned') {
      foe.hp = foe.maxHp = Math.round(foe.maxHp * 1.35);
    }
    if (foe.mod === 'smoldering') {
      foe.pattern = foe.pattern.flatMap((move) => [move, { kind: 'hex', value: 1, status: 'weak' }]);
    }
  }
  if (run.relics.includes('coalScuttle')) {
    for (const foe of foes) foe.burn += 2;
  }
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
    strength: run.relics.includes('ironStamp') ? 1 : 0,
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
  if (foes[0]?.mod) {
    fight.log.push(`Elite modifier: ${ELITE_MODS[foes[0].mod].name}, ${ELITE_MODS[foes[0].mod].text}.`);
  }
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
  fight.energy = fight.maxEnergy
    + (first && run.relics.includes('glassLantern') ? 1 : 0);
  if (fight.powers.includes('block')) fight.block += 4;
  const stoke = fight.powers.find((power) => power.startsWith('stoke'));
  if (stoke && fight.foes.some((foe) => foe.hp > 0)) {
    const alive = fight.foes.filter((foe) => foe.hp > 0);
    const target = alive[Math.floor(run.rng() * alive.length)];
    target.burn += stoke === 'stoke3' ? 3 : 2;
    fight.log.push(`The furnace stokes: ${target.name} catches Burn.`);
  }
  const extra = (first && run.relics.includes('redString') ? 1 : 0)
    + (fight.powers.includes('draw') ? 1 : 0);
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
  const hadBlock = fight.block > 0;
  if (fx.block) fight.block += fx.block;
  if (fx.blockDrawIfBlock && hadBlock) {
    drawCards(run, fight, fx.blockDrawIfBlock);
    fight.combo = 'PADDED ENVELOPE: Block already up, draw 1';
  }
  if (fx.strength) {
    fight.strength += fx.strength;
    fight.combo = `SEALED ORDERS: Attacks now deal +${fight.strength}`;
  }
  if (fx.selfDamage) run.hp = Math.max(1, run.hp - fx.selfDamage);
  if (fx.burnRandom) {
    const alive = fight.foes.filter((foe) => foe.hp > 0);
    if (alive.length > 0) {
      const target = alive[Math.floor(run.rng() * alive.length)];
      target.burn += fx.burnRandom;
      fight.floaters.push({ uid: target.uid, text: `BURN +${fx.burnRandom}`, tone: 'burn' });
    }
  }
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
      const aliveCount = fight.foes.filter((f) => f.hp > 0).length;
      const totalBurn = fight.foes.reduce((sum, f) => sum + Math.max(0, f.burn), 0);
      if (fx.perTotalBurn && totalBurn > 0) {
        fight.combo = `INCINERATOR: total Burn ${totalBurn} becomes damage`;
      }
      if (fx.perDiscard && fight.discardPile.length > 0) {
        fight.combo = `POSTAGE DUE: discard pile adds +${Math.min(6, fight.discardPile.length)}`;
      }
      for (let hit = 0; hit < hits; hit += 1) {
        let amount = fx.damage + fight.strength + (hit === 0 ? fight.kindling : 0);
        if (fx.perBurn) amount += fx.perBurn * foe.burn;
        if (fx.perDiscard) amount += Math.min(6, fight.discardPile.length);
        if (fx.perFoe) amount += fx.perFoe * aliveCount;
        if (fx.perTotalBurn) amount += fx.perTotalBurn * totalBurn;
        if (run.weakTurns > 0) amount = Math.floor(amount * 0.75);
        dealToFoe(fight, foe, amount);
      }
      fight.kindling = 0;
      if (fx.drawOnKill && foe.hp <= 0) {
        drawCards(run, fight, fx.drawOnKill);
        fight.combo = 'LETTER OPENER: kill confirmed, draw 2';
      }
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

// The coach reads the same numbers the badges promise and says the
// best line out loud, then forecasts the end of the turn: damage taken
// after Block, and what Burn will collect. One line, always current.
export function coachLine(run, fight) {
  const alive = fight.foes.filter((foe) => foe.hp > 0);
  const hand = fight.hand.map((copy) => ({ copy, view: cardView(copy), cost: playableCost(run, fight, copy) }));
  const playable = hand.filter((h) => h.cost <= fight.energy);
  const incoming = alive.reduce((sum, foe) => {
    const intent = currentIntent(foe);
    if (intent.kind !== 'strike') return sum;
    let each = intent.value + foe.strength;
    if (foe.weak > 0) each = Math.floor(each * 0.75);
    if (run.vulnerableTurns > 0) each = Math.floor(each * 1.5);
    return sum + each * (intent.hits ?? 1);
  }, 0);
  const take = Math.max(0, incoming - fight.block);
  const burnPay = alive.reduce((sum, foe) => sum + (foe.burn > 0 ? foe.burn + (run.relics.includes('furnaceCharm') ? 1 : 0) : 0), 0);
  const forecast = `End turn now: take ${take}${burnPay > 0 ? `, Burn collects ${burnPay}` : ''}.`;
  for (const h of playable) {
    if (h.view.kind !== 'attack' || !h.view.fx.damage) continue;
    for (const foe of alive) {
      let amount = (h.view.fx.damage + fight.strength + fight.kindling) * (h.view.fx.hits ?? 1);
      if (h.view.fx.perBurn) amount += h.view.fx.perBurn * foe.burn;
      if (foe.vulnerable > 0) amount = Math.floor(amount * 1.5);
      if (amount >= foe.hp + foe.block) {
        return `Coach: ${h.view.name} ends the ${foe.name.replace(/^The /, '')} right now. ${forecast}`;
      }
    }
  }
  const relay = playable.find((h) => h.view.fx.relay);
  const burning = alive.find((foe) => foe.burn > 0);
  if (relay && burning) {
    return `Coach: ${relay.view.name} on the Burning ${burning.name.replace(/^The /, '')} refunds + draws. ${forecast}`;
  }
  const kindle = playable.find((h) => h.view.fx.kindle);
  const attack = playable.find((h) => h.view.kind === 'attack' && h !== kindle);
  if (kindle && attack && fight.kindling === 0) {
    return `Coach: ${kindle.view.name} first, then ${attack.view.name} carries the extra fire. ${forecast}`;
  }
  const payoff = playable.find((h) => h.view.fx.perBurn || h.view.fx.perTotalBurn);
  const totalBurn = alive.reduce((sum, foe) => sum + foe.burn, 0);
  if (payoff && totalBurn >= 4) {
    return `Coach: ${payoff.view.name} cashes in ${totalBurn} Burn on the field. ${forecast}`;
  }
  const guard = playable.find((h) => h.view.fx.block);
  if (guard && take >= 8) {
    return `Coach: ${incoming} is coming in. ${guard.view.name} blunts it before you swing. ${forecast}`;
  }
  return `Coach: ${forecast}`;
}

function checkFightEnd(run, fight) {
  // The furnace door opens once, at half health: the boss sheds its
  // guard pattern, gains Strength and 15 Block, and the banner says so
  // before the next intent badge is read.
  for (const foe of fight.foes) {
    if (foe.phase2Pattern && !foe.phase2 && foe.hp > 0 && foe.hp <= foe.maxHp / 2) {
      foe.phase2 = true;
      foe.pattern = foe.phase2Pattern;
      foe.intentIndex = 0;
      foe.strength += 3;
      foe.block += 15;
      fight.combo = 'PHASE II: door open.';
      fight.floaters.push({ uid: foe.uid, text: 'PHASE II', tone: 'crit' });
      fight.log.push('The Furnace Postmaster tears the door off its hinges.');
    }
  }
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
