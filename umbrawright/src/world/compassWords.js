// The world's compass: north is -z, east is +x. Warnings, wall names and shadow lanes all speak in these words.

export function compassWord(dx, dz) {
  const words = ['NORTH', 'NORTH-EAST', 'EAST', 'SOUTH-EAST', 'SOUTH', 'SOUTH-WEST', 'WEST', 'NORTH-WEST'];
  const turn = Math.atan2(dx, -dz); // 0 = north, clockwise
  const index = ((Math.round(turn / (Math.PI / 4)) % 8) + 8) % 8;
  return words[index];
}

/** Angle in the ground plane measured the way Math.atan2(dz, dx) measures it; used for rays out of a light. */
export function bearingOf(dx, dz) {
  return Math.atan2(dz, dx);
}

export function wrapAngle(a) {
  return Math.atan2(Math.sin(a), Math.cos(a));
}

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}
