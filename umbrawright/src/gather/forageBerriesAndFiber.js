// Pick berries from bushes (quick food that barely fills you) and pull fiber from reed clumps (lashings for
// racks, roofs, torches and snares). Both grow back slowly, so the near ones are soon stripped.
import { pickedUp } from '../feel/hitsAndPickupsReadInstantly.js';
import { addToBelt } from '../inventory/beltOfSixSlots.js';
import { noteGathered } from '../score/nightsSurvived.js';

export function pickBerry(world, bush) {
  if (bush.berries <= 0) return { ok: false, why: 'PICKED CLEAN' };
  if (addToBelt(world.belt, 'berries', 1) === 0) return { ok: false, why: 'BELT FULL' };
  bush.berries -= 1;
  bush.rustle = 1;
  world.sounds.push('pick');
  pickedUp(world, 'berries', bush.x, bush.z, '#ff7a96');
  noteGathered(world, 'berries');
  return { ok: true };
}

export function pullFiber(world, reed) {
  if (reed.fiber <= 0) return { ok: false, why: 'PULLED BARE' };
  if (addToBelt(world.belt, 'fiber', 1) === 0) return { ok: false, why: 'BELT FULL' };
  reed.fiber -= 1;
  reed.rustle = 1;
  world.sounds.push('pick');
  pickedUp(world, 'fiber', reed.x, reed.z, '#cfe07a');
  noteGathered(world, 'fiber');
  return { ok: true };
}

export const FORAGE_SECONDS = 0.42;

export function regrowForage(world, dt) {
  for (const bush of world.bushes) {
    bush.rustle = Math.max(0, (bush.rustle ?? 0) - dt * 3);
    if (bush.berries < 4) {
      bush.regrow += dt;
      if (bush.regrow > 45) { bush.berries += 1; bush.regrow = 0; }
    }
  }
  for (const reed of world.reeds) {
    reed.rustle = Math.max(0, (reed.rustle ?? 0) - dt * 3);
    if (reed.fiber < 3) {
      reed.regrow += dt;
      if (reed.regrow > 50) { reed.fiber += 1; reed.regrow = 0; }
    }
  }
}
