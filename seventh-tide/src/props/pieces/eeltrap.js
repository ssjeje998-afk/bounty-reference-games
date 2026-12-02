// A woven eel trap on a stake with an orange float.
import * as THREE from 'three';
import { ball, lathe } from '../../render/shapes/solid.js';
import { tube } from '../../render/shapes/tube.js';
import { place } from '../../render/shapes/place.js';
import { paint, stripe } from '../../render/print/paint.js';
import { printMesh } from '../../render/print/mesh.js';
import { PROP } from '../inks.js';
import { timberPost } from '../timber.js';

export function buildEeltrap() {
  const basket = paint(place(lathe([[0.06, 0], [0.28, 0.1], [0.33, 0.5], [0.22, 0.9], [0.1, 1.15], [0.12, 1.25]], 10), { turn: [0, 0, 1.35], at: [0.5, 0.2, 0.2] }), '#7f5f34', '#b08a4e');
  stripe(basket, '#6b4a2a', (x) => Math.abs((x * 5) % 1) < 0.2);
  const parts = [timberPost(0.3, -0.1, -0.5, 1.5, 0.05), basket, paint(tube([[0.3, 1.3, -0.1], [0.55, 0.9, 0.2], [0.65, 0.55, 0.25]], 0.02, { seg: 6, sides: 4 }), PROP.rope), paint(place(ball(0.17, 1), { at: [0.3, 1.5, -0.1] }), PROP.float)];
  const g = new THREE.Group();
  g.add(printMesh(parts, { side: THREE.DoubleSide }));
  return g;
}
