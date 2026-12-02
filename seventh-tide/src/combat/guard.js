// The shield: half of what comes from in front.
import { worn } from '../inventory/wear.js';
import { yawGap, yawTo } from '../world/bearing.js';

/** Is the shield worn and turned toward a point? */
export function shieldFaces(run, x, z) {
  const p = run.player;
  return worn(run, 'shield') && Math.abs(yawGap(p.yaw, yawTo(p.x, p.z, x, z))) < 1.15;
}

/** The share of a blow from a point that gets through what is worn. */
export function throughArmour(run, x, z) {
  return (worn(run, 'plates') ? 0.75 : 1) * (shieldFaces(run, x, z) ? 0.5 : 1);
}
