// Water and weather: splashes, thunder, the bell.
import { burst } from '../burst.js';
import { tone } from '../tone.js';

export const splash = (b, e, pan) => burst(b, { from: e.big ? 500 : 900, to: 2400, q: 0.6, peak: e.big ? 0.3 : 0.12, attack: 0.02, release: e.big ? 0.7 : 0.3, pan, wet: 0.3 });
export const thunder = (b) => { burst(b, { type: 'lowpass', from: 220, to: 50, peak: 0.5, attack: 0.05, release: 2.2, wet: 0.4 }); tone(b, { from: 60, to: 28, peak: 0.25, attack: 0.1, release: 1.8 }); };
export const hornCall = (b) => [98, 98.8, 147].forEach((f, i) => tone(b, { type: 'sawtooth', from: f * 0.96, to: f, peak: 0.13 / (i + 1), attack: 0.16, release: 1.5, wet: 0.7 }));
export const backOpens = (b, pan) => {
  tone(b, { type: 'sawtooth', from: 62, to: 30, peak: 0.34, attack: 0.04, release: 1.9, pan, wet: 0.7, vibrato: 3 });
  [0, 0.09, 0.2].forEach((at) => burst(b, { from: 1500, to: 300, q: 1.4, peak: 0.24, release: 0.14, at, pan, wet: 0.3 }));
  tone(b, { from: 294, to: 440, peak: 0.1, attack: 0.5, release: 1.1, at: 0.4, pan, wet: 0.6 });
};
export const bell = (b, e, pan) => [523, 1046, 1308, 2093].forEach((f, i) => tone(b, { from: f, to: f * 0.997, peak: 0.16 / (i + 1), attack: 0.002, release: 1.8 - i * 0.3, pan, wet: 0.5 }));
