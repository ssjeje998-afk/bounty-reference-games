// Bait: food left on the ground holds a pack for as long as there is food left.
import { ITEMS } from '../inventory/items.js';
import { push } from '../run/events.js';

const SMELL = 14;

/** The nearest dropped food a creature can smell, or null. */
export function baitNear(run, c) {
  let best = null;
  for (const d of run.drops) {
    if (!ITEMS[d.item] || !ITEMS[d.item].food) continue;
    const far = Math.hypot(d.x - c.x, d.z - c.z);
    if (far < SMELL && (!best || far < best.far)) best = { d, far, x: d.x, z: d.z };
  }
  return best;
}

/** Eat at bait for dt seconds. */
export function eatBait(run, d, dt) {
  d.bitten = (d.bitten || 0) + dt;
  if (d.bitten < 2.5) return;
  d.bitten = 0;
  d.n -= 1;
  push(run, { type: 'baitEaten', item: d.item, x: d.x, z: d.z });
  if (d.n <= 0) run.drops = run.drops.filter((k) => k !== d);
}
