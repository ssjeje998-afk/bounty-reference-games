// Plain solids: box, cone, ball, disc, lathe, plank. Thin wrappers so models read as parts lists.
import * as THREE from 'three';

export const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
export const cone = (r, h, sides = 8) => new THREE.ConeGeometry(r, h, sides);
export const post = (top, bottom, h, sides = 7) => new THREE.CylinderGeometry(top, bottom, h, sides);
export const ball = (r, detail = 2) => new THREE.IcosahedronGeometry(r, detail);
export const dome = (r, w = 14, h = 7) => new THREE.SphereGeometry(r, w, h, 0, Math.PI * 2, 0, Math.PI / 2);
export const disc = (r, sides = 16) => new THREE.CircleGeometry(r, sides);
export const ring = (r, t, sides = 8, seg = 20) => new THREE.TorusGeometry(r, t, sides, seg);

/** lathe([[radius, y], ...], sides): a turned shape such as a hat, a pot or a bell. */
export function lathe(profile, sides = 16) {
  return new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), sides);
}

/** A plank with a slight warp, so boards never look ruled. Long side along x. */
export function plank(w, h, d, warp = 0.02, seed = 1) {
  const g = new THREE.BoxGeometry(w, h, d, 4, 1, 1);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    p.setY(i, p.getY(i) + Math.sin(x * 1.7 + seed * 5.3) * warp);
    p.setZ(i, p.getZ(i) + Math.cos(x * 2.3 + seed * 3.1) * warp * 0.6);
  }
  g.computeVertexNormals();
  return g;
}
