// A breakwater: two log cribs of stone in a heap of barnacled rock.
import * as THREE from 'three';
import { ball, box } from '../../render/shapes/solid.js';
import { rough } from '../../render/shapes/rough.js';
import { place } from '../../render/shapes/place.js';
import { paint, stripe } from '../../render/print/paint.js';
import { printMesh } from '../../render/print/mesh.js';
import { barnacles } from '../../creatures/shared/barnacle.js';
import { PROP, WOOD } from '../inks.js';

function stone(x, y, z, r, seed) {
  const g = paint(place(rough(ball(r, 1), 0.28, 2.1 / r, seed), { scale: [1.25, 0.82, 1], turn: [0, seed * 1.3, 0], at: [x, y, z] }), PROP.stoneDark, '#a7abb4');
  return stripe(g, '#56664f', (a, b) => b < 0.16 + (seed % 3) * 0.05);
}

function cribParts(x) {
  const parts = [];
  for (let k = 0; k < 4; k++) {
    const y = 0.14 + k * 0.28;
    const w = 0.8 - k * 0.06;
    if (k % 2) for (const s of [-1, 1]) parts.push(paint(place(box(w, 0.16, 0.14), { at: [x, y, s * 0.34] }), WOOD[(k + 1) % 4]));
    else for (const s of [-1, 1]) parts.push(paint(place(box(0.14, 0.16, 0.86), { at: [x + s * 0.3, y, 0] }), WOOD[k % 4]));
  }
  for (let i = 0; i < 3; i++) parts.push(stone(x + Math.sin(i * 2.1) * 0.13, 1.08 + (i % 2) * 0.1, Math.cos(i * 2.1) * 0.2, 0.25, i + 7));
  return parts;
}

export function buildBreakwater() {
  const parts = [...cribParts(-0.5), ...cribParts(0.5)];
  for (let i = 0; i < 9; i++) parts.push(stone(-0.92 + i * 0.23, 0.16 + (i % 2) * 0.06, 0.58 + Math.sin(i * 2.3) * 0.12, 0.27 + (i % 3) * 0.05, i + 1));
  for (let i = 0; i < 6; i++) parts.push(stone(-0.85 + i * 0.34, 0.14, -0.6 + Math.sin(i * 1.9) * 0.1, 0.27, i + 12));
  for (const x of [-1.02, 0, 1.02]) parts.push(stone(x, 0.3, 0.05, 0.33, Math.round(x * 3) + 20));
  parts.push(...barnacles([[-0.6, 0.4, 0.86, 0, 0.5, 0.9, 0.07], [-0.1, 0.36, 0.88, 0.2, 0.5, 0.9, 0.09], [0.4, 0.42, 0.84, 0, 0.6, 0.8, 0.08], [0.75, 0.34, 0.8, 0.3, 0.4, 0.9, 0.06], [-0.35, 0.32, 0.9, -0.2, 0.4, 0.9, 0.06], [0.15, 0.5, 0.8, 0, 0.8, 0.5, 0.07]]));
  const g = new THREE.Group();
  g.add(printMesh(parts));
  return g;
}
