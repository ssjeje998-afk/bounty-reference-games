// One plate of the back: an arch like an upturned hull, white along both its edges; and the flesh that lies under a lost one.
import * as THREE from 'three';
import { INK } from './inks.js';

const AROUND = 14;
// Along the plate, fore to aft: how far, how wide, and in which ink.
const ROWS = [[0, 0.95, INK.rim], [0.08, 0.96, INK.rim], [0.13, 0.96, INK.hull], [0.5, 1.0, INK.plate], [0.84, 1.08, INK.plate], [0.9, 1.12, INK.rim], [1.0, 1.1, INK.rim], [0.98, 0.98, INK.dark]];

/** Stitch rows of points into a surface that faces outward. */
function skin(rows, across) {
  const pos = [];
  const col = [];
  const idx = [];
  for (const row of rows) for (const [x, y, z, c] of row) { pos.push(x, y, z); col.push(c.r, c.g, c.b); }
  const n = across + 1;
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < across; j++) {
    const p = i * n + j;
    idx.push(p, p + n, p + 1, p + 1, p + n, p + n + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}

const arch = (w, h, a) => [Math.cos(a) * w, Math.pow(Math.max(0, Math.sin(a)), 0.86) * h];

/** band({ w, h, len, z, seed }, from, to): the share of the arch from the right hand (0) over the top to the left (1). */
export function band({ w, h, len, z, seed = 1 }, from = 0, to = 1) {
  const across = Math.max(3, Math.round(AROUND * (to - from)));
  return skin(ROWS.map(([k, s, ink]) => Array.from({ length: across + 1 }, (_, j) => {
    const a = (from + ((to - from) * j) / across) * Math.PI;
    const knuckle = 1 + 0.035 * Math.sin(a * 9 + seed * 2.1) + 0.02 * Math.sin(a * 17 + seed);
    const keel = 1 + 0.1 * Math.exp(-((a - Math.PI / 2) ** 2) * 18);
    const [x, y] = arch(w * s * knuckle, h * s * knuckle * keel, a);
    return [x, y - 0.6, z + len * (0.5 - k), new THREE.Color(ink).multiplyScalar(0.74 + 0.26 * Math.sin(a))];
  })), across);
}

/** The pale flesh under the right-hand plates, fore to aft through the given arches. */
export function flesh(plates, to) {
  const low = new THREE.Color(INK.fleshLow);
  const high = new THREE.Color(INK.flesh);
  const rows = plates.flatMap((p) => [[0.42, p], [-0.1, p], [-0.42, p]]).map(([k, p], i) => Array.from({ length: 8 }, (_, j) => {
    const a = (-0.03 + ((to + 0.05) * j) / 7) * Math.PI;
    const fold = 0.84 + (i % 3 === 1 ? 0.05 : 0);
    const [x, y] = arch(p.w * fold, p.h * fold, a);
    return [x, y - 0.6, p.z + p.len * k, low.clone().lerp(high, i % 3 === 1 ? 0.35 + j / 12 : j / 12)];
  }));
  return skin(rows, 7);
}

/** A point on a plate's outside, with its outward normal, for things that grow there. a = 0..1 right to left. */
export function onBand({ w, h, z }, a, dz = 0, out = 1) {
  const [x, y] = arch(w * out, h * out, a * Math.PI);
  return [x, y - 0.6, z + dz, Math.cos(a * Math.PI) / w, Math.sin(a * Math.PI) / h, 0];
}
