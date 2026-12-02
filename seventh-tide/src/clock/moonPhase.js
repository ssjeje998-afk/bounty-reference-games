// The moon: a thin crescent on the first night, full on the seventh.
import { dayOf } from './dayClock.js';

/** Fullness 0..1 for the night that belongs to time t. */
export function moonFullness(t) {
  const night = ((dayOf(t) - 1) % 7) + 1;
  return 0.12 + (0.88 * (night - 1)) / 6;
}

/** The almanac's word for tonight's moon. */
export function moonName(t) {
  const f = moonFullness(t);
  if (f > 0.97) return 'full moon';
  if (f > 0.6) return 'gibbous moon';
  if (f > 0.4) return 'half moon';
  return 'crescent moon';
}
