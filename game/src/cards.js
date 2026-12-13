// Card pool and relic stamps for Ashfall Post.
// A card definition: cost, kind (attack/skill/power), rarity, target
// ('foe' needs a clicked enemy, 'self' resolves at once, 'all' hits every
// enemy), the rules text the player reads, and fx, the numbers combat.js
// applies. Upgrade values sit beside the base ones so an upgraded copy is
// the same card with better arithmetic, never a different card.

export const CARDS = {
  postmark: {
    name: 'Postmark', cost: 1, kind: 'attack', rarity: 'starter', target: 'foe',
    glyph: 'stamp', text: 'Deal 6 damage.',
    fx: { damage: 6 }, up: { damage: 9, text: 'Deal 9 damage.' },
  },
  waxSeal: {
    name: 'Wax Seal', cost: 1, kind: 'skill', rarity: 'starter', target: 'self',
    glyph: 'seal', text: 'Gain 5 Block.',
    fx: { block: 5 }, up: { block: 8, text: 'Gain 8 Block.' },
  },
  kindling: {
    name: 'Kindling', cost: 0, kind: 'skill', rarity: 'common', target: 'self',
    glyph: 'twig', text: 'Your next Attack this turn deals +5 damage. Draw 1.',
    fx: { kindle: 5, draw: 1 }, up: { kindle: 8, text: 'Your next Attack this turn deals +8 damage. Draw 1.' },
  },
  emberStamp: {
    name: 'Ember Stamp', cost: 1, kind: 'attack', rarity: 'common', target: 'foe',
    glyph: 'ember', text: 'Deal 4 damage. Apply 3 Burn.',
    fx: { damage: 4, burn: 3 }, up: { damage: 6, burn: 4, text: 'Deal 6 damage. Apply 4 Burn.' },
  },
  twineBind: {
    name: 'Twine Bind', cost: 1, kind: 'skill', rarity: 'common', target: 'foe',
    glyph: 'twine', text: 'Apply 2 Weak and 1 Vulnerable.',
    fx: { weak: 2, vulnerable: 1 }, up: { weak: 3, vulnerable: 2, text: 'Apply 3 Weak and 2 Vulnerable.' },
  },
  parcelDrop: {
    name: 'Parcel Drop', cost: 2, kind: 'attack', rarity: 'common', target: 'foe',
    glyph: 'parcel', text: 'Deal 13 damage.',
    fx: { damage: 13 }, up: { damage: 18, text: 'Deal 18 damage.' },
  },
  ashCloak: {
    name: 'Ash Cloak', cost: 1, kind: 'skill', rarity: 'common', target: 'self',
    glyph: 'cloak', text: 'Gain 7 Block. Draw 1.',
    fx: { block: 7, draw: 1 }, up: { block: 10, text: 'Gain 10 Block. Draw 1.' },
  },
  sortTheMail: {
    name: 'Sort the Mail', cost: 1, kind: 'skill', rarity: 'common', target: 'self',
    glyph: 'letters', text: 'Draw 3 cards. Discard 1 at random.',
    fx: { draw: 3, discardRandom: 1 }, up: { draw: 4, text: 'Draw 4 cards. Discard 1 at random.' },
  },
  cinderFan: {
    name: 'Cinder Fan', cost: 1, kind: 'attack', rarity: 'uncommon', target: 'all',
    glyph: 'fan', text: 'Deal 5 to ALL enemies. Apply 1 Burn to each.',
    fx: { damage: 5, burn: 1 }, up: { damage: 8, burn: 2, text: 'Deal 8 to ALL enemies. Apply 2 Burn to each.' },
  },
  ironPostbox: {
    name: 'Iron Postbox', cost: 2, kind: 'skill', rarity: 'uncommon', target: 'self',
    glyph: 'postbox', text: 'Gain 14 Block.',
    fx: { block: 14 }, up: { block: 19, text: 'Gain 19 Block.' },
  },
  doubleFrank: {
    name: 'Double Frank', cost: 1, kind: 'attack', rarity: 'uncommon', target: 'foe',
    glyph: 'frank', text: 'Deal 4 damage twice.',
    fx: { damage: 4, hits: 2 }, up: { damage: 6, text: 'Deal 6 damage twice.' },
  },
  returnToSender: {
    name: 'Return to Sender', cost: 1, kind: 'skill', rarity: 'uncommon', target: 'self',
    glyph: 'return', text: 'Gain 6 Block. The next enemy hit this turn deals 6 back.',
    fx: { block: 6, thorns: 6 }, up: { block: 9, thorns: 9, text: 'Gain 9 Block. The next enemy hit this turn deals 9 back.' },
  },
  expressRoute: {
    name: 'Express Route', cost: 0, kind: 'skill', rarity: 'uncommon', target: 'self',
    glyph: 'route', text: 'Gain 1 Energy. Exhaust.',
    fx: { energy: 1, exhaust: true }, up: { energy: 2, text: 'Gain 2 Energy. Exhaust.' },
  },
  stokeTheFurnace: {
    name: 'Stoke the Furnace', cost: 1, kind: 'power', rarity: 'uncommon', target: 'self',
    glyph: 'furnace', text: 'Power: at the start of your turn, apply 2 Burn to a random enemy.',
    fx: { power: 'stoke' }, up: { text: 'Power: at the start of your turn, apply 3 Burn to a random enemy.', powerValue: 3 },
  },
  deadLetter: {
    name: 'Dead Letter', cost: 2, kind: 'attack', rarity: 'rare', target: 'foe',
    glyph: 'dead', text: 'Deal 9 damage, plus 3 for each Burn on the target.',
    fx: { damage: 9, perBurn: 3 }, up: { damage: 12, perBurn: 4, text: 'Deal 12 damage, plus 4 for each Burn on the target.' },
  },
  lastDelivery: {
    name: 'Last Delivery', cost: 3, kind: 'attack', rarity: 'rare', target: 'all',
    glyph: 'last', text: 'Deal 16 damage to ALL enemies. Exhaust.',
    fx: { damage: 16, exhaust: true }, up: { damage: 22, text: 'Deal 22 damage to ALL enemies. Exhaust.' },
  },
  secondWind: {
    name: 'Second Wind', cost: 1, kind: 'skill', rarity: 'rare', target: 'self',
    glyph: 'wind', text: 'Heal 6 HP. Draw 2. Exhaust.',
    fx: { heal: 6, draw: 2, exhaust: true }, up: { heal: 10, text: 'Heal 10 HP. Draw 2. Exhaust.' },
  },
  heavySeal: {
    name: 'Heavy Seal', cost: 2, kind: 'attack', rarity: 'uncommon', target: 'foe',
    glyph: 'heavy', text: 'Deal 10 damage. Apply 2 Vulnerable.',
    fx: { damage: 10, vulnerable: 2 }, up: { damage: 14, vulnerable: 3, text: 'Deal 14 damage. Apply 3 Vulnerable.' },
  },
  smokeScreen: {
    name: 'Smoke Screen', cost: 1, kind: 'skill', rarity: 'common', target: 'all',
    glyph: 'smoke', text: 'Apply 2 Weak to ALL enemies.',
    fx: { weak: 2 }, up: { weak: 3, text: 'Apply 3 Weak to ALL enemies.' },
  },
  relayStamp: {
    name: 'Relay Stamp', cost: 1, kind: 'attack', rarity: 'uncommon', target: 'foe',
    glyph: 'relay', text: 'Deal 5. If target is Burning, gain 1 Energy, draw 1.',
    fx: { damage: 5, relay: true }, up: { damage: 7, text: 'Deal 7. If target is Burning, gain 1 Energy, draw 1.' },
  },
  ashLedger: {
    name: 'Ash Ledger', cost: 1, kind: 'skill', rarity: 'uncommon', target: 'self',
    glyph: 'ledger', text: 'Gain 4 Block +1 per Burn on all enemies.',
    fx: { block: 4, blockPerBurn: 1 }, up: { block: 7, text: 'Gain 7 Block +1 per Burn on all enemies.' },
  },
  coalHeart: {
    name: 'Coal Heart', cost: 2, kind: 'power', rarity: 'rare', target: 'self',
    glyph: 'heart', text: 'Power: gain 1 extra Energy each turn.',
    fx: { power: 'energy' }, up: { cost: 1, text: 'Power: gain 1 extra Energy each turn.' },
  },
  sootSweep: {
    name: 'Soot Sweep', cost: 1, kind: 'attack', rarity: 'common', target: 'all',
    glyph: 'sweep', text: 'Deal 3 damage to ALL enemies. Draw 1.',
    fx: { damage: 3, draw: 1 }, up: { damage: 5, text: 'Deal 5 damage to ALL enemies. Draw 1.' },
  },
  letterOpener: {
    name: 'Letter Opener', cost: 1, kind: 'attack', rarity: 'common', target: 'foe',
    glyph: 'opener', text: 'Deal 7 damage. If this kills, draw 2.',
    fx: { damage: 7, drawOnKill: 2 }, up: { damage: 10, text: 'Deal 10 damage. If this kills, draw 2.' },
  },
  paddedEnvelope: {
    name: 'Padded Envelope', cost: 1, kind: 'skill', rarity: 'common', target: 'self',
    glyph: 'padded', text: 'Gain 8 Block. If you already have Block, draw 1.',
    fx: { block: 8, blockDrawIfBlock: 1 }, up: { block: 11, text: 'Gain 11 Block. If you already have Block, draw 1.' },
  },
  misdirect: {
    name: 'Misdirect', cost: 1, kind: 'skill', rarity: 'common', target: 'foe',
    glyph: 'misdirect', text: 'Apply 3 Weak. Gain 4 Block.',
    fx: { weak: 3, block: 4 }, up: { weak: 4, block: 6, text: 'Apply 4 Weak. Gain 6 Block.' },
  },
  sackOfCoal: {
    name: 'Sack of Coal', cost: 1, kind: 'skill', rarity: 'common', target: 'self',
    glyph: 'sack', text: 'Gain 5 Block. Apply 2 Burn to a random enemy.',
    fx: { block: 5, burnRandom: 2 }, up: { block: 7, burnRandom: 3, text: 'Gain 7 Block. Apply 3 Burn to a random enemy.' },
  },
  postageDue: {
    name: 'Postage Due', cost: 1, kind: 'attack', rarity: 'uncommon', target: 'foe',
    glyph: 'due', text: 'Deal 6 damage, +1 per card in your discard (max +6).',
    fx: { damage: 6, perDiscard: 1 }, up: { damage: 9, text: 'Deal 9 damage, +1 per card in your discard (max +6).' },
  },
  chainLetter: {
    name: 'Chain Letter', cost: 1, kind: 'attack', rarity: 'uncommon', target: 'all',
    glyph: 'chain', text: 'Deal 4 damage to ALL enemies, plus 2 for each enemy.',
    fx: { damage: 4, perFoe: 2 }, up: { damage: 6, text: 'Deal 6 damage to ALL enemies, plus 2 for each enemy.' },
  },
  furnaceBreath: {
    name: 'Furnace Breath', cost: 1, kind: 'skill', rarity: 'uncommon', target: 'all',
    glyph: 'breath', text: 'Apply 3 Burn to ALL enemies.',
    fx: { burn: 3 }, up: { burn: 4, text: 'Apply 4 Burn to ALL enemies.' },
  },
  sortingTable: {
    name: 'Sorting Table', cost: 1, kind: 'power', rarity: 'uncommon', target: 'self',
    glyph: 'table', text: 'Power: draw 1 extra card at the start of your turn.',
    fx: { power: 'draw' }, up: { cost: 0, text: 'Power: draw 1 extra card at the start of your turn.' },
  },
  sealedOrders: {
    name: 'Sealed Orders', cost: 1, kind: 'skill', rarity: 'uncommon', target: 'self',
    glyph: 'orders', text: 'Gain 2 Strength. Your Attacks deal +2 this fight.',
    fx: { strength: 2 }, up: { strength: 3, text: 'Gain 3 Strength. Your Attacks deal +3 this fight.' },
  },
  heavyParcel: {
    name: 'Heavy Parcel', cost: 2, kind: 'attack', rarity: 'uncommon', target: 'foe',
    glyph: 'heavyParcel', text: 'Deal 12 damage. Gain 6 Block.',
    fx: { damage: 12, block: 6 }, up: { damage: 16, block: 9, text: 'Deal 16 damage. Gain 9 Block.' },
  },
  redInk: {
    name: 'Red Ink', cost: 1, kind: 'attack', rarity: 'uncommon', target: 'foe',
    glyph: 'ink', text: 'Deal 6 damage. Apply 2 Vulnerable. Draw 1.',
    fx: { damage: 6, vulnerable: 2, draw: 1 }, up: { damage: 9, text: 'Deal 9 damage. Apply 2 Vulnerable. Draw 1.' },
  },
  paperStorm: {
    name: 'Paper Storm', cost: 1, kind: 'attack', rarity: 'uncommon', target: 'all',
    glyph: 'storm', text: 'Deal 3 damage to ALL enemies twice.',
    fx: { damage: 3, hits: 2 }, up: { damage: 4, text: 'Deal 4 damage to ALL enemies twice.' },
  },
  overnightExpress: {
    name: 'Overnight Express', cost: 0, kind: 'skill', rarity: 'rare', target: 'self',
    glyph: 'express', text: 'Draw 3 cards. Gain 1 Energy. Exhaust.',
    fx: { draw: 3, energy: 1, exhaust: true }, up: { draw: 4, text: 'Draw 4 cards. Gain 1 Energy. Exhaust.' },
  },
  incinerator: {
    name: 'Incinerator', cost: 2, kind: 'attack', rarity: 'rare', target: 'all',
    glyph: 'incinerator', text: 'Deal 4 + total Burn on all enemies to ALL. Exhaust.',
    fx: { damage: 4, perTotalBurn: 1, exhaust: true },
    up: { damage: 8, text: 'Deal 8 + total Burn on all enemies to ALL. Exhaust.' },
  },
  postmastersSeal: {
    name: "Postmaster's Seal", cost: 2, kind: 'power', rarity: 'rare', target: 'self',
    glyph: 'pmseal', text: 'Power: gain 4 Block at the start of your turn.',
    fx: { power: 'block' }, up: { cost: 1, text: 'Power: gain 4 Block at the start of your turn.' },
  },
  finalNotice: {
    name: 'Final Notice', cost: 2, kind: 'attack', rarity: 'rare', target: 'foe',
    glyph: 'notice', text: 'Deal 20 damage. Lose 3 HP. Exhaust.',
    fx: { damage: 20, selfDamage: 3, exhaust: true },
    up: { damage: 27, text: 'Deal 27 damage. Lose 3 HP. Exhaust.' },
  },
};

