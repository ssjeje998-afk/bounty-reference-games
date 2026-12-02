// The longshank: a hollow two-note boom, then the bill's clack.
import { tone } from '../tone.js';
import { burst } from '../burst.js';

export const longshank = {
  far: (b, pan, k) => { tone(b, { from: 98, to: 92, peak: 0.22 * k, attack: 0.12, release: 0.7, pan, wet: 0.6 }); tone(b, { from: 73, to: 70, peak: 0.22 * k, attack: 0.12, release: 1.1, at: 0.8, pan, wet: 0.6 }); },
  tell: (b, pan, k) => [0, 0.11, 0.2].forEach((at) => burst(b, { from: 1500, to: 900, q: 6, peak: 0.28 * k, release: 0.05, at, pan, wet: 0.3 })),
};
