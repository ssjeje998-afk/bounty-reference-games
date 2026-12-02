// The bill's clock: hours of one night counted on past midnight, 18 at dusk to 30 at dawn.
import { hourOfDay } from '../clock/dayClock.js';

export const DUSK = 18;
export const DAWN = 30;

/** Run time at an hour of a night. */
export const timeOf = (night, h) => (night - 1) * 24 + h - 6;

/** The hour now on a night's clock (under 18 while that night is still to come). */
export const hourOfNight = (run, night) => run.t - timeOf(night, 0);

/** '02:20' for 26.33. */
export function hourText(h) {
  const m = Math.round(hourOfDay(h - 6) * 60) % 1440;
  return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
}
