// Move the sky toward the weather of this watch; wind, rain, fog and surge never jump.
import { weatherOfWatch, watchAt, WATCH_HOURS } from './plan.js';
import { WEATHERS } from './kinds.js';
import { surgeAtNight } from './surge.js';
import { tideDay } from '../tide/tideTable.js';
import { push } from '../run/events.js';

const toward = (v, goal, step) => (v < goal ? Math.min(goal, v + step) : Math.max(goal, v - step));

/** Advance run.weather by `hours` of game time. */
export function stepWeather(run, hours) {
  const w = run.weather;
  const k = watchAt(run.t);
  const kind = weatherOfWatch(run.seed, k);
  if (kind !== w.now) {
    w.now = kind;
    push(run, { type: 'weather', kind, text: WEATHERS[kind].name + ': ' + WEATHERS[kind].effect });
  }
  w.next = weatherOfWatch(run.seed, k + 1);
  w.nextAt = (k + 1) * WATCH_HOURS;
  const goal = WEATHERS[kind];
  w.wind = toward(w.wind, goal.wind, hours * 10);
  w.rain = toward(w.rain, goal.rain, hours * 1.2);
  w.fog = toward(w.fog, goal.fog, hours * 0.9);
  w.surge = toward(w.surge, surgeAtNight(run.seed, tideDay(run.t)), hours * 0.15);
  w.windYaw = 0.6 + Math.sin(run.t * 0.13 + run.seed) * 1.1;
}

/** The table row of the weather now. */
export const weatherNow = (run) => WEATHERS[run.weather.now];
