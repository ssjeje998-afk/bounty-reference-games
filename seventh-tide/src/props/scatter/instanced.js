// One geometry printed many times.
import * as THREE from 'three';
import { printMaterial } from '../../render/print/material.js';

/** instanced(geometry, spots [{x,y,z,yaw,s,tilt}], material options) -> InstancedMesh */
export function instanced(geo, spots, opts) {
  const mesh = new THREE.InstancedMesh(geo, printMaterial(opts), spots.length);
  const o = new THREE.Object3D();
  spots.forEach((p, i) => {
    o.position.set(p.x, p.y, p.z);
    o.rotation.set(p.tilt || 0, p.yaw || 0, 0);
    o.scale.setScalar(p.s || 1);
    o.updateMatrix();
    mesh.setMatrixAt(i, o.matrix);
  });
  mesh.receiveShadow = true;
  mesh.computeBoundingSphere();
  return mesh;
}
