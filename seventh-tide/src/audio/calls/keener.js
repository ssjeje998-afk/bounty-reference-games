// The keener: a wail that climbs, breaks, and falls.
import { tone } from '../tone.js';

export const keener = {
  far: (b, pan, k) => { tone(b, { type: 'triangle', from: 330, to: 620, peak: 0.1 * k, attack: 0.7, release: 0.7, pan, wet: 0.8, vibrato: 10 }); tone(b, { type: 'triangle', from: 600, to: 280, peak: 0.09 * k, attack: 0.1, release: 1.6, at: 1.2, pan, wet: 0.8, vibrato: 14 }); },
  tell: (b, pan, k) => tone(b, { type: 'sawtooth', from: 380, to: 840, peak: 0.1 * k, attack: 0.5, release: 0.5, pan, wet: 0.6, vibrato: 22 }),
};
