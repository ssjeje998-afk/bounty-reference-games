// The siftworm's ringed body, cut into bending lengths.
import { lathe } from '../../render/shapes/solid.js';
import { paint, stripe } from '../../render/print/paint.js';
import { INK } from './inks.js';

export const LENGTH = 0.58;
const GIRTH = [0.3, 0.29, 0.28, 0.27, 0.27, 0.3];

/** Length i of the body: root at the origin, running up +y. */
export function ringParts(i) {
  const profile = [];
  const folds = 3;
  for (let f = 0; f < folds; f++) {
    const y0 = (f / folds) * LENGTH;
    const r = GIRTH[i] + (GIRTH[i + 1] - GIRTH[i]) * (f / folds);
    profile.push([r * 0.84, y0], [r * 1.02, y0 + LENGTH * 0.1], [r * 1.0, y0 + LENGTH * 0.24]);
  }
  profile.push([GIRTH[i + 1] * 0.86, LENGTH + 0.04]);
  const g = lathe(profile, 12);
  g.deleteAttribute('uv');
  g.computeVertexNormals();
  paint(g, INK.flesh);
  stripe(g, INK.ringInk, (x, y, z) => Math.hypot(x, z) < GIRTH[i] * 0.9);
  stripe(g, INK.belly, (x, y, z) => z > 0.16 && Math.hypot(x, z) > GIRTH[i] * 0.9);
  return [g];
}