export const STARTER_DECK = [
  'postmark', 'postmark', 'postmark', 'postmark',
  'waxSeal', 'waxSeal', 'waxSeal', 'waxSeal',
  'kindling', 'emberStamp',
];

export const REWARD_POOL = Object.keys(CARDS).filter(
  (id) => CARDS[id].rarity !== 'starter',
);

// Relic stamps: passive rules collected from elites and events. combat.js
// and run.js read these ids; the view only prints name and text.
export const RELICS = {
  brassKey: { name: 'Brass Sorting Key', text: 'Start each fight with 6 Block.' },
  sootBoots: { name: 'Soot Boots', text: 'The first card you play each fight costs 0.' },
  tinCup: { name: 'Tin Cup', text: 'Heal 3 HP after each fight.' },
  redString: { name: 'Red String', text: 'Draw 1 extra card on the first turn of each fight.' },
  furnaceCharm: { name: 'Furnace Charm', text: 'Your Burn deals +1 damage.' },
  spareSatchel: { name: 'Spare Satchel', text: 'Gain 25 gold now, and 5 more after each fight.' },
  coalScuttle: { name: 'Coal Scuttle', text: 'Start each fight: apply 2 Burn to ALL enemies.' },
  glassLantern: { name: 'Glass Lantern', text: 'Gain 1 extra Energy on the first turn of each fight.' },
  ironStamp: { name: 'Iron Stamp', text: 'Your Attacks deal +1 damage.' },
};

export function cardView(copy) {
  const def = CARDS[copy.id];
  const fx = { ...def.fx, ...(copy.up ? def.up : {}) };
  return {
    id: copy.id,
    name: def.name + (copy.up ? '+' : ''),
    cost: fx.cost ?? def.cost,
    kind: def.kind,
    rarity: def.rarity,
    target: def.target,
    glyph: def.glyph,
    text: fx.text ?? def.text,
    fx,
  };
}
