// Enemy kinds for Ashfall Post. Each kind carries its own silhouette name
// (view.js draws it), a health range, and an intent pattern: the moves it
// cycles through, in order, so the badge over its head is a promise the
// player can plan around. Intent kinds: strike (damage, maybe x hits),
// guard (block), stoke (gain strength), hex (the courier takes Weak or
// Vulnerable), summon is left to the boss pattern.

export const FOES = {
  cinderHound: {
    name: 'Cinder Hound', shape: 'hound', hp: [26, 32],
    pattern: [
      { kind: 'strike', value: 7 },
      { kind: 'strike', value: 5, hits: 2 },
      { kind: 'guard', value: 6 },
    ],
  },
  ashWraith: {
    name: 'Ash Wraith', shape: 'wraith', hp: [22, 28],
    pattern: [
      { kind: 'hex', value: 1, status: 'weak' },
      { kind: 'strike', value: 9 },
      { kind: 'strike', value: 6 },
      { kind: 'guard', value: 8 },
    ],
  },
  coalGolem: {
    name: 'Coal Golem', shape: 'golem', hp: [44, 52],
    pattern: [
      { kind: 'guard', value: 10 },
      { kind: 'strike', value: 12 },
      { kind: 'stoke', value: 2 },
      { kind: 'strike', value: 9 },
    ],
  },
  tollTroll: {
    name: 'Toll Troll', shape: 'troll', hp: [38, 46],
    pattern: [
      { kind: 'strike', value: 10 },
      { kind: 'hex', value: 1, status: 'vulnerable' },
      { kind: 'strike', value: 8, hits: 2 },
      { kind: 'guard', value: 7 },
    ],
  },
  emberImp: {
    name: 'Ember Imp', shape: 'imp', hp: [18, 24],
    pattern: [
      { kind: 'strike', value: 6 },
      { kind: 'stoke', value: 2 },
      { kind: 'strike', value: 8 },
    ],
  },
  furnacePostmaster: {
    name: 'The Furnace Postmaster', shape: 'postmaster', hp: [118, 118],
    pattern: [
      { kind: 'strike', value: 13 },
      { kind: 'guard', value: 14 },
      { kind: 'strike', value: 7, hits: 3 },
      { kind: 'stoke', value: 3 },
      { kind: 'hex', value: 2, status: 'weak' },
      { kind: 'strike', value: 17 },
    ],
  },
};

// Fight tables by room kind and road depth. Elites are single heavy foes
// with a relic stamp; the boss is always the Postmaster, alone.
export function fightFor(roomKind, floor, rng) {
  if (roomKind === 'boss') return ['furnacePostmaster'];
  if (roomKind === 'elite') {
    return [floor < 5 ? 'coalGolem' : 'tollTroll'];
  }
  const early = [
    ['cinderHound'],
    ['emberImp', 'emberImp'],
    ['ashWraith'],
    ['cinderHound', 'emberImp'],
  ];
  const late = [
    ['tollTroll'],
    ['ashWraith', 'cinderHound'],
    ['coalGolem'],
    ['emberImp', 'ashWraith', 'emberImp'],
    ['cinderHound', 'cinderHound'],
  ];
  const table = floor < 4 ? early : late;
  return table[Math.floor(rng() * table.length)];
}

export function intentLabel(intent, strength) {
  if (intent.kind === 'strike') {
    const each = intent.value + strength;
    return intent.hits > 1 ? `STRIKE ${each} x${intent.hits}` : `STRIKE ${each}`;
  }
  if (intent.kind === 'guard') return `GUARD ${intent.value}`;
  if (intent.kind === 'stoke') return `STOKE +${intent.value} STR`;
  return intent.status === 'weak' ? `HEX: WEAK ${intent.value}` : `HEX: VULN ${intent.value}`;
}
