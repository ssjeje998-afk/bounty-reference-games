// A smooth body mass: a sphere stretched to radii, then reshaped by a function of where each point lies.
import * as THREE from 'three';

/** egg([rx, ry, rz], { w, h, shape }) ; shape(v, k) edits a point, k = -1 at the tail (-z) to 1 at the nose (+z) */
export function egg(r, { w = 14, h = 10, shape = null } = {}) {
  const g = new THREE.SphereGeometry(1, w, h);
  g.rotateX(Math.PI / 2);
  g.deleteAttribute('uv');
  const p = g.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const k = v.z;
    v.set(v.x * r[0], v.y * r[1], v.z * r[2]);
    if (shape) shape(v, k);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}
