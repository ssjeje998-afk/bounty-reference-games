// Two-bone leg solver in the creature's fore-and-aft plane, with the middle joint bending backward.
const acos = (v) => Math.acos(Math.max(-1, Math.min(1, v)));

/** leg2(dy, dz, upper, lower, bend) -> { hip, knee } x-rotations for bones that hang along -y; bend 1 = knee behind */
export function leg2(dy, dz, upper, lower, bend = 1) {
  const reach = Math.max(0.05, Math.min(upper + lower - 0.001, Math.hypot(dy, dz)));
  const aim = Math.atan2(-dz, -dy);
  const a = acos((upper * upper + reach * reach - lower * lower) / (2 * upper * reach));
  const k = acos((upper * upper + lower * lower - reach * reach) / (2 * upper * lower));
  return { hip: aim + a * bend, knee: -(Math.PI - k) * bend };
}
