// The gaff: a long slow hook that takes hold of fliers and of whatever has hold of you.
import { wound } from './wound.js';
import { inShape } from './reach.js';
import { STATS } from '../creatures/stats.js';
import { spend, COST } from '../body/stamina.js';
import { yawTo } from '../world/bearing.js';
import { push } from '../run/events.js';

const REACH = 4.1;

/** Hook toward the aim point. Works in water a spear cannot be swung in. */
export function gaffHook(run, aimX, aimZ) {
  const p = run.player;
  if (p.swingT > 0.06 || p.depth > 1.8 || !spend(run, COST.thrust)) return false;
  p.yaw = yawTo(p.x, p.z, aimX, aimZ);
  p.swingT = 0.42;
  p.combo = 1;
  p.sinceSwing = 0;
  p.pose = 'thrust';
  p.poseT = 0;
  push(run, { type: 'swing', step: 4 });
  const shape = { shape: 'cone', x: p.x, z: p.z, r: REACH, yaw: p.yaw, arc: 1.0 };
  for (const c of run.creatures) {
    if (c.mode === 'dead') continue;
    const held = p.heldBy === c.id;
    if (!held && c.kind === 'siftworm' && c.mode === 'lurk') continue;
    if (STATS[c.kind].flies && c.y > p.y + 4.4) continue;
    if (held || inShape(shape, c.x, c.z, STATS[c.kind].wide)) wound(run, c, held ? 22 : 13, p.x, p.z, { push: -1.5, kind: 'gaff' });
  }
  return true;
}
