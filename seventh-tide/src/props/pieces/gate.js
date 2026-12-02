// A gate in the net line: two leaves on leather hinges, a bar across.
import * as THREE from 'three';
import { box } from '../../render/shapes/solid.js';
import { tube } from '../../render/shapes/tube.js';
import { place } from '../../render/shapes/place.js';
import { paint } from '../../render/print/paint.js';
import { printMesh } from '../../render/print/mesh.js';
import { PROP, WOOD } from '../inks.js';
import { timberPost } from '../timber.js';

export function buildGate() {
  const parts = [timberPost(-0.95, 0, -0.5, 2.0, 0.09), timberPost(0.95, 0, -0.5, 2.0, 0.09)];
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) parts.push(paint(place(box(0.1, 1.2, 0.06), { at: [s * (0.2 + i * 0.28), 0.72, 0] }), WOOD[i]));
    parts.push(paint(place(box(0.78, 0.1, 0.08), { at: [s * 0.48, 0.4, 0.02] }), WOOD[3]), paint(place(box(0.78, 0.1, 0.08), { at: [s * 0.48, 1.08, 0.02] }), WOOD[3]));
  }
  parts.push(paint(place(box(1.5, 0.12, 0.1), { at: [0, 0.76, 0.07] }), PROP.cloth), paint(tube([[-0.95, 1.9, 0], [0, 1.65, 0], [0.95, 1.9, 0]], 0.03, { seg: 8, sides: 5 }), PROP.rope));
  const g = new THREE.Group();
  g.add(printMesh(parts));
  return g;
}
