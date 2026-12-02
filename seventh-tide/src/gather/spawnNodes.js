// Lay the nodes out: rings round each place, a scatter over the flats, the same for the same seed.
import { PLACES } from '../world/places.js';
import { groundAt } from '../world/terrain.js';
import { rng, seedOf } from '../world/hash.js';
import { PLACE_STOCK, OPEN_STOCK } from './placeStock.js';

/** All nodes of a new run. */
export function spawnNodes(seed) {
  const out = [];
  let id = 1;
  const addNode = (kind, x, z, left, at) => out.push({ id: 'n' + id++, kind, x, z, left, full: left, at });
  for (const p of PLACES) {
    const roll = rng(seedOf('nodes-' + p.id, seed));
    for (const [kind, n] of Object.entries(PLACE_STOCK[p.id])) {
      for (let i = 0; i < n; i++) {
        const a = roll() * Math.PI * 2;
        const r = p.id === 'hollin' ? 13 + roll() * 20 : 4 + Math.sqrt(roll()) * (p.r - 4);
        addNode(kind, p.x + Math.cos(a) * r, p.z + Math.sin(a) * r, 1 + Math.floor(roll() * 2), p.id);
      }
    }
  }
  const roll = rng(seedOf('nodes-open', seed));
  for (const [kind, n] of Object.entries(OPEN_STOCK)) {
    for (let i = 0; i < n; i++) {
      const x = (roll() - 0.5) * 330;
      const z = (roll() - 0.5) * 330;
      if (groundAt(x, z) < -1.4 || Math.hypot(x, z) < 12) continue;
      addNode(kind, x, z, 1, 'flats');
    }
  }
  return out;
}
