// Antlers like driftwood, forked and bleached, with the last tide's weed still hung in them.
import { tube } from '../../render/shapes/tube.js';
import { weed } from '../shared/weed.js';
import { paint } from '../../render/print/paint.js';
import { INK } from './inks.js';

const BRANCHES = [
  [[[0.06, 0, 0], [0.34, 0.34, -0.14], [0.66, 0.62, -0.2], [0.74, 1.06, -0.04], [0.6, 1.36, 0.14]], [0.075, 0.07, 0.06, 0.045, 0.012]],
  [[[0.2, 0.18, -0.08], [0.3, 0.42, 0.16], [0.28, 0.66, 0.3]], [0.055, 0.04, 0.01]],
  [[[0.6, 0.58, -0.2], [0.86, 0.66, -0.1], [1.02, 0.92, 0.0]], [0.05, 0.035, 0.01]],
  [[[0.72, 0.9, -0.1], [0.94, 1.1, -0.2], [1.0, 1.32, -0.14]], [0.045, 0.03, 0.01]],
  [[[0.5, 0.48, -0.2], [0.44, 0.8, -0.34], [0.5, 1.06, -0.36]], [0.05, 0.035, 0.01]],
];

export function antlerParts() {
  const parts = [];
  for (const s of [-1, 1]) for (const [pts, r] of BRANCHES) parts.push(paint(tube(pts.map(([x, y, z]) => [x * s, y, z]), r, { seg: 7, sides: 5 }), INK.woodDark, INK.wood));
  parts.push(...weed([[0.7, 0.94, -0.06, 0.2, 0.62, 0.13], [0.42, 0.42, -0.14, -0.3, 0.5, 0.12], [-0.6, 0.6, -0.18, 0.4, 0.8, 0.14], [-0.88, 0.7, -0.08, -0.2, 0.46, 0.12], [-0.74, 1.0, -0.05, 0.7, 0.4, 0.1]], INK.weed, INK.weedLight));
  return parts;
}
