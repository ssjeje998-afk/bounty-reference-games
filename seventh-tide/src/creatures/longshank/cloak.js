// The ragged wing-cloak: three layers of long feathers hung from each shoulder.
import { feather } from '../shared/feather.js';
import { mirrorAll } from '../shared/mirror.js';
import { tube } from '../../render/shapes/tube.js';
import { paint } from '../../render/print/paint.js';
import { place } from '../../render/shapes/place.js';
import { INK } from './inks.js';

const LAYERS = [
  { n: 7, long: 1.75, grow: 0.55, from: 0.12, to: 1.12, x: 0, ink: INK.quill, tip: '#222c4a' },
  { n: 6, long: 1.3, grow: 0.35, from: 0.14, to: 1.06, x: 0.07, ink: INK.shade, tip: INK.quill },
  { n: 5, long: 0.95, grow: 0.22, from: 0.18, to: 0.98, x: 0.14, ink: INK.back, tip: INK.shade },
];

/** One wing's painted parts, shoulder at the origin; side 1 = right (+x), -1 = left. */
export function cloakParts(side) {
  const parts = [paint(tube([[0, 0, 0.1], [0.12, 0.05, -0.45], [0.06, -0.12, -1.15]], [0.2, 0.2, 0.08], { seg: 8, sides: 7 }), INK.shade, INK.back)];
  for (const l of LAYERS) {
    for (let i = 0; i < l.n; i++) {
      const k = i / (l.n - 1);
      const g = feather(l.long + l.grow * Math.sin(k * 2.6) - (i % 2) * 0.16, 0.42, l.ink, l.tip);
      g.rotateY(Math.PI / 2);
      parts.push(place(g, { turn: [l.from + (l.to - l.from) * k, 0, 0.16 - k * 0.1], at: [0.1 + l.x, 0.06 - k * 0.18, 0.12 - k * 1.2] }));
    }
  }
  return side > 0 ? parts : mirrorAll(parts);
}
