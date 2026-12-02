// Knock flint off the grey stones of the scree. Flint lights a cold fire, tips a spear and sparks a lantern
// post, and the scree lies a long walk east of the camp: a trip to plan before dusk.
import { pickedUp } from '../feel/hitsAndPickupsReadInstantly.js';
import { addToBelt, selectedItem } from '../inventory/beltOfSixSlots.js';
import { ITEM_KINDS } from '../inventory/itemKinds.js';
import { noteGathered } from '../score/nightsSurvived.js';

export function knockFlint(world, rock) {
  if (rock.flint <= 0) return { ok: false, why: 'NO FLINT LEFT IN IT' };
  if (addToBelt(world.belt, 'flint', 1) === 0) return { ok: false, why: 'BELT FULL' };
  rock.flint -= 1;
  rock.knock = 1;
  world.sounds.push('knock');
  world.puffs.push({ kind: 'sparks', x: rock.x, z: rock.z, y: 0.6, age: 0 });
  pickedUp(world, 'flint', rock.x, rock.z, '#c9d2e6');
  noteGathered(world, 'flint');
  // A flint pick in the hand splits the stone deeper: every second knock also frees a quartz.
  if (ITEM_KINDS[selectedItem(world.belt)]?.findsQuartz && rock.flint % 2 === 0 && addToBelt(world.belt, 'quartz', 1)) {
    world.floats.push({ text: '+1 QUARTZ', item: 'quartz', x: rock.x, z: rock.z, age: -0.3, colour: '#d6f0ff' });
    noteGathered(world, 'quartz');
  }
  return { ok: true };
}

export const FLINT_SECONDS = 0.7;

export function regrowFlint(world, dt) {
  for (const rock of world.rocks) {
    rock.knock = Math.max(0, (rock.knock ?? 0) - dt * 4);
    if (rock.flint < 3) {
      rock.regrow += dt;
      if (rock.regrow > 110) { rock.flint += 1; rock.regrow = 0; }
    }
  }
}
