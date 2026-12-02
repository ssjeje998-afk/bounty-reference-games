// The fogwalker: almost nothing, two notes too close together.
import { tone } from '../tone.js';

export const fogwalker = {
  far: (b, pan, k) => [146.8, 155.6].forEach((f) => tone(b, { from: f, to: f * 0.99, peak: 0.07 * k, attack: 1.2, release: 2, pan, wet: 0.9 })),
  tell: (b, pan, k) => [146.8, 155.6, 207.6].forEach((f) => tone(b, { type: 'triangle', from: f, to: f * 0.94, peak: 0.12 * k, attack: 0.6, release: 0.9, pan, wet: 0.9 })),
};
