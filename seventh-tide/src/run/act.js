// The hands: attack, throw, dodge and use, from the input of this step.
import { SWING, THROWN, throwWith } from './toolMoves.js';
import { dodge } from '../combat/dodge.js';
import { harvest, nodeInReach } from '../gather/harvest.js';
import { nearestUse, useOnce } from './interact.js';
import { yawTo, turnToward } from '../world/bearing.js';

/** Act on the input. Returns true while gathering. */
export function act(run, input, dt) {
  const p = run.player;
  const afloat = !!(run.punt && run.punt.aboard);
  if (input.dodge && !p.dodgePrev && !afloat) dodge(run, input.mx, input.mz);
  p.dodgePrev = !!input.dodge;
  if (input.throw && !p.throwPrev) throwWith(p.tool)(run, input.aimX, input.aimZ);
  p.throwPrev = !!input.throw;
  if (input.attack && p.dodgeT <= 0) attack(run, input, p);
  p.attackPrev = !!input.attack;
  const pressed = input.use && !p.usePrev;
  p.usePrev = !!input.use;
  if (!input.use || p.dodgeT > 0 || p.swingT > 0) { p.gatherId = null; return false; }
  const u = nearestUse(run);
  if (u && u.kind === 'node') return gatherNode(run, dt);
  if (pressed && u) useOnce(run, u);
  return false;
}

function attack(run, input, p) {
  const swing = SWING[p.tool];
  if (swing) swing(run, input.aimX, input.aimZ);
  else if (THROWN[p.tool] && !p.attackPrev) THROWN[p.tool](run, input.aimX, input.aimZ);
}

function gatherNode(run, dt) {
  const p = run.player;
  const node = nodeInReach(run);
  if (!node) return false;
  p.yaw = turnToward(p.yaw, yawTo(p.x, p.z, node.x, node.z), dt * 12);
  p.vx *= 0.6;
  p.vz *= 0.6;
  return harvest(run, node, dt);
}
