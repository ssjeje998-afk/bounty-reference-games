// Silthopper mind: hops about its hole, and is gone into it if anything runs at it.
import { mudskip as S } from './stats.js';
import { wander } from '../steer.js';
import { setMode } from '../mind.js';

export function think(run, c, dt, s) {
  if (c.mode === 'lurk') {
    if (c.modeT > 7 && s.d > 5) setMode(c, 'roam');
    return;
  }
  const pace = Math.hypot(run.player.vx, run.player.vz);
  if (s.d < S.wary && pace > 3.2 && !s.quiet) {
    c.x = c.hx;
    c.z = c.hz;
    setMode(c, 'lurk');
    return;
  }
  if (Math.sin(c.modeT * 2.2 + c.spin) > 0.2) wander(run, c, c.hx, c.hz, 2.6, S.speed, dt, { maxDepth: 0.5 });
}
