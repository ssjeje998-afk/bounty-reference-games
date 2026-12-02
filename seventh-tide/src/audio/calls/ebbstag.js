// The ebbstag: a soft far bell of a call.
import { tone } from '../tone.js';

export const ebbstag = {
  far: (b, pan, k) => tone(b, { type: 'triangle', from: 320, to: 250, peak: 0.08 * k, attack: 0.1, release: 0.5, pan, wet: 0.6, vibrato: 5 }),
  tell: (b, pan, k) => tone(b, { type: 'triangle', from: 260, to: 180, peak: 0.1 * k, attack: 0.02, release: 0.2, pan }),
};
