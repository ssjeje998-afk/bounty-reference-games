// Warmth: the night, wet clothes and frost take it; daylight, fire, a roof, clothes and hot food give it back.
import { daylight } from '../clock/dayClock.js';
import { shelterAt } from '../build/shelter.js';
import { fireNear } from '../light/fireNear.js';
import { weatherNow } from '../weather/stepWeather.js';
import { worn } from '../inventory/wear.js';
import { giftOf } from '../gifts/table.js';
import { modeOf } from './difficulty.js';

/** Warmth gained or lost per hour here and now. */
export function warmthRate(run) {
  const p = run.player;
  const cover = shelterAt(run, p.x, p.z);
  const w = weatherNow(run);
  const sun = daylight(run.t);
  let loss = (1 - sun) * 6.5 * (1 - giftOf(run, 'seablood')) + p.wet * 7 + Math.max(0, p.depth - 0.5) * 9 * (1 - giftOf(run, 'dryfeet'));
  loss *= worn(run, 'hood') && (w.name === 'Frost' || w.name === 'Sea fog') ? 1 + (w.chill - 1) * 0.3 : w.chill;
  if (run.weather.wind > 8) loss *= 1.2;
  if (worn(run, 'oilskin')) loss *= 0.55;
  if (worn(run, 'waxcoat')) loss *= 0.6;
  if (worn(run, 'mantle')) loss *= 0.84;
  if (worn(run, 'hood')) loss *= 0.9;
  if (worn(run, 'gloves')) loss *= 0.93;
  loss *= 1 - cover * 0.6;
  loss *= modeOf(run).drain;
  if (p.toddy > 0) loss *= 0.15;
  let gain = sun * (p.wet < 0.4 ? 5 : 1.5);
  if (fireNear(run, p.x, p.z)) gain += 26;
  if (p.tool === 'brand' && p.brandFuel > 0) gain += 5;
  return gain - loss;
}

/** Advance warmth; returns the health lost per hour to cold. */
export function stepWarmth(run, hours) {
  const p = run.player;
  p.toddy = Math.max(0, (p.toddy || 0) - hours);
  p.warmth = Math.max(0, Math.min(100, p.warmth + warmthRate(run) * hours));
  return p.warmth <= 0 ? 7 : 0;
}
