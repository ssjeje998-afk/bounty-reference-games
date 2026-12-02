// Rakecrab mind: by night it digs at the nearest post; spikes get under its plate; from behind it is soft.
import { rakecrab as S } from './stats.js';
import { clawTell } from './tell.js';
import { go, face, wander } from '../steer.js';
import { startTell, setMode } from '../mind.js';
import { strikePlayer } from '../../combat/strike.js';
import { treadSpikes } from '../spikesUnder.js';
import { nearestTile } from '../targets.js';
import { damageFrom } from '../../build/breakwater.js';
import { TILE } from '../../build/grid.js';

const CLAW_UP = 2.2;

export function think(run, c, dt, s) {
  if (treadSpikes(run, c, dt)) return;
  const opts = { solid: true, slow: true };
  const threat = s.d < (c.angry > 0 ? 6 : 4) * s.notice && (s.reach || run.player.y - c.y < CLAW_UP);
  switch (c.mode) {
    case 'strike':
      strikePlayer(run, c, c.last, S.damage, 5);
      c.cool = 1.8;
      setMode(c, 'recover');
      break;
    case 'recover':
      if (c.modeT > 1.1) setMode(c, c.warden ? 'idle' : 'stalk');
      break;
    case 'flee':
      go(run, c, c.hx, c.hz, S.run, dt, { slow: true });
      if (c.modeT > c.fleeFor) setMode(c, 'roam');
      break;
    case 'dig': {
      const t = c.prey && run.tiles[c.prey.gx + ',' + c.prey.gz];
      if (!t || !t.deck) { c.prey = null; setMode(c, 'stalk'); break; }
      face(c, c.prey.gx * TILE, c.prey.gz * TILE, dt, 2);
      if (threat && c.cool <= 0) { setMode(c, 'stalk'); break; }
      damageFrom(run, c, c.prey.gx, c.prey.gz, S.rake * dt);
      break;
    }
    case 'stalk':
      if (threat) fight(run, c, dt, s, opts);
      else if (c.warden) setMode(c, 'idle');
      else seekPost(run, c, dt, opts);
      break;
    default:
      if (threat) setMode(c, 'stalk');
      else if (s.night && !c.warden) setMode(c, 'stalk');
      else wander(run, c, c.hx, c.hz, c.warden ? 6 : 12, 0.7, dt, opts);
  }
}

function fight(run, c, dt, s, opts) {
  face(c, s.px, s.pz, dt, 1.7);
  if (s.d > S.reach * 0.85) go(run, c, s.px, s.pz, S.speed, dt, opts);
  if (s.d < S.reach && c.cool <= 0) startTell(run, c, { ...clawTell, x: c.x, z: c.z, yaw: c.yaw });
}

function seekPost(run, c, dt, opts) {
  if (!c.prey) c.prey = nearestTile(run, c.x, c.z);
  if (!c.prey) { wander(run, c, 0, 0, 10, 0.8, dt, opts); return; }
  const tx = c.prey.gx * TILE;
  const tz = c.prey.gz * TILE;
  if (Math.hypot(tx - c.x, tz - c.z) < 2.5) setMode(c, 'dig');
  else if (!go(run, c, tx, tz, S.speed, dt, opts) && c.modeT > 6) { c.prey = null; c.modeT = 0; }
}
