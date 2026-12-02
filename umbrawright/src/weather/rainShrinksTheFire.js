// Rain beats the fire down: the light's reach shrinks by up to a third and the fuel hisses away faster, unless
// a roof stands over the fire. (The roof's posts cast their own thin shadows: nothing is free.)
import { isRoof } from '../build/buildablePieces.js';
import { isWearing } from '../inventory/beltOfSixSlots.js';

export function rainOnTheFire(world) {
  const rain = world.weather.rain;
  const roofed = fireIsRoofed(world);
  if (rain <= 0 || roofed) return { reach: 1, fuelDrain: 1, roofed, raining: rain > 0 };
  return { reach: 1 - rain * RAIN_SHRINKS_BY, fuelDrain: 1 + rain * 0.5, roofed, raining: true };
}

export const RAIN_SHRINKS_BY = 0.34;

export function fireIsRoofed(world) {
  return world.pieces.some((piece) => isRoof(piece) && !piece.fallen && Math.hypot(piece.x - world.fire.x, piece.z - world.fire.z) < 1.3);
}

/** Rain soaks you too, unless you stand under a roof. */
export function rainChillOn(world, x, z) {
  if (world.weather.rain <= 0 || isWearing(world.belt, 'reedCape')) return 0;
  const sheltered = world.pieces.some((piece) => isRoof(piece) && !piece.fallen && Math.abs(piece.x - x) < 1.2 && Math.abs(piece.z - z) < 1.2);
  return sheltered ? 0 : world.weather.rain;
}
