// Getting out of the way: a dodge timed to the end of a telegraph, and never off the deck if it can be helped.
import { rest } from './legs.js';
import { inShape } from '../combat/reach.js';

const REACTION = 0.26;

/** Some telegraphs are not seen in time: which ones depends on the creature and the place, never on a dice roll. */
const noticed = (c, skill) => (Math.abs(Math.sin(c.id * 12.99 + c.tell.x * 7.13 + c.tell.z * 3.71 + (c.tell.beat === 2 ? 5.3 : 0)) * 437.5) % 1) < skill;

/** A dodge if a telegraph is about to land here, else null. */
export function evade(run, skill = 1) {
  const p = run.player;
  const bolt = underBolt(run);
  if (bolt) return bolt;
  for (const c of run.creatures) {
    if (!c.tell || c.tell.dur - c.tell.t > REACTION || !inShape(c.tell, p.x, p.z, 0.5) || !noticed(c, skill)) continue;
    const a = c.tell.shape === 'circle' ? Math.atan2(p.x - c.tell.x || 0.1, p.z - c.tell.z || 0.1) : c.tell.yaw + Math.PI / 2;
    const side = p.onDeck && inward(p, a) ? 1 : p.onDeck ? -1 : 1;
    const i = rest();
    i.mx = Math.sin(a) * side;
    i.mz = Math.cos(a) * side;
    i.dodge = true;
    return i;
  }
  return null;
}

/** Step off the tile the lightning is feeling for. */
function underBolt(run) {
  const b = run.bolt;
  const p = run.player;
  if (!b || b.rod || Math.hypot(p.x - b.x, p.z - b.z) > 2.1) return null;
  const i = rest();
  const tx = p.onDeck ? 2 - b.x : p.x + 1;
  const tz = p.onDeck ? 2 - b.z : p.z + 1;
  const d = Math.hypot(tx - p.x, tz - p.z) || 1;
  i.mx = (tx - p.x) / d;
  i.mz = (tz - p.z) / d;
  return i;
}

const inward = (p, a) => Math.hypot(p.x + Math.sin(a) * 2 - 1, p.z + Math.cos(a) * 2 - 1) < Math.hypot(p.x - Math.sin(a) * 2 - 1, p.z - Math.cos(a) * 2 - 1);
