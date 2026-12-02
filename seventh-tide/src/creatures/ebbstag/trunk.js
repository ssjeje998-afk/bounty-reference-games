// The ebbstag's lean trunk, deep in the chest, with a pale rump and a flag of a tail.
import { tube } from '../../render/shapes/tube.js';
import { egg } from '../shared/egg.js';
import { feather } from '../shared/feather.js';
import { paint } from '../../render/print/paint.js';
import { place } from '../../render/shapes/place.js';
import { INK } from './inks.js';

/** Painted parts about the middle of the back line (y = 0 is the spine's height at the shoulder less a hand). */
export function trunkParts() {
  return [
    paint(tube([[0, 0.02, -0.72], [0, 0.0, -0.45], [0, -0.02, 0], [0, -0.04, 0.4], [0, 0.1, 0.72]], [0.16, 0.3, 0.27, 0.35, 0.2], { seg: 14, sides: 10, squash: 0.82 }), INK.belly, INK.back),
    paint(place(egg([0.17, 0.2, 0.12], { w: 8, h: 6 }), { at: [0, 0.04, -0.72] }), INK.belly),
    place(feather(0.36, 0.16, INK.back, INK.belly), { turn: [0.55, 0, 0], at: [0, 0.16, -0.78] }),
  ];
}

/** The neck, rooted at the withers, running up +y, with a ragged ruff. */
export function neckParts() {
  const parts = [paint(tube([[0, -0.08, 0], [0, 0.4, 0.06], [0, 0.82, 0.02]], [0.24, 0.16, 0.12], { seg: 8, sides: 8 }), INK.coat, INK.back)];
  for (let i = 0; i < 4; i++) parts.push(place(feather(0.44 - i * 0.05, 0.22, INK.back, INK.belly), { turn: [-0.25, 0, (i % 2 ? 1 : -1) * 0.14], at: [0, 0.2 + i * 0.16, 0.2 - i * 0.03] }));
  return parts;
}
