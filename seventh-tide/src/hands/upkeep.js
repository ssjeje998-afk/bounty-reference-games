// Dawn among the hands: the hurt get up, the lost are back where they were found, and everybody eats.
import { ITEMS, FOODS } from '../inventory/items.js';
import { count, take } from '../inventory/belt.js';
import { handById } from './roster.js';
import { push, warn } from '../run/events.js';

const UP_AT_HOME = 30;
const UP_OUT = 40;
const HOME = 12;

/** Cheapest fill first; tallow last of all, for it is also the lamp's. */
const MEALS = FOODS.slice().sort((a, b) => (ITEMS[a].food + (a === 'tallow' ? 100 : 0)) - (ITEMS[b].food + (b === 'tallow' ? 100 : 0)));

/** Take one meal from the store, else the belt: the item, or null. */
function meal(run) {
  const stored = MEALS.find((id) => run.store[id] > 0);
  if (stored) { run.store[stored] -= 1; return stored; }
  const carried = MEALS.find((id) => count(run, id) > 0);
  if (carried) take(run, carried, 1);
  return carried || null;
}

function getUp(h) {
  if (Math.hypot(h.x, h.z) < HOME) { Object.assign(h, { state: 'home', post: 'rest', hp: UP_AT_HOME }); return; }
  const { x, z } = handById[h.id];
  Object.assign(h, { state: 'waiting', hp: UP_OUT, x, z });
}

/** The hands at dawn. */
export function dawnHands(run) {
  for (const h of run.hands) {
    if (h.state === 'down') getUp(h);
    if (h.state !== 'home') continue;
    const item = meal(run);
    h.fed = !!item;
    h.hungry = item ? 0 : h.hungry + 1;
    push(run, { type: 'hand', id: h.id, what: item ? 'fed' : 'unfed', item });
    if (!item) warn(run, 'unfed', 'No meal for ' + handById[h.id].name + ': half work tonight', 1);
  }
}
