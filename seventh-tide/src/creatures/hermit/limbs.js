// The hermit's body, walking legs, great claw, small claw, eyes and its huge feelers.
import { tube } from '../../render/shapes/tube.js';
import { ball, cone } from '../../render/shapes/solid.js';
import { egg } from '../shared/egg.js';
import { paint } from '../../render/print/paint.js';
import { place } from '../../render/shapes/place.js';
import { INK } from './inks.js';

export const bodyParts = () => [
  paint(place(egg([0.42, 0.34, 0.52], { w: 14, h: 10 }), { at: [0, 0.52, 0.42] }), INK.boneShade, INK.limb),
  paint(place(egg([0.3, 0.16, 0.24], { w: 10, h: 7 }), { at: [0, 0.58, 0.78] }), INK.limb, INK.limbLight),
  ...[-1, 1].flatMap((s) => [place(paint(cone(0.06, 0.34, 5), INK.boneShade, INK.bone), { turn: [2.4, 0, s * 0.3], at: [s * 0.13, 0.4, 0.9] }),
    place(paint(cone(0.06, 0.26, 5), INK.limb, INK.limbLight), { turn: [0.9, 0, -s * 0.4], at: [s * 0.2, 0.76, 0.74] })]),
];

export const legParts = (s, reach) => [
  paint(tube([[0, 0, 0], [s * 0.42 * reach, 0.36, 0.04], [s * 0.68 * reach, 0.3, 0.06]], [0.12, 0.11, 0.09], { seg: 6, sides: 6 }), INK.limb, INK.limbLight),
  paint(place(ball(0.1, 1), { at: [s * 0.68 * reach, 0.3, 0.06] }), INK.bone),
  paint(tube([[s * 0.68 * reach, 0.3, 0.06], [s * 0.96 * reach, 0.0, 0.1], [s * 1.06 * reach, -0.5, 0.12]], [0.09, 0.08, 0.015], { seg: 6, sides: 6 }), INK.bone, INK.limb),
];

export const WRIST = [0.34, 0.12, 0.6];
export const armParts = () => [
  paint(tube([[0, 0, 0], [0.4, 0.1, 0.2], WRIST], [0.17, 0.16, 0.14], { seg: 7, sides: 7 }), INK.limb, INK.limbLight),
  paint(place(ball(0.16, 1), { at: WRIST }), INK.bone),
];

/** The great claw: a fist of plate with a fixed lower finger. */
export const clawParts = () => [
  place(paint(egg([0.3, 0.36, 0.5], { w: 12, h: 9 }), INK.limb, INK.limbLight), { at: [0, 0.06, 0.4] }),
  paint(tube([[0, -0.14, 0.7], [-0.05, -0.2, 1.0], [-0.06, 0.0, 1.3]], [0.2, 0.15, 0.03], { seg: 7, sides: 7 }), INK.bone, INK.limb),
  ...[0, 1, 2].map((i) => place(paint(cone(0.06, 0.16, 5), INK.bone), { turn: [0, 0, 0], at: [-0.04, 0.02, 0.85 + i * 0.14] })),
];
export const thumbParts = () => [paint(tube([[0, 0, 0], [-0.04, 0.22, 0.34], [-0.06, 0.04, 0.72]], [0.19, 0.15, 0.03], { seg: 7, sides: 7 }), INK.bone, INK.limbLight)];

export const smallArmParts = () => [
  paint(tube([[0, 0, 0], [-0.3, 0.12, 0.24], [-0.2, 0.06, 0.56]], [0.12, 0.1, 0.09], { seg: 6, sides: 6 }), INK.limb, INK.limbLight),
  paint(tube([[-0.2, 0.06, 0.56], [-0.2, 0.14, 0.76], [-0.16, 0.06, 0.94]], [0.1, 0.08, 0.02], { seg: 5, sides: 5 }), INK.bone),
  paint(tube([[-0.2, 0.0, 0.56], [-0.22, -0.06, 0.74], [-0.16, 0.0, 0.92]], [0.09, 0.07, 0.02], { seg: 5, sides: 5 }), INK.bone),
];

export const eyeParts = () => [-1, 1].flatMap((s) => [
  paint(tube([[s * 0.1, 0, 0], [s * 0.16, 0.3, 0.08], [s * 0.17, 0.5, 0.1]], [0.055, 0.045, 0.045], { seg: 5, sides: 5 }), INK.limb, INK.limbLight),
  paint(place(ball(0.095, 1), { at: [s * 0.17, 0.56, 0.11] }), INK.eye),
  paint(place(ball(0.05, 1), { at: [s * 0.175, 0.56, 0.18] }), INK.pupil),
]);

export const feelerParts = (s) => [paint(tube([[0, 0, 0], [s * 0.35, 0.8, 0.5], [s * 0.95, 1.35, 1.1], [s * 1.6, 1.2, 1.9], [s * 1.9, 0.7, 2.4]], [0.065, 0.05, 0.035, 0.02, 0.006], { seg: 18, sides: 5 }), INK.limb, INK.limbLight)];
