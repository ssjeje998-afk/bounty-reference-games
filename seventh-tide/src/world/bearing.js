// Angles: yaw 0 faces +z and grows toward +x, the same for the player, the creatures and every tell.
/** Yaw from one point to another. */
export const yawTo = (ax, az, bx, bz) => Math.atan2(bx - ax, bz - az);

/** Signed difference between two yaws, -PI..PI. */
export function yawGap(a, b) {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

/** Turn yaw a toward b by at most `most`. */
export function turnToward(a, b, most) {
  const d = yawGap(a, b);
  return a + Math.max(-most, Math.min(most, d));
}
