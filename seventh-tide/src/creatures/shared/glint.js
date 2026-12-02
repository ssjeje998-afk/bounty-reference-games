// Eyeshine: a small flat disc of light set in a head, bright in any dark.
import * as THREE from 'three';

const SHAPE = new THREE.SphereGeometry(1, 8, 6);
const INK = new THREE.MeshBasicMaterial({ color: '#ffd84f', fog: false });

/** glint(parent, x, y, z, r) -> the lit mesh */
export function glint(parent, x, y, z, r = 0.05) {
  const m = new THREE.Mesh(SHAPE, INK);
  m.position.set(x, y, z);
  m.scale.set(r, r * 0.75, r);
  m.userData.unflashed = true;
  parent.add(m);
  return m;
}
