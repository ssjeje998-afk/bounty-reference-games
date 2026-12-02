// The plucker's wing in two hinged halves, with the white flash across the hand.
import { sheet } from '../../render/shapes/sheet.js';
import { paint, stripe } from '../../render/print/paint.js';
import { INK } from './inks.js';

const flat = (g) => { g.rotateX(Math.PI / 2); return g; };

/** Inner half: shoulder at the origin, spanning SPAN along +x * side, leading edge +z. */
export const SPAN = 0.42;
export const armParts = (s) => [flat(paint(sheet([[0, 0.16], [s * SPAN, 0.2], [s * SPAN, -0.2], [s * 0.2, -0.26], [0, -0.2]], 0.035), INK.wing, INK.back))];

/** Outer half: long pointed hand with a white flash at the base of the primaries. */
export function handParts(s) {
  const g = paint(sheet([[0, 0.2], [s * 0.16, 0.23], [s * 0.3, 0.18], [s * 0.66, -0.12], [s * 0.5, -0.06], [s * 0.42, -0.16], [s * 0.32, -0.1], [s * 0.24, -0.22], [s * 0.12, -0.14], [0, -0.2]], 0.035), INK.tip);
  const white = paint(sheet([[s * 0.04, 0.1], [s * 0.16, 0.16], [s * 0.27, 0.06], [s * 0.2, -0.1], [s * 0.08, -0.1]], 0.05), INK.flash);
  stripe(g, INK.wing, (x) => Math.abs(x) < 0.03);
  return [flat(g), flat(white)];
}
