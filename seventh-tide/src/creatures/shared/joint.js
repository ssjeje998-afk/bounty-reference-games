// Joints: a group hung from a parent, with or without one printed mesh of its own.
import * as THREE from 'three';
import { printMesh } from '../../render/print/mesh.js';

/** joint(parent, [x,y,z]) -> a bare group */
export function joint(parent, at = [0, 0, 0]) {
  const g = new THREE.Group();
  g.position.set(at[0], at[1], at[2]);
  parent.add(g);
  return g;
}

/** bone(parent, [painted parts], [x,y,z], printMaterial options) -> a group carrying one welded mesh */
export function bone(parent, parts, at = [0, 0, 0], opts) {
  const g = joint(parent, at);
  g.add(printMesh(parts, opts));
  return g;
}
