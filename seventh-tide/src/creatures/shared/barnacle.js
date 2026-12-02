// A barnacle: a ribbed little volcano with a dark mouth.
import { post, cone } from '../../render/shapes/solid.js';
import { paint } from '../../render/print/paint.js';
import { place } from '../../render/shapes/place.js';
import * as THREE from 'three';

/** barnacles([[x, y, z, nx, ny, nz, size], ...], shell colour) -> painted parts, each standing along its normal */
export function barnacles(list, shell = '#cfc6ae') {
  const up = new THREE.Vector3(0, 1, 0);
  const q = new THREE.Quaternion();
  const parts = [];
  for (const [x, y, z, nx, ny, nz, s] of list) {
    q.setFromUnitVectors(up, new THREE.Vector3(nx, ny, nz).normalize());
    const body = paint(place(post(0.42, 1, 0.8, 6), { scale: s, at: [0, s * 0.3, 0] }), '#8d8a84', shell);
    const mouth = paint(place(cone(0.34, 0.3, 5), { turn: [Math.PI, 0, 0], scale: s, at: [0, s * 0.68, 0] }), '#2a2f45');
    for (const g of [body, mouth]) {
      g.applyQuaternion(q);
      g.translate(x, y, z);
      parts.push(g);
    }
  }
  return parts;
}
