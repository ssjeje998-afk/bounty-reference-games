// A watchtower: a ladder mast, a staved crow's nest with a brass spyglass, and a pennant.
import * as THREE from 'three';
import { box, post, ring } from '../../render/shapes/solid.js';
import { sheet } from '../../render/shapes/sheet.js';
import { tube } from '../../render/shapes/tube.js';
import { place } from '../../render/shapes/place.js';
import { paint } from '../../render/print/paint.js';
import { printMesh } from '../../render/print/mesh.js';
import { PROP, WOOD } from '../inks.js';
import { board, brace, timberPost } from '../timber.js';

function nestParts(y) {
  const parts = [paint(place(post(0.62, 0.52, 0.1, 12), { at: [0, y, 0] }), WOOD[3], WOOD[1])];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    parts.push(paint(place(box(0.27, 0.62, 0.05), { turn: [0, a, 0], at: [Math.sin(a) * 0.6, y + 0.32, Math.cos(a) * 0.6] }), WOOD[i % 4], WOOD[(i + 2) % 4]));
  }
  for (const k of [0.12, 0.56]) parts.push(place(paint(ring(0.635, 0.03, 5, 20), PROP.iron), { turn: [Math.PI / 2, 0, 0], at: [0, y + k, 0] }));
  return parts;
}

const glassParts = (y) => [
  paint(place(post(0.03, 0.03, 0.36, 5), { at: [0.2, y + 0.74, 0.5] }), PROP.iron),
  paint(tube([[0.1, y + 0.9, 0.22], [0.2, y + 0.95, 0.52]], [0.04, 0.06], { seg: 3, sides: 8 }), PROP.bronze),
  paint(tube([[0.2, y + 0.95, 0.52], [0.31, y + 1.0, 0.86]], [0.066, 0.085], { seg: 3, sides: 8 }), '#e0b45a', PROP.bronze),
];

export function buildWatchtower() {
  const top = 3.4;
  const parts = [timberPost(0, 0, 0, top + 1.9, 0.12), timberPost(-0.3, 0.16, 0, top, 0.05), timberPost(0.3, 0.16, 0, top, 0.05)];
  for (let i = 0; i < 10; i++) parts.push(paint(place(box(0.66, 0.05, 0.06), { at: [0, 0.28 + i * 0.32, 0.18] }), WOOD[i % 4]));
  parts.push(brace(-0.85, 0, -0.06, 1.7, -0.08), brace(0.85, 0, 0.06, 1.7, -0.08), brace(-0.8, 0, 0, 1.5, 0, true), brace(-0.5, top - 0.55, -0.05, top - 1.2, 0), brace(0.5, top - 0.55, 0.05, top - 1.2, 0));
  parts.push(board(0, top - 0.08, 0, 1.0, 0.24, 2), board(0, top - 0.06, 0, 1.0, 0.24, 3, Math.PI / 2));
  parts.push(...nestParts(top), ...glassParts(top));
  for (const s of [-1, 1]) parts.push(paint(tube([[0, top + 1.7, 0], [s * 0.6, top + 0.62, -0.1]], 0.014, { seg: 2, sides: 4 }), PROP.rope));
  const g = new THREE.Group();
  g.add(printMesh(parts));
  const flag = printMesh([paint(sheet([[0, 0], [0.95, -0.16], [0.6, -0.26], [0.9, -0.42], [0, -0.46]], 0.02), PROP.cloth, '#e8643a')], { side: THREE.DoubleSide });
  flag.position.set(0.1, top + 1.85, 0);
  g.add(flag);
  g.userData = { nest: { x: 0, y: top + 0.05, z: 0 } };
  return g;
}
