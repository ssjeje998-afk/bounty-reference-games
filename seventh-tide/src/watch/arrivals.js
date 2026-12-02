// Who comes tonight, one line a kind: how many, from what hour, and whether what answers it is there.
import { nightPlan } from '../creatures/nightPlan.js';
import { ROSTER } from '../creatures/roster.js';
import { weatherOfWatch } from '../weather/plan.js';
import { answerFor } from './answers.js';
import { DUSK } from './nightClock.js';

/** The fog rises for most of an hour before anything stands in it. */
const FOG_RISES = 0.7;

function walkers(run, night) {
  if (night < 2) return [];
  const first = (night - 1) * 4 + 2;
  return [0, 1].filter((i) => weatherOfWatch(run.seed, first + i) === 'fog').map((i) => ({ kind: 'fogwalker', n: 1, hour: DUSK + i * 6 + FOG_RISES, key: 'fog' + (first + i) }));
}

/** [{ kind, name, n, hour, ready, why, word, breaks, here }] in the order they come. */
export function arrivals(run, night, ctx) {
  const byKind = {};
  for (const e of [...nightPlan(run, night), ...walkers(run, night)]) {
    const a = byKind[e.kind] || (byKind[e.kind] = { kind: e.kind, name: ROSTER[e.kind].name, n: 0, hour: e.hour, here: false });
    a.n += e.n;
    a.hour = Math.min(a.hour, e.hour);
    a.here = a.here || !!run.spawned[e.key];
  }
  return Object.values(byKind).map((a) => ({ ...a, ...answerFor(run, a.kind, { ...ctx, hour: a.hour }) })).sort((a, b) => a.hour - b.hour);
}
