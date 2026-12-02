// Tonight on one line: high water against the deck you would sleep on.
import { dayOf } from '../clock/dayClock.js';
import { highWater } from './tideTable.js';
import { DECK_Y } from '../build/grid.js';

/** { high, deckY, spare, safe } for a night: spare is how far the Hollin deck stands above the water. */
export function floodForecast(run, day = dayOf(run.t)) {
  const tile = run.tiles['0,0'];
  const deckY = DECK_Y[tile ? tile.deck : 0];
  const high = highWater(run, day);
  return { high, deckY, spare: deckY - high, safe: deckY - high > -0.05 };
}
