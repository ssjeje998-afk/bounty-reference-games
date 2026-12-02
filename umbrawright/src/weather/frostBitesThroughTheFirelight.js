// FROST: a clear, still, bitter night. It does nothing to the fire and nothing to the light; it goes for you.
// Warmth falls faster everywhere, and the firelight gives back less of it the further you stand from the flame,
// so a frost night is spent close in, where the dimwalker's ring and the hoarbreath's breath are not.

export function frostChillOn(world) {
  return (world.weather.cold ?? 0) * FROST_CHILL_PER_SECOND;
}

export const FROST_CHILL_PER_SECOND = 2.4;
