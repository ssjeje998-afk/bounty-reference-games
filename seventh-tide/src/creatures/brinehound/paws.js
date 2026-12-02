// Half paw, half flipper: the brinehound's forelimbs, hind limbs and tail flukes.
import { sheet } from '../../render/shapes/sheet.js';
import { tube } from '../../render/shapes/tube.js';
import { cone } from '../../render/shapes/solid.js';
import { paint } from '../../render/print/paint.js';
import { place } from '../../render/shapes/place.js';
import { INK, counter } from './inks.js';

/** One forelimb, shoulder at the origin, hanging down and a little forward, clawed and webbed; its shin takes the light. */
export function pawParts(side) {
  const arm = counter(paint(tube([[0, 0.06, 0], [side * 0.07, -0.26, -0.03], [side * 0.08, -0.52, 0.06]], [0.16, 0.11, 0.07], { seg: 6, sides: 10 }), INK.back), (x, y, z) => z);
  const web = paint(sheet([[-0.06, 0.04], [0.06, 0.04], [0.16, -0.24], [0.08, -0.2], [0.05, -0.3], [-0.02, -0.22], [-0.1, -0.28], [-0.14, -0.16]], 0.05), INK.ridge, INK.back);
  const claws = [-0.07, 0, 0.07].map((x) => place(paint(cone(0.025, 0.16, 4), INK.tooth), { turn: [1.75, 0, 0], at: [side * 0.08 + x, -0.56, 0.36] }));
  return [arm, place(web, { turn: [-1.35, side * 0.15, 0], at: [side * 0.08, -0.52, 0.04] }), ...claws];
}

/** One hind limb, hip at the origin, trailing back like a seal's. */
export const hindParts = (side) => [
  paint(tube([[0, 0.02, 0], [side * 0.08, -0.16, -0.08], [side * 0.1, -0.3, -0.3]], [0.13, 0.09, 0.05], { seg: 5, sides: 6 }), INK.belly, INK.back),
  place(paint(sheet([[-0.05, 0.04], [0.05, 0.04], [0.15, -0.24], [0.04, -0.17], [0, -0.28], [-0.06, -0.17], [-0.13, -0.22]], 0.04), INK.ridge, INK.back), { turn: [1.2, 0, 0], at: [side * 0.1, -0.28, -0.26] }),
];

/** Small flukes, carried under the water line when it swims. */
export function flukeParts() {
  return [-1, 1].map((s) => place(paint(sheet([[0, 0.04], [s * 0.22, 0.1], [s * 0.3, -0.08], [s * 0.14, -0.05], [0, -0.08]], 0.05), INK.back, INK.ridge), { turn: [Math.PI / 2, 0, 0], at: [0, 0, -0.1] }));
}
