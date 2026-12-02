// Work of the hands: gathering, making, building, eating, the lamp.
import { burst } from '../burst.js';
import { tone } from '../tone.js';

export const pickup = (b, e) => [0, 1].forEach((i) => tone(b, { type: 'triangle', from: 520 * (1 + i * 0.5), peak: 0.1, attack: 0.003, release: 0.12, at: i * 0.06 }));
export const gatherTick = (b) => burst(b, { from: 1300, to: 600, q: 3, peak: 0.05, release: 0.05 });
export const made = (b) => [392, 523.3, 659.3].forEach((f, i) => tone(b, { type: 'triangle', from: f, peak: 0.1, release: 0.24, at: i * 0.08, wet: 0.2 }));
export const knock = (b) => [0, 0.16, 0.3].forEach((at, i) => { tone(b, { type: 'triangle', from: 240 - i * 16, to: 110, peak: 0.22, release: 0.07, at }); burst(b, { from: 1800, q: 2, peak: 0.06, release: 0.03, at }); });
export const crash = (b, e, pan) => [0, 0.07, 0.15, 0.26].forEach((at, i) => burst(b, { from: 900 - i * 150, to: 240, q: 1.2, peak: 0.2, release: 0.12, at, pan }));
export const eat = (b) => [0, 0.12, 0.23].forEach((at) => burst(b, { from: 1100, to: 500, q: 2, peak: 0.07, release: 0.06, at }));
export const mend = (b) => tone(b, { from: 440, to: 660, peak: 0.1, attack: 0.06, release: 0.4, wet: 0.3 });
export const hail = (b) => [[392, 0], [587, 0.2], [523, 0.5]].forEach(([f, at]) => tone(b, { type: 'triangle', from: f * 0.94, to: f, peak: 0.13, attack: 0.05, release: 0.34, at, wet: 0.6, vibrato: 5 }));
export const grumble = (b) => [0, 0.2].forEach((at) => tone(b, { type: 'sawtooth', from: 92, to: 70, peak: 0.08, attack: 0.04, release: 0.2, at }));
export const flame = (b) => burst(b, { type: 'lowpass', from: 300, to: 1400, peak: 0.16, attack: 0.08, release: 0.4 });
