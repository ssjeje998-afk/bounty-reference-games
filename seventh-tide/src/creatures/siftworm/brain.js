// Siftworm mind: feels footsteps through soft mud; mudboards and soft steps are silent to it.
import { siftworm as S } from './stats.js';
import { bubbleTell } from './tell.js';
import { startTell, setMode } from '../mind.js';
import { worn } from '../../inventory/wear.js';
import { strikePlayer } from '../../combat/strike.js';

export function think(run, c, dt, s) {
  switch (c.mode) {
    case 'strike':
      c.x = c.last.x;
      c.z = c.last.z;
      strikePlayer(run, c, c.last, S.damage, 3);
      setMode(c, 'recover');
      break;
    case 'recover':
      if (c.modeT > 1.7) { setMode(c, 'lurk'); c.cool = 4; }
      break;
    default:
      c.mode = 'lurk';
      if (worn(run, 'boards') || s.quiet || s.still || s.sea > 0.35 || run.player.onDeck) break;
      if (s.d < S.reach * s.notice && c.cool <= 0) startTell(run, c, { ...bubbleTell, x: s.px + run.player.vx * 0.3, z: s.pz + run.player.vz * 0.3, yaw: s.yaw });
  }
}
