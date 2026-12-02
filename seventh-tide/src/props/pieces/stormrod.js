// A storm rod: an iron spike on a tarred pole, its chain run down to the water.
import * as THREE from 'three';
import { ball, cone, ring } from '../../render/shapes/solid.js';
import { tube } from '../../render/shapes/tube.js';
import { place } from '../../render/shapes/place.js';
import { paint } from '../../render/print/paint.js';
import { printMesh } from '../../render/print/mesh.js';
import { PROP } from '../inks.js';

export function buildStormrod() {
  const parts = [paint(tube([[0, 0, 0], [0.05, 2.6, 0], [0, 4.6, 0]], [0.11, 0.08, 0.05], { seg: 8, sides: 7 }), '#2e2a36', '#57404a')];
  parts.push(paint(place(cone(0.07, 1.1, 6), { at: [0, 5.1, 0] }), PROP.iron, '#b7c3d6'), paint(place(ball(0.13, 1), { at: [0, 4.55, 0] }), PROP.bronze));
  for (const y of [3.4, 4.1]) parts.push(paint(place(ring(0.17, 0.035, 5, 12), { turn: [Math.PI / 2, 0, 0], at: [0.02, y, 0] }), '#f0e3c4'));
  for (let i = 0; i < 15; i++) parts.push(paint(place(ring(0.07, 0.022, 4, 8), { turn: [i % 2 ? Math.PI / 2 : 0, 0.4, 0], at: [0.16 + Math.sin(i * 0.4) * 0.05 + i * 0.045, 4.4 - i * 0.31, 0.1] }), PROP.iron));
  const g = new THREE.Group();
  g.add(printMesh(parts));
  return g;
}
