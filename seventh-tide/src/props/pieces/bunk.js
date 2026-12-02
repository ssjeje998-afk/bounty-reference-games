// A bunk with a patched quilt.
import * as THREE from 'three';
import { box } from '../../render/shapes/solid.js';
import { place } from '../../render/shapes/place.js';
import { paint, stripe } from '../../render/print/paint.js';
import { printMesh } from '../../render/print/mesh.js';
import { PROP, WOOD } from '../inks.js';
import { timberPost } from '../timber.js';

export function buildBunk() {
  const parts = [paint(place(box(0.95, 0.14, 1.8), { at: [0, 0.34, 0] }), WOOD[1])];
  for (const x of [-0.44, 0.44]) for (const z of [-0.86, 0.86]) parts.push(timberPost(x, z, 0, 0.62, 0.05));
  const quilt = paint(place(new THREE.BoxGeometry(0.92, 0.12, 1.3, 5, 1, 6), { at: [0, 0.47, 0.18] }), PROP.quilt);
  stripe(quilt, PROP.cloth, (x, y, z) => (Math.floor((x + 1) * 5) + Math.floor((z + 2) * 4)) % 3 === 0);
  parts.push(quilt, paint(place(box(0.7, 0.16, 0.34), { at: [0, 0.5, -0.64] }), PROP.snow));
  const g = new THREE.Group();
  g.add(printMesh(parts));
  return g;
}
