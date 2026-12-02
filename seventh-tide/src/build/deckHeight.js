// What you would stand on at a point: the top of a deck, or the ground.
import { tileAt, DECK_Y } from './grid.js';
import { groundAt } from '../world/terrain.js';

/** { y, deck } where deck is the level 0..3. */
export function surfaceAt(run, x, z) {
  const tile = tileAt(run, x, z);
  if (tile && tile.deck > 0) return { y: DECK_Y[tile.deck], deck: tile.deck };
  return { y: groundAt(x, z), deck: 0 };
}
