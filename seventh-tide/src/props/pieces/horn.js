// The fog horn: a great spiral shell lashed to a post, mouth toward the flats.
import * as THREE from 'three';
import { tube } from '../../render/shapes/tube.js';
import { lathe } from '../../render/shapes/solid.js';
import { place } from '../../render/shapes/place.js';
import { paint, stripe } from '../../render/print/paint.js';
import { printMesh } from '../../render/print/mesh.js';
import { PROP } from '../inks.js';
import { brace, timberPost } from '../timber.js';

export function buildHorn() {
  const coil = [];
  for (let i = 0; i <= 14; i++) { const a = i * 0.62, r = 0.34 - i * 0.02; coil.push([Math.cos(a) * r - 0.1, 1.5 + Math.sin(a) * r, -0.25 - i * 0.045]); }
  const shell = stripe(paint(tube(coil, [0.26, 0.22, 0.17, 0.11, 0.05, 0.02], { seg: 40, sides: 9 }), PROP.shell, '#fff3dc'), '#c97a5a', (x, y, z) => Math.sin(z * 30) > 0.55);
  const mouth = paint(place(lathe([[0.2, 0], [0.3, 0.25], [0.52, 0.62], [0.46, 0.62], [0.24, 0.2]], 12), { turn: [Math.PI / 2, 0, 0], at: [0.2, 1.52, -0.25] }), '#e0a184', '#fff3dc');
  const g = new THREE.Group();
  g.add(printMesh([shell, mouth, timberPost(0, -0.3, 0, 1.45, 0.08), brace(-0.4, 0.9, 0, 1.35, -0.3), brace(0.4, 0.9, 0, 1.35, -0.3)], { side: THREE.DoubleSide }));
  return g;
}
