// The brinehound's head: a long wolf muzzle, heavy brow, ears laid back, whiskers, and the lower jaw.
import { egg } from '../shared/egg.js';
import { sheet } from '../../render/shapes/sheet.js';
import { ball, cone } from '../../render/shapes/solid.js';
import { teeth } from '../shared/teeth.js';
import { paint } from '../../render/print/paint.js';
import { place } from '../../render/shapes/place.js';
import { INK, counter } from './inks.js';

/** Painted parts; the neck joins at the origin, the muzzle points +z. */
export function headParts() {
  const skull = egg([0.21, 0.19, 0.3], { w: 14, h: 11 });
  const snout = egg([0.135, 0.11, 0.46], { w: 12, h: 9, shape: (v, k) => { if (k > 0) v.x *= 1 - k * 0.25; if (v.y < 0) v.y *= 0.45; } });
  const parts = [place(counter(paint(skull, INK.belly)), { at: [0, 0.06, 0.1] })];
  parts.push(paint(place(snout, { at: [0, 0.02, 0.5] }), INK.mask));
  parts.push(paint(place(egg([0.075, 0.05, 0.4], { w: 8, h: 6 }), { at: [0, 0.1, 0.42] }), INK.back));
  parts.push(paint(place(ball(0.068, 1), { scale: [1.1, 0.8, 0.8], at: [0, 0.08, 0.95] }), INK.nose));
  for (const s of [-1, 1]) {
    parts.push(paint(place(egg([0.12, 0.045, 0.17], { w: 8, h: 5 }), { turn: [0.35, s * -0.2, s * -0.5], at: [s * 0.11, 0.185, 0.26] }), INK.back, INK.edge));
    parts.push(paint(place(egg([0.05, 0.07, 0.2], { w: 8, h: 6 }), { at: [s * 0.15, -0.03, 0.16] }), INK.back, INK.edge));
    parts.push(paint(place(ball(0.055, 1), { scale: [1.0, 0.75, 1.1], at: [s * 0.135, 0.13, 0.33] }), INK.eye));
    parts.push(place(paint(cone(0.09, 0.58, 5), INK.ridge, INK.tip), { turn: [-1.25, 0, -s * 0.38], at: [s * 0.15, 0.24, -0.1] }));
    for (let i = 0; i < 2; i++) parts.push(place(paint(sheet([[0, 0.016], [s * 0.24, 0.06 - i * 0.08], [0, -0.016]], 0.02), INK.mask), { turn: [0, s * 0.8, 0], at: [s * 0.1, 0.02 - i * 0.04, 0.7] }));
  }
  parts.push(...teeth({ n: 11, rx: 0.125, rz: 0.41, y: -0.01, z: 0.5, from: -1.5, to: 1.5, size: 0.25, up: false, lean: 0.05, colour: INK.tooth, root: INK.mask }));
  return parts;
}

/** The lower jaw, hinge at the origin. */
export function jawParts() {
  const bone = egg([0.12, 0.06, 0.42], { w: 10, h: 6, shape: (v, k) => { if (k > 0) v.x *= 1 - k * 0.3; } });
  return [
    paint(place(bone, { at: [0, -0.02, 0.36] }), INK.mask),
    paint(place(egg([0.095, 0.04, 0.36], { w: 8, h: 5 }), { at: [0, 0.025, 0.34] }), INK.mouth),
    ...teeth({ n: 10, rx: 0.1, rz: 0.37, y: 0.02, z: 0.36, from: -1.4, to: 1.4, size: 0.23, up: true, lean: 0.05, colour: INK.tooth, root: INK.mask }),
  ];
}
