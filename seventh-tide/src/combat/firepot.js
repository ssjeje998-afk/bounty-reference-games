// Fire pots: five seconds of burning ground, deck or water film that packs and ropefish will not cross.
import { useSupply, supply } from '../craft/supplies.js';
import { STATS } from '../creatures/stats.js';
import { strain, STRAIN } from '../creatures/undertow/phase.js';
import { wound } from './wound.js';
import { hurt } from '../body/health.js';
import { push } from '../run/events.js';

export const FIRE_R = 2.6;
const SECS = 5;
const THROW = 13;

/** Throw a pot at the aim point. */
export function throwFire(run, aimX, aimZ) {
  if (!supply(run, 'firepot')) return false;
  useSupply(run, 'firepot');
  const p = run.player;
  const d = Math.hypot(aimX - p.x, aimZ - p.z) || 1;
  const k = Math.min(1, THROW / d);
  const f = { x: p.x + (aimX - p.x) * k, z: p.z + (aimZ - p.z) * k, r: FIRE_R, t: SECS };
  run.fires.push(f);
  p.throwT = 0.35;
  p.pose = 'throw';
  p.poseT = 0;
  push(run, { type: 'firepot', x: f.x, z: f.z, r: f.r, secs: SECS });
  return true;
}

/** Burn what stands in it. */
export function stepFires(run, dt) {
  if (!run.fires.length) return;
  for (const f of run.fires) {
    f.t -= dt;
    for (const c of run.creatures) {
      if (c.mode === 'dead' || STATS[c.kind].misty || (STATS[c.kind].flies && c.y > 3)) continue;
      if (Math.hypot(c.x - f.x, c.z - f.z) >= f.r + STATS[c.kind].wide * 0.5) continue;
      wound(run, c, 9 * dt, f.x, f.z, { kind: 'spikes' });
      strain(c, STRAIN.fire * dt);
    }
    if (Math.hypot(run.player.x - f.x, run.player.z - f.z) < f.r * 0.8) hurt(run, 5 * dt, 'fire', true);
  }
  run.fires = run.fires.filter((f) => f.t > 0);
}

/** Is a point inside a burning patch? */
export const inFire = (run, x, z) => run.fires.some((f) => Math.hypot(f.x - x, f.z - z) < f.r);
