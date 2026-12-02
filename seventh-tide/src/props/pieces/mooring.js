// Where a punt is kept: a mooring post with an iron ring and a coil of rope.
import * as THREE from 'three';
import { ring } from '../../render/shapes/solid.js';
import { tube } from '../../render/shapes/tube.js';
import { place } from '../../render/shapes/place.js';
import { paint } from '../../render/print/paint.js';
import { printMesh } from '../../render/print/mesh.js';
import { PROP } from '../inks.js';
import { timberPost } from '../timber.js';

export function buildMooring() {
  const parts = [timberPost(0, 0, -0.8, 1.35, 0.14), paint(place(ring(0.15, 0.035, 5, 12), { at: [0, 0.98, 0.16] }), PROP.iron)];
  for (let i = 0; i < 3; i++) parts.push(place(paint(ring(0.16, 0.035, 5, 14), PROP.rope), { turn: [Math.PI / 2 + 0.1 * (i - 1), 0, 0], at: [0, 0.64 + i * 0.07, 0] }));
  for (const [r, y] of [[0.36, 0.05], [0.26, 0.11]]) parts.push(place(paint(ring(r, 0.05, 5, 16), '#b0905a', PROP.rope), { turn: [Math.PI / 2, 0, 0], at: [0.5, y, 0.3] }));
  parts.push(paint(tube([[0.14, 0.66, 0.06], [0.34, 0.3, 0.16], [0.5, 0.12, 0.3]], 0.03, { seg: 8, sides: 5 }), PROP.rope));
  const g = new THREE.Group();
  g.add(printMesh(parts));
  return g;
}
