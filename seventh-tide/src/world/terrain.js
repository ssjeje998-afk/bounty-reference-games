// The ground: flats at about -0.9 m, banks where the places are, rills, and the Black Channel.
import { PLACES } from './places.js';
import { channelDistance, CHANNEL_HALF } from './channel.js';
import { fbm } from './noise.js';

export const WORLD_HALF = 240;
export const FLAT = -0.9;

const smooth = (a, b, k) => {
  const t = Math.max(0, Math.min(1, (k - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Ground height in metres at a point of the flats. */
export function groundAt(x, z) {
  let y = FLAT + fbm(x * 0.018, z * 0.018, 3) * 0.28 + fbm(x * 0.11 + 9, z * 0.11 - 4, 2) * 0.05;
  const rill = Math.abs(fbm(x * 0.013 + 31, z * 0.013 - 17, 2));
  y -= (1 - smooth(0, 0.07, rill)) * 0.42;
  for (const p of PLACES) {
    const reach = p.r * 1.45 + 6;
    if (Math.abs(x - p.x) > reach || Math.abs(z - p.z) > reach) continue;
    const d = Math.hypot(x - p.x, z - p.z) + fbm(x * 0.05, z * 0.05, 2) * 5;
    const k = 1 - smooth(p.r * 0.55, p.r * 1.45, d);
    if (k > 0) y += (p.top + fbm(x * 0.09, z * 0.09, 2) * 0.12 - y) * k;
  }
  const c = channelDistance(x, z) + fbm(x * 0.04, z * 0.04, 2) * 3;
  const cut = 1 - smooth(CHANNEL_HALF * 0.35, CHANNEL_HALF * 1.7, c);
  if (cut > 0) y += (-2.6 - y) * cut;
  return y;
}
