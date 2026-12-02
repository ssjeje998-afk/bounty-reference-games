// The fogwalker's frame: stilts, a hung torso, arms too long, and a keeper's wide hat over nothing.
import { tube } from '../../render/shapes/tube.js';
import { lathe, post, cone, box } from '../../render/shapes/solid.js';
import { egg } from '../shared/egg.js';
import { paint, stripe } from '../../render/print/paint.js';
import { place } from '../../render/shapes/place.js';
import { sleeveParts } from './strips.js';
import { INK } from './inks.js';

export const HIP = 2.2;
export const SHOULDER = 3.62;
export const UPPER = 1.35;

export const stiltParts = (s) => [
  paint(tube([[0, 0, 0], [s * 0.05, -1.1, 0.02], [s * 0.1, -HIP, 0]], [0.1, 0.06, 0.045], { seg: 5, sides: 6 }), INK.low, INK.cloth),
  ...sleeveParts(0.9, 4, 3 + s),
];

export const torsoParts = () => [
  paint(tube([[0, HIP - 0.1, 0], [0, 2.9, -0.06], [0, SHOULDER - 0.05, 0]], [0.16, 0.24, 0.3], { seg: 7, sides: 8 }), INK.dark, INK.cloth),
  paint(place(egg([0.52, 0.17, 0.28], { w: 12, h: 7 }), { at: [0, SHOULDER, 0] }), INK.cloth, INK.pale),
];

/** A hood with no face in it, under a drooping wide brim; the neck joins at the origin. */
export function headParts() {
  const hood = egg([0.25, 0.34, 0.27], { w: 12, h: 9 });
  const brim = lathe([[0, 0.5], [0.16, 0.48], [0.22, 0.3], [0.5, 0.18], [0.7, 0.02], [0.66, -0.02], [0.44, 0.1], [0.2, 0.2]], 18);
  brim.deleteAttribute('uv');
  stripe(paint(brim, INK.cloth, INK.pale), INK.dark, (x, y, z) => y < 0.22 && Math.hypot(x, z) < 0.46);
  return [
    paint(place(hood, { at: [0, 0.22, 0] }), INK.dark, INK.cloth),
    paint(place(egg([0.17, 0.25, 0.1], { w: 10, h: 8 }), { at: [0, 0.2, 0.2] }), INK.hollow),
    place(brim, { turn: [0.14, 0, 0.06], at: [0, 0.36, 0] }),
  ];
}

export const upperArmParts = (s) => [paint(tube([[0, 0.05, 0], [s * 0.08, -0.7, 0], [0, -UPPER, 0]], [0.12, 0.075, 0.06], { seg: 6, sides: 6 }), INK.low, INK.cloth), ...sleeveParts(1.1, 5, s + 2)];

export const foreArmParts = (s) => [
  paint(tube([[0, 0, 0], [s * 0.03, -0.7, 0.02], [0, -1.35, 0.06]], [0.06, 0.05, 0.04], { seg: 6, sides: 6 }), INK.cloth, INK.pale),
  ...sleeveParts(0.8, 4, s + 5),
  ...[-1, 0, 1, 2].map((i) => paint(tube([[i * 0.03, -1.3, 0.06], [i * 0.07, -1.55, 0.12], [i * 0.09, -1.95 + Math.abs(i) * 0.08, 0.08]], [0.028, 0.022, 0.006], { seg: 5, sides: 4 }), INK.pale, INK.cloth)),
];

/** The crook and its dead lantern, held at the origin. */
export function crookParts() {
  const parts = [paint(tube([[0, -2.1, 0], [0, 0.4, 0], [0, 1.5, 0.05], [0, 1.95, 0.4], [0, 1.75, 0.75]], [0.045, 0.045, 0.04, 0.035, 0.02], { seg: 16, sides: 5 }), INK.pole)];
  parts.push(paint(place(cone(0.2, 0.2, 6), { at: [0, 1.56, 0.76] }), INK.pole));
  parts.push(paint(place(post(0.14, 0.14, 0.36, 6), { at: [0, 1.29, 0.76] }), INK.glass));
  parts.push(paint(place(box(0.34, 0.05, 0.34), { at: [0, 1.09, 0.76] }), INK.pole));
  return parts;
}
