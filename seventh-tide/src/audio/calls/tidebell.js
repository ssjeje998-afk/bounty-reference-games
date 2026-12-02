// The tidebell: glass rung under water, swelling before it stings.
import { tone } from '../tone.js';

export const tidebell = {
  far: (b, pan, k) => [587, 784, 880].forEach((f, i) => tone(b, { from: f, to: f * 1.01, peak: 0.05 * k, attack: 0.12, release: 1.1, at: i * 0.34, pan, wet: 0.8 })),
  tell: (b, pan, k) => [587, 622].forEach((f) => tone(b, { from: f, to: f * 1.5, peak: 0.13 * k, attack: 0.7, release: 0.2, pan, wet: 0.5 })),
};
