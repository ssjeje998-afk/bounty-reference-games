// The longshank's head: black cap and plumes, a dagger bill with its vermilion stripe, a pale eye.
import { egg } from '../shared/egg.js';
import { sheet } from '../../render/shapes/sheet.js';
import { ball, cone } from '../../render/shapes/solid.js';
import { paint } from '../../render/print/paint.js';
import { place } from '../../render/shapes/place.js';
import { INK } from './inks.js';

/** Painted parts; the bill points along +z, the neck joins at the origin. */
export function headParts() {
  const parts = [paint(place(egg([0.2, 0.2, 0.34]), { at: [0, 0.05, 0.1] }), INK.breast)];
  parts.push(paint(place(egg([0.215, 0.15, 0.36]), { at: [0, 0.14, 0.06] }), INK.cap));
  parts.push(place(paint(place(cone(0.17, 1.62, 7), { scale: [0.75, 1, 1.15] }), INK.bill), { turn: [Math.PI / 2, 0, 0], at: [0, 0.02, 1.16] }));
  parts.push(place(paint(cone(0.13, 1.15, 5), INK.stripe), { turn: [Math.PI / 2, 0, 0], at: [0, 0.135, 0.92] }));
  for (const s of [-1, 1]) parts.push(paint(place(ball(0.075, 1), { at: [s * 0.18, 0.07, 0.28] }), INK.eye));
  for (let i = -1; i <= 1; i++) {
    const g = paint(sheet([[0, 0.05], [0.07, -0.1], [0.06, -0.7], [0, -1.25 + Math.abs(i) * 0.25], [-0.05, -0.6], [-0.07, -0.1]], 0.04), INK.cap);
    g.rotateY(Math.PI / 2);
    parts.push(place(g, { turn: [1.18 + Math.abs(i) * 0.22, 0, i * 0.22], at: [i * 0.06, 0.2, -0.18] }));
  }
  return parts;
}
