// Where a keener hauls out: the first place toward Hollin where the water is shallow enough to lie in.
import { groundAt } from '../../world/terrain.js';
import { waterLevel } from '../../tide/tideTable.js';

/** A point on the water's edge at bearing a, or 24 m out when everything is under. */
export function haulOut(run, a) {
  const level = waterLevel(run);
  for (let r = 14; r < 46; r += 1.5) {
    const x = Math.sin(a) * r;
    const z = Math.cos(a) * r;
    const depth = level - groundAt(x, z);
    if (depth > 0.05 && depth < 0.6) return { x, z };
  }
  return { x: Math.sin(a) * 24, z: Math.cos(a) * 24 };
}
