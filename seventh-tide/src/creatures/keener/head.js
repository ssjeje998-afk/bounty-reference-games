// The keener's head: a smooth pale face with hollows for eyes, and the mouth it keens with.
import { egg } from '../shared/egg.js';
import { paint } from '../../render/print/paint.js';
import { place } from '../../render/shapes/place.js';
import { INK } from './inks.js';

export const headParts = () => [
  paint(place(egg([0.16, 0.21, 0.185], { w: 14, h: 11, shape: (v, k) => { if (v.y < 0 && k > 0) v.x *= 1 - 0.28 * k; } }), { at: [0, 0.2, 0.03] }), INK.shade, INK.skin),
  ...[-1, 1].map((s) => paint(place(egg([0.048, 0.034, 0.03], { w: 8, h: 6 }), { turn: [0, 0, s * 0.35], at: [s * 0.072, 0.23, 0.185] }), INK.hollow)),
];

/** The mouth, a dark O on the face; scaled open by the pose. */
export const mouthParts = () => [
  paint(place(egg([0.062, 0.06, 0.024], { w: 10, h: 8 }), {}), INK.lip),
  paint(place(egg([0.047, 0.048, 0.03], { w: 10, h: 8 }), { at: [0, 0, 0.006] }), INK.mouth),
];
