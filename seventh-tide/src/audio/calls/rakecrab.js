// The rakecrab: dry knuckles raked along a board.
import { burst } from '../burst.js';

export const rakecrab = {
  far: (b, pan, k) => [0, 0.07, 0.14, 0.21, 0.3].forEach((at, i) => burst(b, { from: 700 + i * 130, q: 5, peak: 0.14 * k, release: 0.05, at, pan, wet: 0.2 })),
  tell: (b, pan, k) => [0, 0.09, 0.18].forEach((at) => burst(b, { from: 2300, to: 1500, q: 8, peak: 0.2 * k, release: 0.06, at, pan })),
};
