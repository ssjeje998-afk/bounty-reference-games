// The Black Channel: the deep cut south of Hollin Bank that fills first and empties last.
export const CHANNEL = [[260, 30], [190, 62], [120, 70], [70, 58], [20, 56], [-24, 74], [-50, 112], [-92, 160], [-160, 188], [-260, 200]];
export const CHANNEL_HALF = 11;

/** Distance from a point to the channel's middle line. */
export function channelDistance(x, z) {
  let best = 1e9;
  for (let i = 0; i < CHANNEL.length - 1; i++) {
    const [ax, az] = CHANNEL[i];
    const [bx, bz] = CHANNEL[i + 1];
    const dx = bx - ax, dz = bz - az;
    const k = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    const d = Math.hypot(x - ax - dx * k, z - az - dz * k);
    if (d < best) best = d;
  }
  return best;
}
