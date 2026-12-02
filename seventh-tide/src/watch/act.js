// What can be done from the bill itself: feed the Light, eat supper.
import { feedLight } from '../light/greatLight.js';
import { eat, feed } from '../inventory/eat.js';
import { count } from '../inventory/belt.js';
import { atHome } from '../inventory/store.js';
import { ITEMS } from '../inventory/items.js';

/** One of an item into the Light (only beside it). */
export const feedFromBill = (run, item) => feedLight(run, item);

/** Eat one of an item: off the belt, or at home straight out of the store. */
export function eatFromBill(run, item) {
  if (count(run, item)) return eat(run, item);
  if (!ITEMS[item] || !ITEMS[item].food || !atHome(run) || !run.store[item]) return false;
  run.store[item] -= 1;
  feed(run, ITEMS[item], item);
  return true;
}
