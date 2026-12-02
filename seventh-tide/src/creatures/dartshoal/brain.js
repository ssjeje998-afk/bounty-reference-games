// Dartshoal mind: gathers on one side, leaps clean across you to the other, three times, and is gone.
import { dartshoal as S } from './stats.js';
import { leapTell } from './tell.js';
import { go } from '../steer.js';
import { startTell, setMode } from '../mind.js';
import { strikePlayer } from '../../combat/strike.js';
import { walledAgainst } from '../../build/shelter.js';
import { shieldFaces } from '../../combat/guard.js';
import { push } from '../../run/events.js';

const OPTS = { minDepth: S.minDepth };

export function think(run, c, dt, s) {
  switch (c.mode) {
    case 'strike':
      cross(run, c);
      break;
    case 'flee':
      go(run, c, c.x * 2 - s.px, c.z * 2 - s.pz, S.speed, dt, OPTS);
      if (c.modeT > 5) c.gone = true;
      break;
    default:
      c.spin += dt * 0.7 * c.side;
      go(run, c, s.px + Math.sin(c.spin) * 11, s.pz + Math.cos(c.spin) * 11, S.speed, dt, OPTS);
      if (c.leaps >= 3) setMode(c, 'flee');
      else if (c.modeT > 2.4 && s.d < S.reach && c.cool <= 0) startTell(run, c, { ...leapTell, x: c.x, z: c.z, yaw: s.yaw });
  }
}

function cross(run, c) {
  const p = run.player;
  c.leaps = (c.leaps || 0) + 1;
  if (walledAgainst(run, p.x, p.z, c.last.yaw) || shieldFaces(run, c.x, c.z)) push(run, { type: 'block', x: p.x, y: p.y + 1, z: p.z, kind: 'dartshoal' });
  else strikePlayer(run, c, c.last, S.damage, 2);
  c.x += Math.sin(c.last.yaw) * c.last.r;
  c.z += Math.cos(c.last.yaw) * c.last.r;
  c.spin = Math.atan2(c.x - p.x, c.z - p.z);
  c.cool = 2.2;
  push(run, { type: 'splash', x: c.x, z: c.z, big: true });
  setMode(c, 'circle');
}
