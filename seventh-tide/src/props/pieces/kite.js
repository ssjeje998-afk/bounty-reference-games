// The scare-kite: a long fighting kite in dark blue and ochre on a line, with a tail of rags.
import * as THREE from 'three';
import { sheet } from '../../render/shapes/sheet.js';
import { tube } from '../../render/shapes/tube.js';
import { place } from '../../render/shapes/place.js';
import { paint } from '../../render/print/paint.js';
import { printMesh } from '../../render/print/mesh.js';
import { PROP } from '../inks.js';
import { timberPost } from '../timber.js';

// Low inks: it flies beside the Light all night and must not outshine it.
const BLUE = '#1d2b4c', OCHRE = '#8a6126', SPAR = '#2c2430';
// Where it flies, inland of its post; the tile view lifts and drops it about this height.
const FLIES = [-2.2, 5.1, -1.9];

export function buildKite() {
  const g = new THREE.Group();
  g.add(printMesh([timberPost(0, 0, 0, 1.4, 0.05), paint(tube([[0, 1.3, 0], [-0.7, 2.7, -0.6], FLIES], 0.011, { seg: 12, sides: 4 }), PROP.rope)]));
  const bird = new THREE.Group();
  const rags = [0, 1, 2, 3, 4].map((i) => place(paint(sheet([[-0.11, 0.05], [0, 0.01], [0.11, 0.05], [0.09, -0.05], [0, -0.01], [-0.09, -0.05]], 0.02), i % 2 ? BLUE : OCHRE), { turn: [0, i * 0.7, 0.2], at: [Math.sin(i * 1.3) * 0.09, -0.78 - i * 0.2, 0.04] }));
  bird.add(printMesh([
    paint(sheet([[0, 0.62], [0.34, 0.2], [0.09, -0.56], [0, -0.62], [-0.09, -0.56], [-0.34, 0.2]], 0.02), BLUE),
    paint(sheet([[0, 0.5], [0.1, 0.2], [0, -0.46], [-0.1, 0.2]], 0.034), OCHRE),
    paint(tube([[-0.36, 0.17, 0], [0, 0.26, 0.03], [0.36, 0.17, 0]], 0.014, { seg: 6, sides: 4 }), SPAR),
    paint(tube([[0, -0.6, 0.02], [0.1, -1.0, 0.04], [-0.06, -1.35, 0.04], [0.08, -1.72, 0.04]], 0.01, { seg: 8, sides: 3 }), SPAR),
    ...rags,
  ], { side: THREE.DoubleSide }));
  bird.position.set(...FLIES);
  g.add(bird);
  g.userData = { bird };
  return g;
}
