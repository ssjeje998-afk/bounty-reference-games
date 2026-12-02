// The home store under the Hollin deck and in every chest: stow what you cannot carry, craft straight from it.
import { add, count, take, SLOTS } from './belt.js';
import { allTiles, TILE } from '../build/grid.js';
import { push } from '../run/events.js';

export const HOME_REACH = 13;
const ROOM = 60;
const CHEST_ROOM = 40;
const CHEST_REACH = 5;

/** Room for each kind of goods. */
export function storeRoom(run) {
  let n = ROOM;
  for (const [, , tile] of allTiles(run)) if (tile.fixture === 'chest') n += CHEST_ROOM;
  return n;
}

/** Close enough to Hollin, or to a chest, to use the store. */
export function atHome(run) {
  const p = run.player;
  if (Math.hypot(p.x - 1, p.z - 1) < HOME_REACH) return true;
  return allTiles(run).some(([gx, gz, tile]) => tile.fixture === 'chest' && Math.hypot(gx * TILE - p.x, gz * TILE - p.z) < CHEST_REACH);
}

/** How many are at hand: belt, plus the store when at home. */
export const atHand = (run, id) => count(run, id) + (atHome(run) ? run.store[id] || 0 : 0);

/** Are all needs at hand? */
export const haveAtHand = (run, needs) => Object.entries(needs).every(([id, n]) => atHand(run, id) >= n);

/** Spend needs from the store first, then the belt. */
export function spendAtHand(run, needs) {
  if (!haveAtHand(run, needs)) return false;
  const home = atHome(run);
  for (const [id, n] of Object.entries(needs)) {
    const fromStore = home ? Math.min(n, run.store[id] || 0) : 0;
    if (fromStore) run.store[id] -= fromStore;
    if (n - fromStore > 0) take(run, id, n - fromStore);
  }
  return true;
}

/** Stow one belt slot, as far as there is room. */
export function stow(run, slot) {
  const s = run.belt[slot];
  if (!s || !atHome(run)) return false;
  const put = Math.min(s.n, storeRoom(run) - (run.store[s.id] || 0));
  if (put <= 0) { push(run, { type: 'full', item: s.id, store: true }); return false; }
  run.store[s.id] = (run.store[s.id] || 0) + put;
  s.n -= put;
  if (!s.n) run.belt[slot] = null;
  push(run, { type: 'stow', item: s.id, n: put });
  return true;
}

const KEEP = new Set(['broth', 'smoked', 'poultice', 'tallow', 'clam', 'eel', 'kalesoup', 'crabcake', 'saltfish']);

/** Stow everything but food, poultice and tallow. */
export function stowAll(run) {
  if (!atHome(run)) return false;
  let any = false;
  for (let i = 0; i < SLOTS; i++) if (run.belt[i] && !KEEP.has(run.belt[i].id)) any = stow(run, i) || any;
  return any;
}

/** Take n of an item back onto the belt. */
export function fetchItem(run, id, n = 1) {
  if (!atHome(run)) return 0;
  const got = add(run, id, Math.min(n, run.store[id] || 0));
  if (got) run.store[id] -= got;
  return got;
}
