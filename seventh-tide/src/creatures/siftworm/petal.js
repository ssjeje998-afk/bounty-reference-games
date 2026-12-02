// One of the siftworm's four mouth petals: flesh outside, raw and toothed inside.
import { sheet } from '../../render/shapes/sheet.js';
import { cone, ball } from '../../render/shapes/solid.js';
import { paint } from '../../render/print/paint.js';
import { place } from '../../render/shapes/place.js';
import { INK } from './inks.js';

const LEAF = [[-0.17, 0], [0.17, 0], [0.31, 0.3], [0.24, 0.56], [0, 0.82], [-0.24, 0.56], [-0.31, 0.3]];

/** Root at the origin, tip up +y, outer face toward +z. */
export function petalParts() {
  const parts = [place(paint(sheet(LEAF, 0.1), INK.ringInk, INK.flesh), { at: [0, 0, 0.05] })];
  parts.push(place(paint(sheet(LEAF.map(([x, y]) => [x * 0.84, y * 0.9 + 0.02]), 0.05), INK.maw), { at: [0, 0, -0.04] }));
  for (const [x, y] of [[-0.16, 0.28], [0.16, 0.28], [-0.13, 0.48], [0.13, 0.48], [0, 0.64], [0, 0.4]]) {
    parts.push(place(paint(cone(0.03, 0.16, 5), INK.tooth), { turn: [-Math.PI / 2, 0, 0], at: [x, y, -0.12] }));
  }
  parts.push(paint(place(ball(0.13, 1), { at: [0, 0.04, 0.02] }), INK.ringInk));
  return parts;
}
