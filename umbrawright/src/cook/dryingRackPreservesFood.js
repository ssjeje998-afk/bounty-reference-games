// A drying rack holds three pieces of raw food and turns each into dried food that needs no fire to eat. It has
// to stand in the open to work, so it casts a shadow at night, and what hangs on it is what thieves come for.
// A smokehouse does the same work shut and twice as fast, and what comes out is SMOKED FOOD: a bigger meal that
// also mends a little.
import { BUILDABLE_PIECES, holdsFood } from '../build/buildablePieces.js';
import { addToBelt, takeFromBelt } from '../inventory/beltOfSixSlots.js';
import { ITEM_KINDS } from '../inventory/itemKinds.js';
import { noteCrafted } from '../score/nightsSurvived.js';
import { rawFoodOnBelt } from './cookOnTheFire.js';

export function useRack(world, rack) {
  const ready = rack.hung.findIndex((food) => food.dry >= DRYING_SECONDS);
  if (ready >= 0) {
    const made = BUILDABLE_PIECES[rack.kind].sealed ? 'smokedFood' : 'driedFood';
    if (addToBelt(world.belt, made, 1) === 0) return { ok: false, why: 'BELT FULL' };
    rack.hung.splice(ready, 1);
    world.stats.foodPreserved += 1;
    noteCrafted(world, made);
    world.sounds.push('pick');
    world.floats.push({ text: `+1 ${ITEM_KINDS[made].name}`, x: rack.x, z: rack.z, age: 0, colour: '#e3c582' });
    return { ok: true };
  }
  const raw = rawFoodOnBelt(world.belt);
  if (!raw) return { ok: false, why: rack.hung.length ? 'STILL DRYING' : 'NOTHING RAW TO HANG' };
  if (rack.hung.length >= BUILDABLE_PIECES[rack.kind].holds) return { ok: false, why: 'RACK IS FULL' };
  takeFromBelt(world.belt, raw, 1);
  rack.hung.push({ item: raw, dry: 0 });
  world.sounds.push('pick');
  world.floats.push({ text: BUILDABLE_PIECES[rack.kind].sealed ? 'HUNG TO SMOKE' : 'HUNG TO DRY', x: rack.x, z: rack.z, age: 0, colour: '#e3c582' });
  return { ok: true };
}

export const DRYING_SECONDS = 45;

export function dryTheRacks(world, dt) {
  const wet = world.weather.rain > 0.5 ? 0.35 : 1;
  for (const piece of world.pieces) {
    if (!holdsFood(piece)) continue;
    // A smokehouse is shut and has its own smoke: rain does not slow it, and it dries twice as fast.
    const pace = BUILDABLE_PIECES[piece.kind].driesFaster ?? wet;
    for (const food of piece.hung) food.dry = Math.min(DRYING_SECONDS, food.dry + dt * pace);
  }
}

/** A thief takes one thing off a rack; returns what it took, or null when the rack is bare. */
export function stealFromRack(world, rack) {
  if (rack.hung.length === 0) return null;
  const taken = rack.hung.pop();
  world.stats.foodStolen += 1;
  return taken.item;
}
