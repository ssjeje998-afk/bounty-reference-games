// The sea: far off and thin by day, all round you at high water.
import { createBed } from '../bed.js';

export function createSurf(bus) {
  const roll = createBed(bus, { type: 'lowpass', freq: 380, q: 0.3 });
  const hiss = createBed(bus, { type: 'highpass', freq: 2400, q: 0.3 });
  return (run, time, level) => {
    const near = Math.max(0, Math.min(1, (level + 1.5) / 3));
    const swell = 0.6 + 0.4 * Math.sin(time * 0.62);
    roll.set(0.03 + near * 0.2 * swell, 260 + near * 320);
    hiss.set(near * 0.035 * Math.max(0, Math.sin(time * 0.62 + 0.9)));
  };
}
