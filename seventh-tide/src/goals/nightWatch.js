// What the night itself asks: hold the Light until dawn, or on the seventh until the fleet comes.
import { dayOf, hourOfDay } from '../clock/dayClock.js';
import { isLampHour } from '../clock/lampHours.js';

/** The night's one line while lamps burn: { hours, text }, or null by day. */
export function nightWatch(run) {
  if (!isLampHour(run.t) || run.over) return null;
  const h = hourOfDay(run.t);
  if (h >= 6 && h < 12) return null;
  const hours = Math.max(1, Math.round(h >= 12 ? 30 - h : 6 - h));
  return { hours, text: dayOf(run.t) === 7 ? 'Hold the Light till the fleet' : 'Hold the Light until dawn' };
}
