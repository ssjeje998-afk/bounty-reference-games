// Read the weather now and the next change with its effect.
import { weatherForecast } from '../../weather/forecast.js';

/** weatherRead(run) -> { now, next, inHours, effect } */
export function weatherRead(run) {
  const f = weatherForecast(run) || {};
  return { now: run.weather.now, next: f.kind, inHours: f.inHours, effect: f.effect || '' };
}
