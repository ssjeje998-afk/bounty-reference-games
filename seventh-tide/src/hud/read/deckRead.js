// Read the highest deck the player has built, from the tiles.
import { DECK_Y } from '../../build/grid.js';

/** deckTop(run) -> metres above datum of the highest deck, or null with none. */
export function deckTop(run) {
  let best = null;
  for (const k in run.tiles) {
    const t = run.tiles[k];
    if (t.deck > 0 && (best === null || DECK_Y[t.deck] > best)) best = DECK_Y[t.deck];
  }
  return best;
}
