// The spear: three thrusts, each longer and heavier than the last.
import { SPEARS, spearHeld } from './spears.js';
import { giftOf } from '../gifts/table.js';
import { wound } from './wound.js';
import { inShape } from './reach.js';
import { STATS } from '../creatures/stats.js';
import { spend, COST } from '../body/stamina.js';
import { yawTo } from '../world/bearing.js';
import { push } from '../run/events.js';

export const STEPS = [
  { dmg: 13, r: 2.9, arc: 1.3, swing: 0.32, shove: 2.2 },
  { dmg: 15, r: 3.0, arc: 1.1, swing: 0.32, shove: 2.6 },
  { dmg: 25, r: 3.4, arc: 0.9, swing: 0.46, shove: 6.5 },
];
const CHAIN = 0.85;

/** Thrust toward the aim point. */
export function thrust(run, aimX, aimZ) {
  const p = run.player;
  if (p.swingT > 0.06 || p.depth > 1.3 || !spend(run, COST.thrust)) return false;
  p.combo = p.sinceSwing < CHAIN ? (p.combo + 1) % 3 : 0;
  const step = STEPS[p.combo];
  p.yaw = yawTo(p.x, p.z, aimX, aimZ);
  p.swingT = step.swing;
  p.sinceSwing = 0;
  p.pose = 'thrust';
  p.poseT = 0;
  push(run, { type: 'swing', step: p.combo });
  const spear = SPEARS[spearHeld(run)];
  const power = spear.power * (1 + giftOf(run, 'keenedge')) * (p.hunger <= 0 ? 0.8 : 1);
  const shape = { shape: 'cone', x: p.x, z: p.z, r: step.r + spear.reach, yaw: p.yaw, arc: step.arc };
  for (const c of run.creatures) {
    if (c.mode === 'dead' || (c.mode === 'lurk' && (c.kind === 'siftworm' || c.kind === 'mudskip'))) continue;
    const s = STATS[c.kind];
    if (s.flies && c.y > p.y + 2.6) continue;
    if (inShape(shape, c.x, c.z, s.wide)) wound(run, c, step.dmg * power, p.x, p.z, { push: step.shove, kind: 'spear' });
  }
  return true;
}
