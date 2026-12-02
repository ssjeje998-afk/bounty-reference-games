// The siftworm: bubbles, then the mud tearing.
import { tone } from '../tone.js';
import { burst } from '../burst.js';

export const siftworm = {
  far: (b, pan, k) => [0, 0.13, 0.22, 0.4].forEach((at, i) => tone(b, { from: 160 + i * 50, to: 420 + i * 70, peak: 0.09 * k, release: 0.07, at, pan })),
  tell: (b, pan, k) => { [0, 0.1, 0.18, 0.25, 0.31].forEach((at, i) => tone(b, { from: 130 + i * 60, to: 500, peak: 0.14 * k, release: 0.06, at, pan })); burst(b, { type: 'lowpass', from: 200, to: 700, peak: 0.24 * k, attack: 0.4, release: 0.3, pan }); },
};
