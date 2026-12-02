// Plucker mind: circles by day, stoops on food on your belt or on an open smoke rack; a kite keeps it off.
import { plucker as S } from './stats.js';
import { stoopTell } from './tell.js';
import { fly, wander } from '../steer.js';
import { startTell, setMode } from '../mind.js';
import { strikePlayer } from '../../combat/strike.js';
import { fixtureNear } from '../../build/fixtureNear.js';
import { openRack } from '../targets.js';
import { count, take } from '../../inventory/belt.js';
import { TILE } from '../../build/grid.js';
import { push } from '../../run/events.js';

const LIKES = ['crabcake', 'smoked', 'saltfish', 'eel', 'egg', 'clam', 'kelp'];
const kiteOver = (run, x, z) => fixtureNear(run, 'kite', 14, x, z) !== null;
const snack = (run) => LIKES.find((id) => count(run, id) > 0);

export function think(run, c, dt, s) {
  switch (c.mode) {
    case 'steal': {
      const g = c.prey;
      const x = g ? g.gx * TILE : s.px;
      const z = g ? g.gz * TILE : s.pz;
      fly(c, x, z, S.run, 2, dt);
      if (kiteOver(run, x, z) || c.modeT > 7) { leave(c); break; }
      if (Math.hypot(x - c.x, z - c.z) > 1.6) break;
      if (g) raidRack(run, c, g);
      else startTell(run, c, { ...stoopTell, x: s.px, z: s.pz, yaw: s.yaw });
      break;
    }
    case 'strike': {
      const landed = strikePlayer(run, c, c.last, S.damage, 1) === 'hit';
      const item = landed ? snack(run) : null;
      if (item && take(run, item, 1)) { c.loot = { id: item, n: 1 }; push(run, { type: 'steal', item, x: c.x, z: c.z }); }
      leave(c);
      break;
    }
    case 'flee':
      fly(c, c.hx, c.hz, S.run, S.high, dt);
      if (c.modeT > c.fleeFor) { setMode(c, 'roam'); c.cool = 14; }
      break;
    default: {
      c.spin += dt * 0.5;
      fly(c, s.px * 0.7 + Math.sin(c.spin) * 15, s.pz * 0.7 + Math.cos(c.spin) * 15, S.speed, S.high, dt);
      if (c.cool > 0 || !s.day) break;
      const rack = openRack(run);
      if (rack && !kiteOver(run, rack.gx * TILE, rack.gz * TILE)) { c.prey = rack; setMode(c, 'steal'); }
      else if (snack(run) && s.d < 26 && !kiteOver(run, s.px, s.pz)) { c.prey = null; setMode(c, 'steal'); }
      else c.cool = 2;
    }
  }
}

function raidRack(run, c, g) {
  const tile = run.tiles[g.gx + ',' + g.gz];
  if (tile && tile.stock > 0) {
    tile.stock -= 1;
    c.loot = { id: 'eel', n: 1 };
    push(run, { type: 'steal', item: 'eel', x: c.x, z: c.z });
    push(run, { type: 'warn', text: 'A plucker is at the smoke rack' });
  }
  leave(c);
}

function leave(c) {
  setMode(c, 'flee');
  c.fleeFor = 6;
  c.cool = 16;
}
