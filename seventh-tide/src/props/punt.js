// The punt: a flat-bottomed boat with upturned ends, a pole, a folded sail, two baskets and a lamp at the bow.
import * as THREE from 'three';
import { lathe, post } from '../render/shapes/solid.js';
import { tube } from '../render/shapes/tube.js';
import { place } from '../render/shapes/place.js';
import { rough } from '../render/shapes/rough.js';
import { paint } from '../render/print/paint.js';
import { printMesh } from '../render/print/mesh.js';
import { buildLamp } from '../actors/ansa/caneLamp.js';
import { PROP, WOOD } from './inks.js';
import { board } from './timber.js';

const HALF = 1.8;
const ROWS = 18;
const rim = (k) => ({ w: 0.64 * (1 - 0.78 * Math.abs(k) ** 3.2), y: 0.26 + 0.42 * Math.abs(k) ** 3 });
const keel = (k) => ({ w: 0.46 * (1 - 0.86 * Math.abs(k) ** 3.4), y: -0.17 + 0.5 * Math.abs(k) ** 3 });

/** The shell, lofted bow to stern: outside strakes, then the inside, inked row by row. */
function hull() {
  const pos = [];
  const col = [];
  const idx = [];
  const c = new THREE.Color();
  const section = (k) => {
    const a = rim(k), b = keel(k);
    const m = { w: (a.w + b.w) / 2 + 0.05, y: (a.y * 0.55 + b.y * 0.45) };
    return [[-a.w, a.y, 0], [-m.w, m.y, 1], [-b.w, b.y, 2], [b.w, b.y, 2], [m.w, m.y, 1], [a.w, a.y, 0],
      [a.w - 0.07, a.y, 3], [b.w - 0.04, b.y + 0.07, 4], [-b.w + 0.04, b.y + 0.07, 4], [-a.w + 0.07, a.y, 3]];
  };
  const inks = ['#8d6a48', '#6b4c34', '#463a3c', '#b08a5c', '#7c5a3c'];
  for (let i = 0; i <= ROWS; i++) {
    const k = (i / ROWS) * 2 - 1;
    for (const [x, y, ink] of section(k)) {
      pos.push(x, y, k * HALF);
      c.set(k > 0.6 && ink < 2 && k < 0.84 ? PROP.cloth : inks[ink]);
      col.push(c.r, c.g, c.b);
    }
  }
  const n = 10;
  for (let i = 0; i < ROWS; i++) for (let j = 0; j < n; j++) {
    const a = i * n + j, b = i * n + ((j + 1) % n);
    idx.push(a, b, a + n, b, b + n, a + n);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  const out = g.toNonIndexed();
  out.computeVertexNormals();
  return out;
}

const basket = (x, z, r, fill) => [
  paint(place(lathe([[0, 0], [r * 0.8, 0], [r, r * 0.9], [r * 0.9, r * 0.9], [0, r * 0.6]], 12), { at: [x, -0.08, z] }), PROP.thatchLow, PROP.thatch),
  ...[0, 1, 2, 3].map((i) => paint(place(rough(new THREE.IcosahedronGeometry(r * 0.36, 1), 0.2, 4, i), { at: [x + Math.sin(i * 1.6) * r * 0.42, r * 0.72, z + Math.cos(i * 1.6) * r * 0.42] }), fill, '#e6d6b8')),
];

/** buildPunt() -> Group; origin at the water line amidships, bow toward +z; userData { lamp, light, hook } */
export function buildPunt() {
  const parts = [hull(), board(0, 0.2, 0.62, 1.05, 0.24, 1), board(0, 0.2, -0.72, 1.05, 0.26, 2)];
  for (const z of [-0.1, 0.2]) parts.push(board(0, -0.06, z, 0.82, 0.22, Math.round(z * 10) + 3));
  for (const s of [-1, 1]) parts.push(paint(tube(Array.from({ length: 9 }, (_, i) => { const k = (i / 8) * 2 - 1; return [s * rim(k).w, rim(k).y + 0.015, k * HALF]; }), 0.035, { seg: 24, sides: 5 }), WOOD[3]));
  parts.push(paint(tube([[0.36, 0.34, -2.3], [0.3, 0.36, 0], [0.34, 0.5, 2.3]], 0.026, { seg: 8, sides: 5 }), '#c9a56a'));
  parts.push(paint(tube([[-0.34, 0.2, -1.2], [-0.36, 0.22, -0.3], [-0.32, 0.22, 0.5]], [0.06, 0.13, 0.07], { seg: 10, sides: 7 }), '#d9c7a0', '#f1e6cc'));
  for (const z of [-0.9, -0.3, 0.3]) parts.push(place(paint(new THREE.TorusGeometry(0.14, 0.02, 4, 10), PROP.cloth), { at: [-0.35, 0.21, z] }));
  parts.push(...basket(0.12, -1.06, 0.24, '#4a5570'), ...basket(0.02, 1.0, 0.2, '#b07a5a'));
  parts.push(paint(tube([[0, 0.6, 1.66], [0, 1.2, 1.7], [0, 1.56, 1.92], [0, 1.5, 2.14]], [0.035, 0.03, 0.024, 0.014], { seg: 12, sides: 5 }), PROP.iron));
  parts.push(paint(place(post(0.05, 0.06, 0.3, 6), { at: [0, 0.6, -1.7] }), PROP.post));
  const g = new THREE.Group();
  g.add(printMesh(parts, { side: THREE.DoubleSide }));
  const lamp = buildLamp(0.95);
  lamp.position.set(0, 1.48, 2.14);
  g.add(lamp);
  g.userData = { lamp, light: { x: 0, y: 1.2, z: 2.1, r: 6, k: 0.8 } };
  return g;
}
