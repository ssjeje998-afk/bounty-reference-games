// A reed wall on a deck edge (at z = 1): bundled reed between two poles.
import * as THREE from 'three';
import { box } from '../../render/shapes/solid.js';
import { place } from '../../render/shapes/place.js';
import { paint } from '../../render/print/paint.js';
import { printMesh } from '../../render/print/mesh.js';
import { PROP } from '../inks.js';
import { timberPost } from '../timber.js';

export function buildWall() {
  const parts = [timberPost(-0.94, 1, 0, 1.55, 0.06), timberPost(0.94, 1, 0, 1.55, 0.06)];
  for (let i = 0; i < 11; i++) {
    const h = 1.3 + Math.sin(i * 2.7) * 0.1;
    parts.push(paint(place(box(0.165, h, 0.09), { at: [-0.82 + i * 0.164, h / 2 + 0.03, 1 + Math.sin(i) * 0.012] }), i % 2 ? PROP.reed : '#a89a55', i % 3 ? '#cfc27c' : PROP.reed));
  }
  for (const y of [0.38, 0.98]) parts.push(paint(place(box(1.92, 0.07, 0.14), { at: [0, y, 1] }), PROP.reedTie));
  const g = new THREE.Group();
  g.add(printMesh(parts));
  return g;
}
