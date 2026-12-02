// The keener's hair: long ribbons of weed down its back and over its shoulders.
import { sheet } from '../../render/shapes/sheet.js';
import { tube } from '../../render/shapes/tube.js';
import { egg } from '../shared/egg.js';
import { paint } from '../../render/print/paint.js';
import { place } from '../../render/shapes/place.js';
import { INK } from './inks.js';

const ribbon = (l, w, i) => paint(sheet([[-w / 2, 0.04], [w / 2, 0.04], [w * 0.55, -l * 0.4], [w * 0.3 + Math.sin(i) * w * 0.4, -l * 0.7], [Math.sin(i) * w * 0.6, -l], [-w * 0.35, -l * 0.8], [-w * 0.55, -l * 0.35]], 0.02), INK.hair, INK.hairLight);

/** The crown of hair, in the head's frame, with its long fall behind. */
export function crownParts() {
  const cap = egg([0.185, 0.17, 0.19], { w: 12, h: 8, shape: (v, k) => { if (k > 0.1) v.y += k * 0.07; } });
  const parts = [place(paint(cap, INK.hair, INK.hairLight), { turn: [-0.5, 0, 0], at: [0, 0.29, -0.035] })];
  for (let i = -3; i <= 3; i++) parts.push(place(ribbon(1.05 - Math.abs(i) * 0.05 + (i % 2) * 0.12, 0.13, i), { turn: [0.14, i * -0.26, i * 0.05], at: [i * 0.05, 0.28, -0.16 + Math.abs(i) * 0.025] }));
  return parts;
}

/** A lock that falls in front of a shoulder. */
export const lockParts = (s) => [
  paint(tube([[0, 0, 0], [s * 0.07, -0.2, 0.03], [s * 0.06, -0.5, 0.06], [s * 0.1, -0.82, 0.02]], [0.04, 0.055, 0.04, 0.01], { seg: 9, sides: 5, squash: 0.5 }), INK.hair, INK.hairLight),
  place(ribbon(0.7, 0.08, s), { turn: [-0.05, 0, s * 0.12], at: [s * 0.05, -0.05, 0.02] }),
];
