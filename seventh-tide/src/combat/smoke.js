// Smoke pots: a circle of black smoke that beasts with eyes will not stay in.
import { useSupply, supply } from '../craft/supplies.js';
import { push } from '../run/events.js';

export const SMOKE_R = 5.5;
const SECS = 6;
const THROW = 13;

/** Throw a pot at the aim point. */
export function throwSmoke(run, aimX, aimZ) {
  if (!supply(run, 'smokepot')) return false;
  useSupply(run, 'smokepot');
  const p = run.player;
  const d = Math.hypot(aimX - p.x, aimZ - p.z) || 1;
  const k = Math.min(1, THROW / d);
  const s = { x: p.x + (aimX - p.x) * k, z: p.z + (aimZ - p.z) * k, r: SMOKE_R, t: SECS };
  run.smokes.push(s);
  p.throwT = 0.35;
  p.pose = 'throw';
  p.poseT = 0;
  push(run, { type: 'smoke', x: s.x, z: s.z, r: s.r, secs: SECS });
  return true;
}

/** Thin the smoke. */
export function stepSmoke(run, dt) {
  for (const s of run.smokes) s.t -= dt;
  if (run.smokes.some((s) => s.t <= 0)) run.smokes = run.smokes.filter((s) => s.t > 0);
}

/** Is a point inside any smoke? */
export const inSmoke = (run, x, z) => run.smokes.some((s) => Math.hypot(s.x - x, s.z - z) < s.r);
