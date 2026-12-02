// The shopping list: what is short, and how badly, worked out from the next tide and the next piece to build.
import { dayOf } from '../clock/dayClock.js';
import { highWater } from '../tide/tideTable.js';
import { DECK_Y } from '../build/grid.js';

/** How many of an item the keeper owns, wherever it is. */
export const owned = (run, id) => run.belt.reduce((n, s) => n + (s && s.id === id ? s.n : 0), 0) + (run.store[id] || 0);

/** Deck levels still to be built before the next night's high water. */
export function raisesLeft(run) {
  const day = Math.min(7, dayOf(run.t) + 1);
  const high = Math.max(highWater(run, Math.min(7, dayOf(run.t))), highWater(run, day));
  const goal = DECK_Y[1] > high ? 1 : DECK_Y[2] > high ? 2 : 3;
  let n = 0;
  for (const key of ['0,0', '1,0', '0,1', '1,1']) n += Math.max(0, goal - (run.tiles[key] ? run.tiles[key].deck : 0));
  return n;
}

/** { item: how many are still wanted }. */
export function wants(run) {
  const day = dayOf(run.t);
  const g = run.gear;
  const ropeGoal = raisesLeft(run) * 2 + 4;
  const out = {
    driftwood: 16 + raisesLeft(run) * 6, reed: Math.max(0, (ropeGoal - owned(run, 'rope')) * 3), clam: 9 - owned(run, 'broth') * 3, tallow: 3,
    iron: day >= 3 ? (g.ironspear ? 0 : 2) + (g.harpoon ? 0 : 1) : 0, rope: ropeGoal, hide: g.oilskin ? 0 : 2,
    clay: run.placed.brazier ? 2 : 4, kelp: 4, glass: 0, shell: day >= 3 ? 4 : 0, feather: 0,
  };
  for (const id of Object.keys(out)) out[id] = Math.max(0, out[id] - owned(run, id));
  return out;
}
