// Hunger: falls with the hours, faster with sprinting, cold and heat; an empty belly eats health.
import { modeOf } from './difficulty.js';
import { inHeat } from './heat.js';

export const HUNGER_PER_HOUR = 2.5;

/** Hunger lost an hour by a warm and wakeful body. */
export const hungerRate = (run, effort) => HUNGER_PER_HOUR * (1 + effort * 0.35) * modeOf(run).drain;

/** Advance hunger by `hours`; `effort` adds to the drain (0 rest, 1 hard work). Returns health lost per hour. */
export function stepHunger(run, hours, effort) {
  const p = run.player;
  let rate = hungerRate(run, effort);
  if (p.warmth < 30) rate *= 1.25;
  if (inHeat(run)) rate *= 1.4;
  if (p.pose === 'sleep') rate *= 0.55;
  p.hunger = Math.max(0, p.hunger - rate * hours);
  return p.hunger <= 0 ? 4.5 : 0;
}
