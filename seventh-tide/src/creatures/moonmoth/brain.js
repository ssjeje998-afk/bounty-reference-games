// Moonmoth mind: goes to the brightest burning lamp and settles on it; smoke or a minute's dark sends it off.
import { moonmoth as S } from './stats.js';
import { fly } from '../steer.js';
import { setMode } from '../mind.js';
import { lampList } from '../../light/lampList.js';
import { push, warn } from '../../run/events.js';

const SETTLES = new Set(['light', 'lamppost', 'player', 'lampline', 'decoy']);

/** The lamp it wants: the nearest of the bright ones. */
function wanted(run, c) {
  let best = null;
  for (const l of lampList(run)) {
    if (!SETTLES.has(l.kind)) continue;
    const d = Math.hypot(l.x - c.x, l.z - c.z) - l.full * 2;
    if (d < S.sees && (!best || d < best.d)) best = { x: l.x, z: l.z, kind: l.kind, d };
  }
  return best;
}

export function think(run, c, dt, s) {
  if (c.mode === 'flee') {
    c.on = null;
    fly(c, c.hx, c.hz, S.run, 7, dt);
    if (c.modeT > c.fleeFor) setMode(c, 'roam');
    return;
  }
  const l = wanted(run, c);
  if (!l) {
    c.dark = (c.dark || 0) + dt;
    c.on = null;
    c.spin += dt * 0.8;
    fly(c, s.px + Math.sin(c.spin) * 12, s.pz + Math.cos(c.spin) * 12, S.speed, 4, dt);
    if (c.dark > 4) { c.dark = 0; setMode(c, 'flee'); c.fleeFor = 30; }
    return;
  }
  c.dark = 0;
  fly(c, l.x + Math.sin(run.t * 40 + c.spin) * 0.5, l.z + Math.cos(run.t * 33 + c.spin) * 0.5, S.speed, l.kind === 'light' ? 3.4 : S.high, dt);
  const there = Math.hypot(l.x - c.x, l.z - c.z) < 1.4;
  if (there && !c.on) {
    push(run, { type: 'moths', x: l.x, z: l.z, kind: l.kind });
    warn(run, 'moths', 'Moonmoths are eating your light', 2);
  }
  c.on = there ? { x: l.x, z: l.z, kind: l.kind } : null;
  c.mode = there ? 'dig' : 'stalk';
}
