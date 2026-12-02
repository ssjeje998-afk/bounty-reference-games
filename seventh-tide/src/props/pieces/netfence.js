// A net fence between two stakes, hung with floats (along the tile's x axis).
import * as THREE from 'three';
import { ball } from '../../render/shapes/solid.js';
import { tube } from '../../render/shapes/tube.js';
import { place } from '../../render/shapes/place.js';
import { paint } from '../../render/print/paint.js';
import { printMesh } from '../../render/print/mesh.js';
import { PROP } from '../inks.js';
import { timberPost } from '../timber.js';

export function buildNetfence() {
  const parts = [timberPost(-0.95, 0, -0.5, 1.75, 0.07), timberPost(0.95, 0, -0.5, 1.75, 0.07)];
  const sag = (x) => 1.5 - (1 - (x / 0.95) ** 2) * 0.16;
  for (let i = 0; i < 9; i++) {
    const x0 = -0.95 + i * 0.2375;
    parts.push(paint(tube([[x0, sag(x0), 0], [Math.min(0.95, x0 + 0.75), 0.08, 0.02]], 0.014, { seg: 2, sides: 4 }), PROP.net));
    parts.push(paint(tube([[x0, sag(x0), 0], [Math.max(-0.95, x0 - 0.75), 0.08, -0.02]], 0.014, { seg: 2, sides: 4 }), PROP.net));
  }
  parts.push(paint(tube([[-0.95, 1.5, 0], [-0.4, sag(-0.4), 0], [0.4, sag(0.4), 0], [0.95, 1.5, 0]], 0.025, { seg: 8, sides: 5 }), PROP.rope));
  for (let i = 0; i < 4; i++) { const x = -0.65 + i * 0.43; parts.push(paint(place(ball(0.1, 1), { at: [x, sag(x) - 0.02, 0] }), i % 2 ? PROP.float : PROP.cloth)); }
  const g = new THREE.Group();
  g.add(printMesh(parts));
  return g;
}
