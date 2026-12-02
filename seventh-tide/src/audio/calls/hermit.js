// The hermit: a shell dragged over stones.
import { burst } from '../burst.js';

export const hermit = {
  far: (b, pan, k) => [0, 0.28, 0.5].forEach((at, i) => burst(b, { from: 260 + i * 40, q: 2.5, peak: 0.13 * k, attack: 0.05, release: 0.18, at, pan, wet: 0.3 })),
  tell: (b, pan, k) => [0, 0.08].forEach((at) => burst(b, { from: 1800, to: 1200, q: 7, peak: 0.2 * k, release: 0.07, at, pan })),
};
