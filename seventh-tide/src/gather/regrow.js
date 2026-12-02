// Dawn: part of every place comes back, and the wrack line lies on Hollin Bank.
import { rng, seedOf } from '../world/hash.js';
import { wrackNodes } from '../tide/wrackLine.js';

/** Refill nodes after a night. */
export function regrow(run, night) {
  const roll = rng(seedOf('regrow', run.seed * 13 + night));
  run.nodes = run.nodes.filter((n) => n.at !== 'wrack');
  for (const n of run.nodes) if (n.left < n.full && roll() < 0.7) n.left = n.full;
  let i = 0;
  for (const w of wrackNodes(run.seed, night)) {
    run.nodes.push({ id: 'w' + night + '-' + i++, kind: w.kind, x: w.x, z: w.z, left: w.left, full: w.left, at: 'wrack' });
  }
}
