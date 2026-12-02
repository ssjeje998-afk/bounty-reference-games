// Blows: the whoosh, the thud, the ring of shell, the hurt.
import { burst } from '../burst.js';
import { tone } from '../tone.js';

export const whoosh = (b, e) => burst(b, { from: 500 + (e.step || 0) * 160, to: 2100, q: 1.6, peak: 0.13, attack: 0.03, release: 0.12 });
export const thud = (b, e, pan) => {
  tone(b, { from: e.crit ? 190 : 150, to: 48, peak: 0.34, attack: 0.002, release: 0.16, pan });
  burst(b, { type: 'lowpass', from: 2600, to: 300, peak: 0.16, release: 0.09, pan });
};
export const slingCrack = (b, e, pan) => {
  burst(b, { type: 'highpass', from: 2600, to: 5200, peak: 0.18, attack: 0.002, release: 0.05, pan });
  burst(b, { from: 700, to: 2400, q: 2, peak: 0.07, attack: 0.02, release: 0.22, at: 0.03, pan });
};
export const netThrow = (b, e, pan) => {
  burst(b, { from: 380, to: 1300, q: 0.8, peak: 0.16, attack: 0.09, release: 0.26, pan });
  burst(b, { type: 'lowpass', from: 900, to: 260, peak: 0.12, release: 0.16, at: 0.4, pan });
};
export const ring = (b, e, pan) => [620, 1480, 2210].forEach((f, i) => tone(b, { type: 'square', from: f, to: f * 0.96, peak: 0.05 / (i + 1), attack: 0.001, release: 0.22, pan }));
export const hurt = (b) => {
  tone(b, { type: 'sawtooth', from: 210, to: 90, peak: 0.2, release: 0.22 });
  burst(b, { type: 'lowpass', from: 900, to: 200, peak: 0.24, release: 0.2 });
};
export const fell = (b, e, pan) => tone(b, { type: 'triangle', from: 170, to: 36, peak: 0.26, release: 0.7, pan, wet: 0.5 });
