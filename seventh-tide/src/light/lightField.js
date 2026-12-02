// How bright a point is, from every lamp that burns: what keeps the longshanks out.
import { lampList } from './lampList.js';

export { RADIUS } from './lampList.js';

/** Light at a point, 0..1 (above 0.3 counts as lamplight). */
export function litAt(run, x, z) {
  let b = 0;
  for (const l of lampList(run)) {
    const dx = l.x - x;
    const dz = l.z - z;
    if (dx > l.r || dx < -l.r || dz > l.r || dz < -l.r) continue;
    const d = Math.hypot(dx, dz);
    if (d < l.r) b = Math.max(b, Math.min(1, (1 - d / l.r) * 1.6));
  }
  return b;
}

/** Does fire hold this point? Hounds keep out of a firebrand's reach and a brazier's ring. */
export function fireHolds(run, x, z) {
  for (const l of lampList(run)) {
    if (l.kind !== 'brand' && l.kind !== 'brazier' && l.kind !== 'stove' && l.kind !== 'fire') continue;
    if (Math.hypot(l.x - x, l.z - z) < l.r * 0.82) return true;
  }
  return false;
}
