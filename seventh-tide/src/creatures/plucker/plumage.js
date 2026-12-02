// The plucker's body, head and tail.
import { egg } from '../shared/egg.js';
import { feather } from '../shared/feather.js';
import { ball, cone } from '../../render/shapes/solid.js';
import { tube } from '../../render/shapes/tube.js';
import { paint } from '../../render/print/paint.js';
import { place } from '../../render/shapes/place.js';
import { INK } from './inks.js';

export const bodyParts = () => [
  paint(egg([0.17, 0.17, 0.42], { w: 10, h: 8, shape: (v, k) => { if (k < 0) { v.x *= 1 + k * 0.4; v.y *= 1 + k * 0.4; } } }), INK.belly, INK.back),
  ...[-1, 0, 1].map((i) => place(feather(0.5, 0.2, INK.wing, INK.tip), { turn: [1.5, i * 0.28, 0], at: [i * 0.05, 0.02, -0.26] })),
  ...[-1, 1].map((s) => paint(tube([[s * 0.08, -0.1, 0.0], [s * 0.09, -0.26, 0.05], [s * 0.09, -0.28, 0.16]], [0.03, 0.02, 0.012], { seg: 4, sides: 4 }), INK.foot)),
];

export const headParts = () => [
  paint(place(egg([0.13, 0.13, 0.17], { w: 10, h: 7 }), { at: [0, 0, 0.08] }), INK.belly, INK.back),
  paint(tube([[0, 0.0, 0.18], [0, 0.02, 0.34], [0, -0.07, 0.42]], [0.07, 0.05, 0.008], { seg: 6, sides: 6 }), INK.hook, INK.bill),
  ...[-1, 1].map((s) => paint(place(ball(0.026, 1), { at: [s * 0.1, 0.05, 0.14] }), INK.eye)),
  place(paint(cone(0.06, 0.2, 4), INK.wing), { turn: [-1.9, 0, 0], at: [0, 0.1, -0.06] }),
];
