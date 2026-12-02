// Midday heat: hunger and strength go faster from ten to four.
import { hourOfDay } from '../clock/dayClock.js';

/** True while the heat is on you. */
export function inHeat(run) {
  const h = hourOfDay(run.t);
  return run.weather.now === 'heat' && h > 9.5 && h < 16.5;
}
