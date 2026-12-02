// Which pose the body is in, by what it is doing.
/** Set p.pose for this step; keeps poseT running. */
export function setPose(run, gathering, dt) {
  const p = run.player;
  p.poseT += dt;
  let next = 'idle';
  if (p.pose === 'dead') return;
  if (p.pose === 'sleep') return;
  if (p.dodgeT > 0) next = 'dodge';
  else if (p.throwT > 0) next = 'throw';
  else if (p.swingT > 0) next = 'thrust';
  else if (p.hurtT > 0.15) next = 'hurt';
  else if (gathering || run.making) next = 'gather';
  else if (p.depth > 1.3) next = 'swim';
  else if (Math.hypot(p.vx, p.vz) > 0.35) next = p.depth > 0.35 ? 'wade' : 'walk';
  if (next !== p.pose) { p.pose = next; p.poseT = 0; }
}
