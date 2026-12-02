// What a creature leaves behind.
import { dropAt } from '../gather/pickups.js';
import { roll, between } from '../world/dice.js';

const SPOILS = {
  longshank: { feather: 3, hide: 2, tallow: 1 },
  falselamp: { tallow: 4, glass: 2 },
  rakecrab: { shell: 4, crabmeat: 2 },
  brinehound: { hide: 1, tallow: 1 },
  siftworm: { tallow: 1, eelskin: 1 },
  plucker: { feather: 2, down: 1 },
  undertow: { tallow: 6, shell: 6, bone: 4 },
  ebbstag: { hide: 1, bone: 1, crabmeat: 2, antler: 1 },
  mudskip: { eel: 1 },
  tidebell: { ink: 1, amber: 1 },
  ropefish: { ink: 2, eel: 1, eelskin: 2 },
  hermit: { shell: 2, crabmeat: 3 },
  dartshoal: { eel: 2, ink: 1 },
  fogwalker: { down: 3, bone: 2 },
  moonmoth: { down: 2 },
  keener: { tallow: 2, eelskin: 2 },
};
const HALF = new Set(['brinehound-tallow', 'tidebell-amber']);

/** Drop a creature's spoils round it, and anything it stole. */
export function spoils(run, c) {
  const put = (item, n) => dropAt(run, item, n, c.x + between(run, -0.8, 0.8), c.z + between(run, -0.8, 0.8));
  for (const [item, n] of Object.entries(SPOILS[c.kind])) {
    if (HALF.has(c.kind + '-' + item) && roll(run) < 0.5) continue;
    put(item, n);
  }
  if (c.loot) put(c.loot.id, c.loot.n);
}
