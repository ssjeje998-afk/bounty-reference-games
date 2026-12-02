// A salt rack: three sloped slate pans drying brine in the sun.
import * as THREE from 'three';
import { box, cone } from '../../render/shapes/solid.js';
import { place } from '../../render/shapes/place.js';
import { paint } from '../../render/print/paint.js';
import { printMesh } from '../../render/print/mesh.js';
import { PROP, WOOD } from '../inks.js';
import { brace } from '../timber.js';

export function buildSaltrack() {
  const parts = [];
  for (const z of [-0.75, 0.75]) parts.push(brace(-0.6, 0, -0.5, 1.25, z), brace(0.6, 0, 0.5, 0.55, z));
  for (let i = 0; i < 3; i++) {
    const y = 1.15 - i * 0.3, x = -0.42 + i * 0.42;
    parts.push(paint(place(box(0.5, 0.06, 1.5), { turn: [0, 0, -0.16], at: [x, y, 0] }), WOOD[i]));
    parts.push(paint(place(box(0.42, 0.05, 1.4), { turn: [0, 0, -0.16], at: [x, y + 0.04, 0] }), '#f6f3ea'));
    parts.push(paint(place(cone(0.13, 0.16, 7), { at: [x, y + 0.12, -0.4 + i * 0.35] }), '#e3ddcf', '#ffffff'));
  }
  const g = new THREE.Group();
  g.add(printMesh(parts));
  return g;
}
