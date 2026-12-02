// Net fences and gates: what a rushing hound runs into.
import { tileAt, gridOf } from './grid.js';
import { damageTile } from './damage.js';

/** Does this tile hold hounds out? */
export const isNet = (tile) => !!tile && (tile.ground === 'netfence' || tile.ground === 'gate');

/** The first net on a line from (x, z) along yaw, or null. */
export function netBetween(run, x, z, yaw, reach) {
  for (let d = 0.4; d <= reach; d += 0.4) {
    const px = x + Math.sin(yaw) * d;
    const pz = z + Math.cos(yaw) * d;
    if (isNet(tileAt(run, px, pz))) return { x: px, z: pz };
  }
  return null;
}

/** Wear a net by n. */
export const snagNet = (run, at, n) => damageTile(run, gridOf(at.x), gridOf(at.z), n, 'brinehound');
