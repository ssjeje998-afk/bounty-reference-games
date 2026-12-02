// The turning hours: the dawn chord, the dusk horn, high water, the beacon, the end.
import { tone } from '../tone.js';
import { pluck } from '../pluck.js';

export const dawn = (b) => [261.6, 329.6, 392, 523.3].forEach((f, i) => tone(b, { type: 'triangle', from: f, peak: 0.1, attack: 0.5, release: 2.4, at: i * 0.22, wet: 0.5 }));
export const dusk = (b) => [146.8, 110].forEach((f, i) => tone(b, { type: 'sawtooth', from: f, to: f * 0.98, peak: 0.07, attack: 0.3, release: 1.6, at: i * 0.9, wet: 0.5 }));
export const high = (b) => [73.4, 110, 146.8].forEach((f, i) => tone(b, { from: f, peak: 0.14, attack: 0.4, release: 2.2, at: i * 0.1 }));
export const notch = (b) => [587, 880, 1174].forEach((f, i) => pluck(b, f, { peak: 0.2, at: i * 0.07 }));
export const beacon = (b) => [392, 494, 587, 784].forEach((f, i) => pluck(b, f, { peak: 0.24, at: i * 0.14 }));
export const won = (b) => [261.6, 329.6, 392, 523.3, 659.3].forEach((f, i) => tone(b, { type: 'triangle', from: f, peak: 0.12, attack: 0.1, release: 3, at: i * 0.18, wet: 0.5 }));
export const lost = (b) => [220, 207.6, 164.8, 110].forEach((f, i) => tone(b, { type: 'triangle', from: f, peak: 0.13, attack: 0.2, release: 2, at: i * 0.5, wet: 0.5 }));
