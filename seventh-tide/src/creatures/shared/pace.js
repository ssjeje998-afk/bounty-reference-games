// How fast a creature is really moving, read from its position, for gaits that never slide.
/** pace() -> (c, dt) => metres per second, smoothed */
export function pace() {
  let px = null;
  let pz = null;
  let v = 0;
  return (c, dt) => {
    if (px !== null && dt > 0) {
      const now = Math.hypot(c.x - px, c.z - pz) / dt;
      v += (Math.min(now, 14) - v) * Math.min(1, dt * 8);
    }
    px = c.x;
    pz = c.z;
    return c.speed !== undefined && c.speed > v ? c.speed : v;
  };
}
