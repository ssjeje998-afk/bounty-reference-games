// A clay brazier on three feet with a driftwood fire.
import * as THREE from 'three';
import { lathe, post } from '../../render/shapes/solid.js';
import { place } from '../../render/shapes/place.js';
import { paint, stripe } from '../../render/print/paint.js';
import { printMesh } from '../../render/print/mesh.js';
import { buildFlame } from '../flame.js';
import { PROP, WOOD } from '../inks.js';

export function buildBrazier() {
  const bowl = stripe(paint(lathe([[0, 0.28], [0.22, 0.3], [0.46, 0.62], [0.5, 0.74], [0.43, 0.74], [0.36, 0.56], [0, 0.5]], 14), PROP.clayDark, PROP.clay), '#e9c79b', (x, y) => Math.abs(y - 0.63) < 0.03);
  const parts = [bowl];
  for (let i = 0; i < 3; i++) {
    const a = i * 2.094;
    parts.push(paint(place(post(0.05, 0.04, 0.46, 6), { at: [Math.sin(a) * 0.3, 0.2, Math.cos(a) * 0.3] }), PROP.iron));
    parts.push(paint(place(post(0.05, 0.05, 0.66, 5), { turn: [1.2, a, 0], at: [Math.sin(a) * 0.1, 0.74, Math.cos(a) * 0.1] }), WOOD[i]));
  }
  const g = new THREE.Group();
  g.add(printMesh(parts, { side: THREE.DoubleSide }));
  const flame = buildFlame(0.95);
  flame.position.y = 0.66;
  g.add(flame);
  g.userData = { flame, light: { x: 0, y: 1.15, z: 0, r: 7, k: 1.1 } };
  return g;
}
