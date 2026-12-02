// Weld painted parts into one geometry (position, normal, colour), so a whole limb is one draw call.
import * as THREE from 'three';

/** weld([geo, geo, ...]) -> one non-indexed BufferGeometry. Every part must already be painted. */
export function weld(parts) {
  const flat = parts.map((g) => (g.index ? g.toNonIndexed() : g));
  let n = 0;
  for (const g of flat) n += g.attributes.position.count;
  const position = new Float32Array(n * 3);
  const normal = new Float32Array(n * 3);
  const color = new Float32Array(n * 3);
  let at = 0;
  for (const g of flat) {
    if (!g.attributes.normal) g.computeVertexNormals();
    position.set(g.attributes.position.array, at);
    normal.set(g.attributes.normal.array, at);
    color.set(g.attributes.color.array, at);
    at += g.attributes.position.count * 3;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(position, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(normal, 3));
  out.setAttribute('color', new THREE.BufferAttribute(color, 3));
  return out;
}
