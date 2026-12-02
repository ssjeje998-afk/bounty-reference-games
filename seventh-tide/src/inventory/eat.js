// Eating: every food feeds you, and the hot ones also warm you.
import { ITEMS, FOODS } from './items.js';
import { count, take } from './belt.js';
import { giftOf } from '../gifts/table.js';
import { push, note } from '../run/events.js';
import { tally } from '../score/nightStats.js';

/** Eat one of an item from the belt. */
export function eat(run, id) {
  const it = ITEMS[id];
  if (!it || !it.food || !take(run, id, 1)) return false;
  if (id === 'eel' && run.stats.total.eaten === 0) note(run, 'Raw eel. Smoked would have been better.');
  feed(run, it, id);
  return true;
}

/** How much of a belly a meal fills. */
export const fillOf = (run, meal) => (meal.food || 0) * (1 + giftOf(run, 'saltfed'));

/** Feed the body: { food, warm, stamina, guard } (guard is hours without chill). */
export function feed(run, meal, id) {
  const p = run.player;
  p.hunger = Math.min(100, p.hunger + fillOf(run, meal));
  if (meal.warm) p.warmth = Math.min(100, p.warmth + meal.warm);
  if (meal.stamina) p.stamina = 100;
  if (meal.guard) p.toddy = Math.max(p.toddy || 0, meal.guard);
  if (meal.mend) p.tea = Math.max(p.tea || 0, meal.mend);
  tally(run, 'eaten', 1);
  push(run, { type: 'eat', item: id });
}

/** The food on the belt that wastes the least, or null. Tallow is kept for the lamp. */
export function bestFood(run) {
  const gap = 100 - run.player.hunger;
  let best = null;
  for (const id of FOODS) {
    if (id === 'tallow' || !count(run, id)) continue;
    const waste = Math.max(0, ITEMS[id].food - gap) + (ITEMS[id].food < 12 ? 2 : 0);
    if (!best || waste < best.waste) best = { id, waste };
  }
  return best ? best.id : null;
}
