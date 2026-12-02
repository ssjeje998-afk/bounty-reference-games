// The longshank's stilt legs: two long bones, a knob of a heel joint and four splayed toes.
import { tube } from '../../render/shapes/tube.js';
import { ball } from '../../render/shapes/solid.js';
import { paint } from '../../render/print/paint.js';
import { place } from '../../render/shapes/place.js';
import { INK } from './inks.js';

export const THIGH = 1.75;
export const SHANK = 2.15;

export const thighParts = () => [
  paint(tube([[0, 0.16, 0], [0, -0.35, 0.02], [0, -THIGH, 0]], [0.3, 0.17, 0.075], { seg: 8, sides: 7 }), INK.leg, INK.back),
  paint(place(ball(0.125, 1), { at: [0, -THIGH, 0] }), INK.shin),
];

export const shankParts = () => [paint(tube([[0, 0, 0], [0, -SHANK + 0.06, 0]], [0.075, 0.055], { seg: 3, sides: 6 }), INK.shin, INK.leg)];

export const footParts = () => [[-0.62, 0.62], [0, 0.74], [0.62, 0.62], [Math.PI, 0.42]].map(([a, l]) => paint(
  place(tube([[0, 0.08, 0], [0, 0.07, l * 0.45], [0, 0.01, l]], [0.06, 0.05, 0.015], { seg: 4, sides: 5 }), { turn: [0, a, 0] }), INK.shin, INK.leg));
