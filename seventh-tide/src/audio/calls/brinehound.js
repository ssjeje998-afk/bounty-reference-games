// The brinehound: a seal's bark with a dog's edge, answered by the pack.
import { tone } from '../tone.js';

const bark = (b, f, at, pan, k) => tone(b, { type: 'sawtooth', from: f * 1.5, to: f * 0.7, peak: 0.13 * k, attack: 0.015, release: 0.16, at, pan, wet: 0.35 });

export const brinehound = {
  far: (b, pan, k) => [[190, 0], [168, 0.24], [214, 0.62]].forEach(([f, at], i) => bark(b, f, at, pan + (i - 1) * 0.3, k)),
  tell: (b, pan, k) => tone(b, { type: 'sawtooth', from: 84, to: 150, peak: 0.17 * k, attack: 0.25, release: 0.3, pan, vibrato: 14 }),
};
