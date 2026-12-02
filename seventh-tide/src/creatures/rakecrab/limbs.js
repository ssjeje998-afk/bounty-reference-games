// The rakecrab's six walking legs: up and out over a high knee, then down to a blunt planted point.
import { tube } from '../../render/shapes/tube.js';
import { ball } from '../../render/shapes/solid.js';
import { paint } from '../../render/print/paint.js';
import { place } from '../../render/shapes/place.js';
import { INK } from './inks.js';

/** How high the hip is carried; the foot reaches exactly this far down. */
export const HIP = 0.4;

/** One leg's painted parts, hip at the origin, reaching out along +x * side. */
export const limbParts = (side) => [
  paint(tube([[0, 0, 0], [side * 0.45, 0.36, 0], [side * 0.74, 0.38, 0]], [0.16, 0.15, 0.12], { seg: 6, sides: 6 }), INK.shade, INK.plate),
  paint(place(ball(0.125, 1), { at: [side * 0.76, 0.38, 0] }), INK.bone),
  paint(tube([[side * 0.76, 0.38, 0], [side * 1.02, 0.06, 0], [side * 1.1, -HIP, 0]], [0.12, 0.115, 0.05], { seg: 6, sides: 6 }), INK.boneShade, INK.plate),
];
