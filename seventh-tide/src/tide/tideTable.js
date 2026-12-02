// The tide table: how high the sea stands at any hour, night by night, up to the spring tide.
import { dayOf, hourOfDay } from '../clock/dayClock.js';
import { surgeAtNight } from '../weather/surge.js';

export const HIGH_WATERS = [0.9, 1.2, 1.5, 1.9, 2.3, 2.7, 3.2];
export const LOW_WATER = -1.7;
export const FLOOD_FROM = 15;
export const OUT_BY = 7;

const ease = (k) => {
  const c = Math.max(0, Math.min(1, k));
  return c * c * (3 - 2 * c);
};

/** High water of a night before any surge; after the seventh the moon starts again, a little higher. */
export function tableHigh(day) {
  if (day < 1) return 0.6;
  const lap = Math.floor((day - 1) / 7);
  return Math.min(3.4, HIGH_WATERS[(day - 1) % 7] + lap * 0.1);
}

/** The night whose water is moving at time t (the last of it is still leaving until 07:00). */
export const tideDay = (t) => Math.floor((t - 1) / 24) + 1;

/** Water level in metres at run time t with a given surge. */
export function levelAt(t, surge = 0) {
  const day = tideDay(t);
  if (day < 1) return LOW_WATER;
  const h = hourOfDay(t);
  const high = tableHigh(day) + surge;
  let k = 0;
  if (h >= FLOOD_FROM) k = ease((h - FLOOD_FROM) / (24 - FLOOD_FROM));
  else if (h < OUT_BY) k = 1 - ease(h / OUT_BY);
  return LOW_WATER + (high - LOW_WATER) * k;
}

/** Water level now. */
export const waterLevel = (run) => levelAt(run.t, run.weather.surge);

/** High water expected on a night, its forecast surge included. */
export const highWater = (run, day = dayOf(run.t)) => tableHigh(day) + surgeAtNight(run.seed, day);

/** What the tide is doing now. */
export function tideState(run) {
  const level = waterLevel(run);
  const h = hourOfDay(run.t);
  const rising = h >= FLOOD_FROM;
  const hoursToHigh = h >= OUT_BY ? 24 - h : 0;
  const high = highWater(run, Math.max(1, tideDay(run.t)));
  let label = 'SEA OUT';
  if (rising) label = h > 22.8 ? 'HIGH WATER' : 'FLOOD RISING';
  else if (h < OUT_BY) label = h < 1.2 ? 'HIGH WATER' : 'EBBING';
  if (h >= FLOOD_FROM && h < FLOOD_FROM + 0.5) label = 'SEA TURNING';
  return { level, rising, hoursToHigh, high, label };
}
