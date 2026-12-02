// Eat the food in the selected slot (or, if that slot is not food, the best food on the belt). Medicine is used
// the same way, but only when it is the thing selected: a poultice is never eaten by accident.
import { ITEM_KINDS, isFood } from '../inventory/itemKinds.js';
import { selectedItem, takeFromBelt } from '../inventory/beltOfSixSlots.js';

export function eatFromTheBelt(world) {
  const belt = world.belt;
  let item = selectedItem(belt);
  if (!item || !isFood(item)) {
    item = null;
    for (const slot of belt.slots) {
      if (slot && isFood(slot.item) && (!item || ITEM_KINDS[slot.item].food > ITEM_KINDS[item].food)) item = slot.item;
    }
  }
  if (!item) return { ok: false, why: 'NO FOOD ON THE BELT' };
  const kind = ITEM_KINDS[item];
  const player = world.player;
  takeFromBelt(belt, item, 1);
  player.hunger = Math.min(100, player.hunger + kind.food);
  if (kind.warms) player.warmth = Math.min(100, player.warmth + kind.warms);
  if (kind.heals) player.health = Math.min(100, player.health + kind.heals);
  if (kind.steadiesHungerFor) player.steadyFor = kind.steadiesHungerFor;
  if (kind.food > 0) world.stats.mealsEaten += 1;
  else world.stats.medicineUsed += 1;
  world.sounds.push('eat');
  world.floats.push({ text: kind.food > 0 ? `ATE ${kind.name}: +${kind.food} HUNGER${kind.warms ? `, +${kind.warms} WARMTH` : ''}` : `${kind.name}: ${kind.heals ? `+${kind.heals} HEALTH` : ''}${kind.warms ? ` +${kind.warms} WARMTH` : ''}${kind.steadiesHungerFor ? ` HUNGER SLOWED ${kind.steadiesHungerFor} s` : ''}`, x: player.x, z: player.z, age: 0, colour: '#bfe08a' });
  return { ok: true };
}
