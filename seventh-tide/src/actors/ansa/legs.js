// Two wader legs, hinged at hip and knee.
import * as THREE from 'three';
import { tube } from '../../render/shapes/tube.js';
import { box, post } from '../../render/shapes/solid.js';
import { place } from '../../render/shapes/place.js';
import { paint } from '../../render/print/paint.js';
import { printMesh } from '../../render/print/mesh.js';
import { INK } from './inks.js';

export function buildLeg(side) {
  const hip = new THREE.Group();
  hip.position.set(side * 0.115, 0.86, 0);
  hip.add(printMesh([paint(tube([[0, 0.02, 0], [0, -0.42, 0.01]], [0.125, 0.095], { seg: 4, sides: 8 }), INK.wader)]));
  const knee = new THREE.Group();
  knee.position.y = -0.42;
  const shin = paint(tube([[0, 0.02, 0.01], [0, -0.36, 0]], [0.098, 0.08], { seg: 4, sides: 8 }), INK.wader);
  const cuff = paint(place(post(0.11, 0.1, 0.07, 8), { at: [0, -0.08, 0] }), INK.belt);
  const boot = paint(place(box(0.14, 0.12, 0.3), { at: [0, -0.38, 0.05] }), INK.boot);
  const board = printMesh([paint(place(box(0.3, 0.03, 0.62), { at: [0, -0.45, 0.06] }), INK.wood)]);
  board.visible = false;
  knee.add(printMesh([shin, cuff, boot]), board);
  hip.add(knee);
  hip.userData = { knee, board };
  return hip;
}
