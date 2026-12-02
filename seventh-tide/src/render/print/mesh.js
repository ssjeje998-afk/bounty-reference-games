// Make a shadow-casting printed mesh from painted parts.
import * as THREE from 'three';
import { printMaterial } from './material.js';
import { weld } from './weld.js';

/** printMesh([painted geometry, ...], printMaterial options) -> THREE.Mesh */
export function printMesh(parts, opts) {
  const mesh = new THREE.Mesh(weld(parts), printMaterial(opts));
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}
