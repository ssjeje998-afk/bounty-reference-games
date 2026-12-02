// Where each of the nine darts is: skimming, shimmering at the surface, or leaping along +z.
import { clamp } from '../shared/ease.js';

const SEAT = [[0, 0], [-0.55, -0.35], [0.6, -0.3], [-1.05, 0.15], [1.1, 0.1], [-0.3, -0.9], [0.4, -0.85], [-0.85, -0.75], [0.9, -0.7]];

/** seat(o, i, mode, time, modeT, k): writes { x, y, z, pitch, roll, yaw } for dart i */
export function seat(o, i, mode, t, modeT, k) {
  const [sx, sz] = SEAT[i];
  const w = t * 2.2 + i * 1.7;
  o.yaw = 0;
  o.roll = 0;
  if (mode === 'strike') {
    const u = clamp((modeT - (i % 4) * 0.025) / 0.36);
    o.x = sx * (1 - u * 0.35);
    o.z = sz - 0.4 + u * 6.2;
    const high = 1.15 + (i % 3) * 0.4;
    o.y = -0.15 + high * 4 * u * (1 - u);
    o.pitch = -Math.atan2(high * 4 * (1 - 2 * u), 6.2) * 1.25;
    o.roll = Math.sin(i * 2.2) * 0.4;
    return;
  }
  if (mode === 'tell') {
    o.x = sx * (1 - k * 0.25) + Math.sin(t * 17 + i * 2) * 0.05;
    o.z = sz - k * 0.5;
    o.y = -0.1 + k * 0.22 + Math.sin(t * 21 + i * 1.3) * 0.06;
    o.pitch = -0.12 - k * 0.4;
    o.roll = Math.sin(t * 19 + i) * 0.35;
    return;
  }
  if (mode === 'dead' || mode === 'flee') {
    o.x = sx * 2.2; o.z = sz * 2 + 1; o.y = -0.9; o.pitch = 0.3; return;
  }
  const deep = mode === 'lurk' ? -0.34 : mode === 'circle' ? -0.03 : -0.14;
  o.x = sx * 1.15 + Math.sin(w) * 0.14;
  o.z = sz * 1.3 + Math.cos(w * 0.7) * 0.3;
  o.y = deep + Math.sin(w * 1.4) * (mode === 'circle' ? 0.16 : 0.09);
  o.pitch = -Math.cos(w * 1.4) * (mode === 'circle' ? 0.35 : 0.14);
  o.yaw = Math.cos(w) * 0.16;
}
