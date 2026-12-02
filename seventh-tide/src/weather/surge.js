// Storm surge: how much a night's weather lifts its high water.
import { weatherOfWatch } from './plan.js';
import { WEATHERS } from './kinds.js';

/** Metres added to the high water of a night by the weather of its two dark watches. */
export function surgeAtNight(seed, day) {
  if (day < 1) return 0;
  const k = (day - 1) * 4;
  return Math.max(WEATHERS[weatherOfWatch(seed, k + 2)].surge, WEATHERS[weatherOfWatch(seed, k + 3)].surge);
}
