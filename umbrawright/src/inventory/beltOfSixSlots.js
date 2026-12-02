// A small belt: six slots, each one kind of thing up to its stack. Tools take a whole slot, so carrying a spear
// AND a torch costs two of the six. Beside it hangs a POUCH for the small things (resin, clay, herbs, rope, the
// cloak on your back): a few of each, no slot, never in the hand.
import { ITEM_KINDS } from './itemKinds.js';

export function newBelt() {
  return { slots: [null, null, null, null, null, null], selected: 0, pouch: {} };
}

export const BELT_SLOTS = 6;

export function countOf(belt, item) {
  let total = belt.pouch?.[item] ?? 0;
  for (const slot of belt.slots) if (slot && slot.item === item) total += slot.count;
  return total;
}

/** Adds up to `count`; returns how many actually fitted (a full belt leaves the rest on the ground). */
export function addToBelt(belt, item, count = 1) {
  const stack = ITEM_KINDS[item].stack;
  if (ITEM_KINDS[item].pouch) {
    const fits = Math.max(0, Math.min(count, stack - (belt.pouch[item] ?? 0)));
    if (fits > 0) belt.pouch[item] = (belt.pouch[item] ?? 0) + fits;
    return fits;
  }
  let left = count;
  for (const slot of belt.slots) {
    if (left > 0 && slot && slot.item === item && slot.count < stack) {
      const fits = Math.min(left, stack - slot.count);
      slot.count += fits;
      left -= fits;
    }
  }
  for (let i = 0; i < belt.slots.length && left > 0; i += 1) {
    if (belt.slots[i] === null) {
      const fits = Math.min(left, stack);
      belt.slots[i] = { item, count: fits };
      left -= fits;
    }
  }
  return count - left;
}

export function takeFromBelt(belt, item, count = 1) {
  if (countOf(belt, item) < count) return false;
  if (ITEM_KINDS[item].pouch) {
    belt.pouch[item] -= count;
    if (belt.pouch[item] <= 0) delete belt.pouch[item];
    return true;
  }
  let left = count;
  for (let i = belt.slots.length - 1; i >= 0 && left > 0; i -= 1) {
    const slot = belt.slots[i];
    if (slot && slot.item === item) {
      const taken = Math.min(left, slot.count);
      slot.count -= taken;
      left -= taken;
      if (slot.count === 0) belt.slots[i] = null;
    }
  }
  return true;
}

export function canPay(belt, cost) {
  return Object.keys(cost).every((item) => countOf(belt, item) >= cost[item]);
}

export function pay(belt, cost) {
  if (!canPay(belt, cost)) return false;
  for (const item of Object.keys(cost)) takeFromBelt(belt, item, cost[item]);
  return true;
}

export function selectedItem(belt) {
  return belt.slots[belt.selected]?.item ?? null;
}

/** The tool in the hand is whatever tool sits in the selected slot. */
export function heldTool(belt) {
  const item = selectedItem(belt);
  return item && ITEM_KINDS[item].tool ? ITEM_KINDS[item].tool : null;
}

export function hasRoomFor(belt, item) {
  const stack = ITEM_KINDS[item].stack;
  if (ITEM_KINDS[item].pouch) return (belt.pouch[item] ?? 0) < stack;
  return belt.slots.some((slot) => slot === null || (slot.item === item && slot.count < stack));
}

/** Clothing works while it is in the pouch. */
export function isWearing(belt, item) {
  return (belt.pouch?.[item] ?? 0) > 0;
}
