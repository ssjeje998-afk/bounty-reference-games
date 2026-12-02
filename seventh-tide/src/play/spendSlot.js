// Press a belt number: eat it, close a wound with it, or pour it into the lamp, whichever it is for.
import { eat, heal, refuelLamp } from '../run/commands.js';
import { ITEMS } from '../inventory/items.js';

/** Spend what lies in a belt slot on whatever it serves best. */
export function pointInTime(run, slot) {
  const s = run.belt[slot];
  if (!s) return false;
  const it = ITEMS[s.id];
  if (it.heal) return heal(run);
  if (it.fuel && run.player.lampFuel < 1 && run.player.hunger > 40) return refuelLamp(run);
  if (it.food) return eat(run, s.id);
  return false;
}
