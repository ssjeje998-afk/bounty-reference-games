// The hours when lamps burn: from half past five in the evening until after sunrise.
import { hourOfDay } from './dayClock.js';

export const LAMPS_UP = 17.5;
export const LAMPS_DOWN = 6.6;

/** True while the keeper's lamps should be burning. */
export function isLampHour(t) {
  const h = hourOfDay(t);
  return h >= LAMPS_UP || h < LAMPS_DOWN;
}
