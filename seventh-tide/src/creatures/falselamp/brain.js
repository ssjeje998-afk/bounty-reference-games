// False lamp mind: shows a warm light, drifts in on whoever carries none, bites what comes close.
import { falselamp as S } from './stats.js';
import { jawTell } from './tell.js';
import { go, face, wander } from '../steer.js';
import { startTell, setMode } from '../mind.js';
import { nearestDecoy, sinkDecoy } from '../../light/decoys.js';
import { strikePlayer } from '../../combat/strike.js';

export function think(run, c, dt, s) {
  const opts = { minDepth: S.minDepth, solid: true, net: true };
  const reachable = s.sea > 0.5 || s.level > run.player.y - 0.4;
  c.marked = run.gear.lens && run.player.lampLit && s.d < 60;
  switch (c.mode) {
    case 'strike':
      strikePlayer(run, c, c.last, S.damage, 2);
      c.cool = 2.6;
      setMode(c, 'recover');
      break;
    case 'recover':
      if (c.modeT > 1.8) setMode(c, 'lurk');
      break;
    case 'flee':
      go(run, c, c.hx, c.hz, S.run, dt, opts);
      if (c.modeT > c.fleeFor) setMode(c, 'lurk');
      break;
    case 'stalk':
      go(run, c, s.px, s.pz, S.run, dt, opts);
      if (s.d < S.reach && c.cool <= 0 && reachable) bite(run, c, s);
      else if (c.modeT > 4 || !reachable) setMode(c, 'lurk');
      break;
    default: {
      c.mode = 'lurk';
      const decoy = nearestDecoy(run, c.x, c.z, 40);
      if (decoy) { go(run, c, decoy.x, decoy.z, S.speed, dt, opts); if (decoy.d < 2) { sinkDecoy(run, decoy.f); c.cool = 8; } break; }
      if (s.d < S.reach && c.cool <= 0 && reachable) bite(run, c, s);
      else if (s.d < 9 && reachable && c.cool <= 0) setMode(c, 'stalk');
      else if (!run.player.lampLit && s.d < 45) { go(run, c, s.px, s.pz, S.speed, dt, opts); face(c, s.px, s.pz, dt, 1); }
      else wander(run, c, c.hx, c.hz, 9, 0.5, dt, opts);
    }
  }
}

function bite(run, c, s) {
  startTell(run, c, { ...jawTell, x: s.px, z: s.pz, yaw: s.yaw });
}
