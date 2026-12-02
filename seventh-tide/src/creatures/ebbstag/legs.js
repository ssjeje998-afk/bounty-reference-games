// The ebbstag's long legs: sand above, dark and wet below.
import { tube } from '../../render/shapes/tube.js';
import { paint, stripe } from '../../render/print/paint.js';
import { place } from '../../render/shapes/place.js';
import { post } from '../../render/shapes/solid.js';
import { INK } from './inks.js';

export const UPPER = 0.72;
export const LOWER = 0.84;

export const upperParts = (hind) => [stripe(paint(tube([[0, 0.14, 0], [0, -0.24, hind ? -0.04 : 0.02], [0, -UPPER, 0]], hind ? [0.24, 0.15, 0.065] : [0.18, 0.12, 0.06], { seg: 6, sides: 7 }), INK.coat, INK.back), INK.leg, (x, y) => y < -0.52)];
export const lowerParts = () => [
  paint(tube([[0, 0, 0], [0, -0.4, -0.01], [0, -LOWER + 0.1, 0.02]], [0.062, 0.045, 0.05], { seg: 5, sides: 6 }), INK.leg),
  paint(place(post(0.05, 0.075, 0.12, 6), { at: [0, -LOWER + 0.06, 0.03] }), INK.hoof),
];
