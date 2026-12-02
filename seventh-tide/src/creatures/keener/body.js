// The keener's body: a seal's tail along the ground rising into a woman's back and shoulders, with folded flippers.
import { tube } from '../../render/shapes/tube.js';
import { sheet } from '../../render/shapes/sheet.js';
import { ball } from '../../render/shapes/solid.js';
import { egg } from '../shared/egg.js';
import { paint } from '../../render/print/paint.js';
import { place } from '../../render/shapes/place.js';
import { INK } from './inks.js';

export const tailParts = () => {
  const parts = [paint(tube([[0, 0.1, -1.35], [0, 0.17, -0.85], [0, 0.25, -0.35], [0, 0.32, 0.05], [0, 0.5, 0.24]], [0.06, 0.18, 0.28, 0.31, 0.25], { seg: 16, sides: 10 }), INK.belly, INK.shade)];
  for (let i = 0; i < 9; i++) {
    const z = -1.0 + i * 0.12;
    const r = 0.16 + (1 - Math.abs(z + 0.2) / 1.1) * 0.12;
    const a = Math.sin(i * 2.6) * 0.8;
    parts.push(paint(place(ball(0.045, 0), { scale: [1, 0.5, 1.3], at: [Math.sin(a) * r, 0.2 + Math.cos(a) * r, z] }), INK.spot));
  }
  return parts;
};

export const flukeParts = () => [-1, 1].map((s) => place(paint(sheet([[0, 0.05], [s * 0.3, 0.1], [s * 0.4, -0.2], [s * 0.26, -0.16], [s * 0.2, -0.32], [0, -0.1]], 0.04), INK.shade, INK.skin), { turn: [-1.35, 0, 0], at: [0, 0, 0] }));

/** The trunk, rooted at the hips, running up to the neck at [0, 0.72, 0]. */
export const trunkParts = () => [
  paint(tube([[0, -0.12, 0], [0, 0.12, 0.03], [0, 0.4, 0], [0, 0.56, -0.01], [0, 0.76, 0]], [0.26, 0.15, 0.175, 0.16, 0.065], { seg: 14, sides: 11 }), INK.belly, INK.skin),
  paint(place(egg([0.25, 0.09, 0.12], { w: 12, h: 7 }), { at: [0, 0.54, -0.01] }), INK.shade, INK.skin),
];

/** A long flipper, shoulder at the origin, folded down along the body. */
export function flipperParts(s) {
  const arm = paint(tube([[0, 0, 0], [s * 0.1, -0.2, 0.04], [s * 0.06, -0.42, 0.14]], [0.085, 0.07, 0.055], { seg: 6, sides: 7 }), INK.shade, INK.skin);
  const hand = paint(sheet([[-0.05, 0.05], [0.06, 0.05], [0.12, -0.2], [0.06, -0.16], [0.05, -0.34], [-0.01, -0.2], [-0.06, -0.3], [-0.09, -0.12]], 0.03), INK.shade, INK.skin);
  return [arm, place(hand, { turn: [-0.5, s * 0.5, 0], at: [s * 0.06, -0.42, 0.14] })];
}
