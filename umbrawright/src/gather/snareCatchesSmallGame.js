// A snare is a loop of fiber on a bent stick. By day it catches a pilfer on its way to your food (meat and a
// hide for you); by night it trips one runner of a pack for a few seconds and is torn up doing it. A SNARE LINE
// is three loops on one rope: it reaches twice as far and trips three runners before it is spent.
import { pickedUp } from '../feel/hitsAndPickupsReadInstantly.js';
import { addToBelt } from '../inventory/beltOfSixSlots.js';
import { BUILDABLE_PIECES } from '../build/buildablePieces.js';
import { noteCountered } from '../score/nightsSurvived.js';

export function springSnares(world) {
  for (const piece of world.pieces) {
    const loops = BUILDABLE_PIECES[piece.kind].snares;
    if (!loops || piece.caught) continue;
    for (const creature of world.creatures) {
      if (creature.gone || Math.hypot(creature.x - piece.x, creature.z - piece.z) > loops.reach) continue;
      if (creature.kind === 'pilfer') {
        piece.caught = 'rawMeat';
        creature.gone = true;
        world.stats.trapCatches += 1;
        noteCountered(world, 'pilfer');
        world.sounds.push('snap');
        world.floats.push({ text: 'SNARE: PILFER CAUGHT', x: piece.x, z: piece.z, age: 0, colour: '#e9b877' });
      } else if (creature.kind === 'runner' && creature.stunned <= 0) {
        creature.stunned = 3.5;
        piece.usesLeft -= 1;
        piece.wobble = 1;
        piece.broken = piece.usesLeft <= 0;
        world.sounds.push('snap');
        world.floats.push({ text: 'SNARE TRIPPED A RUNNER', x: piece.x, z: piece.z, age: 0, colour: '#e9b877' });
      }
    }
  }
  world.pieces = world.pieces.filter((piece) => !piece.broken);
}

export function emptySnare(world, piece) {
  if (!piece.caught) return { ok: false, why: 'NOTHING CAUGHT YET' };
  if (addToBelt(world.belt, piece.caught, 1) === 0) return { ok: false, why: 'BELT FULL' };
  pickedUp(world, 'rawMeat', piece.x, piece.z, '#e08a80');
  if (addToBelt(world.belt, 'hide', 1)) world.floats.push({ text: '+1 HIDE', item: 'hide', x: piece.x, z: piece.z, age: -0.3, colour: '#d6a070' });
  world.sounds.push('pick');
  piece.caught = null;
  return { ok: true };
}
