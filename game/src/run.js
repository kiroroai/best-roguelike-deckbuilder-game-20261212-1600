// The road: a seeded map of rooms that ends a run, plus the run state
// that travels it. Eight floors; each floor holds two or three rooms and
// edges to the next, so the courier chooses a road, not a queue. The last
// floor is one room: the Furnace Postmaster's door.

import { STARTER_DECK } from './cards.js';

export function makeRng(seed) {
  let state = seed >>> 0 || 1;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function shuffle(list, rng) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const ROOM_KINDS = {
  fight: { label: 'Fight', mark: 'F' },
  elite: { label: 'Elite', mark: 'E' },
  shop: { label: 'Shop', mark: 'S' },
  rest: { label: 'Rest', mark: 'R' },
  event: { label: 'Event', mark: '?' },
  boss: { label: 'Boss', mark: 'B' },
};
export { ROOM_KINDS };

export function buildRoad(rng) {
  const floors = [];
  for (let floor = 0; floor < 8; floor += 1) {
    if (floor === 7) {
      floors.push([{ id: 'f7-0', floor, kind: 'boss', next: [] }]);
      continue;
    }
    const count = floor === 0 ? 2 : 2 + Math.floor(rng() * 2);
    const rooms = [];
    for (let i = 0; i < count; i += 1) {
      rooms.push({ id: `f${floor}-${i}`, floor, kind: pickKind(floor, rng), next: [] });
    }
    floors.push(rooms);
  }
  // Guarantee the road offers its choices: one shop, one rest before the
  // door, one elite worth the risk.
  floors[3][0].kind = 'shop';
  floors[6][0].kind = 'rest';
  floors[4][floors[4].length - 1].kind = 'elite';
  for (let floor = 0; floor < 7; floor += 1) {
    const here = floors[floor];
    const above = floors[floor + 1];
    here.forEach((room, i) => {
      const targets = new Set();
      const near = Math.round((i / Math.max(1, here.length - 1)) * (above.length - 1));
      targets.add(above[near].id);
      if (above.length > 1 && rng() < 0.65) {
        targets.add(above[Math.floor(rng() * above.length)].id);
      }
      room.next = [...targets];
    });
    // Every room above must be reachable from somewhere below.
    for (const room of above) {
      if (!here.some((below) => below.next.includes(room.id))) {
        here[Math.floor(rng() * here.length)].next.push(room.id);
      }
    }
  }
  return floors;
}

function pickKind(floor, rng) {
  if (floor === 0) return 'fight';
  const roll = rng();
  if (floor >= 3 && roll < 0.14) return 'elite';
  if (roll < 0.24) return 'event';
  if (roll < 0.34) return 'rest';
  if (roll < 0.42) return 'shop';
  return 'fight';
}

export function newRun(seed) {
  const rng = makeRng(seed);
  return {
    seed,
    rng,
    road: buildRoad(rng),
    at: null, // room id the courier stands in; null before the first step
    visited: [],
    hp: 68,
    maxHp: 68,
    gold: 40,
    deck: STARTER_DECK.map((id) => ({ id, up: false })),
    relics: [],
    fightsWon: 0,
    screen: 'title',
    message: '',
  };
}

export function reachableRooms(run) {
  const flat = run.road.flat();
  if (!run.at) return run.road[0];
  const here = flat.find((room) => room.id === run.at);
  return flat.filter((room) => here.next.includes(room.id));
}

export function roomById(run, id) {
  return run.road.flat().find((room) => room.id === id);
}

export function runScore(run) {
  return run.fightsWon * 100
    + run.visited.length * 40
    + run.deck.length * 10
    + run.relics.length * 75
    + run.gold
    + Math.max(0, run.hp) * 2;
}
