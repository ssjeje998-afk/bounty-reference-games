// Raw fish and raw meat are poor food. Hold them over a lit fire for a moment and they become a real meal that
// also warms you. No fire, no cooking: the fire is your kitchen as well as your wall.
import { ITEM_KINDS } from '../inventory/itemKinds.js';
import { addToBelt, countOf, takeFromBelt } from '../inventory/beltOfSixSlots.js';
import { noteCrafted } from '../score/nightsSurvived.js';

export function rawFoodOnBelt(belt) {
  for (const slot of belt.slots) if (slot && ITEM_KINDS[slot.item].raw) return slot.item;
  return null;
}

export function cookOne(world) {
  const raw = rawFoodOnBelt(world.belt);
  if (!raw) return { ok: false, why: 'NOTHING RAW TO COOK' };
  if (!world.fire.lit) return { ok: false, why: 'THE FIRE IS COLD' };
  const cooked = ITEM_KINDS[raw].cooksTo;
  takeFromBelt(world.belt, raw, 1);
  if (addToBelt(world.belt, cooked, 1) === 0) {
    addToBelt(world.belt, raw, 1);
    return { ok: false, why: 'BELT FULL' };
  }
  noteCrafted(world, cooked);
  world.sounds.push('sizzle');
  world.puffs.push({ kind: 'steam', x: world.fire.x, z: world.fire.z, y: 0.9, age: 0 });
  world.floats.push({ text: `COOKED: ${ITEM_KINDS[cooked].name}`, x: world.fire.x, z: world.fire.z, age: 0, colour: '#ffcf6b' });
  return { ok: true, left: countOf(world.belt, raw) };
}

export const COOK_SECONDS = 1.2;
