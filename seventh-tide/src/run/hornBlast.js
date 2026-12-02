// The horn: one blast drives fogwalkers and stags off and rings every bell for what is near.
import { push } from './events.js';
import { setMode } from '../creatures/mind.js';
import { STATS } from '../creatures/stats.js';

const CARRY = 45;
const REST = 1.2;

/** Is it ready? */
export const hornReady = (run, tile) => !tile.blown || run.t - tile.blown > REST;

/** Blow the horn on a tile. */
export function blowHorn(run, tile, x, z) {
  if (!hornReady(run, tile)) return false;
  tile.blown = run.t;
  for (const c of run.creatures) {
    if (c.mode === 'dead' || Math.hypot(c.x - x, c.z - z) > CARRY) continue;
    if (c.kind === 'fogwalker' || c.kind === 'ebbstag' || c.kind === 'plucker' || c.kind === 'keener') {
      setMode(c, 'flee');
      c.fleeFor = c.kind === 'fogwalker' || c.kind === 'keener' ? 30 : 8;
      c.fx = x;
      c.fz = z;
      c.tell = null;
    }
    if (run.placed.bell && !STATS[c.kind].gentle) push(run, { type: 'bell', x: c.x, z: c.z, kind: c.kind });
  }
  push(run, { type: 'horn', x, z });
  return true;
}
