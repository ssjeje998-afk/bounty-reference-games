// The silthopper's parts: a long low goby's body, a wide mouth, two dark eyes on top, arm-fins, a back fin that stands or folds.
import { egg } from '../shared/egg.js';
import { ball, disc } from '../../render/shapes/solid.js';
import { sheet } from '../../render/shapes/sheet.js';
import { tube } from '../../render/shapes/tube.js';
import { paint, stripe } from '../../render/print/paint.js';
import { place } from '../../render/shapes/place.js';
import { INK } from './inks.js';

const FLECKS = [[0.118, 0.05, 0.34], [0.14, 0.0, 0.26], [0.126, 0.06, 0.2], [0.148, 0.02, 0.12], [0.125, 0.06, 0.04], [0.135, 0.0, -0.02], [0.105, 0.04, -0.1], [0.1, 0.0, -0.18], [0.078, 0.03, -0.26]];

/** A blunt heavy head going back to a long narrow tail; the belly lies flat on the mud. */
export function bodyParts() {
  const body = egg([0.16, 0.115, 0.52], {
    w: 16, h: 20,
    shape: (v, k) => {
      if (k < 0) { v.x *= 1 + k * 0.7; v.y *= 1 + k * 0.5; } else { v.x *= 1 + k * 0.3; v.y *= 1 + k * 0.12; }
      if (v.y < 0) v.y *= 0.72;
    },
  });
  paint(body, INK.belly, INK.back);
  stripe(body, INK.flank, (x, y) => y > -0.02 && y < 0.045);
  stripe(body, INK.saddle, (x, y, z) => y > 0.03 && z < 0.22 && Math.sin(z * 24 + 0.6) > 0.45);
  const parts = [body];
  parts.push(paint(place(egg([0.17, 0.016, 0.17], { w: 14, h: 6 }), { at: [0, -0.012, 0.33] }), INK.mouth));
  parts.push(paint(place(egg([0.155, 0.03, 0.16], { w: 14, h: 6 }), { at: [0, -0.042, 0.32] }), INK.belly));
  for (const [x, y, z] of FLECKS) for (const s of [-1, 1]) parts.push(paint(place(ball(0.019, 0), { at: [s * x, y, z] }), INK.fleck));
  return parts;
}

/** Two small dark eyes close together on top of the head, each in its low lid. */
export const eyeParts = () => [-1, 1].flatMap((s) => [
  paint(place(ball(0.05, 1), { scale: [1, 0.85, 1.1], at: [s * 0.05, 0, 0] }), INK.lid),
  paint(place(ball(0.035, 1), { at: [s * 0.062, 0.018, 0.014] }), INK.eye),
]);

/** The back fin: one low plain sail well behind the head, spotted in rows; scaled flat when it is folded. */
export function sailParts() {
  const g = paint(sheet([[0.06, 0], [0.05, 0.08], [-0.02, 0.14], [-0.14, 0.15], [-0.26, 0.1], [-0.32, 0.03], [-0.34, 0]], 0.016), INK.fin, INK.finHigh);
  g.rotateY(-Math.PI / 2);
  const spots = [];
  for (const [z, y] of [[0.02, 0.04], [-0.07, 0.04], [-0.16, 0.04], [-0.25, 0.035], [-0.02, 0.1], [-0.11, 0.105], [-0.2, 0.09]]) spots.push(paint(place(ball(0.016, 0), { scale: [0.8, 1, 1], at: [0, y, z] }), y > 0.06 ? INK.fleck : INK.finSpot));
  return [g, ...spots];
}

/** An arm-fin: shoulder out, elbow down, a fan of a hand spread on the mud. */
export const finParts = (s) => [
  paint(tube([[0, 0, 0], [s * 0.1, 0.02, 0.05], [s * 0.15, -0.1, 0.08]], [0.055, 0.048, 0.038], { seg: 6, sides: 6 }), INK.flank, INK.back),
  place(paint(sheet([[-0.04, 0.02], [0.04, 0.02], [0.11, -0.1], [0.05, -0.14], [0, -0.15], [-0.05, -0.14], [-0.1, -0.1]], 0.02), INK.finHigh, INK.fin), { turn: [-1.2, s * 0.5, 0], at: [s * 0.15, -0.1, 0.08] }),
];

export function tailParts() {
  const g = paint(sheet([[0.04, 0.04], [0.16, 0.1], [0.25, 0.06], [0.27, -0.01], [0.22, -0.07], [0.04, -0.04]], 0.02), INK.fin, INK.finHigh);
  g.rotateY(Math.PI / 2);
  return [g];
}

export const holeParts = () => [place(paint(disc(0.3, 14), INK.hole), { turn: [-Math.PI / 2, 0, 0], at: [0, 0.02, 0] })];
