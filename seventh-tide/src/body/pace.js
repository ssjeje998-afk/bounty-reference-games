// How fast Ansa walks: footwear, sled, frost, gale and hunger all change it.
import { weatherNow } from '../weather/stepWeather.js';
import { worn } from '../inventory/wear.js';
import { wadeFactor, ANKLE, CHEST } from '../tide/wadeSpeed.js';
import { giftOf } from '../gifts/table.js';

export const WALK = 4.2;
export const SPRINT = 6;

/** Walking speed on dry ground now. */
export function walkSpeed(run) {
  let v = WALK;
  if (worn(run, 'boards')) v *= 1.06;
  if (worn(run, 'waxcoat')) v *= 0.94;
  if (run.gear.sled) v *= 0.96;
  if (run.player.hunger <= 0) v *= 0.85;
  const w = weatherNow(run).name;
  if (w === 'Frost') v *= 0.93;
  if (w === 'Gale') v *= 0.84;
  return v;
}

/** Share of the pace left at a depth, for what is worn and for the ebb stride. */
export function wadePace(run, depth) {
  let f = wadeFactor(depth);
  if (depth > CHEST && worn(run, 'corkvest')) f = 0.66;
  else if (worn(run, 'eelboots') && depth < CHEST) f += (1 - f) * 0.6;
  return depth < ANKLE ? f : Math.min(1, f * (1 + giftOf(run, 'ebbstride')));
}
