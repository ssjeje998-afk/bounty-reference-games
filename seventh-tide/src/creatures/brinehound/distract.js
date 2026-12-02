// What turns a brinehound from the keeper: food left on the ground, then a stag nearer than the keeper is.
import { brinehound as S } from './stats.js';
import { go } from '../steer.js';
import { baitNear, eatBait } from '../bait.js';
import { wound } from '../../combat/wound.js';

/** Follow whatever is easier than the keeper. Returns true while something is. */
export const distracted = (run, c, dt, s, opts) => feed(run, c, dt, opts) || chaseStag(run, c, dt, s, opts);

/** Food on the ground is easier than the keeper. */
function feed(run, c, dt, opts) {
  const b = run.drops.length ? baitNear(run, c) : null;
  if (!b) return false;
  c.mode = 'roam';
  if (b.far > 1.4) return go(run, c, b.x, b.z, S.speed, dt, opts);
  eatBait(run, b.d, dt);
  return true;
}

/** A stag nearer than the player is worth more than the player: chase it, and bite. */
function chaseStag(run, c, dt, s, opts) {
  let prey = null;
  for (const o of run.creatures) {
    if (o.kind !== 'ebbstag' || o.mode === 'dead') continue;
    const d = Math.hypot(o.x - c.x, o.z - c.z);
    if (d < 26 && d < s.d && (!prey || d < prey.d)) prey = { o, d };
  }
  if (!prey) return false;
  c.mode = 'roam';
  if (prey.d > 1.3) return go(run, c, prey.o.x, prey.o.z, S.speed * 1.35, dt, opts);
  if (c.cool <= 0) { wound(run, prey.o, 14, c.x, c.z, { push: 2, kind: 'spikes' }); c.cool = 0.9; }
  return true;
}
