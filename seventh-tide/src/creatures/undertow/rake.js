// The undertow's two arms: a slate upper arm to a high bone elbow, a long forearm edged in bone, and a hand of four long fingers and a thumb.
import { tube } from '../../render/shapes/tube.js';
import { ball, cone } from '../../render/shapes/solid.js';
import { egg } from '../shared/egg.js';
import { barnacles } from '../shared/barnacle.js';
import { paint } from '../../render/print/paint.js';
import { place } from '../../render/shapes/place.js';
import { INK } from './inks.js';

export const SHOULDER = [2.5, 1.4, 3.0];
export const ELBOW = [1.9, 3.1, 1.3];
export const WRIST = [0.25, -4.1, 2.7];

export const upperParts = (s) => [
  paint(tube([[0, -0.3, -0.3], [s * 1.0, 1.4, 0.4], [s * ELBOW[0], ELBOW[1], ELBOW[2]]], [1.0, 0.72, 0.46], { seg: 8, sides: 8 }), INK.limbLow, INK.limb),
  paint(place(egg([0.95, 0.7, 0.95], { w: 10, h: 6 }), { at: [s * 0.3, 0.5, 0.1] }), INK.limb, INK.plate),
  paint(place(ball(0.62, 1), { at: [s * ELBOW[0], ELBOW[1], ELBOW[2]] }), INK.boneShade, INK.bone),
  place(paint(cone(0.3, 1.4, 5), INK.boneShade, INK.bone), { turn: [-0.35, 0, -s * 0.5], at: [s * (ELBOW[0] + 0.35), ELBOW[1] + 0.85, ELBOW[2] - 0.2] }),
  ...barnacles([[s * 1.3, 2.1, 1.1, s * 0.4, 0.4, 0.8, 0.22]], INK.bone),
];

export const lowerParts = (s) => [
  paint(tube([[0, 0, 0], [s * 0.45, -1.5, 1.25], [s * WRIST[0], WRIST[1], WRIST[2]]], [0.5, 0.44, 0.26], { seg: 8, sides: 7 }), INK.limbLow, INK.limb),
  paint(tube([[0, 0.1, 0.4], [s * 0.5, -1.35, 1.72], [s * WRIST[0], WRIST[1] + 0.1, WRIST[2] + 0.28]], [0.14, 0.17, 0.1], { seg: 6, sides: 4, cap: false }), INK.bone),
  paint(place(ball(0.44, 1), { at: [s * WRIST[0], WRIST[1], WRIST[2]] }), INK.boneShade, INK.bone),
];

const FINGERS = [[-0.42, 2.3], [-0.14, 2.8], [0.14, 2.8], [0.42, 2.4]];

/** The hand, wrist at the origin: long fingers forward, arched at the knuckle and down at the tip. */
export const clawParts = (s) => [
  paint(place(egg([0.6, 0.24, 0.62], { w: 8, h: 6 }), { at: [0, 0.06, 0.5] }), INK.boneShade, INK.bone),
  ...FINGERS.map(([x, l]) => paint(tube([[x, 0.1, 0.6], [x * 1.7, 0.42, l * 0.52], [x * 2.3, 0.12, l * 0.86], [x * 2.4, -0.85, l * 1.02]], [0.2, 0.19, 0.15, 0.02], { seg: 7, sides: 5 }), INK.boneShade, INK.bone)),
  paint(tube([[-s * 0.45, 0, 0.2], [-s * 1.05, 0.14, 0.8], [-s * 1.2, -0.3, 1.5]], [0.2, 0.16, 0.02], { seg: 5, sides: 5 }), INK.boneShade, INK.bone),
];
