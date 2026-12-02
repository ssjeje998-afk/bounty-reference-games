// Healing: bandage, poultice or salve, whichever wastes the least, or the one asked for.
import { ITEMS } from './items.js';
import { count, take } from './belt.js';
import { mend } from '../body/health.js';
import { push } from '../run/events.js';

/** Everything that closes a wound. */
export const CURES = Object.keys(ITEMS).filter((id) => ITEMS[id].heal);

/** The cure on the belt that fits the wound best, or null. */
export function bestCure(run) {
  const gap = 100 - run.player.health;
  let best = null;
  for (const id of CURES) {
    if (!count(run, id)) continue;
    const off = Math.abs(ITEMS[id].heal - gap);
    if (!best || off < best.off) best = { id, off };
  }
  return best ? best.id : null;
}

/** Use one. */
export function heal(run, id = bestCure(run)) {
  if (!id || !ITEMS[id] || !ITEMS[id].heal || run.player.health >= 100 || !take(run, id, 1)) return false;
  mend(run, ITEMS[id].heal);
  if (ITEMS[id].guard) run.player.toddy = Math.max(run.player.toddy || 0, ITEMS[id].guard);
  push(run, { type: 'heal', item: id });
  return true;
}
