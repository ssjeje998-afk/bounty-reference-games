// Which creatures the keeper has met: seen close by, struck, or come with a night already past.
import { nightCounts } from '../../creatures/nightPlan.js';
import { dayOf } from '../../clock/dayClock.js';

const SIGHT = 42;
const seen = new Map();

/** Note every creature in sight (called a few times a second). */
export function lookAbout(run) {
  if (!seen.has(run.seed)) seen.set(run.seed, new Set());
  const set = seen.get(run.seed);
  for (const c of run.creatures) if (c.mode !== 'dead' && c.mode !== 'lurk' && Math.hypot(c.x - run.player.x, c.z - run.player.z) < SIGHT) set.add(c.kind);
}

/** metKinds(run, also) -> Set of kinds met so far */
export function metKinds(run, also = []) {
  const out = new Set([...(seen.get(run.seed) || []), ...also, ...Object.keys((run.stats.total && run.stats.total.kinds) || {}), ...Object.keys(run.seen || {})]);
  for (let n = 1; n < dayOf(run.t); n++) for (const [kind, k] of Object.entries(nightCounts(run, n))) if (k > 0) out.add(kind);
  return out;
}
