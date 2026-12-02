// How deep the water stands over the ground or the deck at a point.
import { waterLevel } from './tideTable.js';
import { surfaceAt } from '../build/deckHeight.js';
import { groundAt } from '../world/terrain.js';

/** Depth over whatever you would stand on there (a deck above the water is dry). */
export const depthAt = (run, x, z) => Math.max(0, waterLevel(run) - surfaceAt(run, x, z).y);

/** Depth over the bare ground, decks ignored: what swims there. */
export const seaDepthAt = (run, x, z) => waterLevel(run) - groundAt(x, z);
