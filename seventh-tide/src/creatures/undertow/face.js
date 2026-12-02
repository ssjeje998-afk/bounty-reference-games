// The undertow's head on its neck: a slate helm with a heavy white brow, a dark face, two lantern eyes, and a bone jaw that hangs.
import { egg } from '../shared/egg.js';
import { teeth } from '../shared/teeth.js';
import { barnacles } from '../shared/barnacle.js';
import { tube } from '../../render/shapes/tube.js';
import { ball, cone, ring } from '../../render/shapes/solid.js';
import { paint } from '../../render/print/paint.js';
import { place } from '../../render/shapes/place.js';
import { INK } from './inks.js';

/** Where the neck carries the head, and where the jaw is hung from it. */
export const NAPE = [0, 2.1, 2.1];
export const HINGE = [0, -0.6, 0.35];
/** The middles of the eyes. */
export const EYES = [[1.06, 0.3, 1.5], [-1.06, 0.3, 1.5]];
const EYE = 0.66;

/** The neck, root at the origin, running up and forward out of the first plate. */
export const neckParts = () => [
  paint(tube([[0, -0.5, -0.8], [0, 0.9, 0.5], [0, 1.7, 1.4], NAPE], [1.5, 1.4, 1.15, 0.95], { seg: 7, sides: 10 }), INK.helmLow, INK.helm),
  ...[[0.75, 0.45, 1.46], [1.45, 1.15, 1.28]].map(([y, z, r]) => place(paint(ring(r, 0.1, 4, 14), INK.plate), { turn: [0.75, 0, 0], at: [0, y, z] })),
];

/** Painted parts; the neck joins at the origin and the face looks along +z. */
export function headParts() {
  const brow = egg([2.35, 0.55, 1.35], { w: 14, h: 7, shape: (v, k) => { if (k > 0) v.y -= k * (0.34 - Math.abs(v.x) * 0.1); } });
  const parts = [
    paint(place(egg([1.95, 1.2, 1.7], { w: 14, h: 10 }), { at: [0, 0.35, -0.05] }), INK.helmLow, INK.helm),
    paint(place(brow, { turn: [0.06, 0, 0], at: [0, 1.22, 0.55] }), INK.helm, INK.plate),
    paint(place(egg([1.85, 0.82, 0.95], { w: 12, h: 8 }), { at: [0, 0.12, 0.95] }), INK.dark),
    paint(place(egg([0.6, 0.4, 0.95], { w: 10, h: 7 }), { at: [0, -0.5, 1.5] }), INK.helmLow, INK.helm),
    paint(tube([[-2.25, 0.9, 0.35], [-1.25, 1.12, 1.55], [0, 0.66, 2.05], [1.25, 1.12, 1.55], [2.25, 0.9, 0.35]], 0.13, { seg: 12, sides: 5 }), INK.rim),
  ];
  for (const s of [-1, 1]) {
    parts.push(paint(tube([[s * 1.82, 0.7, 0.3], [s * 1.74, -0.4, 0.9], [s * 0.95, -0.68, 1.95], [s * 0.2, -0.64, 2.35]], [0.3, 0.28, 0.22, 0.13], { seg: 8, sides: 5 }), INK.helm, INK.plate));
    parts.push(place(paint(cone(0.34, 1.6, 6), INK.boneShade, INK.bone), { turn: [-0.75, 0, -s * 0.6], at: [s * 1.75, 1.75, -0.2] }));
    parts.push(place(paint(ring(EYE + 0.08, 0.1, 5, 14), '#4a3320'), { turn: [0.05, s * 0.24, 0], at: [s * 1.1, 0.3, 1.62] }));
  }
  parts.push(...teeth({ n: 9, rx: 1.25, rz: 1.15, y: -0.6, z: 1.1, from: -1.25, to: 1.25, size: 0.62, up: false, colour: INK.bone, root: INK.boneShade }));
  parts.push(...barnacles([[0.7, 1.75, 0.4, 0.1, 1, 0.2, 0.26], [-0.9, 1.72, 0.1, -0.2, 1, 0, 0.22]], INK.bone));
  return parts;
}

/** The lower jaw, hung at the origin: a bone bow, a dark mouth and the teeth that stand in it. */
export function jawParts() {
  return [
    paint(tube([[-1.72, 0.05, 0.1], [-1.5, -0.3, 1.3], [-0.75, -0.5, 2.1], [0, -0.55, 2.35], [0.75, -0.5, 2.1], [1.5, -0.3, 1.3], [1.72, 0.05, 0.1]], [0.22, 0.3, 0.32, 0.32, 0.32, 0.3, 0.22], { seg: 14, sides: 6 }), INK.boneShade, INK.bone),
    paint(place(egg([1.4, 0.16, 1.25], { w: 10, h: 5 }), { at: [0, -0.2, 1.0] }), INK.mouth),
    ...teeth({ n: 9, rx: 1.3, rz: 1.25, y: -0.25, z: 1.0, from: -1.3, to: 1.3, size: 0.8, up: true, colour: INK.bone, root: INK.boneShade }),
  ];
}

/** Both eyes, as one part; the model keeps their ink. */
export const eyeParts = () => EYES.map((at) => paint(place(ball(EYE, 2), { at }), '#ffffff'));
