// Tunic, belt and the woven basket on her back.
import * as THREE from 'three';
import { lathe, post, ring } from '../../render/shapes/solid.js';
import { tube } from '../../render/shapes/tube.js';
import { place } from '../../render/shapes/place.js';
import { paint, stripe } from '../../render/print/paint.js';
import { printMesh } from '../../render/print/mesh.js';
import { INK } from './inks.js';

export function buildTorso() {
  const body = paint(place(lathe([[0.0, 0.78], [0.23, 0.79], [0.26, 0.9], [0.2, 1.06], [0.24, 1.28], [0.22, 1.4], [0.1, 1.46], [0, 1.47]], 12), { scale: [1, 1, 0.78] }), INK.tunic);
  const belt = paint(place(lathe([[0.225, 0.99], [0.235, 1.04], [0.215, 1.09]], 12), { scale: [1, 1, 0.82] }), INK.belt);
  const skirt = paint(place(lathe([[0.31, 0.66], [0.24, 1.0]], 12), { scale: [1, 1, 0.85] }), INK.tunic);
  const g = new THREE.Group();
  g.add(printMesh([body, belt, skirt], { side: THREE.DoubleSide }));
  return g;
}

export function buildBasket() {
  const wall = paint(place(lathe([[0.0, 0.0], [0.17, 0.0], [0.23, 0.5], [0.2, 0.5], [0.15, 0.06]], 10), { scale: [1, 1, 0.78] }), INK.basketDark, INK.basket);
  for (const y of [0.12, 0.26, 0.4]) stripe(wall, INK.basketDark, (a, b) => Math.abs(b - y) < 0.03);
  const rim = paint(place(ring(0.22, 0.022, 5, 14), { turn: [Math.PI / 2, 0, 0], at: [0, 0.5, 0], scale: [1, 0.78, 1] }), INK.belt);
  const parts = [wall, rim];
  for (let i = 0; i < 7; i++) {
    const a = i * 2.1;
    parts.push(paint(tube([[Math.sin(a) * 0.08, 0.3, Math.cos(a) * 0.06], [Math.sin(a) * 0.12, 0.62, Math.cos(a) * 0.1], [Math.sin(a) * 0.24, 0.84 + (i % 3) * 0.07, Math.cos(a) * 0.18]], [0.02, 0.018, 0.005], { seg: 5, sides: 4 }), INK.reed));
  }
  parts.push(paint(place(post(0.05, 0.05, 0.6, 6), { at: [0.06, 0.48, 0], turn: [0.2, 0, 0.35] }), INK.wood));
  const g = new THREE.Group();
  g.add(printMesh(parts, { side: THREE.DoubleSide }));
  g.position.set(0.03, 0.96, -0.33);
  g.rotation.x = -0.12;
  return g;
}
