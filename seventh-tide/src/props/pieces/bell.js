// A bronze warning bell on a gallows post with a trip line.
import * as THREE from 'three';
import { lathe } from '../../render/shapes/solid.js';
import { tube } from '../../render/shapes/tube.js';
import { place } from '../../render/shapes/place.js';
import { paint } from '../../render/print/paint.js';
import { printMesh } from '../../render/print/mesh.js';
import { PROP } from '../inks.js';
import { board, brace, timberPost } from '../timber.js';

export function buildBell() {
  const g = new THREE.Group();
  g.add(printMesh([timberPost(-0.4, 0, 0, 2.1, 0.07), board(0, 2.06, 0, 1.1, 0.1, 4, 0, 0.1), brace(-0.4, 1.55, 0.1, 2.0, 0)]));
  const bell = printMesh([paint(place(lathe([[0.0, 0.42], [0.1, 0.4], [0.15, 0.26], [0.18, 0.1], [0.28, 0.0], [0.24, 0.0], [0.13, 0.12], [0, 0.34]], 12), { at: [0, -0.46, 0] }), PROP.bronze, '#e0b864'), paint(tube([[0, -0.1, 0], [0, -0.66, 0]], 0.018, { seg: 2, sides: 4 }), PROP.rope)], { side: THREE.DoubleSide });
  bell.position.set(0.3, 2.02, 0);
  g.add(bell);
  g.userData = { bell };
  return g;
}
