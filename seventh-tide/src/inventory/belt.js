// The belt: eight slots, stacked by kind; a sled makes every stack half as deep again.
import { ITEMS } from './items.js';
import { giftOf } from '../gifts/table.js';

export const SLOTS = 8;

/** How many of an item one slot holds. */
export const stackOf = (run, id) => Math.round((ITEMS[id] ? ITEMS[id].stack : 10) * (run.gear.sled ? 1.5 : 1)) + giftOf(run, 'broadback');

/** How many of an item are on the belt. */
export function count(run, id) {
  let n = 0;
  for (const s of run.belt) if (s && s.id === id) n += s.n;
  return n;
}

/** Add up to n; returns how many fitted. */
export function add(run, id, n) {
  const cap = stackOf(run, id);
  let left = n;
  for (const s of run.belt) {
    if (!left) break;
    if (!s || s.id !== id) continue;
    const put = Math.min(left, cap - s.n);
    if (put > 0) { s.n += put; left -= put; }
  }
  for (let i = 0; i < SLOTS && left > 0; i++) {
    if (run.belt[i]) continue;
    const put = Math.min(left, cap);
    run.belt[i] = { id, n: put };
    left -= put;
  }
  return n - left;
}

/** Take exactly n, or nothing. */
export function take(run, id, n) {
  if (count(run, id) < n) return false;
  let left = n;
  for (let i = SLOTS - 1; i >= 0 && left > 0; i--) {
    const s = run.belt[i];
    if (!s || s.id !== id) continue;
    const got = Math.min(left, s.n);
    s.n -= got;
    left -= got;
    if (s.n === 0) run.belt[i] = null;
  }
  return true;
}

/** Does the belt hold every need? needs = { id: n } */
export const hasAll = (run, needs) => Object.entries(needs).every(([id, n]) => count(run, id) >= n);
