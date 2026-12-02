// The vermilion oilskin cape, in three hanging panels that lag behind the body.
import * as THREE from 'three';
import { drape } from '../../render/shapes/sheet.js';
import { place } from '../../render/shapes/place.js';
import { paint } from '../../render/print/paint.js';
import { printMesh } from '../../render/print/mesh.js';
import { lathe } from '../../render/shapes/solid.js';
import { INK } from './inks.js';

export function buildCape() {
  const g = new THREE.Group();
  const back = printMesh([paint(place(drape(0.5, 0.86, { flare: 0.75, bend: 1.7, cols: 10, rows: 6, wave: 0.05 }), { turn: [0, Math.PI, 0] }), INK.capeHem, INK.cape)], { side: THREE.DoubleSide });
  const left = printMesh([paint(place(drape(0.34, 0.76, { flare: 0.6, bend: 1.1, cols: 6, rows: 5, wave: 0.04 }), { turn: [0, Math.PI / 2, 0] }), INK.capeHem, INK.cape)], { side: THREE.DoubleSide });
  const right = printMesh([paint(place(drape(0.34, 0.76, { flare: 0.6, bend: 1.1, cols: 6, rows: 5, wave: 0.04 }), { turn: [0, -Math.PI / 2, 0] }), INK.capeHem, INK.cape)], { side: THREE.DoubleSide });
  back.position.set(0, 0.02, -0.17);
  left.position.set(0.25, 0.0, -0.02);
  right.position.set(-0.25, 0.0, -0.02);
  const collar = printMesh([paint(lathe([[0.16, 0.13], [0.2, 0.1], [0.28, 0.0], [0.32, -0.08], [0.24, -0.04], [0.15, 0.08]], 14), INK.capeHem, INK.cape)], { side: THREE.DoubleSide });
  g.add(back, left, right, collar);
  g.userData = { back, left, right };
  return g;
}
