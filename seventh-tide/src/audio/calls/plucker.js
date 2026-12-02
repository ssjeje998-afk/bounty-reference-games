// The plucker: a laughing skua.
import { tone } from '../tone.js';

export const plucker = {
  far: (b, pan, k) => [0, 0.16, 0.3, 0.42].forEach((at, i) => tone(b, { type: 'square', from: 1150 - i * 70, to: 760 - i * 40, peak: 0.05 * k, release: 0.11, at, pan, wet: 0.4 })),
  tell: (b, pan, k) => tone(b, { type: 'square', from: 820, to: 1500, peak: 0.07 * k, attack: 0.04, release: 0.22, pan, wet: 0.4 }),
};
