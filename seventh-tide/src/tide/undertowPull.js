// The current: the flood sets north from the Black Channel, the ebb drags everything back to it.
import { tideState } from './tideTable.js';
import { THIGH } from './wadeSpeed.js';

/** Drift in metres a second on a body standing in `depth` metres of water. */
export function undertowPull(run, depth) {
  if (depth < THIGH) return { x: 0, z: 0 };
  const { rising, label } = tideState(run);
  if (label === 'HIGH WATER' || label === 'SEA OUT') return { x: 0, z: 0 };
  const force = Math.min(0.75, (depth - THIGH) * 0.55 + 0.2);
  return { x: force * 0.25, z: rising ? -force : force };
}
