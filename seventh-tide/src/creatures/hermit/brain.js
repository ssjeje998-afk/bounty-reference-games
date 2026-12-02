// Hermit mind: walks to one of your fixtures, backs into it, and walks off wearing it.
import { hermit as S } from './stats.js';
import { go, face, wander } from '../steer.js';
import { setMode } from '../mind.js';
import { treadSpikes } from '../spikesUnder.js';
import { nearestFixtureTo, liftFixture } from '../../build/stolen.js';
import { TILE } from '../../build/grid.js';
import { push } from '../../run/events.js';
import { WORLD_HALF } from '../../world/terrain.js';

const OPTS = { solid: true, slow: true };

export function think(run, c, dt, s) {
  if (treadSpikes(run, c, dt)) return;
  if (c.shell) {
    if (c.mode !== 'flee') { setMode(c, 'flee'); c.fleeFor = 999; }
    go(run, c, c.x * 1.5, c.z * 1.5, S.run, dt, { slow: true });
    if (Math.hypot(c.x, c.z) > 70 || Math.abs(c.x) > WORLD_HALF - 12 || Math.abs(c.z) > WORLD_HALF - 12) c.gone = true;
    return;
  }
  switch (c.mode) {
    case 'flee':
      go(run, c, c.hx, c.hz, S.run * 1.6, dt, { slow: true });
      if (c.modeT > c.fleeFor) setMode(c, 'roam');
      break;
    case 'steal': {
      const t = c.prey && run.tiles[c.prey.gx + ',' + c.prey.gz];
      if (!t || !t.fixture) { c.prey = null; setMode(c, 'roam'); break; }
      face(c, c.prey.gx * TILE, c.prey.gz * TILE, dt, 1.5);
      if (c.modeT > 4.5) take(run, c);
      break;
    }
    default:
      c.prey = c.cool <= 0 ? nearestFixtureTo(run, c.x, c.z) : null;
      if (!c.prey) { wander(run, c, c.hx, c.hz, 10, 0.7, dt, OPTS); break; }
      c.mode = 'stalk';
      if (Math.hypot(c.prey.gx * TILE - c.x, c.prey.gz * TILE - c.z) < 2.9) setMode(c, 'steal');
      else if (!go(run, c, c.prey.gx * TILE, c.prey.gz * TILE, S.speed, dt, OPTS)) c.cool = 3;
  }
}

function take(run, c) {
  c.shell = liftFixture(run, c.prey.gx, c.prey.gz);
  c.breaks = S.breaks;
  push(run, { type: 'steal', item: c.shell.piece, x: c.x, z: c.z, by: 'hermit' });
  push(run, { type: 'warn', text: 'A hermit is walking off with your ' + c.shell.name });
}
