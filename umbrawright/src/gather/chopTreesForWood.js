// Chop a pine: each stroke of the hatchet shakes the tree and puts one piece of wood on your belt. Four strokes
// fell it to a stump (and a felled tree no longer casts a shadow near the fire), and the stump bleeds a lump of
// resin. A flint axe in the hand halves the time of every stroke (gather/nearestThingToUse.js).
import { pickedUp } from '../feel/hitsAndPickupsReadInstantly.js';
import { addToBelt } from '../inventory/beltOfSixSlots.js';
import { DAY_SECONDS } from '../daynight/duskCountdownAndLongShadows.js';
import { noteGathered } from '../score/nightsSurvived.js';

export function chopStroke(world, tree) {
  if (addToBelt(world.belt, 'wood', 1) === 0) return { ok: false, why: 'BELT FULL' };
  tree.wood -= 1;
  tree.shake = 1;
  world.stats.woodChopped += 1;
  noteGathered(world, 'wood');
  world.sounds.push('chop');
  world.puffs.push({ kind: 'chips', x: tree.x, z: tree.z, y: 1, age: 0 });
  pickedUp(world, 'wood', tree.x, tree.z, '#ffd08a');
  if (tree.wood <= 0) {
    tree.felled = true;
    tree.fellAt = world.time;
    tree.regrowAt = world.time + DAY_SECONDS * 2;
    world.sounds.push('fall');
    if (addToBelt(world.belt, 'resin', 1)) {
      world.floats.push({ text: '+1 RESIN', item: 'resin', x: tree.x, z: tree.z, age: -0.3, colour: '#e0a030' });
      noteGathered(world, 'resin');
    }
  }
  return { ok: true };
}

export const CHOP_SECONDS = 0.5;

export function regrowTrees(world) {
  for (const tree of world.trees) {
    if (tree.felled && world.time > tree.regrowAt && Math.hypot(tree.x - world.player.x, tree.z - world.player.z) > 12) {
      tree.felled = false;
      tree.wood = 4;
    }
  }
}
