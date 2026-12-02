// The firebrand: little harm, but everything that fears fire gives ground.
import { wound } from './wound.js';
import { inShape } from './reach.js';
import { STATS } from '../creatures/stats.js';
import { spend, COST } from '../body/stamina.js';
import { yawTo } from '../world/bearing.js';
import { push } from '../run/events.js';

const FEARS = new Set(['brinehound', 'longshank', 'plucker']);

/** Swing the brand toward the aim point. */
export function brandSwing(run, aimX, aimZ) {
  const p = run.player;
  if (p.swingT > 0.06 || p.depth > 1.3 || p.brandFuel <= 0 || !spend(run, COST.brand)) return false;
  p.yaw = yawTo(p.x, p.z, aimX, aimZ);
  p.swingT = 0.4;
  p.combo = 2;
  p.sinceSwing = 0;
  p.pose = 'thrust';
  p.poseT = 0;
  push(run, { type: 'swing', step: 3 });
  const shape = { shape: 'cone', x: p.x, z: p.z, r: 3.6, yaw: p.yaw, arc: 2 };
  for (const c of run.creatures) {
    if (c.mode === 'dead' || c.mode === 'lurk') continue;
    if (!inShape(shape, c.x, c.z, STATS[c.kind].wide)) continue;
    wound(run, c, 9, p.x, p.z, { push: 5, kind: 'brand' });
    if (FEARS.has(c.kind) && c.mode !== 'dead') { c.mode = 'flee'; c.modeT = 0; c.fleeFor = 5; c.tell = null; }
  }
  return true;
}
