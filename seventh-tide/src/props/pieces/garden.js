// A salt garden: a low wattle square with two rows of samphire and two of kelp.
import * as THREE from 'three';
import { box, cone } from '../../render/shapes/solid.js';
import { sheet } from '../../render/shapes/sheet.js';
import { tube } from '../../render/shapes/tube.js';
import { rough } from '../../render/shapes/rough.js';
import { place } from '../../render/shapes/place.js';
import { paint } from '../../render/print/paint.js';
import { printMesh } from '../../render/print/mesh.js';
import { PROP, WOOD } from '../inks.js';

function wattle() {
  const parts = [];
  const R = 0.9;
  for (let side = 0; side < 4; side++) {
    const turn = (side * Math.PI) / 2;
    for (let i = 0; i < 5; i++) parts.push(place(paint(place(cone(0.05, 0.66, 5), { at: [-R + i * 0.45, 0.28, R] }), PROP.post), { turn: [0, turn, 0] }));
    for (let k = 0; k < 3; k++) {
      const pts = Array.from({ length: 9 }, (_, i) => [-R + (i * R) / 4, 0.12 + k * 0.13, R + (((i + k) % 2) - 0.5) * 0.11]);
      parts.push(place(paint(tube(pts, 0.04, { seg: 20, sides: 5 }), k % 2 ? PROP.reed : '#a88f58'), { turn: [0, turn, 0] }));
    }
  }
  return parts;
}

const samphire = (x, z, s) => [0, 1, 2, 3].map((i) => paint(tube([[x, 0.1, z], [x + Math.sin(i * 1.6 + s) * 0.07, 0.3, z + Math.cos(i * 1.6 + s) * 0.07], [x + Math.sin(i * 1.6 + s) * 0.14, 0.5 + (i % 2) * 0.1, z + Math.cos(i * 1.6 + s) * 0.14]], [0.04, 0.045, 0.02], { seg: 4, sides: 5 }), '#2f6b4c', i % 2 ? '#9ac46a' : '#d08a5a'));
const kelp = (x, z, s) => [0, 1, 2].map((i) => place(paint(sheet([[-0.07, 0], [0.07, 0], [0.1, 0.26], [0.03, 0.6], [-0.09, 0.3]], 0.02), '#4d4a24', '#a8913a'), { turn: [0.35, s + i * 2.1, 0], at: [x, 0.08, z] }));

export function buildGarden() {
  const parts = [paint(place(rough(new THREE.BoxGeometry(1.74, 0.14, 1.74, 6, 1, 6), 0.02, 4, 3), { at: [0, 0.06, 0] }), '#3f352f', '#5d4c3e'), ...wattle()];
  for (let i = 0; i < 5; i++) {
    const z = -0.66 + i * 0.33;
    parts.push(...samphire(-0.62, z, i), ...samphire(0.22, z + 0.06, i + 2), ...kelp(-0.2, z, i), ...kelp(0.64, z - 0.04, i + 1));
  }
  parts.push(paint(place(box(0.34, 0.2, 0.03), { turn: [0, 0.3, 0.05], at: [0.7, 0.62, 0.86] }), WOOD[2]));
  const g = new THREE.Group();
  g.add(printMesh(parts, { side: THREE.DoubleSide }));
  return g;
}
