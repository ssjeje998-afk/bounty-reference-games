// Bolas: one beast, tangled for four seconds.
import { useSupply, supply } from '../craft/supplies.js';
import { yawTo } from '../world/bearing.js';
import { newId } from '../world/dice.js';
import { push } from '../run/events.js';

const SPEED = 20;
const SECS = 4;

/** Throw bolas at the aim point. */
export function throwBolas(run, aimX, aimZ) {
  if (!supply(run, 'bolas')) return false;
  useSupply(run, 'bolas');
  const p = run.player;
  p.yaw = yawTo(p.x, p.z, aimX, aimZ);
  p.throwT = 0.4;
  p.pose = 'throw';
  p.poseT = 0;
  const d = Math.max(2, Math.hypot(aimX - p.x, aimZ - p.z));
  run.stones.push({ id: newId(run), x: p.x, y: p.y + 1.4, z: p.z, vx: Math.sin(p.yaw) * SPEED, vz: Math.cos(p.yaw) * SPEED, vy: 4.5 * (d / SPEED) - 0.4, age: 0, item: 'bolas', n: 4 });
  push(run, { type: 'throw', tool: 'bolas' });
  return true;
}

/** Tangle what a thrown bolas hit. The undertow shrugs it off in a second. */
export function tangle(run, c) {
  if (c.mode === 'dead') return;
  c.mode = 'stagger';
  c.modeT = 0;
  c.tell = null;
  c.stagger = c.kind === 'undertow' ? 1 : SECS;
  c.tangled = run.t;
  push(run, { type: 'tangled', kind: c.kind, x: c.x, y: c.y, z: c.z, secs: c.stagger });
}
