// Bring a creature into the run.
import { STATS } from './stats.js';
import { newId, roll } from '../world/dice.js';
import { groundAt } from '../world/terrain.js';

/** Make one at a point; hx, hz is the place it calls home. */
export function makeCreature(run, kind, x, z, extra = {}) {
  const s = STATS[kind];
  const c = {
    id: newId(run), kind, x, z, y: groundAt(x, z), yaw: roll(run) * 6.28, hp: s.hp, max: s.hp,
    mode: kind === 'siftworm' || kind === 'falselamp' ? 'lurk' : 'roam', modeT: 0, flash: 0, stagger: 0, tell: null, last: null,
    hx: x, hz: z, kx: 0, kz: 0, cool: 1, angry: 0, poise: 0, spin: roll(run) * 6.28, side: roll(run) < 0.5 ? 1 : -1, gait: 0, fleeFor: 4, ...extra,
  };
  run.creatures.push(c);
  return c;
}
