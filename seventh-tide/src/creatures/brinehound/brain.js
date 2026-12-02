// Brinehound mind: the pack circles, one rushes at a time; nets stop them, fire holds them off.
import { brinehound as S } from './stats.js';
import { rushTell } from './tell.js';
import { go, face, wander } from '../steer.js';
import { startTell, setMode } from '../mind.js';
import { strikePlayer } from '../../combat/strike.js';
import { fireHolds } from '../../light/lightField.js';
import { nearestTile } from '../targets.js';
import { nearestLadder, gnawLadder } from '../../build/ladders.js';
import { damageFrom, rockBetween } from '../../build/breakwater.js';
import { distracted } from './distract.js';
import { hurtPunt } from '../../punt/stepPunt.js';
import { TILE } from '../../build/grid.js';
import { netBetween, snagNet } from '../../build/nets.js';
import { push } from '../../run/events.js';

const LEAP = 1.0;
const OPTS = { minDepth: S.minDepth, solid: true, net: true, fire: true };

/** Is another hound of this pack already committed? */
const packBusy = (run, c) => run.creatures.some((o) => o !== c && o.kind === c.kind && o.pack === c.pack && (o.mode === 'tell' || o.mode === 'strike'));

export function think(run, c, dt, s) {
  const held = fireHolds(run, s.px, s.pz);
  const near = s.reach || s.level > run.player.y - LEAP;
  if (c.mode !== 'tell' && c.mode !== 'strike' && c.mode !== 'recover' && distracted(run, c, dt, s, OPTS)) return;
  switch (c.mode) {
    case 'circle': {
      c.spin += dt * 0.55 * c.side;
      const r = held ? 8.5 : 6;
      const ok = go(run, c, s.px + Math.sin(c.spin) * r, s.pz + Math.cos(c.spin) * r, S.speed, dt, OPTS);
      if (!ok) { c.side = -c.side; c.stuck = (c.stuck || 0) + dt; } else c.stuck = 0;
      if (s.d > 30) setMode(c, 'roam');
      else if (!held && near && s.d < 7 && c.cool <= 0 && c.modeT > 1.2 && !packBusy(run, c)) startTell(run, c, { ...rushTell, x: c.x, z: c.z, yaw: s.yaw });
      else if (!near && c.modeT > 5) startGnaw(run, c);
      break;
    }
    case 'strike':
      rush(run, c);
      c.cool = 2.4;
      setMode(c, 'recover');
      break;
    case 'recover':
      if (c.modeT > 0.95) setMode(c, 'circle');
      break;
    case 'dig': {
      if (c.ladder) { gnaw(run, c, dt, near || held); break; }
      const t = c.prey && run.tiles[c.prey.gx + ',' + c.prey.gz];
      if (!t || near || held) { setMode(c, 'circle'); break; }
      if (Math.hypot(c.prey.gx * TILE - c.x, c.prey.gz * TILE - c.z) > 2.3) {
        if (!go(run, c, c.prey.gx * TILE, c.prey.gz * TILE, S.speed, dt, OPTS) && c.modeT > 3) setMode(c, 'circle');
      } else { face(c, c.prey.gx * TILE, c.prey.gz * TILE, dt, 4); damageFrom(run, c, c.prey.gx, c.prey.gz, S.gnaw * dt); }
      break;
    }
    case 'flee':
      go(run, c, c.x * 2 - s.px, c.z * 2 - s.pz, S.speed * 1.2, dt, OPTS);
      if (c.modeT > c.fleeFor) setMode(c, 'circle');
      break;
    default: {
      const sense = (run.player.lampLit ? 40 : s.still ? 14 : 24) * s.notice;
      if (s.d < sense) { setMode(c, 'circle'); c.spin = s.yaw + Math.PI; }
      else wander(run, c, s.px * 0.5, s.pz * 0.5, 24, S.speed * 0.6, dt, OPTS);
    }
  }
}

/** The rush: a net in its way stops it dead. */
function rush(run, c) {
  const net = netBetween(run, c.x, c.z, c.last.yaw, S.reach);
  if (net) {
    snagNet(run, net, 5);
    push(run, { type: 'block', x: net.x, y: c.y + 0.8, z: net.z, kind: 'netfence' });
    return;
  }
  if (run.punt && run.punt.aboard) hurtPunt(run, 6, 'brinehound');
  strikePlayer(run, c, c.last, run.punt && run.punt.aboard ? S.damage * 0.6 : S.damage, 4);
  c.kx += Math.sin(c.last.yaw) * 7;
  c.kz += Math.cos(c.last.yaw) * 7;
}

/** Gnaw the ladder it picked. */
function gnaw(run, c, dt, stop) {
  const l = c.ladder;
  if (stop || l.tile.edges[l.edge] !== 'ladder') { c.ladder = null; setMode(c, 'circle'); return; }
  if (Math.hypot(l.x - c.x, l.z - c.z) > 1.6) {
    if (!go(run, c, l.x, l.z, S.speed, dt, OPTS) && c.modeT > 4) { c.ladder = null; setMode(c, 'circle'); }
    return;
  }
  face(c, l.x, l.z, dt, 4);
  if (gnawLadder(run, l, S.gnaw * 1.4 * dt)) { c.ladder = null; setMode(c, 'circle'); }
}

function startGnaw(run, c) {
  c.ladder = nearestLadder(run, c.x, c.z, 12);
  if (c.ladder && rockBetween(run, c.ladder.gx, c.ladder.gz, c.x, c.z)) c.ladder = null;
  if (c.ladder) { setMode(c, 'dig'); return; }
  c.prey = nearestTile(run, c.x, c.z, 14);
  if (c.prey) setMode(c, 'dig');
  else c.modeT = 0;
}
