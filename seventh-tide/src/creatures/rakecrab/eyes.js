// The rakecrab's two small dark eyes, held clear of the shell on bent stalks.
import { tube } from '../../render/shapes/tube.js';
import { ball } from '../../render/shapes/solid.js';
import { paint } from '../../render/print/paint.js';
import { place } from '../../render/shapes/place.js';
import { INK } from './inks.js';

export const eyeParts = () => [-1, 1].flatMap((s) => [
  paint(tube([[s * 0.14, -0.06, 0.04], [s * 0.2, 0.06, 0.3], [s * 0.3, 0.36, 0.36], [s * 0.34, 0.54, 0.34]], [0.075, 0.06, 0.05, 0.045], { seg: 9, sides: 6 }), INK.shade, INK.ridge),
  paint(place(ball(0.075, 1), { scale: [0.9, 1.15, 0.9], at: [s * 0.345, 0.6, 0.34] }), INK.dark),
]);
