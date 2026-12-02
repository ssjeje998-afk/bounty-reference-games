// Shapes on the ground: is a point inside a cone, a circle or a line?
import { yawTo, yawGap } from '../world/bearing.js';

/** shape = { shape, x, z, r, yaw, arc }: cone arc is the full angle, line arc is the full width in metres. */
export function inShape(s, x, z, pad = 0) {
  const d = Math.hypot(x - s.x, z - s.z);
  if (s.shape === 'circle') return d < s.r + pad;
  if (d > s.r + pad) return false;
  if (s.shape === 'cone') return d < 0.6 + pad || Math.abs(yawGap(s.yaw, yawTo(s.x, s.z, x, z))) < s.arc / 2 + pad / Math.max(1, d);
  const along = (x - s.x) * Math.sin(s.yaw) + (z - s.z) * Math.cos(s.yaw);
  const across = Math.abs((x - s.x) * Math.cos(s.yaw) - (z - s.z) * Math.sin(s.yaw));
  return along > -0.3 && across < s.arc / 2 + pad;
}
