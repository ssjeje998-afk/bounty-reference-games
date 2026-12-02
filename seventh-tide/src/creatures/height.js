// Where each creature carries itself: on the ground, at the surface, under the mud or in the air.
import { STATS } from './stats.js';
import { groundAt } from '../world/terrain.js';
import { surfaceAt } from '../build/deckHeight.js';
import { waterLevel } from '../tide/tideTable.js';

const AFLOAT = { falselamp: -1.1, undertow: -2.2, tidebell: -0.5, ropefish: -0.5, dartshoal: -0.2, keener: -0.45 };

function standing(run, c, g, level) {
  if (c.kind === 'brinehound') return Math.max(surfaceAt(run, c.x, c.z).y < level ? surfaceAt(run, c.x, c.z).y : g, level - 0.5);
  if (AFLOAT[c.kind] !== undefined) return Math.max(g, level + AFLOAT[c.kind]);
  if (c.kind === 'siftworm') return c.mode === 'lurk' ? g - 1.9 : c.mode === 'tell' ? g - 1.2 : g;
  if (c.kind === 'mudskip') return c.mode === 'lurk' ? g - 0.6 : g;
  if (STATS[c.kind].flies) return Math.max(g, level) + (c.mode === 'dead' ? 0.1 : c.high || STATS[c.kind].high);
  return g;
}

/** Set c.y for this step. */
export function setHeight(run, c) {
  const y = standing(run, c, groundAt(c.x, c.z), waterLevel(run));
  c.y += (y - c.y) * (c.born ? 0.35 : 1);
  c.born = 1;
}
