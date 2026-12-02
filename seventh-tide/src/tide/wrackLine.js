// The wrack line: what the night's water leaves on Hollin Bank at dawn, more after a storm.
import { rng, seedOf } from '../world/hash.js';
import { groundAt } from '../world/terrain.js';
import { tableHigh } from './tideTable.js';
import { surgeAtNight } from '../weather/surge.js';

const STREW = ['driftwood', 'driftwood', 'driftwood', 'kelp', 'reed', 'clam', 'tallow', 'glass', 'rope', 'cork', 'coal', 'dulse', 'bone'];

/** How many pieces the water of a night leaves. */
export const wrackCount = (seed, night) => 8 + Math.round(tableHigh(night) * 2.4 + surgeAtNight(seed, night) * 14);

/** Nodes the morning after `night` (kind, x, z, left). */
export function wrackNodes(seed, night) {
  const roll = rng(seedOf('wrack', seed * 31 + night));
  const n = wrackCount(seed, night);
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + roll() * 0.5;
    const r = 24 + roll() * 16;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    if (groundAt(x, z) < -1.3) continue;
    out.push({ kind: STREW[Math.floor(roll() * STREW.length)], x, z, left: 1 + Math.floor(roll() * 2) });
  }
  return out;
}
