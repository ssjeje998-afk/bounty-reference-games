// The workbench: a slab on trestles with a mallet, a coil and a half-made spear.
import * as THREE from 'three';
import { box, post, ring } from '../../render/shapes/solid.js';
import { place } from '../../render/shapes/place.js';
import { paint } from '../../render/print/paint.js';
import { printMesh } from '../../render/print/mesh.js';
import { PROP, WOOD } from '../inks.js';
import { board, brace } from '../timber.js';

export function buildBench() {
  const parts = [board(0, 0.82, 0, 1.7, 0.36, 2, 0, 0.1), board(0, 0.82, 0.34, 1.7, 0.3, 3, 0, 0.1)];
  for (const z of [-0.1, 0.4]) parts.push(brace(-0.75, 0, -0.55, 0.8, z), brace(0.75, 0, 0.55, 0.8, z));
  parts.push(paint(place(box(0.14, 0.12, 0.26), { at: [0.4, 0.94, 0.1] }), WOOD[3]));
  parts.push(paint(place(post(0.025, 0.025, 0.42, 5), { at: [0.4, 1.0, 0.36], turn: [1.4, 0, 0] }), WOOD[2]));
  parts.push(paint(place(ring(0.16, 0.045, 6, 14), { at: [-0.42, 0.92, 0.14], turn: [Math.PI / 2, 0, 0] }), PROP.rope));
  parts.push(paint(place(post(0.022, 0.022, 1.7, 5), { at: [0, 0.91, 0.42], turn: [0, 0, Math.PI / 2] }), WOOD[0]));
  const g = new THREE.Group();
  g.add(printMesh(parts));
  return g;
}
