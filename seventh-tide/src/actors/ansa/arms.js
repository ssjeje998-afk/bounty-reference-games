// Two arms, hinged at shoulder and elbow; the right hand carries the tool.
import * as THREE from 'three';
import { tube } from '../../render/shapes/tube.js';
import { ball } from '../../render/shapes/solid.js';
import { place } from '../../render/shapes/place.js';
import { paint } from '../../render/print/paint.js';
import { printMesh } from '../../render/print/mesh.js';
import { INK } from './inks.js';

export function buildArm(side) {
  const shoulder = new THREE.Group();
  shoulder.position.set(side * 0.26, 1.34, 0.02);
  shoulder.add(printMesh([paint(tube([[0, 0.02, 0], [side * 0.02, -0.28, 0]], [0.085, 0.07], { seg: 4, sides: 7 }), INK.tunic)]));
  const elbow = new THREE.Group();
  elbow.position.set(side * 0.02, -0.28, 0);
  const fore = paint(tube([[0, 0.01, 0], [0, -0.25, 0.02]], [0.07, 0.052], { seg: 4, sides: 7 }), INK.tunic);
  const hand = paint(place(ball(0.065, 1), { at: [0, -0.29, 0.03] }), INK.skin);
  elbow.add(printMesh([fore, hand]));
  const grip = new THREE.Group();
  grip.position.set(0, -0.29, 0.05);
  elbow.add(grip);
  shoulder.add(elbow);
  shoulder.userData = { elbow, grip };
  return shoulder;
}
