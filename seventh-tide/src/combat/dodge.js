// The dodge: a hard step, and a quarter of a second in which nothing can touch you.
import { giftOf } from '../gifts/table.js';
import { spend, COST } from '../body/stamina.js';
import { push } from '../run/events.js';

export const DODGE_SECS = 0.4;
export const SAFE_SECS = 0.27;
const SPEED = 9.5;

/** Dodge along the move direction, or straight back. */
export function dodge(run, mx, mz) {
  const p = run.player;
  if (p.dodgeT > 0 || p.depth > 1.3 || !spend(run, COST.dodge * (1 - giftOf(run, 'quickfoot')))) return false;
  if (p.heldBy) return false;
  const m = Math.hypot(mx, mz);
  const dx = m > 0.1 ? mx / m : -Math.sin(p.yaw);
  const dz = m > 0.1 ? mz / m : -Math.cos(p.yaw);
  const slow = p.depth > 0.8 ? 0.6 : 1;
  p.dodgeT = DODGE_SECS;
  p.dvx = dx * SPEED * slow;
  p.dvz = dz * SPEED * slow;
  p.pose = 'dodge';
  p.poseT = 0;
  p.swingT = 0;
  push(run, { type: 'dodge' });
  return true;
}

/** Is the player inside the safe part of a dodge? */
export const isSafe = (run) => run.player.dodgeT > DODGE_SECS - SAFE_SECS;
