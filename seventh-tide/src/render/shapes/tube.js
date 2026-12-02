// A tube that swells and tapers along a curve: limbs, necks, ropes, tentacles, masts.
import * as THREE from 'three';

function radiusAt(radii, k) {
  if (typeof radii === 'number') return radii;
  const f = k * (radii.length - 1);
  const i = Math.min(radii.length - 2, Math.floor(f));
  return radii[i] + (radii[i + 1] - radii[i]) * (f - i);
}

/** tube([[x,y,z], ...], radii (number[] along the curve, or one number), { seg, sides, squash, cap }) */
export function tube(points, radii, { seg = 16, sides = 8, squash = 1, cap = true } = {}) {
  const pts = points.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
  const curve = pts.length === 2 ? new THREE.LineCurve3(pts[0], pts[1]) : new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  const frames = curve.computeFrenetFrames(seg, false);
  const pos = [];
  const idx = [];
  const p = new THREE.Vector3();
  for (let i = 0; i <= seg; i++) {
    curve.getPointAt(i / seg, p);
    const r = radiusAt(radii, i / seg);
    const n = frames.normals[i];
    const b = frames.binormals[i];
    for (let j = 0; j < sides; j++) {
      const a = (j / sides) * Math.PI * 2;
      const cx = Math.cos(a) * r;
      const cy = Math.sin(a) * r * squash;
      pos.push(p.x + n.x * cx + b.x * cy, p.y + n.y * cx + b.y * cy, p.z + n.z * cx + b.z * cy);
    }
  }
  for (let i = 0; i < seg; i++) {
    for (let j = 0; j < sides; j++) {
      const a = i * sides + j;
      const b = i * sides + ((j + 1) % sides);
      idx.push(a, b, a + sides, b, b + sides, a + sides);
    }
  }
  if (cap) {
    for (const [ringAt, flip] of [[0, false], [seg, true]]) {
      curve.getPointAt(ringAt / seg, p);
      const at = pos.length / 3;
      pos.push(p.x, p.y, p.z);
      for (let j = 0; j < sides; j++) {
        const a = ringAt * sides + j;
        const b = ringAt * sides + ((j + 1) % sides);
        if (flip) idx.push(a, b, at); else idx.push(b, a, at);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
