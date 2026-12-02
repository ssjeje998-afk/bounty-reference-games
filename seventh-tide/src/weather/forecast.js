// The forecast: the next change of weather inside twelve hours, and what it will do to you.
import { weatherOfWatch, watchAt, WATCH_HOURS } from './plan.js';
import { WEATHERS } from './kinds.js';

/** { kind, name, inHours, effect }: the next different weather, or the present one holding. */
export function weatherForecast(run) {
  const k = watchAt(run.t);
  const now = weatherOfWatch(run.seed, k);
  for (let i = 1; i <= 2; i++) {
    const kind = weatherOfWatch(run.seed, k + i);
    if (kind === now) continue;
    const inHours = (k + i) * WATCH_HOURS - run.t;
    return { kind, name: WEATHERS[kind].name, inHours, effect: WEATHERS[kind].effect };
  }
  return { kind: now, name: WEATHERS[now].name, inHours: 12, effect: WEATHERS[now].effect };
}
