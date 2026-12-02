// OVERCAST: cloud over the moon and stars. The fire burns as on a clear night, but the dark beyond it is
// blacker: eyes show at two thirds of the distance and the chalk edge is fainter. A watch platform wins the
// distance back; a duskflock overhead takes away more of it.

export function starlightUnderOvercast(world) {
  return 1 - (world.weather.gloom ?? 0) * OVERCAST_TAKES;
}

export const OVERCAST_TAKES = 0.34;
