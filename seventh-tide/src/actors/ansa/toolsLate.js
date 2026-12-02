// The later tools: the sling, the gaff and the smoke pot.
import * as THREE from 'three';
import { tube } from '../../render/shapes/tube.js';
import { ball, lathe, post } from '../../render/shapes/solid.js';
import { place } from '../../render/shapes/place.js';
import { paint } from '../../render/print/paint.js';
import { printMesh } from '../../render/print/mesh.js';
import { INK } from './inks.js';

export function buildSling() {
  const g = new THREE.Group();
  g.add(printMesh([paint(tube([[0, 0, 0], [0.06, -0.3, 0.1], [0, -0.62, 0.16]], 0.018, { seg: 8, sides: 4 }), INK.rope), paint(tube([[0.03, 0, 0], [-0.06, -0.3, 0.14], [0.02, -0.62, 0.2]], 0.018, { seg: 8, sides: 4 }), INK.rope), paint(place(ball(0.1, 1), { scale: [1.3, 0.8, 1], at: [0.01, -0.64, 0.18] }), '#7d4a34')]));
  return g;
}

export function buildGaff() {
  const g = new THREE.Group();
  g.add(printMesh([paint(place(post(0.026, 0.032, 2.5, 6), { turn: [Math.PI / 2, 0, 0], at: [0, 0, 0.55] }), '#c99a62'), paint(tube([[0, 0, 1.78], [0, 0.05, 2.05], [0, -0.14, 2.2], [0, -0.32, 2.05], [0, -0.28, 1.9]], [0.04, 0.04, 0.035, 0.025, 0.008], { seg: 14, sides: 6 }), '#d9e2ec')]));
  return g;
}

export function buildSmokepot() {
  const g = new THREE.Group();
  g.add(printMesh([paint(place(lathe([[0, 0], [0.12, 0.02], [0.16, 0.14], [0.09, 0.26], [0.06, 0.3], [0, 0.3]], 10), { at: [0, -0.1, 0.1] }), '#8c4f3a', '#b5714f'), paint(tube([[0, 0.18, 0.1], [0.05, 0.28, 0.12], [0.02, 0.36, 0.1]], 0.02, { seg: 5, sides: 4 }), INK.rope)]));
  return g;
}
