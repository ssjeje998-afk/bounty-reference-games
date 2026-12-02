// What a castaway waits on: a broken cask, and a red rag on a pole wedged in its staves.
import * as THREE from 'three';
import { box, lathe, post, ring } from '../../render/shapes/solid.js';
import { drape } from '../../render/shapes/sheet.js';
import { tube } from '../../render/shapes/tube.js';
import { place } from '../../render/shapes/place.js';
import { paint, stripe } from '../../render/print/paint.js';
import { printMesh } from '../../render/print/mesh.js';

/** How high above its foot the cask is stood on. */
export const CASK_TOP = 0.66;

/** buildCask() -> Group with its broken staves and rag pole behind (-z); userData.flap(time) stirs the rag */
export function buildCask() {
  const barrel = paint(lathe([[0, 0], [0.4, 0], [0.5, 0.3], [0.45, CASK_TOP - 0.04], [0.4, CASK_TOP], [0, CASK_TOP]], 12), '#5a3f2c', '#a5784a');
  stripe(barrel, '#4b4a3c', (x, y) => y < 0.1);
  const parts = [barrel];
  for (const [r, y] of [[0.455, 0.14], [0.475, 0.5]]) parts.push(paint(place(ring(r, 0.03, 4, 14), { turn: [Math.PI / 2, 0, 0], at: [0, y, 0] }), '#5d667c'));
  for (let i = 0; i < 5; i++) {
    const a = 2.3 + i * 0.42;
    parts.push(paint(place(box(0.17, 0.3 + (i % 3) * 0.13, 0.05), { turn: [0, a, 0], at: [Math.sin(a) * 0.45, CASK_TOP + (i % 3) * 0.04, Math.cos(a) * 0.45] }), '#8d6a48', '#c99a62'));
  }
  for (const [x, z, t] of [[0.75, 0.3, 0.4], [-0.7, 0.45, 2.2]]) parts.push(paint(place(box(0.16, 0.05, 0.7), { turn: [0.06, t, 0.1], at: [x, 0.05, z] }), '#7c5a3c'));
  parts.push(paint(tube([[0.4, 0.05, -0.28], [0.48, 1.5, -0.34], [0.5, 3.3, -0.4]], [0.04, 0.034, 0.024], { seg: 5, sides: 5 }), '#8a6a48'));
  parts.push(paint(place(post(0.05, 0.05, 0.12, 6), { at: [0.5, 3.16, -0.4] }), '#c9ab74'));
  const g = new THREE.Group();
  g.add(printMesh(parts));
  const cloth = drape(0.5, 0.95, { flare: 0.25, bend: 0.7, cols: 5, rows: 7, wave: 0.07 });
  cloth.rotateZ(Math.PI / 2);
  const rag = printMesh([paint(cloth, '#b52a1c', '#f04a2c')], { side: THREE.DoubleSide });
  rag.position.set(0.5, 3.02, -0.4);
  g.add(rag);
  g.userData.flap = (t) => { rag.rotation.y = Math.sin(t * 1.3) * 0.5; rag.rotation.z = -0.16 + Math.sin(t * 4.1) * 0.12; };
  return g;
}
