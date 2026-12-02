// The mudskip: a wet pop, and another.
import { tone } from '../tone.js';

export const mudskip = {
  far: (b, pan, k) => [0, 0.18].forEach((at) => tone(b, { from: 180, to: 520, peak: 0.09 * k, release: 0.06, at, pan })),
  tell: (b, pan, k) => tone(b, { from: 160, to: 600, peak: 0.1 * k, release: 0.08, pan }),
};
