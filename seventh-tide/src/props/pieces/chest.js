// A sea chest with iron straps and a rope handle.
import * as THREE from 'three';
import { box, ring } from '../../render/shapes/solid.js';
import { place } from '../../render/shapes/place.js';
import { paint } from '../../render/print/paint.js';
import { printMesh } from '../../render/print/mesh.js';
import { PROP, WOOD } from '../inks.js';

export function buildChest() {
  const parts = [paint(place(box(1.3, 0.55, 0.75), { at: [0, 0.3, 0] }), WOOD[3], WOOD[0])];
  const lid = new THREE.CylinderGeometry(0.375, 0.375, 1.3, 12, 1, false, 0, Math.PI);
  parts.push(paint(place(lid, { turn: [0, 0, Math.PI / 2], at: [0, 0.57, 0] }).rotateX(0), WOOD[2]));
  for (const x of [-0.45, 0.45]) parts.push(paint(place(box(0.1, 0.6, 0.79), { at: [x, 0.32, 0] }), PROP.iron), paint(place(ring(0.385, 0.045, 5, 12), { turn: [0, Math.PI / 2, 0], at: [x, 0.57, 0] }), PROP.iron));
  parts.push(paint(place(box(0.16, 0.2, 0.06), { at: [0, 0.5, 0.4] }), PROP.bronze));
  const g = new THREE.Group();
  g.add(printMesh(parts, { side: THREE.DoubleSide }));
  return g;
}
