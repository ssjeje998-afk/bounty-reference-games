// Ropefish mind: lies in deep water, takes a wader by the ankle and drags toward deeper.
import { ropefish as S } from './stats.js';
import { coilTell } from './tell.js';
import { go, wander } from '../steer.js';
import { startTell, setMode } from '../mind.js';
import { strikePlayer } from '../../combat/strike.js';
import { inFire } from '../../combat/firepot.js';
import { hurt } from '../../body/health.js';
import { groundAt } from '../../world/terrain.js';
import { worn } from '../../inventory/wear.js';
import { push, warn } from '../../run/events.js';

const OPTS = { minDepth: S.minDepth, solid: true, fire: true };

/** Let the player go. */
export function letGo(run, c) {
  if (run.player.heldBy === c.id) run.player.heldBy = null;
  c.cool = 4;
  setMode(c, 'flee');
  c.fleeFor = 2.5;
}

/** Downhill from a point: the way to deeper water. */
function downhill(x, z) {
  const e = 2;
  const gx = groundAt(x + e, z) - groundAt(x - e, z);
  const gz = groundAt(x, z + e) - groundAt(x, z - e);
  const m = Math.hypot(gx, gz) || 1;
  return { x: -gx / m, z: -gz / m };
}

function drag(run, c, dt) {
  const p = run.player;
  const hold = worn(run, 'eelboots') ? 1 : S.holdFor;
  if (p.depth < 0.5 || c.modeT > hold || p.pose === 'dead') { letGo(run, c); return; }
  const d = downhill(p.x, p.z);
  p.pullX = d.x * S.drag;
  p.pullZ = d.z * S.drag;
  c.x = p.x + d.x * 1.1;
  c.z = p.z + d.z * 1.1;
  p.stamina = Math.max(0, p.stamina - 8 * dt);
  hurt(run, 2.2 * dt, 'ropefish', true);
  warn(run, 'held', 'A ropefish has your ankle: strike it, or burn it', 0.4);
}

export function think(run, c, dt, s) {
  const p = run.player;
  if (p.heldBy === c.id) { drag(run, c, dt); return; }
  const wading = p.depth > 0.8 && !p.onDeck && !inFire(run, p.x, p.z);
  switch (c.mode) {
    case 'strike':
      c.cool = 2.5;
      if (strikePlayer(run, c, c.last, S.damage, 0) === 'hit' && p.depth > 0.6) {
        p.heldBy = c.id;
        setMode(c, 'steal');
        push(run, { type: 'held', id: c.id });
      } else setMode(c, 'recover');
      break;
    case 'recover':
      if (c.modeT > 1.2) setMode(c, 'lurk');
      break;
    case 'flee':
      go(run, c, c.x * 2 - s.px, c.z * 2 - s.pz, S.run, dt, OPTS);
      if (c.modeT > c.fleeFor) setMode(c, 'lurk');
      break;
    default:
      if (wading && s.d < S.reach && c.cool <= 0) startTell(run, c, { ...coilTell, x: s.px, z: s.pz, yaw: s.yaw });
      else if (wading && s.d < 24) { c.mode = 'stalk'; go(run, c, s.px, s.pz, S.run * 0.8, dt, OPTS); } else { c.mode = 'lurk'; wander(run, c, c.hx, c.hz, 10, S.speed * 0.4, dt, OPTS); }
  }
}
