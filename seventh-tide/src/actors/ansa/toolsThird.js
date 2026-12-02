// The last tools: the antler spear, the bolas, the firepot and the whistle.
import * as THREE from 'three';
import { tube } from '../../render/shapes/tube.js';
import { ball, lathe, post } from '../../render/shapes/solid.js';
import { sheet } from '../../render/shapes/sheet.js';
import { place } from '../../render/shapes/place.js';
import { paint, stripe } from '../../render/print/paint.js';
import { printMesh } from '../../render/print/mesh.js';
import { buildFlame } from '../../props/flame.js';
import { INK } from './inks.js';

export function buildAntlerSpear() {
  const g = new THREE.Group();
  const shaft = stripe(paint(place(post(0.03, 0.036, 2.6, 6), { turn: [Math.PI / 2, 0, 0], at: [0, 0, 0.55] }), '#b98a56'), '#f0e3c4', (x, y, z) => Math.sin(z * 16) > 0.8);
  const tine = (s) => paint(tube([[0, 0, 1.7], [s * 0.12, 0.02, 1.98], [s * 0.05, 0.02, 2.4]], [0.05, 0.04, 0.008], { seg: 10, sides: 6 }), '#efe2c2', '#fff6e0');
  g.add(printMesh([shaft, tine(1), tine(-1), paint(tube([[0, 0, 1.7], [0, 0, 2.05], [0, 0, 2.55]], [0.05, 0.04, 0.006], { seg: 8, sides: 6 }), '#fff6e0'), paint(place(post(0.055, 0.055, 0.22, 7), { turn: [Math.PI / 2, 0, 0], at: [0, 0, 1.68] }), INK.rope), paint(place(sheet([[0, 0], [0.1, -0.2], [0.02, -0.4], [-0.06, -0.2]], 0.02), { at: [0, -0.03, 1.55] }), INK.cape)]));
  return g;
}

export function buildBolas() {
  const g = new THREE.Group();
  const parts = [[0.14, -0.5, 0.1], [-0.1, -0.56, 0.2], [0.02, -0.42, 0.32]].flatMap((p) => [paint(tube([[0, 0, 0], [p[0] * 0.5, p[1] * 0.5, p[2] * 0.6], p], 0.014, { seg: 5, sides: 4 }), INK.rope), paint(place(ball(0.085, 1), { at: p }), '#6f7a8c', '#a8b2c0')]);
  g.add(printMesh(parts));
  return g;
}

export function buildFirepot() {
  const g = new THREE.Group();
  g.add(printMesh([paint(place(lathe([[0, 0], [0.13, 0.02], [0.18, 0.15], [0.11, 0.28], [0.13, 0.33], [0, 0.31]], 10), { at: [0, -0.12, 0.12] }), '#6b2f22', '#b5502f')]));
  const f = buildFlame(0.3);
  f.position.set(0, 0.18, 0.12);
  g.add(f);
  g.userData = { flame: f };
  return g;
}

export function buildWhistle() {
  const g = new THREE.Group();
  g.add(printMesh([paint(tube([[0, 0, -0.04], [0, 0.02, 0.1], [0, 0.01, 0.24]], [0.05, 0.045, 0.02], { seg: 8, sides: 8 }), '#efe2c2'), paint(tube([[0, 0, 0], [0.08, -0.12, 0.02], [0.02, -0.26, 0.06]], 0.01, { seg: 6, sides: 4 }), INK.cape)]));
  return g;
}
