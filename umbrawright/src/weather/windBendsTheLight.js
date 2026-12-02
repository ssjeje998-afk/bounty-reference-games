// Wind leans the flame: the light reaches further downwind and falls short upwind, and the fire eats fuel
// faster. A wall on the upwind side is a windbreak that halves the wind on the fire, but it casts a shadow there.
import { BUILDABLE_PIECES } from '../build/buildablePieces.js';

export function windOnTheFire(world) {
  const wind = world.weather.wind;
  let strength = wind.strength;
  let breaks = 0;
  for (const piece of world.pieces) {
    if (piece.fallen || !BUILDABLE_PIECES[piece.kind].shadowHalfLength) continue;
    const dx = piece.x - world.fire.x;
    const dz = piece.z - world.fire.z;
    const distance = Math.hypot(dx, dz);
    if (distance > WINDBREAK_REACH || distance < 0.1) continue;
    // Upwind means the piece stands where the wind comes FROM.
    const upwind = -(dx * wind.dx + dz * wind.dz) / distance;
    if (upwind > 0.6) {
      strength *= 0.5;
      breaks += 1;
    }
  }
  return { strength, breaks, fuelDrain: 1 + strength * 0.7 };
}

export const WINDBREAK_REACH = 4.6;

/** The lean of the lit shape: how much longer downwind (and shorter upwind), and which way downwind is. */
export function leanOfTheLight(world) {
  const onFire = windOnTheFire(world);
  return { amount: onFire.strength * 0.36, angle: Math.atan2(world.weather.wind.dz, world.weather.wind.dx) };
}

/** Wind chills you unless something built stands between you and it. */
export function windChillOn(world, x, z) {
  const wind = world.weather.wind;
  for (const piece of world.pieces) {
    if (piece.fallen || !BUILDABLE_PIECES[piece.kind].shadowHalfLength) continue;
    const dx = piece.x - x;
    const dz = piece.z - z;
    const distance = Math.hypot(dx, dz);
    if (distance < 3.2 && distance > 0.1 && -(dx * wind.dx + dz * wind.dz) / distance > 0.5) return wind.strength * 0.25;
  }
  return wind.strength;
}
