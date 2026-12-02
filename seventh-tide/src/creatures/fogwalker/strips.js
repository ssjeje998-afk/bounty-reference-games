// Wet hanging strips of cloth, ragged at the hem: what the fogwalker is made of.
import { sheet } from '../../render/shapes/sheet.js';
import { paint } from '../../render/print/paint.js';
import { place } from '../../render/shapes/place.js';
import { INK } from './inks.js';

function strip(l, w, i, high, low) {
  const s = Math.sin(i * 2.7) * w * 0.35;
  return paint(sheet([[-w / 2, 0], [w / 2, 0], [w * 0.52, -l * 0.35], [w * 0.36 + s, -l * 0.62], [w * 0.5 + s, -l * 0.8], [w * 0.1 + s, -l],
    [-w * 0.12 + s, -l * 0.86], [-w * 0.34 + s, -l * 0.97], [-w * 0.48 + s * 0.5, -l * 0.6], [-w * 0.54, -l * 0.3]], 0.03), low, high);
}

/** One quarter of the shroud, hung from the shoulders at the origin, facing the angle `turn`. */
export function shroudParts(turn, seed) {
  const parts = [];
  for (let i = -2; i <= 2; i++) {
    const l = 2.5 - Math.abs(i) * 0.12 + ((seed * 3 + i + 7) % 3) * 0.28;
    const a = turn + i * 0.34;
    parts.push(place(strip(l, 0.34, i + seed, i % 2 ? INK.cloth : INK.pale, i % 2 ? INK.dark : INK.low), { turn: [-0.04 - Math.abs(i) * 0.01, a, 0], at: [Math.sin(a) * 0.34, 0.06, Math.cos(a) * 0.24] }));
  }
  return parts;
}

/** Strips along an arm, hung from each station of its length. */
export function sleeveParts(len, n, seed) {
  const parts = [];
  for (let i = 0; i < n; i++) {
    const l = 0.75 - (i / n) * 0.2 + ((i + seed) % 2) * 0.25;
    parts.push(place(strip(l, 0.22, i + seed, i % 2 ? INK.pale : INK.cloth, INK.low), { turn: [0.05, i * 1.1, 0], at: [0, -0.05 - (i / n) * len, 0.02] }));
  }
  return parts;
}
