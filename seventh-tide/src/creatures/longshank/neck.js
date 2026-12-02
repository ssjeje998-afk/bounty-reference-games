// The longshank's four neck bones, each a taper that hides the next joint.
import { tube } from '../../render/shapes/tube.js';
import { ball } from '../../render/shapes/solid.js';
import { paint } from '../../render/print/paint.js';
import { INK } from './inks.js';

export const NECK_BONE = 0.64;
const GIRTH = [0.29, 0.23, 0.19, 0.165, 0.15];

/** Neck bone i (0 at the shoulders): origin at its root, running up +y. */
export function neckParts(i) {
  return [
    paint(tube([[0, 0, 0], [0, NECK_BONE, 0]], [GIRTH[i], GIRTH[i + 1]], { seg: 4, sides: 8 }), INK.back, INK.breast),
    paint(ball(GIRTH[i] * 0.98, 1), INK.back, INK.breast),
  ];
}
