// A plant is built from hundreds of tiny leaf and stem meshes; merging them into one mesh per material
// keeps a full roof of crops to a few hundred draw calls.
import * as THREE from 'three';

const local = new THREE.Matrix4();

/** Returns a new group holding one merged, shadow-casting mesh per material of `root`'s meshes. */
export function mergeByMaterial(root) {
  root.updateMatrixWorld(true);
  const toRoot = root.matrixWorld.clone().invert(), buckets = new Map(), out = new THREE.Group();
  root.traverse((o) => {
    if (!o.isMesh) return;
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    g.applyMatrix4(local.multiplyMatrices(toRoot, o.matrixWorld));
    if (!buckets.has(o.material)) buckets.set(o.material, []);
    buckets.get(o.material).push(g);
  });
  for (const [material, parts] of buckets) {
    const geo = new THREE.BufferGeometry();
    for (const name of ['position', 'normal', 'color']) {
      if (!parts[0].attributes[name]) continue;
      const data = new Float32Array(parts.reduce((n, p) => n + p.attributes[name].array.length, 0));
      parts.reduce((at, p) => (data.set(p.attributes[name].array, at), at + p.attributes[name].array.length), 0);
      geo.setAttribute(name, new THREE.BufferAttribute(data, 3));
    }
    const mesh = new THREE.Mesh(geo, material);
    mesh.castShadow = mesh.receiveShadow = true;
    out.add(mesh);
  }
  return out;
}

/** Frees the merged geometries of a crop model (materials are shared and stay cached). */
export function disposeCrop(group) {
  group.traverse((o) => o.isMesh && o.geometry.dispose());
}
