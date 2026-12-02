// Old Undertow: a hull groaning a long way down.
import { tone } from '../tone.js';
import { burst } from '../burst.js';

export const undertow = {
  far: (b, pan, k) => { tone(b, { type: 'sawtooth', from: 41, to: 34, peak: 0.3 * k, attack: 0.6, release: 2.6, pan, wet: 0.7, vibrato: 2 }); tone(b, { from: 123, to: 98, peak: 0.12 * k, attack: 0.9, release: 2, at: 0.4, pan, wet: 0.7 }); },
  tell: (b, pan, k) => { tone(b, { type: 'sawtooth', from: 48, to: 110, peak: 0.34 * k, attack: 0.8, release: 0.5, pan, wet: 0.5 }); burst(b, { type: 'lowpass', from: 120, to: 600, peak: 0.3 * k, attack: 0.7, release: 0.6, pan }); },
};
