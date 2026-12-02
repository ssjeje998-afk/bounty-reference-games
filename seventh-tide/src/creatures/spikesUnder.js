// Spikes underfoot: anything plated that walks on them bleeds, and leaves when it has bled enough.
import { wound } from '../combat/wound.js';
import { damageTile } from '../build/damage.js';
import { tileAt, gridOf } from '../build/grid.js';
import { setMode } from './mind.js';

/** Bleed a creature standing on spikes. Returns true when that killed it. */
export function treadSpikes(run, c, dt) {
  const tile = tileAt(run, c.x, c.z);
  if (!tile || tile.ground !== 'spikes') return false;
  wound(run, c, 13 * dt, c.x, c.z, { kind: 'spikes' });
  damageTile(run, gridOf(c.x), gridOf(c.z), 3 * dt, c.kind);
  if (c.mode === 'dead') return true;
  if (c.hp < c.max * 0.4 && c.mode !== 'flee') { setMode(c, 'flee'); c.fleeFor = 12; }
  return false;
}
