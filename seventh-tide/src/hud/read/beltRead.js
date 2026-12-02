// Read what the player can spend: the belt, and the store when standing at Hollin.
import { atHand } from '../../inventory/store.js';

/** Costs as a list of [item id, needed, held]. */
export function costList(run, needs) {
  return Object.entries(needs || {}).map(([id, n]) => [id, n, atHand(run, id)]);
}
