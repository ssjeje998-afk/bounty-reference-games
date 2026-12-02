// A weir: a curved row of stakes woven with brush, weed caught in it.
import * as THREE from 'three';
import { tube } from '../../render/shapes/tube.js';
import { paint } from '../../render/print/paint.js';
import { printMesh } from '../../render/print/mesh.js';
import { PROP } from '../inks.js';
import { timberPost } from '../timber.js';

export function buildWeir() {
  const parts = [];
  const at = (k) => [k * 0.98, 0.3 - k * k * 0.5];
  for (let i = 0; i < 9; i++) { const [x, z] = at(-1 + i * 0.25); parts.push(timberPost(x, z, -0.5, 1.15 + (i % 2) * 0.14, 0.05)); }
  for (let row = 0; row < 5; row++) {
    const pts = [];
    for (let i = 0; i < 9; i++) { const [x, z] = at(-1 + i * 0.25); pts.push([x, 0.12 + row * 0.2 + Math.sin(i + row) * 0.02, z + ((i + row) % 2 ? 0.06 : -0.06)]); }
    parts.push(paint(tube(pts, 0.035, { seg: 24, sides: 4 }), row % 2 ? '#8a6a44' : '#6b5238'));
  }
  for (let i = 0; i < 5; i++) { const [x, z] = at(-0.8 + i * 0.4); parts.push(paint(tube([[x, 0.8, z + 0.08], [x + 0.06, 0.45, z + 0.16], [x - 0.04, 0.1, z + 0.14]], [0.02, 0.07, 0.02], { seg: 6, sides: 5, squash: 0.4 }), PROP.weed)); }
  const g = new THREE.Group();
  g.add(printMesh(parts));
  return g;
}
