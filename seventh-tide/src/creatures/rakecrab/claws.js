// The rakecrab's two unlike claws: a long comb for raking decks and a hammer for posts.
import { tube } from '../../render/shapes/tube.js';
import { cone, ball } from '../../render/shapes/solid.js';
import { egg } from '../shared/egg.js';
import { paint } from '../../render/print/paint.js';
import { place } from '../../render/shapes/place.js';
import { INK } from './inks.js';

/** An arm from the shoulder at the origin, out to the wrist at WRIST. */
export const WRIST = [0.42, 0.5, 0.62];
export const armParts = (side, thick) => [
  paint(tube([[0, 0, 0], [side * 0.46, 0.22, 0.2], [side * WRIST[0], WRIST[1], WRIST[2]]], [thick * 1.1, thick, thick * 0.85], { seg: 7, sides: 7 }), INK.shade, INK.plate),
  paint(place(ball(thick * 1.05, 1), { at: [side * WRIST[0], WRIST[1], WRIST[2]] }), INK.bone),
];

/** The comb: a long curved beam with seven bone tines. Wrist at the origin, beam rising up and forward. */
export function combParts() {
  const parts = [paint(tube([[0, 0, 0], [0.04, 0.55, 0.12], [0.02, 1.15, 0.4], [-0.02, 1.5, 0.85]], [0.17, 0.16, 0.13, 0.05], { seg: 10, sides: 7 }), INK.plate, INK.ridge)];
  for (let i = 0; i < 7; i++) {
    const k = 0.16 + (i / 6) * 0.8;
    const y = 1.62 * k - 0.14 * k * k;
    const z = 0.85 * k * k;
    parts.push(place(paint(cone(0.065, 0.66 - Math.abs(i - 2.5) * 0.05, 5), INK.boneShade, INK.bone), { turn: [1.9 - k * 0.5, 0, 0], at: [0.02, y - 0.05, z + 0.3] }));
  }
  return parts;
}

/** The hammer: one huge blunt knuckle with a stub thumb. */
export function hammerParts() {
  const parts = [place(paint(egg([0.35, 0.32, 0.46], { w: 12, h: 9 }), INK.shade, INK.plate), { turn: [-0.4, 0, 0], at: [0, 0.26, 0.3] })];
  parts.push(place(paint(egg([0.23, 0.2, 0.17], { w: 8, h: 6 }), INK.boneShade, INK.bone), { turn: [-0.4, 0, 0], at: [0, 0.4, 0.64] }));
  parts.push(place(paint(cone(0.13, 0.5, 6), INK.shade, INK.bone), { turn: [1.2, 0, 0], at: [0, 0.02, 0.6] }));
  for (const s of [-1, 1]) parts.push(place(paint(cone(0.09, 0.22, 5), INK.ridge, INK.bone), { turn: [0, 0, -s * 0.9], at: [s * 0.34, 0.46, 0.2] }));
  return parts;
}
