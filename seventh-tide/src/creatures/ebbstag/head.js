// The ebbstag's narrow head, muzzle forward, ears back.
import { egg } from '../shared/egg.js';
import { sheet } from '../../render/shapes/sheet.js';
import { ball } from '../../render/shapes/solid.js';
import { paint } from '../../render/print/paint.js';
import { place } from '../../render/shapes/place.js';
import { INK } from './inks.js';

/** Painted parts; the neck joins at the origin, the muzzle points +z. */
export function headParts() {
  const face = egg([0.13, 0.14, 0.34], { w: 10, h: 8, shape: (v, k) => { if (k > 0) { v.x *= 1 - k * 0.4; v.y *= 1 - k * 0.35; } } });
  const parts = [place(paint(face, INK.belly, INK.coat), { turn: [0.3, 0, 0], at: [0, 0.04, 0.2] })];
  parts.push(paint(place(ball(0.065, 1), { at: [0, -0.06, 0.5] }), INK.nose));
  for (const s of [-1, 1]) {
    parts.push(paint(place(ball(0.034, 1), { at: [s * 0.115, 0.1, 0.24] }), INK.eye));
    const ear = paint(sheet([[0, 0], [s * 0.1, 0.06], [s * 0.3, 0.02], [s * 0.12, -0.06]], 0.035), INK.coat, INK.back);
    parts.push(place(ear, { turn: [0, s * 0.35, 0], at: [s * 0.09, 0.14, 0.04] }));
  }
  return parts;
}
