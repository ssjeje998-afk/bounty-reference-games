// What makes a hit and a pickup read in one frame. A landed blow freezes the world for a few hundredths of a
// second (hit-stop), bursts a white star where it landed, kicks the camera and floats the damage number. A
// pickup pops a "+1 WOOD" with the item's own icon, and pickups in a row add up into one "+3 WOOD" that
// pops again each time, so a run of strokes reads as one growing haul.
import { ITEM_KINDS } from '../inventory/itemKinds.js';

export const HIT_STOP_SECONDS = 0.07;
export const POP_SECONDS = 0.14;

/** A blow landed at (x, y, z): star, freeze, kick, and the number. */
export function hitLanded(world, x, y, z, damage, colour = '#ffffff', words = '') {
  world.hitStop = HIT_STOP_SECONDS;
  world.shake = Math.max(world.shake, 0.22);
  world.puffs.push({ kind: 'flash', x, z, y, age: 0 });
  world.floats.push({ text: words ? `-${damage} ${words}` : `-${damage}`, x, z, age: 0, colour, big: true, hit: true });
}

/** `count` of an item came onto the belt from the thing at (x, z). */
export function pickedUp(world, item, x, z, colour, count = 1) {
  const running = world.floats.find((float) => float.item === item && float.age < 1.1 && Math.hypot(float.x - x, float.z - z) < 3);
  if (running) {
    running.count += count;
    running.text = `+${running.count} ${ITEM_KINDS[item].name}`;
    running.age = 0;
    running.x = x;
    running.z = z;
    return running;
  }
  const float = { text: `+${count} ${ITEM_KINDS[item].name}`, item, count, x, z, age: 0, colour, big: true };
  world.floats.push(float);
  world.puffs.push({ kind: 'sparks', x, z, y: 1.4, age: 0 });
  return float;
}

/** While a hit-stop holds, the world does not step: returns true when this step should be skipped. */
export function heldByHitStop(world, dt) {
  if (!(world.hitStop > 0)) return false;
  world.hitStop -= dt;
  return true;
}
