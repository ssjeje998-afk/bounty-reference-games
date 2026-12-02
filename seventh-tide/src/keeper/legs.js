// The keeper's legs: standing still, and walking to a point.
import { IDLE_INPUT } from '../run/stepRun.js';

export const rest = () => ({ ...IDLE_INPUT });

/** Walk input toward a point, sprinting only while there is strength for it. */
export function toward(run, x, z, sprint = false) {
  const p = run.player;
  const d = Math.hypot(x - p.x, z - p.z);
  const i = rest();
  i.aimX = x;
  i.aimZ = z;
  if (d < 0.35) return i;
  i.mx = (x - p.x) / d;
  i.mz = (z - p.z) / d;
  i.sprint = sprint && p.stamina > 30;
  return i;
}
