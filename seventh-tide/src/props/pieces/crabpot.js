// A domed wicker crab pot with a float on a line.
import * as THREE from 'three';
import { ball, dome, ring } from '../../render/shapes/solid.js';
import { tube } from '../../render/shapes/tube.js';
import { place } from '../../render/shapes/place.js';
import { paint, stripe } from '../../render/print/paint.js';
import { printMesh } from '../../render/print/mesh.js';
import { PROP } from '../inks.js';

export function buildCrabpot() {
  const cage = stripe(paint(place(dome(0.55, 12, 6), { scale: [1, 0.9, 1] }), '#6b4a2a', '#b08a4e'), '#4d3622', (x, y, z) => Math.sin(Math.atan2(x, z) * 12) > 0.6);
  const parts = [cage, paint(place(ring(0.55, 0.05, 5, 16), { turn: [Math.PI / 2, 0, 0], at: [0, 0.02, 0] }), '#6b4a2a'), paint(place(ring(0.17, 0.05, 5, 12), { turn: [Math.PI / 2, 0, 0], at: [0, 0.5, 0] }), PROP.rope)];
  parts.push(paint(tube([[0, 0.5, 0], [0.5, 0.75, 0.3], [0.9, 0.5, 0.6]], 0.02, { seg: 8, sides: 4 }), PROP.rope), paint(place(ball(0.16, 1), { at: [0.95, 0.5, 0.65] }), PROP.cloth));
  const g = new THREE.Group();
  g.add(printMesh(parts, { side: THREE.DoubleSide }));
  return g;
}
