// How near the next bad weather stands on the horizon, and on which side: it comes from upwind.
import { weatherForecast } from '../weather/forecast.js';

const HEAVY = { squall: 1, gale: 0.85, rain: 0.7 };
const SEEN_FOR = 8;

/** stormAhead(run) -> { k: 0..1, az } or null */
export function stormAhead(run) {
  const f = weatherForecast(run);
  const heavy = f && HEAVY[f.kind];
  if (!heavy || HEAVY[run.weather.now] || f.inHours > SEEN_FOR) return null;
  return { k: heavy * (1 - (f.inHours / SEEN_FOR) * 0.55), az: (run.weather.windYaw || 0) + Math.PI };
}
