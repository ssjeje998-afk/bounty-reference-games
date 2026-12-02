// Ebbstag mind: grazes with the herd, bolts from you and from hounds; a hound pack would rather hunt it than you.
import { ebbstag as S } from './stats.js';
import { go, wander } from '../steer.js';
import { setMode } from '../mind.js';

const OPTS = { maxDepth: S.maxDepth, solid: true };

/** The hound that is closest to this stag, if one is close. */
function hunter(run, c) {
  let best = null;
  for (const o of run.creatures) {
    if (o.kind !== 'brinehound' || o.mode === 'dead') continue;
    const d = Math.hypot(o.x - c.x, o.z - c.z);
    if (d < 14 && (!best || d < best.d)) best = { x: o.x, z: o.z, d };
  }
  return best;
}

/** Frighten the rest of the herd. */
function alarm(run, c, x, z) {
  for (const o of run.creatures) {
    if (o.kind !== 'ebbstag' || o.mode === 'dead' || o.mode === 'flee' || Math.hypot(o.x - c.x, o.z - c.z) > 18) continue;
    setMode(o, 'flee');
    o.fleeFor = 3.5;
    o.fx = x;
    o.fz = z;
  }
}

export function think(run, c, dt, s) {
  if (c.called > 0 && c.angry <= 0) {
    c.called -= dt;
    if (s.d > 4) go(run, c, s.px, s.pz, S.run * 0.55, dt, OPTS);
    return;
  }
  const h = hunter(run, c);
  const wary = s.quiet ? S.wary * 0.4 : s.still ? S.wary * 0.6 : S.wary;
  if (c.mode !== 'flee' && (h || s.d < wary * s.notice || c.angry > 7)) {
    setMode(c, 'flee');
    c.fleeFor = 3.5;
    c.fx = h ? h.x : s.px;
    c.fz = h ? h.z : s.pz;
    alarm(run, c, c.fx, c.fz);
  }
  if (c.mode === 'flee') {
    if (h) { c.fx = h.x; c.fz = h.z; }
    go(run, c, c.x * 2 - c.fx, c.z * 2 - c.fz, S.run, dt, OPTS);
    if (c.modeT > c.fleeFor) { setMode(c, 'roam'); c.hx = c.x; c.hz = c.z; }
    return;
  }
  wander(run, c, c.hx, c.hz, 12, S.speed, dt, OPTS);
}
