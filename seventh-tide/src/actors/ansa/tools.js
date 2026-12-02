// What she holds: the spear, the harpoon with its line, and the firebrand.
import * as THREE from 'three';
import { tube } from '../../render/shapes/tube.js';
import { cone, post, ring } from '../../render/shapes/solid.js';
import { sheet } from '../../render/shapes/sheet.js';
import { place } from '../../render/shapes/place.js';
import { paint } from '../../render/print/paint.js';
import { printMesh } from '../../render/print/mesh.js';
import { buildFlame } from '../../props/flame.js';
import { INK } from './inks.js';

// Every tool lies along +z through the grip, so a thrust is a push along z.
export function buildSpear(iron) {
  const g = new THREE.Group();
  const shaft = paint(place(post(0.03, 0.034, 2.3, 6), { turn: [Math.PI / 2, 0, 0], at: [0, 0, 0.4] }), '#f2dfae');
  const head = paint(place(sheet([[0, 0.6], [0.11, 0.16], [0.04, 0], [-0.04, 0], [-0.11, 0.16]], 0.04), { turn: [Math.PI / 2, 0, 0], at: [0, 0, 1.5] }), iron ? '#ffffff' : '#fff1cf');
  const lash = paint(place(post(0.04, 0.04, 0.16, 6), { turn: [Math.PI / 2, 0, 0], at: [0, 0, 1.34] }), INK.rope);
  const rag = paint(place(sheet([[0, 0], [0.09, -0.2], [0.02, -0.34], [-0.05, -0.2]], 0.02), { at: [0, -0.02, 1.24] }), INK.cape);
  g.add(printMesh([shaft, head, lash, rag]));
  return g;
}

export function buildHarpoon() {
  const g = new THREE.Group();
  const shaft = paint(place(post(0.026, 0.032, 1.9, 6), { turn: [Math.PI / 2, 0, 0], at: [0, 0, 0.3] }), '#5d4836');
  const head = paint(place(cone(0.05, 0.5, 5), { turn: [Math.PI / 2, 0, 0], at: [0, 0, 1.5] }), '#8d98ac');
  const b1 = paint(place(sheet([[0, 0], [0.14, -0.16], [0.03, -0.06]], 0.02), { turn: [Math.PI / 2, 0, 0], at: [0, 0, 1.5] }), '#8d98ac');
  const b2 = paint(place(sheet([[0, 0], [-0.14, -0.16], [-0.03, -0.06]], 0.02), { turn: [Math.PI / 2, 0, 0], at: [0, 0, 1.5] }), '#8d98ac');
  const coil = paint(place(ring(0.13, 0.03, 5, 14), { at: [0, -0.12, 0.1], turn: [0, Math.PI / 2, 0] }), INK.rope);
  const line = paint(tube([[0, -0.02, 1.2], [0, -0.2, 0.6], [0, -0.14, 0.1]], 0.012, { seg: 8, sides: 4 }), INK.rope);
  g.add(printMesh([shaft, head, b1, b2, coil, line]));
  return g;
}

export function buildBrand() {
  const g = new THREE.Group();
  g.add(printMesh([paint(place(post(0.03, 0.024, 0.9, 6), { turn: [Math.PI / 2, 0, 0], at: [0, 0, 0.32] }), INK.wood),
    paint(place(post(0.06, 0.05, 0.24, 7), { turn: [Math.PI / 2, 0, 0], at: [0, 0, 0.74] }), '#3a2a22')]));
  const flame = buildFlame(0.5);
  flame.position.set(0, 0.02, 0.84);
  g.add(flame);
  g.userData = { flame };
  return g;
}
